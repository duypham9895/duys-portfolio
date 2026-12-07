import { writeFileSync } from "fs";
import { exec } from "child_process";
import { tmpdir } from "os";
import { join } from "path";
import type { ResumeVariant } from "../../src/data/resume";
import { transform } from "./transform";
import { renderTemplate } from "./template";

const arg = process.argv[2];
const variant: ResumeVariant = arg === "remote" ? "remote" : "default";
const PREVIEW_PATH = join(tmpdir(), `resume-preview-${variant}.html`);

writeFileSync(PREVIEW_PATH, renderTemplate(transform(variant)), "utf-8");

console.log(`Preview (${variant}) written to ${PREVIEW_PATH}`);
exec(`open "${PREVIEW_PATH}"`, (error) => {
  if (error) {
    console.log(`Open it manually: file://${PREVIEW_PATH}`);
  }
});
