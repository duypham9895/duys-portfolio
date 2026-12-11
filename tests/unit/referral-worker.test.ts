import { describe, expect, it, vi } from "vitest";
import worker, {
  buildEvent,
  computeVisitorId,
  countryFlag,
  formatLocationField,
  isCvHost,
  isKnownBot,
  isPrefetchRequest,
  normalizePathname,
  resolveChannel,
  resolveCvGeoRedirectPath,
  summarizeClient,
  summarizeLanguage,
  type CfRequest,
  type D1DatabaseLike,
  type EdgeCacheLike,
  type WorkerExecutionContext,
} from "../../workers/referral-tracker/index";

describe("referral tracker worker", () => {
  it("normalizes trailing slashes without altering root", () => {
    expect(normalizePathname("/")).toBe("/");
    expect(normalizePathname("/cv/")).toBe("/cv");
    expect(normalizePathname("/labs/")).toBe("/labs");
  });

  it("resolves all page channels while ignoring static assets", () => {
    expect(resolveChannel("/")).toEqual({ channel: "home", isShortLink: false });
    expect(resolveChannel("/labs")).toEqual({ channel: "labs", isShortLink: false });
    expect(resolveChannel("/labs/")).toEqual({ channel: "labs", isShortLink: false });
    expect(resolveChannel("/cv")).toEqual({ channel: "cv", isShortLink: true });
    expect(resolveChannel("/cv/")).toEqual({ channel: "cv", isShortLink: true });
    expect(resolveChannel("/in")).toEqual({ channel: "in", isShortLink: true });
    expect(resolveChannel("/gh/")).toEqual({ channel: "gh", isShortLink: true });
    expect(resolveChannel("/resume.pdf")).toEqual({ channel: "resume_pdf", isShortLink: false });
    expect(resolveChannel("/resume-remote.pdf")).toEqual({ channel: "resume_pdf", isShortLink: false });
    expect(resolveChannel("/resume-light.pdf")).toEqual({ channel: "resume_pdf", isShortLink: false });
    expect(resolveChannel("/custom-page")).toEqual({ channel: "page", isShortLink: false });

    // Ignored static sub-resources
    expect(resolveChannel("/_astro/index.abc123.css")).toBeNull();
    expect(resolveChannel("/fonts/archivo-latin-v25.woff2")).toBeNull();
    expect(resolveChannel("/favicon.svg")).toBeNull();
    expect(resolveChannel("/og-image.png")).toBeNull();
    expect(resolveChannel("/robots.txt")).toBeNull();
  });

  it("classifies bots vs real browsers, summarizes client/language, and computes visitor ID", () => {
    expect(isKnownBot(null)).toBe(true);
    expect(isKnownBot("LinkedInBot/1.0")).toBe(true);
    expect(isKnownBot("Mozilla/5.0 (compatible; Googlebot/2.1)")).toBe(true);
    const macChrome =
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36";
    expect(isKnownBot(macChrome)).toBe(false);
    expect(summarizeClient(macChrome)).toBe("macOS · Chrome");
    expect(summarizeClient("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) LinkedInApp")).toBe(
      "iOS · LinkedIn App",
    );
    expect(summarizeLanguage("id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7")).toBe("id-ID, id, en-US");
    expect(computeVisitorId("203.0.113.10", macChrome)).toMatch(/^#[0-9A-F]{6}$/);
    expect(computeVisitorId("203.0.113.10", macChrome)).toBe(computeVisitorId("203.0.113.10", macChrome));
    expect(countryFlag("SG")).toBe("🇸🇬");
    expect(countryFlag("VN")).toBe("🇻🇳");
  });

  it("detects speculative browser prefetch requests", () => {
    expect(isPrefetchRequest(new Headers({ "sec-purpose": "prefetch" }))).toBe(true);
    expect(isPrefetchRequest(new Headers())).toBe(false);
  });

  it("extracts Cloudflare edge metadata and builds a Google Maps location link", () => {
    const req = Object.assign(
      new Request("https://www.duypham.me/cv?from=grab", {
        headers: {
          "cf-connecting-ip": "203.0.113.42",
          "accept-language": "en-SG,en;q=0.9,id;q=0.8",
        },
      }),
      {
        cf: {
          country: "SG",
          city: "Singapore",
          region: "Central Singapore",
          postalCode: "018989",
          latitude: "1.2897",
          longitude: "103.8501",
          timezone: "Asia/Singapore",
          colo: "SIN",
          asn: 3758,
          asOrganization: "Singtel Fibre",
          httpProtocol: "HTTP/3",
        },
      },
    ) as CfRequest;

    const event = buildEvent(req, "cv", new Date("2026-11-06T10:00:00.000Z"));
    expect(event.query).toBe("?from=grab");
    expect(event.language).toBe("en-SG, en, id");
    expect(event.visitorId).toMatch(/^#[0-9A-F]{6}$/);
    expect(formatLocationField(event)).toBe(
      "🇸🇬 [Singapore, Central Singapore, SG (018989) 📍](https://www.google.com/maps?q=1.2897%2C103.8501)",
    );
  });

  it("returns an edge 307 redirect for /cv, sets anti-dup cookie, and skips duplicate home notification", async () => {
    const run = vi.fn().mockResolvedValue({});
    const bind = vi.fn().mockReturnValue({ run });
    const prepare = vi.fn().mockReturnValue({ bind });
    const db: D1DatabaseLike = { prepare };

    const tasks: Promise<unknown>[] = [];
    const ctx: WorkerExecutionContext = {
      waitUntil: (promise) => tasks.push(promise),
    };

    const req = Object.assign(
      new Request("https://duypham.me/cv/", {
        headers: {
          "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) Safari/605.1.15",
        },
      }),
      { cf: { country: "VN", city: "Ho Chi Minh City" } },
    ) as CfRequest;

    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
    const res = await worker.fetch(req, { DB: db }, ctx);
    await Promise.all(tasks);

    expect(res.status).toBe(307);
    expect(res.headers.get("Location")).toBe("https://www.duypham.me/");
    expect(res.headers.get("Set-Cookie")).toContain("__cf_ref_hop=1");
    expect(res.headers.get("Set-Cookie")).toContain("Domain=.duypham.me");
    expect(prepare).toHaveBeenCalledOnce();

    // Immediate landing on "/" carrying the hop cookie should not fire a second notification
    const originFetch = vi.fn().mockResolvedValue(new Response("<html></html>", { status: 200 }));
    const followUpReq = new Request("https://www.duypham.me/", {
      headers: {
        "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) Safari/605.1.15",
        cookie: "__cf_ref_hop=1",
      },
    }) as CfRequest;
    await worker.fetch(followUpReq, { DB: db }, ctx, originFetch);
    expect(prepare).toHaveBeenCalledOnce();
    logSpy.mockRestore();
  });

  it("supports ?radar=off and ?radar=on self-visit ignore cookie", async () => {
    const offRes = await worker.fetch(new Request("https://www.duypham.me/?radar=off") as CfRequest);
    expect(offRes.status).toBe(302);
    expect(offRes.headers.get("Location")).toBe("https://www.duypham.me/");
    expect(offRes.headers.get("Set-Cookie")).toContain("__cf_radar_ignore=1");

    const onRes = await worker.fetch(new Request("https://www.duypham.me/labs?radar=on") as CfRequest);
    expect(onRes.status).toBe(302);
    expect(onRes.headers.get("Location")).toBe("https://www.duypham.me/labs");
    expect(onRes.headers.get("Set-Cookie")).toContain("Max-Age=0");

    // Request with __cf_radar_ignore=1 skips logging
    const originFetch = vi.fn().mockResolvedValue(new Response("<html></html>", { status: 200 }));
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
    const ignoredReq = new Request("https://www.duypham.me/", {
      headers: {
        "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) Safari/605.1.15",
        cookie: "__cf_radar_ignore=1",
      },
    }) as CfRequest;
    const res = await worker.fetch(ignoredReq, {}, undefined, originFetch);
    expect(res.status).toBe(200);
    expect(logSpy).not.toHaveBeenCalled();
    logSpy.mockRestore();
  });

  it("passes / and /resume.pdf through to origin while recording GET visits", async () => {
    const originFetch = vi.fn().mockResolvedValue(
      new Response("PDF_BYTES", {
        status: 200,
        headers: { "content-type": "application/pdf" },
      }),
    );

    const tasks: Promise<unknown>[] = [];
    const ctx: WorkerExecutionContext = {
      waitUntil: (promise) => tasks.push(promise),
    };

    const req = new Request("https://www.duypham.me/resume.pdf", {
      headers: { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130.0.0.0" },
    }) as CfRequest;

    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
    const res = await worker.fetch(req, {}, ctx, originFetch);
    await Promise.all(tasks);

    expect(res.status).toBe(200);
    expect(originFetch).toHaveBeenCalledOnce();
    expect(logSpy).toHaveBeenCalledOnce();
    expect(JSON.parse(logSpy.mock.calls[0][0] as string)).toMatchObject({
      channel: "resume_pdf",
      path: "/resume.pdf",
      clientSummary: "Windows · Chrome",
      isBot: false,
    });
    logSpy.mockRestore();
  });

  it("protects /__radar with Zero-Trust Email OTP and blocks unauthorized emails or API calls", async () => {
    const sentEmails: unknown[] = [];
    let storedOtp: {
      id: number;
      code_hash: string;
      ip: string | null;
      attempts: number;
      expires_at: string;
      created_at: string;
    } | null = null;
    let storedSessionHash: string | null = null;

    const db: D1DatabaseLike = {
      prepare: (query: string) => ({
        bind: (...values: readonly unknown[]) => ({
          run: async () => {
            if (query.startsWith("INSERT INTO radar_otps")) {
              storedOtp = {
                id: 1,
                code_hash: values[0] as string,
                ip: (values[1] as string | null) ?? null,
                attempts: 0,
                expires_at: values[2] as string,
                created_at: values[3] as string,
              };
            } else if (query.startsWith("UPDATE radar_otps SET attempts")) {
              if (storedOtp) storedOtp.attempts = values[0] as number;
            } else if (query.startsWith("DELETE FROM radar_otps") && !query.includes("expires_at <=")) {
              storedOtp = null;
            } else if (query.startsWith("INSERT INTO radar_sessions")) {
              storedSessionHash = values[0] as string;
            }
            return {};
          },
          first: async <T>() => {
            if (query.includes("FROM radar_sessions") && values[0] === storedSessionHash) {
              return { email: "phamanhduy.sg@gmail.com" } as unknown as T;
            }
            if (query.includes("SELECT created_at FROM radar_otps") && storedOtp) {
              return { created_at: storedOtp.created_at } as unknown as T;
            }
            if (query.includes("SELECT id, code_hash, ip, attempts FROM radar_otps") && storedOtp) {
              return storedOtp as unknown as T;
            }
            return null;
          },
          all: async <T>() => ({
            results: query.includes("FROM referral_hits")
              ? ([
                  {
                    id: 10,
                    visitor_id: "#A4F91C",
                    channel: "cv",
                    path: "/cv?from=grab",
                    country: "SG",
                    city: "Singapore",
                    region: "Central Singapore",
                    asn_org: "Singtel Fibre",
                    language: "en-SG",
                    referer: null,
                    user_agent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) Chrome/130.0.0.0",
                    is_bot: 0,
                    created_at: "2026-11-07T03:00:00.000Z",
                  },
                ] as unknown as readonly T[])
              : ([] as readonly T[]),
          }),
        }),
      }),
    };

    const env = {
      DB: db,
      EMAIL: {
        send: async (msg: unknown) => {
          sentEmails.push(msg);
        },
      },
    };

    // 1. Unauthenticated GET /__radar renders login screen, not dashboard
    const loginRes = await worker.fetch(new Request("https://www.duypham.me/__radar") as CfRequest, env);
    expect(loginRes.status).toBe(200);
    expect(loginRes.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
    const loginHtml = await loginRes.text();
    expect(loginHtml).toContain("ZERO TRUST OTP");
    expect(loginHtml).not.toContain("#A4F91C");

    // 2. Unauthenticated API call is rejected with 401
    const unauthApi = await worker.fetch(
      new Request("https://www.duypham.me/__radar/api/purge-bots", { method: "POST" }) as CfRequest,
      env,
    );
    expect(unauthApi.status).toBe(401);

    // 3. Unauthorized email is rejected with 403 and sends 0 emails
    const badOtpReq = await worker.fetch(
      new Request("https://www.duypham.me/__radar/auth/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "intruder@example.com" }),
      }) as CfRequest,
      env,
    );
    expect(badOtpReq.status).toBe(403);
    expect(sentEmails).toHaveLength(0);

    // 4. Authorized owner email (hello@duypham.me) triggers OTP email
    const goodOtpReq = await worker.fetch(
      new Request("https://www.duypham.me/__radar/auth/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json", "cf-connecting-ip": "203.0.113.10" },
        body: JSON.stringify({ email: "hello@duypham.me" }),
      }) as CfRequest,
      env,
    );
    expect(goodOtpReq.status).toBe(200);
    expect(sentEmails).toHaveLength(1);
    expect(storedOtp?.code_hash).toBeTruthy();

    // 4b. Immediate repeat OTP request within 60s cooldown is throttled with 429
    const rapidOtpReq = await worker.fetch(
      new Request("https://www.duypham.me/__radar/auth/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json", "cf-connecting-ip": "203.0.113.10" },
        body: JSON.stringify({ email: "hello@duypham.me" }),
      }) as CfRequest,
      env,
    );
    expect(rapidOtpReq.status).toBe(429);
    expect(sentEmails).toHaveLength(1);

    // Extract the 6-digit OTP from the sent raw MIME message
    const rawMime = JSON.stringify(sentEmails[0]);
    const codeMatch = rawMime.match(/Edge Radar OTP: ([0-9]{6})/);
    expect(codeMatch).not.toBeNull();
    const otpCode = codeMatch![1];

    // 5. Verify OTP -> receives HttpOnly session cookie
    const verifyRes = await worker.fetch(
      new Request("https://www.duypham.me/__radar/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json", "cf-connecting-ip": "203.0.113.10" },
        body: JSON.stringify({ code: otpCode }),
      }) as CfRequest,
      env,
    );
    expect(verifyRes.status).toBe(200);
    const setCookie = verifyRes.headers.get("Set-Cookie") ?? "";
    expect(setCookie).toContain("__cf_radar_session=");
    const sessionCookie = setCookie.split(";")[0];

    // 6. Authenticated GET /__radar renders live D1 telemetry
    const dashRes = await worker.fetch(
      new Request("https://www.duypham.me/__radar", {
        headers: { cookie: sessionCookie },
      }) as CfRequest,
      env,
    );
    expect(dashRes.status).toBe(200);
    const dashHtml = await dashRes.text();
    expect(dashHtml).toContain("#A4F91C");
    expect(dashHtml).toContain("Singtel Fibre");
    expect(dashHtml).toContain("/cv?from=grab");
  });

  it("locks and destroys OTP after 5 failed brute-force attempts or IP mismatch", async () => {
    const sentEmails: unknown[] = [];
    let storedOtp: {
      id: number;
      code_hash: string;
      ip: string | null;
      attempts: number;
      expires_at: string;
      created_at: string;
    } | null = null;

    const db: D1DatabaseLike = {
      prepare: (query: string) => ({
        bind: (...values: readonly unknown[]) => ({
          run: async () => {
            if (query.startsWith("INSERT INTO radar_otps")) {
              storedOtp = {
                id: 1,
                code_hash: values[0] as string,
                ip: (values[1] as string | null) ?? null,
                attempts: 0,
                expires_at: values[2] as string,
                created_at: values[3] as string,
              };
            } else if (query.startsWith("UPDATE radar_otps SET attempts")) {
              if (storedOtp) storedOtp.attempts = values[0] as number;
            } else if (query.startsWith("DELETE FROM radar_otps") && !query.includes("expires_at <=")) {
              storedOtp = null;
            }
            return {};
          },
          first: async <T>() => {
            if (query.includes("SELECT created_at FROM radar_otps") && storedOtp) {
              return { created_at: storedOtp.created_at } as unknown as T;
            }
            if (query.includes("SELECT id, code_hash, ip, attempts FROM radar_otps") && storedOtp) {
              return storedOtp as unknown as T;
            }
            return null;
          },
          all: async <T>() => ({ results: [] as readonly T[] }),
        }),
      }),
    };

    const env = {
      DB: db,
      EMAIL: {
        send: async (msg: unknown) => {
          sentEmails.push(msg);
        },
      },
    };

    await worker.fetch(
      new Request("https://www.duypham.me/__radar/auth/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json", "cf-connecting-ip": "203.0.113.10" },
        body: JSON.stringify({ email: "hello@duypham.me" }),
      }) as CfRequest,
      env,
    );

    const rawMime = JSON.stringify(sentEmails[0]);
    const validOtp = rawMime.match(/Edge Radar OTP: ([0-9]{6})/)![1];
    const wrongOtp = validOtp === "000000" ? "999999" : "000000";

    // Attempt 1: Valid OTP from a DIFFERENT IP is rejected with 401 (IP Pinning)
    const wrongIpRes = await worker.fetch(
      new Request("https://www.duypham.me/__radar/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json", "cf-connecting-ip": "198.51.100.77" },
        body: JSON.stringify({ code: validOtp }),
      }) as CfRequest,
      env,
    );
    expect(wrongIpRes.status).toBe(401);

    // Attempts 2, 3, 4: Wrong OTP from the original IP -> 401 with remaining count
    for (let i = 2; i <= 4; i++) {
      const res = await worker.fetch(
        new Request("https://www.duypham.me/__radar/auth/verify-otp", {
          method: "POST",
          headers: { "Content-Type": "application/json", "cf-connecting-ip": "203.0.113.10" },
          body: JSON.stringify({ code: wrongOtp }),
        }) as CfRequest,
        env,
      );
      expect(res.status).toBe(401);
    }

    // Attempt 5: 5th failed attempt locks & destroys the OTP with HTTP 429
    const fifthRes = await worker.fetch(
      new Request("https://www.duypham.me/__radar/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json", "cf-connecting-ip": "203.0.113.10" },
        body: JSON.stringify({ code: wrongOtp }),
      }) as CfRequest,
      env,
    );
    expect(fifthRes.status).toBe(429);
    expect(storedOtp).toBeNull();

    // Attempt 6: Even submitting the real OTP now fails with 401 because the OTP was destroyed
    const afterLockRes = await worker.fetch(
      new Request("https://www.duypham.me/__radar/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json", "cf-connecting-ip": "203.0.113.10" },
        body: JSON.stringify({ code: validOtp }),
      }) as CfRequest,
      env,
    );
    expect(afterLockRes.status).toBe(401);
  });

  it("identifies duypham.cv hosts and resolves geo redirect targets", () => {
    expect(isCvHost("duypham.cv")).toBe(true);
    expect(isCvHost("WWW.DUYPHAM.CV")).toBe(true);
    expect(isCvHost("www.duypham.me")).toBe(false);

    expect(resolveCvGeoRedirectPath("VN")).toBe("/vn");
    expect(resolveCvGeoRedirectPath("vn")).toBe("/vn");
    expect(resolveCvGeoRedirectPath(null)).toBe("/vn");
    expect(resolveCvGeoRedirectPath(undefined)).toBe("/vn");
    expect(resolveCvGeoRedirectPath("US")).toBe("/remote");
    expect(resolveCvGeoRedirectPath("SG")).toBe("/remote");
    expect(resolveCvGeoRedirectPath("DE")).toBe("/remote");
  });

  it("redirects www.duypham.cv to apex with 308 and geo-routes duypham.cv root with 302", async () => {
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});

    const wwwRes = await worker.fetch(new Request("https://www.duypham.cv/remote?from=li") as CfRequest);
    expect(wwwRes.status).toBe(308);
    expect(wwwRes.headers.get("Location")).toBe("https://duypham.cv/remote?from=li");
    expect(wwwRes.headers.get("Cache-Control")).toBe("public, max-age=3600");

    const vnRootRes = await worker.fetch(
      Object.assign(new Request("https://duypham.cv/"), { cf: { country: "VN" } }) as CfRequest,
    );
    expect(vnRootRes.status).toBe(302);
    expect(vnRootRes.headers.get("Location")).toBe("https://duypham.cv/vn");
    expect(vnRootRes.headers.get("Cache-Control")).toContain("no-store");
    expect(vnRootRes.headers.get("Vary")).toBe("CF-IPCountry");

    const usRootRes = await worker.fetch(
      Object.assign(new Request("https://duypham.cv/?from=yc"), { cf: { country: "US" } }) as CfRequest,
    );
    expect(usRootRes.status).toBe(302);
    expect(usRootRes.headers.get("Location")).toBe("https://duypham.cv/remote?from=yc");

    const missingGeoRes = await worker.fetch(new Request("https://duypham.cv/") as CfRequest);
    expect(missingGeoRes.status).toBe(302);
    expect(missingGeoRes.headers.get("Location")).toBe("https://duypham.cv/vn");

    expect(logSpy).not.toHaveBeenCalled();
    logSpy.mockRestore();
  });

  it("proxies duypham.cv/vn and /remote PDFs with custom filenames and logs trackedPath", async () => {
    const tasks: Promise<unknown>[] = [];
    const ctx: WorkerExecutionContext = { waitUntil: (p) => tasks.push(p) };
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});

    const originFetch = vi.fn().mockImplementation(async (req: Request) => {
      expect(req.headers.get("x-cv-proxy")).toBe("duypham.cv");
      return new Response("PDF_BYTES", {
        status: 200,
        headers: {
          "content-type": "application/pdf",
          "content-length": "9",
          etag: '"v1"',
        },
      });
    });

    const vnRes = await worker.fetch(
      new Request("https://duypham.cv/VN/?from=topcv", {
        headers: { "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) Chrome/130.0.0.0" },
      }) as CfRequest,
      {},
      ctx,
      originFetch,
    );
    expect(vnRes.status).toBe(200);
    expect(vnRes.headers.get("Content-Disposition")).toBe('inline; filename="Duy-Pham-Product-Manager-CV.pdf"');
    expect(vnRes.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
    expect(await vnRes.text()).toBe("PDF_BYTES");
    expect(originFetch.mock.calls[0][0].url).toBe("https://www.duypham.me/resume.pdf");

    const remoteRes = await worker.fetch(
      new Request("https://duypham.cv/remote", {
        headers: { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130.0.0.0" },
      }) as CfRequest,
      {},
      ctx,
      originFetch,
    );
    expect(remoteRes.status).toBe(200);
    expect(remoteRes.headers.get("Content-Disposition")).toBe(
      'inline; filename="Duy-Pham-Product-Manager-CV-Remote.pdf"',
    );
    expect(originFetch.mock.calls[1][0].url).toBe("https://www.duypham.me/resume-remote.pdf");

    await Promise.all(tasks);
    expect(logSpy).toHaveBeenCalledTimes(2);
    expect(JSON.parse(logSpy.mock.calls[0][0] as string)).toMatchObject({
      channel: "resume_pdf",
      path: "duypham.cv/vn",
      query: "?from=topcv",
    });
    expect(JSON.parse(logSpy.mock.calls[1][0] as string)).toMatchObject({
      channel: "resume_pdf",
      path: "duypham.cv/remote",
    });
    logSpy.mockRestore();
  });

  it("handles HEAD, 405, 502 upstream errors, proxy dedup, robots, favicon, unknown paths, and radar cookie on duypham.cv", async () => {
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});

    // HEAD /vn -> 200, null body, 0 logs
    const headOrigin = vi.fn().mockResolvedValue(
      new Response(null, { status: 200, headers: { "content-type": "application/pdf", "content-length": "123" } }),
    );
    const headRes = await worker.fetch(
      new Request("https://duypham.cv/vn", { method: "HEAD" }) as CfRequest,
      {},
      undefined,
      headOrigin,
    );
    expect(headRes.status).toBe(200);
    expect(headRes.body).toBeNull();
    expect(headRes.headers.get("Content-Length")).toBe("123");

    // POST /vn -> 405
    const postRes = await worker.fetch(new Request("https://duypham.cv/vn", { method: "POST" }) as CfRequest);
    expect(postRes.status).toBe(405);
    expect(postRes.headers.get("Allow")).toBe("GET, HEAD");

    // Upstream 500 -> 502 with Cache-Control: no-store
    const failOrigin = vi.fn().mockResolvedValue(new Response("err", { status: 500 }));
    const errRes = await worker.fetch(
      new Request("https://duypham.cv/vn") as CfRequest,
      {},
      undefined,
      failOrigin,
    );
    expect(errRes.status).toBe(502);
    expect(errRes.headers.get("Cache-Control")).toBe("no-store");

    // Cross-zone proxy dedup on duypham.me
    const meOrigin = vi.fn().mockResolvedValue(new Response("PDF", { status: 200 }));
    const dedupRes = await worker.fetch(
      new Request("https://www.duypham.me/resume.pdf", {
        headers: {
          "x-cv-proxy": "duypham.cv",
          "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) Chrome/130.0.0.0",
        },
      }) as CfRequest,
      {},
      undefined,
      meOrigin,
    );
    expect(dedupRes.status).toBe(200);

    // /robots.txt
    const robotsRes = await worker.fetch(new Request("https://duypham.cv/robots.txt") as CfRequest);
    expect(robotsRes.status).toBe(200);
    expect(await robotsRes.text()).toBe("User-agent: *\nDisallow: /\n");

    // /favicon.svg proxied from portfolio
    const favOrigin = vi.fn().mockResolvedValue(new Response("<svg/>", { status: 200 }));
    const favRes = await worker.fetch(
      new Request("https://duypham.cv/favicon.svg") as CfRequest,
      {},
      undefined,
      favOrigin,
    );
    expect(favRes.status).toBe(200);
    expect(favOrigin.mock.calls[0][0].url).toBe("https://www.duypham.me/favicon.svg");

    // /__radar and unknown paths redirect to https://duypham.cv/
    const radarRes = await worker.fetch(new Request("https://duypham.cv/__radar") as CfRequest);
    expect(radarRes.status).toBe(302);
    expect(radarRes.headers.get("Location")).toBe("https://duypham.cv/");

    const unknownRes = await worker.fetch(new Request("https://duypham.cv/unknown") as CfRequest);
    expect(unknownRes.status).toBe(302);
    expect(unknownRes.headers.get("Location")).toBe("https://duypham.cv/");

    // ?radar=off sets .duypham.cv cookie and skips logging on subsequent GET
    const offRes = await worker.fetch(new Request("https://duypham.cv/vn?radar=off") as CfRequest);
    expect(offRes.status).toBe(302);
    expect(offRes.headers.get("Location")).toBe("https://duypham.cv/vn");
    expect(offRes.headers.get("Set-Cookie")).toContain("__cf_radar_ignore=1");
    expect(offRes.headers.get("Set-Cookie")).toContain("Domain=.duypham.cv");

    const okOrigin = vi.fn().mockResolvedValue(new Response("PDF", { status: 200 }));
    const ignoredRes = await worker.fetch(
      new Request("https://duypham.cv/vn", {
        headers: {
          "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) Chrome/130.0.0.0",
          cookie: "__cf_radar_ignore=1",
        },
      }) as CfRequest,
      {},
      undefined,
      okOrigin,
    );
    expect(ignoredRes.status).toBe(200);

    expect(logSpy).not.toHaveBeenCalled();
    logSpy.mockRestore();
  });

  it("caches duypham.cv PDFs and favicons at the edge while preserving Radar logging on cache hits", async () => {
    const store = new Map<string, { status: number; headers: [string, string][]; body: ArrayBuffer }>();
    const edgeCache: EdgeCacheLike = {
      match: async (req) => {
        const entry = store.get(req.url);
        if (!entry) return undefined;
        return new Response(entry.body.slice(0), {
          status: entry.status,
          headers: new Headers(entry.headers),
        });
      },
      put: async (req, res) => {
        const body = await res.arrayBuffer();
        store.set(req.url, {
          status: res.status,
          headers: [...res.headers.entries()],
          body,
        });
      },
    };

    const tasks: Promise<unknown>[] = [];
    const ctx: WorkerExecutionContext = { waitUntil: (p) => tasks.push(p) };
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});

    const originFetch = vi.fn().mockImplementation(async (req: Request) => {
      if (req.url.endsWith("/resume.pdf")) {
        return new Response("PDF_VN_BYTES", {
          status: 200,
          headers: { "content-type": "application/pdf", "content-length": "12" },
        });
      }
      if (req.url.endsWith("/favicon.svg")) {
        return new Response("<svg>icon</svg>", {
          status: 200,
          headers: { "content-type": "image/svg+xml" },
        });
      }
      return new Response("err", { status: 500 });
    });

    const chromeHeaders = { "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) Chrome/130.0.0.0" };

    // 1. First GET /vn?from=a -> MISS, fetches upstream once, stores under canonical key, logs query ?from=a
    const res1 = await worker.fetch(
      new Request("https://duypham.cv/vn?from=a", { headers: chromeHeaders }) as CfRequest,
      {},
      ctx,
      originFetch,
      edgeCache,
    );
    await Promise.all(tasks.splice(0));
    expect(res1.status).toBe(200);
    expect(res1.headers.get("X-CV-Cache")).toBe("MISS");
    expect(await res1.text()).toBe("PDF_VN_BYTES");
    expect(originFetch).toHaveBeenCalledTimes(1);
    expect(store.has("https://duypham.cv/vn")).toBe(true);

    // 2. Second GET /VN/?from=b -> HIT, skips upstream, STILL logs query ?from=b
    const res2 = await worker.fetch(
      new Request("https://duypham.cv/VN/?from=b", { headers: chromeHeaders }) as CfRequest,
      {},
      ctx,
      originFetch,
      edgeCache,
    );
    await Promise.all(tasks.splice(0));
    expect(res2.status).toBe(200);
    expect(res2.headers.get("X-CV-Cache")).toBe("HIT");
    expect(res2.headers.get("Content-Disposition")).toBe('inline; filename="Duy-Pham-Product-Manager-CV.pdf"');
    expect(await res2.text()).toBe("PDF_VN_BYTES");
    expect(originFetch).toHaveBeenCalledTimes(1);

    // 3. HEAD /vn -> HIT, null body, 0 extra originFetch, 0 extra logs
    const headRes = await worker.fetch(
      new Request("https://duypham.cv/vn", { method: "HEAD", headers: chromeHeaders }) as CfRequest,
      {},
      ctx,
      originFetch,
      edgeCache,
    );
    await Promise.all(tasks.splice(0));
    expect(headRes.status).toBe(200);
    expect(headRes.headers.get("X-CV-Cache")).toBe("HIT");
    expect(headRes.body).toBeNull();
    expect(originFetch).toHaveBeenCalledTimes(1);

    // 4. Upstream 500 on /remote -> 502 and does not populate edgeCache
    const failRes = await worker.fetch(
      new Request("https://duypham.cv/remote", { headers: chromeHeaders }) as CfRequest,
      {},
      ctx,
      originFetch,
      edgeCache,
    );
    await Promise.all(tasks.splice(0));
    expect(failRes.status).toBe(502);
    expect(store.has("https://duypham.cv/remote")).toBe(false);
    expect(originFetch).toHaveBeenCalledTimes(2);

    // 5. GET /favicon.svg caches on first call and hits cache on second call
    const fav1 = await worker.fetch(
      new Request("https://duypham.cv/favicon.svg") as CfRequest,
      {},
      ctx,
      originFetch,
      edgeCache,
    );
    await Promise.all(tasks.splice(0));
    expect(fav1.status).toBe(200);
    expect(await fav1.text()).toBe("<svg>icon</svg>");
    expect(originFetch).toHaveBeenCalledTimes(3);

    const fav2 = await worker.fetch(
      new Request("https://duypham.cv/favicon.svg") as CfRequest,
      {},
      ctx,
      originFetch,
      edgeCache,
    );
    await Promise.all(tasks.splice(0));
    expect(fav2.status).toBe(200);
    expect(await fav2.text()).toBe("<svg>icon</svg>");
    expect(originFetch).toHaveBeenCalledTimes(3);

    // Exactly 2 Radar logs from the 2 human GET /vn hits
    expect(logSpy).toHaveBeenCalledTimes(2);
    expect(JSON.parse(logSpy.mock.calls[0][0] as string)).toMatchObject({ path: "duypham.cv/vn", query: "?from=a" });
    expect(JSON.parse(logSpy.mock.calls[1][0] as string)).toMatchObject({ path: "duypham.cv/vn", query: "?from=b" });
    logSpy.mockRestore();
  });
});
