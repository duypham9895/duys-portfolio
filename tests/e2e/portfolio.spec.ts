import { test, expect } from "@playwright/test";
import { expectNoBannedCopy } from "./contentScan";

test.describe("Portfolio page", () => {
  test("page loads without errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    expect(errors).toHaveLength(0);
  });

  test.describe("content", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto("/");
    });

    test("hero shows shipped proofs without VLM negative-latency pill or Visa Sponsorship knockout", async ({ page }) => {
      const h1 = page.locator(".hero h1");
      await expect(h1).toContainText("Duy Pham");
      await expect(h1).toContainText("Product Manager");
      await expect(h1).not.toContainText("Associate");
      await expect(page.locator(".hero .bib-name")).toHaveText("Duy Pham");
      await expect(page.locator(".navbar .nav-id small")).toHaveText("PM · AI & FINTECH");
      await expect(page.locator(".hero .proof")).not.toContainText("VLM POC");
      await expect(page.locator(".hero .proof")).toContainText("3-phase spend-capped release");
      await expect(page.locator(".hero .profile")).not.toContainText("Visa Sponsorship");
      await expect(page.locator("body")).not.toContainText("Visa Sponsorship");
    });

    test("renders no raster images while including inline SVG architecture diagrams in Case Studies", async ({ page }) => {
      await expect(page.locator("img")).toHaveCount(0);
      await expect(page.locator("#work .case-tldr")).toHaveCount(2);
      await expect(page.locator("#work .case-diagram svg")).toHaveCount(2);
    });

    test("places Shipped Builds right after Selected work and before Experience", async ({ page }) => {
      const ids = await page.locator("main > section").evaluateAll((els) => els.map((el) => el.id));
      expect(ids).toEqual(["work", "labs", "experience", "about", "skills", "certifications"]);
      await expect(page.locator("#labs h2")).toHaveText("Shipped Builds");
    });

    test("has Experience section with 3 roles, Dec 2026 end date, and no 2022 gap callout", async ({ page }) => {
      await expect(page.locator("#experience")).toBeVisible();
      const roles = page.locator("#experience .season h3");
      await expect(roles).toHaveCount(3);
      await expect(roles.first()).toContainText("Product Manager");
      await expect(roles.first()).not.toContainText("Associate");
      await expect(roles.nth(1)).toContainText("Software Engineer");
      await expect(roles.last()).toContainText("Software Engineer");
      await expect(page.locator("#experience .sec-kicker")).toContainText(
        "Oct 2020 – Dec 2026 · Roles listed newest first",
      );
      await expect(page.locator(".gap-co")).toHaveCount(0);
      await expect(page.locator(".gap-tip")).toHaveCount(0);
      await expect(page.locator(".m-break")).toHaveCount(0);
      await expect(page.locator("body")).not.toContainText("Base training");
      await expect(page.locator("body")).not.toContainText("Between roles");
    });

    test("desktop experience cards share company headers and identical full-width edges", async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      const groups = page.locator("#experience .co-group .co");
      await expect(groups).toHaveText(["Ringkas (PT Ringkas Asia Technology)", "Bizzi Vietnam"]);

      const boxes = await page.locator("#experience .season").evaluateAll((els) =>
        els.map((el) => {
          const r = el.getBoundingClientRect();
          return { left: r.left, right: r.right, width: r.width };
        }),
      );
      expect(boxes).toHaveLength(3);
      for (const box of boxes) {
        expect(Math.abs(box.left - boxes[0].left)).toBeLessThanOrEqual(1);
        expect(Math.abs(box.right - boxes[0].right)).toBeLessThanOrEqual(1);
        expect(Math.abs(box.width - boxes[0].width)).toBeLessThanOrEqual(1);
      }
    });

    test("career timeline strip runs oldest to newest ending at Dec 2026", async ({ page }) => {
      const names = page.locator(".strip-names span");
      await expect(names).toHaveText([
        "Bizzi Vietnam · Software Engineer",
        "Ringkas · Software Engineer",
        "Ringkas · Product Manager",
      ]);
      const track = await page
        .locator(".strip-track span")
        .evaluateAll((spans) => spans.map((span) => span.className));
      expect(track).toEqual(["seg-a", "seg-gap", "seg-b", "seg-c"]);
      await expect(page.locator(".strip-years span").last()).toHaveText("Dec 2026");
    });

    test("has About section", async ({ page }) => {
      await expect(page.locator("#about")).toBeVisible();
      await expect(page.locator("#about")).toContainText("Oct 2020 – Dec 2026");
    });

    test("has Skills section with Product first", async ({ page }) => {
      await expect(page.locator("#skills")).toBeVisible();
      await expect(page.locator("#skills h3").first()).toHaveText("Product");
      await expect(page.locator("#skills")).toContainText("Support-led discovery");
      await expect(page.locator("#skills")).toContainText("PRD Writing");
      await expect(page.locator("#skills")).toContainText("API Specs & Integration (REST, GraphQL)");
    });

    test("has Certifications section with curated default 3 and all 7 in DOM without non-degree", async ({ page }) => {
      await expect(page.locator(".hero .profile")).not.toContainText("Education");
      await expect(page.locator("#certifications")).toBeVisible();
      await expect(page.locator("#certifications a")).toHaveCount(7);
      const defaultItems = page.locator("#certifications > .grid > .patch > ol.palm li");
      await expect(defaultItems).toHaveCount(3);
      await expect(defaultItems.nth(0)).toContainText("Product Management: Foundations & Stakeholder Collaboration");
      await expect(defaultItems.nth(1)).toContainText("Neural Networks and Deep Learning");
      await expect(defaultItems.nth(2)).toContainText("React - The Complete Guide");
      await expect(page.locator("#certifications").getByText("Claude 101")).toBeHidden();
      await expect(page.locator("#certifications").getByText("Product Management: An Introduction")).toBeHidden();
      await expect(page.locator("#certifications .engline")).toContainText(
        "Ton Duc Thang University · Undergraduate Coursework in Software Engineering",
      );
      await expect(page.locator("body")).not.toContainText("non-degree");
    });

    test("social links use https and expose LinkedIn and GitHub directly", async ({ page }) => {
      const profiles = page.locator(".hero .bib-profiles a");
      await expect(profiles).toHaveCount(2);
      await expect(profiles.nth(0)).toContainText("LinkedIn");
      await expect(profiles.nth(0)).toBeVisible();
      await expect(profiles.nth(0)).toHaveAttribute("href", /^https:\/\/www\.linkedin\.com\//);
      await expect(profiles.nth(1)).toContainText("GitHub");
      await expect(profiles.nth(1)).toBeVisible();
      await expect(profiles.nth(1)).toHaveAttribute("href", /^https:\/\/github\.com\/duypham9895/);

      await expect(page.locator(".hero .more > summary")).toHaveText("Phone, Telegram & Zalo");
      const others = page.locator(".hero .more .socials a");
      await expect(others).toHaveText(["Telegram", "Zalo"]);
      for (const link of await others.all()) {
        await expect(link).toHaveAttribute("href", /^https:\/\//);
      }
    });

    test("resume buttons in hero and footer point to duypham.cv/vn and /remote while upstream PDFs stay live", async ({
      page,
      request,
    }) => {
      const vnSeaLinks = page.getByRole("link", { name: /^Resume · VN\/SEA \(PDF\)$/ });
      await expect(vnSeaLinks).toHaveCount(2);
      for (const link of await vnSeaLinks.all()) {
        await expect(link).toBeVisible();
        await expect(link).toHaveAttribute("href", "https://duypham.cv/vn");
        await expect(link).toHaveAttribute("target", "_blank");
        await expect(link).toHaveAttribute("rel", "noopener");
      }

      const remoteLinks = page.getByRole("link", { name: /^Resume · Remote\/EOR \(PDF\)$/ });
      await expect(remoteLinks).toHaveCount(2);
      for (const link of await remoteLinks.all()) {
        await expect(link).toBeVisible();
        await expect(link).toHaveAttribute("href", "https://duypham.cv/remote");
        await expect(link).toHaveAttribute("target", "_blank");
        await expect(link).toHaveAttribute("rel", "noopener");
      }

      for (const pdfPath of ["/resume.pdf", "/resume-remote.pdf"]) {
        const response = await request.get(pdfPath);
        expect(response.status()).toBe(200);
        expect(response.headers()["content-type"]).toContain("application/pdf");
      }
    });

    test("has contact email across hero and footer without stale email", async ({ page }) => {
      await expect(page.locator("footer")).toBeVisible();
      await expect(page.locator("footer")).toContainText("phamanhduy.sg@gmail.com");
      await expect(page.locator("footer a.mail")).toHaveAttribute("href", "mailto:phamanhduy.sg@gmail.com");
      await expect(page.locator(".hero .profile")).toContainText("phamanhduy.sg@gmail.com");
      await expect(page.locator(".hero .bib-actions a.btn-primary")).toHaveAttribute(
        "href",
        "mailto:phamanhduy.sg@gmail.com",
      );
      await expect(page.locator("body")).not.toContainText("hello@duypham.me");
    });

    test("has correct meta tags", async ({ page }) => {
      expect(await page.title()).toContain("Duy Pham");
      expect(await page.title()).toContain("Product Manager");
      expect(await page.title()).not.toContain("Associate");

      const description = await page.locator('meta[name="description"]').getAttribute("content");
      expect(description).toContain("Product Manager");
      expect(description).not.toContain("Associate");

      const ogTitle = await page.locator('meta[property="og:title"]').getAttribute("content");
      expect(ogTitle).toContain("Duy Pham");

      const ogAlt = await page.locator('meta[property="og:image:alt"]').getAttribute("content");
      expect(ogAlt).toContain("Duy Pham, Product Manager");
      expect(ogAlt).not.toContain("Associate");

      const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
      expect(canonical).toBe("https://www.duypham.me/");
    });

    test("has JSON-LD structured data", async ({ page }) => {
      const jsonLd = await page.locator('script[type="application/ld+json"]').textContent();
      const data = JSON.parse(jsonLd!);
      expect(data["@type"]).toBe("Person");
      expect(data.name).toBe("Duy Pham");
      expect(data.jobTitle).toBe("Product Manager");
    });

    test("has no banned or private copy", async ({ page }) => {
      await expectNoBannedCopy(page);
    });

    test("loads the Archivo and IBM Plex Mono faces", async ({ page }) => {
      const loaded = await page.evaluate(async () => {
        await document.fonts.ready;
        return [...document.fonts]
          .filter((face) => face.status === "loaded")
          .map((face) => face.family.replace(/["']/g, ""));
      });
      expect(loaded).toContain("Archivo");
      expect(loaded).toContain("IBM Plex Mono");
    });
  });
});

test.describe("Theme tokens", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test.describe("light", () => {
    test.use({ colorScheme: "light" });

    test("Kit Room colours", async ({ page }) => {
      await page.goto("/");
      await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
      await expect(page.locator("body")).toHaveCSS("background-color", "rgb(250, 250, 247)");
      await expect(page.locator("a.co").first()).toHaveCSS("color", "rgb(27, 57, 201)");
    });
  });

  test.describe("dark", () => {
    test.use({ colorScheme: "dark" });

    test("Night Stage colours", async ({ page }) => {
      await page.goto("/");
      await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
      await expect(page.locator("body")).toHaveCSS("background-color", "rgb(11, 17, 32)");
      await expect(page.locator("a.co").first()).toHaveCSS("color", "rgb(115, 147, 255)");
    });
  });
});

