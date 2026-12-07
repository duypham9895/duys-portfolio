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
      "Product Manager with 5+ years across fintech and B2B SaaS (3.5+ years backend & ML engineering before moving into Product at Ringkas in Aug 2024). Shipped B2B Generative AI agents, cross-border bank APIs, and digital mortgage lending products from PRD to production across Vietnam, Indonesia, and Saudi Arabia. Lifted ID-card OCR success from ~40% to ~89% while avoiding a second vendor.",
  },
  remote: {
    filename: "resume-remote.pdf",
    locationLine: "Ho Chi Minh City, Vietnam (UTC+7) · Remote (APAC / Global EOR)",
    summary:
      "Product Manager with 5+ years across fintech and B2B SaaS (3.5+ years backend & ML engineering before moving into Product at Ringkas in Aug 2024). Shipped async across Vietnam, Indonesia, and Saudi Arabia: B2B Generative AI agents, cross-border bank APIs, and digital mortgage products from PRD to production. Lifted ID-card OCR success from ~40% to ~89% without a new vendor.",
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
      context: "Digital Mortgage (KPR) Fintech · Indonesia & Saudi Arabia",
      bullets: [
        "**Pillar B2B AI Agent Platform (0-to-1):** Owned 0-to-1 product definition and **multi-tenant prompt guardrails** (locked base prompt/tools, scoped tenant overrides, draft-review upgrades) for Ringkas's B2B GenAI agent portal; live in enterprise tenders and initial client chat-widget SDK rollout.",
        "**AI Financial Assistant Rollout:** Took over mid-project to coordinate cross-team release readiness for an on-time Indonesian mortgage (KPR) assistant release; designed **3-phase feature-flagged rollout** with anonymous daily/global spend caps and tiered quotas to cap LLM costs and convert borrowers to sign up.",
        "**OCR Pipeline Root-Cause Fix:** Traced live error logs in parallel with vendor scoping; fixed auth and image-resizing regressions with Engineering to lift ID-card OCR success **~40% to ~89%**, keeping the existing vendor.",
        "**Saudi Bank API & Enterprise Compliance:** Co-owned cross-border Saudi bank CRM API specs and changelog with Head of Product, led partner **UAT sign-off** and lender document-resubmission PRDs, shipped borrower **PII masking**, and led cross-functional Indonesian e-wallet security review.",
        "**Support-Led Discovery & Ops Tooling:** Root-caused incidents via **SQL analytics**, prioritized fixes with Engineering, and shipped Ops/CS PRDs (Advanced Filter, multi-org switch, real-time KYC and bank-failure alerts).",
      ],
    },
    {
      bullets: [
        "**Core Ringkas CRM Rebuild:** Built core modules in **Node.js/GraphQL and React**: the bank submission form and an async **eKYC pipeline** that triggers credit checks automatically.",
        "**Contract Signing & Bank Decisions:** Rebuilt the bank decision page and resolved contract-signing (akad) defects before the April 2023 release; built the contract confirmation API in 2024.",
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
      name: "Haven & EVoyage",
      urlLabel: "duypham.me/labs",
      href: "https://www.duypham.me/labs",
      summary:
        "Verified charity tracker pairing AI context summaries with Cloudflare D1 (Haven) and Vietnam EV route/charging planner (EVoyage), built and shipped with **Claude Code**.",
    },
  ],
  skillLines: [
    {
      label: "Product",
      text: "PRD Writing, User Stories, Acceptance Criteria, Backlog Prioritization, Staged Rollouts, UAT Governance, Support-led Discovery, Stakeholder Management, Compliance & Risk",
    },
    {
      label: "AI, APIs & Data",
      text: "Generative AI (LLM Agents, Prompt Governance, Guardrails, Spend Caps), REST & GraphQL API Specs, SQL Analytics, OCR, Postman, Figma, Notion, Claude Code",
    },
    {
      label: "Domain & Stack",
      text: "Fintech, Digital Lending, Multi-tenant B2B SaaS, eKYC, Cloudflare D1, SAP/Oracle, Python, TypeScript, Node.js, React, PostgreSQL, AWS",
    },
    {
      label: "Languages",
      text: "Vietnamese (Native), English (Professional working)",
    },
  ],
  education: personal.education,
};
