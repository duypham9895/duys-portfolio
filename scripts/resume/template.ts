import type { ResumeBuild } from "../../src/data/resume";
import type { ResumeData, ResumeRoleView } from "./transform";

/**
 * Single-column ATS resume with flat Role | Company blocks, scannable bold anchors,
 * and clickable Selected Live Builds.
 */

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderInlineBold(text: string): string {
  return escapeHtml(text).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
}

const STYLE = `
  @page { size: A4; margin: 10.5mm 15mm; }
  :root {
    --ink: #111;
    --meta: #444;
    --accent: #111;
    --rule: #bbb;
  }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body {
    background: #fff;
    color: var(--ink);
    font-family: Arial, Helvetica, sans-serif;
    font-size: 9.5pt;
    line-height: 1.22;
    font-variant-ligatures: none;
    font-feature-settings: "liga" 0, "calt" 0;
    -webkit-font-smoothing: antialiased;
  }
  /* Screen preview only: show an A4 sheet. Print uses @page margins. */
  @media screen {
    body { background: #e9e9e9; padding: 24px 16px; }
    .page { background: #fff; max-width: 210mm; margin: 0 auto; padding: 10.5mm 15mm; box-shadow: 0 1px 4px rgba(0,0,0,.15); }
  }
  a { color: inherit; text-decoration: none; }
  p, ul, h1, h2, h3 { margin: 0; }
  strong { font-weight: 700; color: var(--ink); }

  .name { font-size: 18.5pt; font-weight: 700; line-height: 1.12; }
  .title { font-size: 10.2pt; font-weight: 600; margin-top: 2pt; }
  .meta { color: var(--meta); font-size: 9.3pt; margin-top: 1.5pt; }
  .meta-links { font-size: 9pt; white-space: nowrap; }

  h2 {
    font-size: 10.2pt;
    font-weight: 700;
    color: var(--accent);
    letter-spacing: 0;
    text-transform: none;
    border-bottom: 0.5pt solid var(--rule);
    padding-bottom: 1.5pt;
    margin: 6pt 0 2pt;
  }

  /* Title stays before dates in DOM order while flex pushes dates to the right
     margin; verified intact on one line via pdftotext -layout. */
  .role-line {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 8pt;
    font-size: 9.8pt;
    font-weight: 700;
  }
  .role { margin-top: 4.5pt; }
  .role:first-of-type { margin-top: 0; }
  .dates {
    font-weight: 400;
    font-size: 9.2pt;
    color: var(--meta);
    white-space: nowrap;
    flex-shrink: 0;
  }
  .context { font-size: 9.1pt; font-style: italic; color: var(--meta); margin-top: 1pt; }
  .scope { font-size: 9.1pt; font-style: italic; color: var(--meta); margin-top: 1pt; }

  /* Literal bullet glyph in the text layer, so parsers can split achievements. */
  ul { list-style: none; padding-left: 0; margin-top: 1.5pt; }
  li { padding-left: 10pt; text-indent: -10pt; margin-top: 1.2pt; }
  li::before { content: "\\2022"; display: inline-block; width: 10pt; text-indent: 0; }

  .builds a { text-decoration: underline; text-underline-offset: 1.5pt; text-decoration-color: var(--rule); }
  .skills p { margin-top: 1.5pt; }
  .skills p:first-child { margin-top: 0; }
  .label { font-weight: 700; }
`;

function renderRole(role: ResumeRoleView): string {
  const scope = role.scope ? `\n    <p class="scope">Scope: ${escapeHtml(role.scope)}</p>` : "";
  const context = role.context ? `\n    <div class="context">${escapeHtml(role.context)}</div>` : "";
  const bullets = role.bullets.map((b) => `      <li>${renderInlineBold(b)}</li>`).join("\n");
  const title = `${escapeHtml(role.jobTitle)} | ${escapeHtml(role.companyName)}`;
  return `  <div class="role">
    <h3 class="role-line"><span>${title}</span> <span class="dates">${escapeHtml(role.dates)}</span></h3>${scope}${context}
    <ul>
${bullets}
    </ul>
  </div>`;
}

function renderBuild(build: ResumeBuild): string {
  return `    <li><strong>${escapeHtml(build.name)}</strong> (<a href="${escapeHtml(build.href)}">${escapeHtml(build.urlLabel)}</a>): ${renderInlineBold(build.summary)}</li>`;
}

export function renderTemplate(data: ResumeData): string {
  const links = data.links
    .map((link) => `<a href="${escapeHtml(link.href)}">${escapeHtml(link.label)}</a>`)
    .join(" ·\n    ");
  const builds = data.builds.map(renderBuild).join("\n");
  const skills = data.skillLines
    .map((line) => `    <p><span class="label">${escapeHtml(line.label)}:</span> ${escapeHtml(line.text)}</p>`)
    .join("\n");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(data.name)} Resume</title>
<style>${STYLE}</style>
</head>
<body>
<div class="page">

  <h1 class="name">${escapeHtml(data.name)}</h1>
  <div class="title">${escapeHtml(data.titleLine)}</div>
  <div class="meta">${escapeHtml(data.locationLine)}</div>
  <div class="meta meta-links">
    ${links}
  </div>

  <h2>Summary</h2>
  <p>${escapeHtml(data.summary)}</p>

  <h2>Experience</h2>

${data.roles.map(renderRole).join("\n\n")}

  <h2>Selected Live Builds</h2>
  <ul class="builds">
${builds}
  </ul>

  <h2>Skills</h2>
  <div class="skills">
${skills}
  </div>

  <h2>Education</h2>
  <p>${escapeHtml(data.education)}</p>

</div>
</body>
</html>
`;
}
