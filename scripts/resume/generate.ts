import { copyFileSync, existsSync, mkdirSync, rmSync, writeFileSync } from "fs";
import { join } from "path";
import { resumeVariants, type ResumeVariant } from "../../src/data/resume";
import { BANNED, findViolations, loadPrivateTerms } from "../../src/lib/contentRules";
import { extractBodyText } from "./bodyText";
import { assertOnePage, renderPdf } from "./render";
import { renderTemplate } from "./template";
import { transform } from "./transform";

const PUBLIC_DIR = join(process.cwd(), "public");
/** Identical copies of the default resume so links to the old light/dark files keep working. */
const LEGACY_PATHS = [join(PUBLIC_DIR, "resume-light.pdf"), join(PUBLIC_DIR, "resume-dark.pdf")];
const VARIANTS: readonly ResumeVariant[] = ["default", "remote"];

function assertCleanText(html: string): void {
  const privateTerms = loadPrivateTerms();
  const patterns = [...BANNED, ...(privateTerms ?? [])];
  const violations = findViolations(extractBodyText(html), patterns);
  if (violations.length > 0) {
    const list = violations.map((v) => `"${v.match}" (${v.source})`).join(", ");
    throw new Error(`Resume text contains banned content: ${list}`);
  }
}

async function generateVariant(variant: ResumeVariant): Promise<void> {
  const { filename } = resumeVariants[variant];
  const outPath = join(PUBLIC_DIR, filename);
  const overflowPath = join(PUBLIC_DIR, `resume.${variant}.overflow.pdf`);

  const html = renderTemplate(transform(variant));
  assertCleanText(html);

  const pdf = await renderPdf(html);
  try {
    assertOnePage(pdf);
  } catch (error) {
    writeFileSync(overflowPath, pdf);
    console.error(`Over-length render written to ${overflowPath}`);
    throw error;
  }

  writeFileSync(outPath, pdf);
  if (variant === "default") {
    LEGACY_PATHS.forEach((path) => copyFileSync(outPath, path));
  }
  rmSync(overflowPath, { force: true });
  console.log(`Resume PDF (${variant}, 1 page) generated at ${outPath}`);
}

async function generate(): Promise<void> {
  if (!existsSync(PUBLIC_DIR)) {
    mkdirSync(PUBLIC_DIR, { recursive: true });
  }
  for (const variant of VARIANTS) {
    await generateVariant(variant);
  }
}

generate().catch((error) => {
  console.error("Failed to generate resume PDF:", error);
  process.exit(1);
});
