import { personal } from "../../src/data/personal";
import { experiences } from "../../src/data/experiences";
import {
  resume,
  resumeVariants,
  type ResumeBuild,
  type ResumeLink,
  type ResumeSkillLine,
  type ResumeVariant,
} from "../../src/data/resume";

export interface ResumeRoleView {
  readonly jobTitle: string;
  readonly companyName: string;
  /** "Aug 2024 - Dec 2026" */
  readonly dates: string;
  readonly scope?: string;
  readonly context?: string;
  readonly bullets: readonly string[];
}

export interface ResumeData {
  readonly name: string;
  readonly titleLine: string;
  readonly locationLine: string;
  readonly links: readonly ResumeLink[];
  readonly summary: string;
  readonly roles: readonly ResumeRoleView[];
  readonly builds: readonly ResumeBuild[];
  readonly skillLines: readonly ResumeSkillLine[];
  readonly education: string;
}

/** Joins variant-specific resume copy (resume.ts) with core facts (personal.ts, experiences.ts). */
export function transform(variant: ResumeVariant = "default"): ResumeData {
  if (resume.roles.length !== experiences.length) {
    throw new Error(
      `resume.ts has ${resume.roles.length} roles but experiences.ts has ${experiences.length}`,
    );
  }

  const variantCopy = resumeVariants[variant];

  // Unified flat "Job Title | Company" blocks for deterministic Workday/Greenhouse/Ashby parsing.
  const roles: ResumeRoleView[] = experiences.map((exp, i) => ({
    jobTitle: exp.jobTitle,
    companyName: exp.companyName,
    dates: `${exp.startDate} - ${exp.endDate ?? "Present"}`,
    scope: resume.roles[i].scope,
    context: resume.roles[i].context,
    bullets: resume.roles[i].bullets,
  }));

  return {
    name: personal.fullName,
    titleLine: resume.titleLine,
    locationLine: variantCopy.locationLine,
    links: resume.links,
    summary: variantCopy.summary,
    roles,
    builds: resume.builds,
    skillLines: resume.skillLines,
    education: resume.education,
  };
}
