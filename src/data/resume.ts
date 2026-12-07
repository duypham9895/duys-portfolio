import { personal } from "./personal";

/**
 * Single-page ATS-optimized resume copy (with VN/SEA default and Remote EOR variants),
 * strictly synchronized with personal.ts, experiences.ts, labs.ts, and skills.ts.
 */

export type ResumeVariant = "default" | "remote";

export interface ResumeRole {
  readonly scope?: string;
  readonly context?: string;
  readonly bullets: readonly string[];
}

export interface ResumeBuild {
  readonly name: string;
  readonly urlLabel: string;
  readonly href: string;
  readonly summary: string;
}

export interface ResumeSkillLine {
  readonly label: string;
  readonly text: string;
}

export interface ResumeLink {
  readonly label: string;
  readonly href: string;
}

export interface ResumeVariantConfig {
  readonly filename: string;
  readonly locationLine: string;
  readonly summary: string;
}

export interface ResumeCopy {
  readonly titleLine: string;
  readonly locationLine: string;
  readonly links: readonly ResumeLink[];
  readonly summary: string;
  /** Same order as `experiences` (newest first). */
  readonly roles: readonly ResumeRole[];
  readonly builds: readonly ResumeBuild[];
  readonly skillLines: readonly ResumeSkillLine[];
  readonly education: string;
}

export const resumeVariants: Readonly<Record<ResumeVariant, ResumeVariantConfig>> = {
  default: {
    filename: "resume.pdf",
    locationLine: "Ho Chi Minh City, Vietnam · Open to Hybrid / SEA",
    summary:
      "Product Manager with 5+ years across fintech and B2B SaaS (3.5+ years backend & ML engineering before moving into Product at Ringkas in Aug 2024). Ships B2B Generative AI agents, cross-border bank APIs, and digital mortgage lending products from PRD to production across Vietnam, Indonesia, and Saudi Arabia. Lifted ID-card OCR success from ~40% to ~89% while avoiding a second vendor.",
  },
  remote: {
    filename: "resume-remote.pdf",
    locationLine: "Ho Chi Minh City, Vietnam (UTC+7) · Remote (APAC / Global EOR)",
    summary:
      "Product Manager with 5+ years across fintech and B2B SaaS (3.5+ years backend & ML engineering before moving into Product at Ringkas in Aug 2024). Experienced shipping async across Vietnam, Indonesia, and Saudi Arabia: B2B Generative AI agents, cross-border bank APIs, and digital mortgage products from PRD to production. Lifted ID-card OCR success from ~40% to ~89% without a new vendor.",
  },
};

export const resume: ResumeCopy = {
  titleLine: "Product Manager · AI, APIs & Fintech (Ex-Software Engineer)",
  locationLine: resumeVariants.default.locationLine,
  links: [
    { label: personal.contact.email, href: `mailto:${personal.contact.email}` },
    { label: "+84 963 769 049", href: "tel:+84963769049" },
    { label: "linkedin.com/in/phamanhduy", href: "https://www.linkedin.com/in/phamanhduy" },
    { label: "duypham.me", href: "https://www.duypham.me/cv" },
    { label: "github.com/duypham9895", href: "https://github.com/duypham9895" },
  ],
  summary: resumeVariants.default.summary,
  roles: [
    {
      bullets: [
        "**Pillar B2B AI Agent Platform (0-to-1):** Owned end-to-end requirements and prompt-governance design (locked base prompt and tools with scoped tenant instructions) for Ringkas's GenAI agent portal; powers enterprise tenders and an embeddable chat-widget SDK rolling out to a first client.",
        "**AI Financial Assistant Rollout:** Delivery PM from mid-project for an on-time Indonesian mortgage (KPR) assistant release; wrote **3-phase feature-flagged rollout specs** with anonymous daily/global spend caps and tiered quotas to control LLM bills and drive borrower sign-ups.",
        "**OCR Pipeline Root-Cause Fix:** Halted a second-vendor integration by tracing live error logs alongside vendor scoping; resolved auth and image-resizing regressions with Engineering to lift ID-card OCR success from **~40% to ~89%** and keep the existing vendor.",
        "**Saudi Bank API & Enterprise Compliance:** Co-owned housing-fund-compatible CRM API integration specs and changelog with Head of Product, led partner **UAT sign-off** and document-resubmission PRDs for Saudi lenders, shipped borrower **PII masking** + booking-date validation, and led an Indonesian e-wallet security review.",
        "**Support-Led Discovery & Ops Tooling:** Investigated production incidents via **SQL analytics** and prioritized fixes with Engineering; turned recurring Ops/CS bottlenecks into shipped PRDs (Advanced Filter, multi-org switch, real-time KYC and bank-failure alerts).",
      ],
    },
    {
      bullets: [
        "**Core Ringkas CRM Rebuild:** Built core modules in **Node.js/GraphQL and React**: the bank submission form and an async **eKYC pipeline** that triggers credit checks automatically.",
        "**Contract Signing & Bank Decisions:** Rebuilt the bank decision page and resolved contract-signing (akad) defects before the April 2023 release; built the akad confirmation API in 2024.",
        "**Product & Data Ownership:** Challenged PRDs with PM and Design; covered the Data Analyst gap during vendor handoff and took over the data-lake ETL.",
      ],
    },
    {
      context: "B2B SaaS · FinTech & Invoice Automation",
      bullets: [
        "**Enterprise ERP Integrations:** Translated retail client requirements into **SAP & Oracle** integration specs, maintained API contracts, and shipped a serverless Purchase Order service (**~75% test coverage, ~30 partner templates**).",
        "**Production Deep Learning OCR:** Trained and deployed Computer Vision OCR models for VAT invoice extraction (**YOLO, Faster R-CNN, CRNN, VietOCR**).",
      ],
    },
  ],
  builds: [
    {
      name: "Where Money Sleeps",
      urlLabel: "wheremoneysleeps.duyslab.icu",
      href: "https://wheremoneysleeps.duyslab.icu/",
      summary:
        "Interactive explainer tracing Vietnamese card payments through card schemes, interbank settlement, and double-entry bank ledgers (Cloudflare).",
    },
    {
      name: "PM Bench & EVoyage",
      urlLabel: "duypham.me/labs",
      href: "https://www.duypham.me/labs",
      summary:
        "Timed PM analytical drill app (React) and Vietnam EV route/charging planner (Next.js), product-managed and shipped with **Claude Code**.",
    },
  ],
  skillLines: [
    {
      label: "Product",
      text: "PRD Writing, User Stories, Acceptance Criteria, Backlog Prioritization, Staged Rollouts, UAT Governance, Support-led Discovery, Stakeholders",
    },
    {
      label: "AI, APIs & Data",
      text: "Generative AI (LLM Agents, Prompt Governance, Spend Caps), REST & GraphQL API Specs, SQL Analytics, OCR, Postman, Figma, Notion, Claude Code",
    },
    {
      label: "Domain & Stack",
      text: "Fintech, Digital Lending, eKYC, B2B SaaS, SAP/Oracle, Python, TypeScript, Node.js, React, PostgreSQL, AWS",
    },
    {
      label: "Languages",
      text: "Vietnamese (Native), English (Professional working)",
    },
  ],
  education: personal.education,
};
