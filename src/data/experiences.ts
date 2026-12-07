export interface Experience {
  readonly jobTitle: string;
  readonly companyName: string;
  /** Short name for the season strip and nav, e.g. "Ringkas". */
  readonly shortCompany: string;
  readonly companyUrl: string;
  readonly startDate: string;
  readonly endDate: string | null;
  /** Business domain shown after the dates, e.g. "B2B SaaS / invoice automation". */
  readonly domain?: string;
  readonly scope?: string;
  readonly tag?: string;
  /** Site bullets. `**text**` marks strong text; `[text](#id)` marks an in-page link. */
  readonly description: readonly string[];
}

export const experiences: readonly Experience[] = [
  {
    jobTitle: "Product Manager",
    companyName: "Ringkas (PT Ringkas Asia Technology)",
    shortCompany: "Ringkas",
    companyUrl: "https://ringkas.co.id",
    startDate: "Aug 2024",
    endDate: "Dec 2026",
    domain: "Digital mortgage (KPR) fintech · Indonesia & Saudi Arabia",
    scope:
      "Transitioned internally from Software Engineer · Owned platform, partner API, and AI features end to end across PRD, user stories, acceptance criteria, workflow prototyping, engineering delivery, and UAT · Worked directly with Design, QA, Engineering, and Data · Reported to the Head of Product",
    description: [
      "Owned 0-to-1 product definition and multi-tenant prompt-governance design (PRD to production) for **Pillar Portal**, the configuration layer of Ringkas's B2B Generative AI agent platform; powers product demos and enterprise tenders, with an embeddable chat-widget SDK rolling out to a first enterprise client ([case 02](#h-case2))",
      "Stepped in mid-project to coordinate cross-team release readiness for **Ringkas AI Financial Assistant** in Indonesia's mortgage (KPR) market: shipped an on-time production release and wrote the **3-phase feature-flagged rollout specs** with anonymous daily/global spend caps and higher signed-in quotas to control LLM spend and drive borrower sign-ups",
      "Halted a second-vendor OCR integration by tracing live production logs in parallel with vendor scoping: fixed auth errors and frontend/backend image-resizing regressions with Engineering to lift ID-card OCR success **~40% → ~89%**, keeping the existing vendor ([case 01](#h-case1))",
      "Co-owned **cross-border API integration specs** (payload reference and changelog) with the Head of Product for a Saudi bank partner integrating with Ringkas CRM through a housing-fund-compatible API; verified live endpoints against the spec, closed payload gaps, wrote the **document-resubmission PRD** for Saudi lenders, and led partner **UAT sign-off**",
      "Shipped platform privacy, data-integrity, and multi-tenant controls: masked **borrower PII** from lenders until application submission, enforced mandatory **property booking-letter issue date** validation across CRM, mobile app, and API uploads, built self-serve login-ID controls for company admins, and led the cross-functional security & compliance response for a major Indonesian e-wallet partner",
      "Owned production triage and **Support-led discovery**: root-caused incidents with hands-on SQL analytics, prioritized backlog fixes with Engineering, and turned recurring Ops/CS bottlenecks into shipped PRDs (Advanced Filter, multi-org switch, real-time Discord alerts on KYC or bank-submission failures)",
      "Built a vision-language model (VLM) OCR proof of concept with the AI team and benchmarked **87% lower unit cost** against **74% higher latency**; deprioritized for production after a company strategy shift",
    ],
  },
  {
    jobTitle: "Software Engineer",
    companyName: "Ringkas (PT Ringkas Asia Technology)",
    shortCompany: "Ringkas",
    companyUrl: "https://ringkas.co.id",
    startDate: "Dec 2022",
    endDate: "Jul 2024",
    description: [
      "Challenged PRDs with PM and Design as a Technical Solution Partner, and proposed changes to the commission data model that the team shipped",
      "Top contributor to the legacy loan CRM as engineering moved in-house (Dec 2022 to Jul 2023): borrower accounts, KYC with a consent check, and status mapping across user roles",
      "Rebuilt the bank decision page and fixed contract-signing (**akad**) bugs before the April 2023 release. Built the contract confirmation API in 2024",
      "Built core modules of the new platform, now **Ringkas CRM** (Node.js/GraphQL, React): the bank submission form and an async **eKYC** pipeline with dead-letter queues that starts the credit check automatically",
      "Covered the Data Analyst gap after the vendor handoff. Took over the data-lake ETL (May to Aug 2023), added partner-bank branch and staff tables, and fixed app-vs-report mismatches",
      "Tracked delivery between in-house and outsourced engineering teams during the platform migration and flagged timeline blockers early to leadership",
    ],
  },
  {
    jobTitle: "Software Engineer",
    companyName: "Bizzi Vietnam",
    shortCompany: "Bizzi Vietnam",
    companyUrl: "https://www.bizzi.vn/",
    startDate: "Oct 2020",
    endDate: "Aug 2022",
    domain: "B2B SaaS / invoice automation",
    description: [
      "Translated enterprise retail clients' business requirements into **SAP and Oracle** integration specs and maintained the production API contracts",
      "Trained and deployed production Computer Vision / Deep Learning OCR models for VAT invoice extraction (**YOLO, Faster R-CNN, CRNN, VietOCR**), from dataset curation through inference optimization",
      "Shipped an end-to-end serverless Purchase Order processing service (database, APIs, serverless) at **~75% unit-test coverage**, supporting **~30 partner templates**",
    ],
  },
] as const;
