import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { personal } from "../../src/data/personal";
import { experiences } from "../../src/data/experiences";
import { skillGroups } from "../../src/data/skills";
import { certifications } from "../../src/data/certifications";
import { labs, featured, featuredLabs } from "../../src/data/labs";
import { caseStudies } from "../../src/data/caseStudies";
import { resume, resumeVariants } from "../../src/data/resume";

describe("personal data", () => {
  it("has correct name and title", () => {
    expect(personal.fullName).toBe("Duy Pham");
    expect(personal.title).toBe("Product Manager");
  });

  it("has a positioning line highlighting 5+ years and multi-region fintech/AI delivery", () => {
    expect(personal.positioning).toContain("5+ years across fintech and B2B SaaS");
    expect(personal.positioning).toContain("digital mortgage (KPR)");
    expect(personal.positioning).toContain("Saudi Arabia");
  });

  it("has clean location, languages and neutral education without visa-sponsorship or non-degree knockouts", () => {
    expect(personal.location).toBe("Ho Chi Minh City, Vietnam · Hybrid (VN/SEA) & Remote (APAC / Global EOR)");
    expect(personal.location).not.toMatch(/Visa Sponsorship/i);
    expect(personal.languages.join(" · ")).toBe("Vietnamese (Native) · English (Professional working)");
    expect(personal.education).toBe("Ton Duc Thang University · Undergraduate Coursework in Software Engineering");
    expect(personal.education).not.toMatch(/non-degree/i);
  });

  it("has an About opener and 3 how-I-work lines", () => {
    expect(personal.about.opener.length).toBeGreaterThan(20);
    expect(personal.about.howIWork).toHaveLength(3);
    personal.about.howIWork.forEach((line) => {
      expect(line.title.length).toBeGreaterThan(0);
      expect(line.body.length).toBeGreaterThan(20);
    });
  });

  it("has contact info", () => {
    expect(personal.contact.email).toBe("phamanhduy.sg@gmail.com");
    expect(personal.contact.phone).toMatch(/^\+84/);
    expect(personal.contact.location).toContain("Ho Chi Minh");
  });

  it("has 4 social links", () => {
    expect(personal.socials).toHaveLength(4);
    const titles = personal.socials.map((s) => s.title);
    expect(titles).toContain("LinkedIn");
    expect(titles).toContain("GitHub");
    expect(titles).toContain("Telegram");
    expect(titles).toContain("Zalo");
  });

  it("social URLs are valid", () => {
    personal.socials.forEach((social) => {
      expect(social.url).toMatch(/^https:\/\//);
    });
  });

  it("points to both VN/SEA and Remote EOR resume URLs on duypham.cv", () => {
    expect(personal.resumeUrl).toBe("https://duypham.cv/vn");
    expect(personal.remoteResumeUrl).toBe("https://duypham.cv/remote");
  });
});

describe("experiences data", () => {
  it("has 3 experiences", () => {
    expect(experiences).toHaveLength(3);
  });

  it("PM Ringkas is first and ended Dec 2026", () => {
    expect(experiences[0].companyName).toContain("Ringkas");
    expect(experiences[0].startDate).toBe("Aug 2024");
    expect(experiences[0].endDate).toBe("Dec 2026");
    expect(experiences[0].jobTitle).toBe("Product Manager");
  });

  it("SWE Ringkas is second (prior internal role)", () => {
    expect(experiences[1].companyName).toContain("Ringkas");
    expect(experiences[1].endDate).toBe("Jul 2024");
    expect(experiences[1].jobTitle).toBe("Software Engineer");
  });

  it("Bizzi is third (earliest role)", () => {
    expect(experiences[2].companyName).toContain("Bizzi");
    expect(experiences[2].endDate).toBe("Aug 2022");
    expect(experiences[2].jobTitle).toBe("Software Engineer");
  });

  it("every role has a short company name", () => {
    expect(experiences.map((exp) => exp.shortCompany)).toEqual(["Ringkas", "Ringkas", "Bizzi Vietnam"]);
  });

  it("domain is set for PM and Bizzi only", () => {
    expect(experiences[0].domain).toBe("Digital mortgage (KPR) fintech · Indonesia & Saudi Arabia");
    expect(experiences[1].domain).toBeUndefined();
    expect(experiences[2].domain).toBe("B2B SaaS / invoice automation");
  });

  it("PM role has scope; the Ringkas company header replaces the same-team tag", () => {
    expect(experiences[0].scope).toContain("Reported to the Head of Product");
    expect(experiences[0].tag).toBeUndefined();
  });

  it("each experience has description bullets", () => {
    experiences.forEach((exp) => {
      expect(exp.description.length).toBeGreaterThan(0);
      exp.description.forEach((bullet) => {
        expect(bullet.length).toBeGreaterThan(10);
      });
    });
  });

  it("each experience has a valid company URL", () => {
    experiences.forEach((exp) => {
      expect(exp.companyUrl).toMatch(/^https:\/\//);
    });
  });
});

describe("skills data", () => {
  it("has 3 skill groups with Product first", () => {
    expect(skillGroups.map((g) => g.category)).toEqual(["Product", "Technical depth", "Engineering background"]);
  });

  it("Product leads with 4 primary skills, each with a story line", () => {
    const product = skillGroups[0];
    expect(product.skills).toHaveLength(4);
    product.skills.forEach((skill) => {
      expect(skill.primary).toBe(true);
      expect(skill.story?.length ?? 0).toBeGreaterThan(10);
    });
    expect(product.skills.map((s) => s.title)).toContain("Support-led discovery");
    expect(product.subgroups?.[0].skills.map((s) => s.title)).toEqual([
      "PRD Writing",
      "User Stories & Acceptance Criteria",
      "Workflow Prototyping",
      "UAT Governance",
      "Stakeholder Management",
      "Compliance & Risk Coordination",
    ]);
  });

  it("Technical depth synchronizes REST/GraphQL APIs, Prompt Governance, and Tools", () => {
    const techTitles = skillGroups[1].skills.map((s) => s.title);
    expect(techTitles).toContain("API Specs & Integration (REST, GraphQL)");
    expect(techTitles).toContain("Prompt Governance & Spend Caps");
    const tools = skillGroups[1].subgroups?.find((sub) => sub.heading === "Tools");
    expect(tools?.skills.map((s) => s.title)).toEqual(["Figma", "Postman", "Notion", "Claude Code"]);
  });

  it("drops GitLab, GitHub and Golang standalone chips", () => {
    const titles = skillGroups.flatMap((g) => [...g.skills, ...(g.subgroups ?? []).flatMap((s) => s.skills)]).map(
      (s) => s.title,
    );
    ["GitLab", "GitHub", "Golang"].forEach((dropped) => expect(titles).not.toContain(dropped));
  });
});

describe("case studies data", () => {
  it("has 2 case studies with TL;DR and inline diagram identifiers", () => {
    expect(caseStudies).toHaveLength(2);
    expect(caseStudies[0].kicker).toContain("OCR");
    expect(caseStudies[0].diagram).toBe("ocr-pipeline");
    expect(caseStudies[0].tldr).toHaveLength(3);
    expect(caseStudies[1].kicker).toContain("Pillar");
    expect(caseStudies[1].diagram).toBe("pillar-governance");
    expect(caseStudies[1].tldr).toHaveLength(3);
  });

  it("case 02 (Pillar, version B) shows the decision with its options", () => {
    const pillar = caseStudies[1];
    expect(pillar.title).toBe("Why partners can't rewrite the AI agents they run");
    const options = pillar.rows.find((r) => r.label === "Options")?.options ?? [];
    expect(options).toHaveLength(2);
    expect(options.find((o) => o.chosen)?.key).toBe("2");
    const decision = pillar.rows.find((r) => r.label === "Decision")?.paragraphs.join(" ") ?? "";
    expect(decision).toContain("I recommended option 2");
    expect(decision).toContain("in return");
    expect(decision).toContain("Ringkas's review");
    expect(decision).not.toContain("privacy layer");
    const outcome = pillar.rows.find((r) => r.label === "Outcome")?.paragraphs.join(" ") ?? "";
    expect(outcome).toContain("uses it in enterprise tenders");
    const all = pillar.rows.flatMap((r) => [...r.paragraphs, ...(r.options ?? []).map((o) => o.text)]).join(" ");
    expect(all).not.toContain("bids");
  });
});

describe("certifications data", () => {
  it("has 7 certifications", () => {
    expect(certifications).toHaveLength(7);
  });

  it("each cert has required fields", () => {
    certifications.forEach((cert) => {
      expect(cert.name.length).toBeGreaterThan(0);
      expect(cert.shortName.length).toBeGreaterThan(0);
      expect(cert.organization.length).toBeGreaterThan(0);
      expect(cert.date).toMatch(/\w+ \d{4}/);
      expect(cert.credentialUrl).toMatch(/^https:\/\//);
    });
  });

  it("uses short names for aria-labels", () => {
    expect(certifications.find((c) => c.name.includes("Claude 101"))?.shortName).toBe("Claude 101");
  });

  it("no Basic-level certs remain", () => {
    certifications.forEach((cert) => {
      expect(cert.name).not.toMatch(/\(Basic\)/);
    });
  });
});

describe("labs data", () => {
  it("has 8 labs including Haven and WattFlow", () => {
    expect(labs.length).toBe(8);
  });

  it("has unique slugs", () => {
    const slugs = labs.map((lab) => lab.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("has at least one live project", () => {
    expect(labs.some((lab) => lab.status === "Live")).toBe(true);
  });

  it("uses valid project links when provided", () => {
    labs.forEach((lab) => {
      if (lab.liveUrl) expect(lab.liveUrl).toMatch(/^https:\/\//);
      if (lab.githubUrl) expect(lab.githubUrl).toMatch(/^https:\/\//);
      expect(lab.tags.length).toBeGreaterThan(0);
      expect(lab.description.length).toBeGreaterThan(20);
    });
  });

  it("describes Easel as menstrual-cycle tracking", () => {
    expect(labs.find((lab) => lab.slug === "easel")?.description).toContain("menstrual-cycle");
  });

  it("features 3 valid slugs in order with product focus copy", () => {
    expect(featured).toEqual(["where-money-sleeps", "haven", "evoyage"]);
    expect(featuredLabs.map((lab) => lab.slug)).toEqual(featured);
    expect(labs.slice(0, 3).map((lab) => lab.slug)).toEqual(featured);
    featuredLabs.forEach((lab) => expect(lab.focus?.length ?? 0).toBeGreaterThan(20));
  });
});

describe("resume copy", () => {
  const fixture = readFileSync(resolve(__dirname, "../fixtures/resume-body.txt"), "utf8");

  it("has one copy block per role", () => {
    expect(resume.roles).toHaveLength(experiences.length);
  });

  it("omits granular internal counts, eKYC OCR mislabeling, Associate title, and local SPR acronym across web and PDF", () => {
    const combined = [
      personal.title,
      personal.positioning,
      personal.location,
      personal.education,
      personal.about.opener,
      ...personal.about.howIWork.map((h) => `${h.title} ${h.body}`),
      ...caseStudies.flatMap((cs) => [
        cs.kicker,
        cs.tagline,
        ...cs.tldr.map((t) => `${t.label} ${t.value}`),
        ...cs.rows.flatMap((r) => [...r.paragraphs, r.side?.body ?? ""]),
      ]),
      ...experiences.flatMap((exp) => [exp.jobTitle, exp.scope ?? "", ...exp.description]),
      resume.titleLine,
      resumeVariants.default.locationLine,
      resumeVariants.default.summary,
      resumeVariants.remote.locationLine,
      resumeVariants.remote.summary,
      ...resume.roles.flatMap((role) => [role.scope ?? "", ...role.bullets]),
      ...resume.builds.map((b) => `${b.name} ${b.urlLabel} ${b.summary}`),
      ...resume.skillLines.map((s) => `${s.label}: ${s.text}`),
    ].join("\n");
    expect(combined).not.toMatch(/\bAssociate\b/i);
    expect(combined).not.toMatch(/\beKYC\s+OCR\b/i);
    expect(combined).not.toMatch(/\bSPR\b/);
    expect(combined).not.toMatch(/~?30\s+(?:doc|spec)-vs-live/i);
    expect(combined).not.toMatch(/\b10\s+(?:operations|endpoints)\b/i);
    expect(combined).not.toMatch(/\b13\b/);
    expect(combined).not.toMatch(/\b55(?:-case)?\b/i);
    expect(combined).not.toMatch(/\bin\s+37\b/i);
    expect(combined).not.toMatch(/\b300\+\s*commits?\b/i);
    expect(combined).not.toMatch(/Visa Sponsorship/i);
    expect(combined).not.toMatch(/non-degree/i);
  });

  it("every default resume line appears verbatim (sans markdown bold) in the approved resume text", () => {
    const stripBold = (text: string): string => text.replace(/\*\*/g, "");
    const lines = [
      resume.titleLine,
      resume.locationLine,
      resume.summary,
      ...resume.links.map((link) => link.label),
      ...resume.roles.flatMap((role) => [
        ...(role.scope ? [`Scope: ${role.scope}`] : []),
        ...(role.context ? [role.context] : []),
        ...role.bullets.map(stripBold),
      ]),
      ...resume.builds.map((build) => `${build.name} (${build.urlLabel}): ${stripBold(build.summary)}`),
      ...resume.skillLines.map((line) => `${line.label}: ${line.text}`),
      resume.education,
    ];
    lines.forEach((line) => expect(fixture).toContain(line));
  });
});
