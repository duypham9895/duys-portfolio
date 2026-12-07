import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import { resolve } from "path";
import { extractBodyText } from "../../scripts/resume/bodyText";
import { renderTemplate } from "../../scripts/resume/template";
import { transform } from "../../scripts/resume/transform";
import { assertOnePage, countPdfPages, renderPdf } from "../../scripts/resume/render";
import { personal } from "../../src/data/personal";
import { resumeVariants } from "../../src/data/resume";

const APPROVED_TEXT = readFileSync(resolve(__dirname, "../fixtures/resume-body.txt"), "utf8");

function normalise(text: string): string {
  return text.replace(/[ \t]+/g, " ").trim();
}

describe("resume template", () => {
  it("renders the approved default resume text with flat Role | Company headers", () => {
    const text = extractBodyText(renderTemplate(transform("default")));
    expect(normalise(text)).toBe(normalise(APPROVED_TEXT));
    expect(text).toContain("Product Manager | Ringkas (PT Ringkas Asia Technology) Aug 2024 - Dec 2026");
    expect(text).toContain("Software Engineer | Ringkas (PT Ringkas Asia Technology) Dec 2022 - Jul 2024");
    expect(text).toContain("Software Engineer | Bizzi Vietnam Oct 2020 - Aug 2022");
    expect(text).not.toContain("Visa Sponsorship");
    expect(text).not.toContain("non-degree");
    expect(text).not.toContain("Present");
  });

  it("renders the remote EOR resume variant with remote positioning", () => {
    const text = extractBodyText(renderTemplate(transform("remote")));
    expect(text).toContain(resumeVariants.remote.locationLine);
    expect(text).toContain(resumeVariants.remote.summary);
    expect(text).toContain("Selected Live Builds");
    expect(text).toContain("github.com/duypham9895");
    expect(text).not.toContain("Visa Sponsorship");
  });
});

describe("countPdfPages", () => {
  it("counts page objects and ignores the page tree", () => {
    const pdf = Buffer.from("<< /Type /Pages /Count 2 >> << /Type /Page >> << /Type/Page >>", "latin1");
    expect(countPdfPages(pdf)).toBe(2);
  });
});

describe("resume PDF guard", { timeout: 60000 }, () => {
  for (const variant of ["default", "remote"] as const) {
    it(`renders ${variant} resume as one tagged page with embedded fonts and clickable links`, async () => {
      const pdf = await renderPdf(renderTemplate(transform(variant)));
      expect(() => assertOnePage(pdf)).not.toThrow();
      const raw = pdf.toString("latin1");
      expect(raw).toContain("/StructTreeRoot");
      expect(raw).toContain("/S /H1");
      expect(raw).toContain("/S /H3");
      expect(raw).toContain("/FontFile2");
      expect(raw).toContain(`/URI (mailto:${personal.contact.email})`);
      expect(raw).toContain("/URI (https://www.duypham.me/cv)");
      expect(raw).toContain("/URI (https://github.com/duypham9895)");
    });
  }

  it("throws on an oversized resume", async () => {
    const data = transform("default");
    const oversized = renderTemplate({
      ...data,
      roles: [...data.roles, ...data.roles, ...data.roles],
    });
    const pdf = await renderPdf(oversized);
    expect(countPdfPages(pdf)).toBeGreaterThan(1);
    expect(() => assertOnePage(pdf)).toThrow(/1 page/);
  });
});
