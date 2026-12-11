import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { resume } from "../../src/data/resume";

// Short links printed on the CV and profiles. Once shared they must keep working,
// and they stay temporary so each visit reaches the edge and shows up in analytics.
// `{/}?` also accepts a retyped trailing slash.
const SHORT_LINKS = ["/in", "/cv", "/gh"];

describe("Referral short links", () => {
  const { redirects, headers } = JSON.parse(readFileSync("vercel.json", "utf-8"));

  it.each(SHORT_LINKS)("redirects %s to the home page, non-permanently", (path) => {
    expect(redirects).toContainEqual({ source: `${path}{/}?`, destination: "/", permanent: false });
  });

  it("sets edge Cache-Control headers on resume PDF files", () => {
    expect(headers).toContainEqual({
      source: "/resume(.*)\\.pdf",
      headers: [
        { key: "Cache-Control", value: "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400" },
      ],
    });
  });

  it("points the resume PDF's portfolio link at /cv", () => {
    expect(resume.links).toContainEqual({ label: "duypham.me", href: "https://www.duypham.me/cv" });
  });
});