test.describe("Theme toggle", () => {
  test.use({ colorScheme: "light" });

  test("click flips data-theme, persists across reload and onto /labs", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    const html = page.locator("html");
    await expect(html).toHaveAttribute("data-theme", "light");

    const toggle = page.locator(".theme-toggle:visible").first();
    await expect(toggle).toHaveAttribute("aria-label", "Switch to dark theme");
    await toggle.click();
    await expect(html).toHaveAttribute("data-theme", "dark");
    await expect(toggle).toHaveAttribute("aria-label", "Switch to light theme");

    await page.reload();
    await expect(html).toHaveAttribute("data-theme", "dark");

    await page.goto("/labs");
    await expect(html).toHaveAttribute("data-theme", "dark");
  });
});

test.describe("Responsive layout", () => {
  test("desktop: hero and main visible without horizontal overflow", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    await expect(page.locator("header.hero")).toBeVisible();
    await expect(page.locator("main")).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);
  });

  test("mobile: strip hidden and no horizontal overflow at 390x844", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await expect(page.locator(".strip")).toBeHidden();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);
  });

  test("mobile: Menu opens and closes after picking a link", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await expect(page.locator(".hero h1")).toBeVisible();

    const menu = page.locator("details.menu");
    await menu.locator("summary").click();
    await expect(menu).toHaveAttribute("open", "");
    const skills = menu.getByRole("link", { name: "Skills" });
    await expect(skills).toBeVisible();

    await skills.click();
    await expect(menu).not.toHaveAttribute("open");
    await expect(page).toHaveURL(/#skills$/);
  });
});
