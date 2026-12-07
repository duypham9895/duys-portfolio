# Changelog — 2026-12-07 · Tái Cấu Trúc CV & Chuyển Đổi Portfolio (`PR #41`)

- **Ngày / Date:** 2026-12-07
- **Pull Request:** [`#41`](https://github.com/duypham9895/duys-portfolio/pull/41) (`4fa83a3`, tách từ `e67c8ac`)
- **Production Live:** [`duypham.me`](https://www.duypham.me/) · [`resume.pdf`](https://www.duypham.me/resume.pdf) · [`resume-remote.pdf`](https://www.duypham.me/resume-remote.pdf)
- **Cloudflare Worker:** `duypham-referral-tracker` (`d26148e9-ff1d-47ee-8dc8-0340955a0efa`)

---

## Tóm tắt thay đổi | Summary

**Tiếng Việt:** Dữ liệu phễu Cloudflare D1 trong 30 ngày cho thấy kênh `/cv` gắn trên CV PDF nhận 0 lượt bấm từ nhà tuyển dụng, nghĩa là hồ sơ bị loại ngay tại cổng ATS hoặc vòng đọc lướt 7 giây trước khi ai đó mở portfolio. Đợt nâng cấp này tách CV thành 2 biến thể đúng mục tiêu (`resume.pdf` cho HCMC/SEA và `resume-remote.pdf` cho Remote APAC/Global EOR), gỡ cặp tự loại `Visa Sponsorship` × `non-degree`, phẳng hóa tiêu đề kinh nghiệm cho Workday, viết lại phần Ringkas PM theo hướng sở hữu kết quả kinh doanh kèm `Selected Live Builds`, đồng thời dọn Hero, thêm sơ đồ kiến trúc SVG vào Case Studies và đẩy sản phẩm tự build lên trước phần Experience trên `duypham.me`.

**English:** Thirty days of Cloudflare D1 funnel telemetry recorded zero recruiter clicks on `/cv`, showing applications were screened out at ATS intake or the 7-second CV skim before anyone reached the portfolio. This release splits the single-page CV into two targeted variants (`resume.pdf` for HCMC/SEA and `resume-remote.pdf` for APAC/Global EOR), removes the `Visa Sponsorship` and `non-degree` self-knockouts, flattens experience headers for Workday parsing, rewrites the Ringkas PM bullets around product ownership alongside `Selected Live Builds`, and upgrades `duypham.me` with a shipped-proof Hero, inline SVG architecture diagrams on both Case Studies, higher prominence for `Shipped Builds`, and plain product-native labels.

---

## So sánh trực quan Trước & Sau | Before vs After Visual Comparison

### 1. CV PDF (`resume.pdf` & `resume-remote.pdf` — 1 trang A4)

| Trước / Before (`e67c8ac`) | Sau · Bản VN/SEA (`resume.pdf`) | Sau · Bản Remote EOR (`resume-remote.pdf`) |
| :---: | :---: | :---: |
| ![CV Before](./assets/2026-12-07/01-cv-before.png) | ![CV After Default](./assets/2026-12-07/01-cv-after-default.png) | ![CV After Remote](./assets/2026-12-07/01-cv-after-remote.png) |

### 2. Hero Desktop (`1440×900`) & Mobile (`390×844`)

| Trước / Before — Desktop | Sau / After — Desktop |
| :---: | :---: |
| ![Hero Desktop Before](./assets/2026-12-07/02-hero-desktop-before.png) | ![Hero Desktop After](./assets/2026-12-07/02-hero-desktop-after.png) |

| Trước / Before — Mobile | Sau / After — Mobile |
| :---: | :---: |
| ![Hero Mobile Before](./assets/2026-12-07/03-hero-mobile-before.png) | ![Hero Mobile After](./assets/2026-12-07/03-hero-mobile-after.png) |

### 3. Case Study 01 — OCR Pipeline (TL;DR + Sơ đồ SVG Light & Dark)

| Trước / Before (Light) | Sau / After (Light) | Sau / After (Night Stage Dark) |
| :---: | :---: | :---: |
| ![Case 1 Before](./assets/2026-12-07/04-case1-before.png) | ![Case 1 After Light](./assets/2026-12-07/04-case1-after-light.png) | ![Case 1 After Dark](./assets/2026-12-07/04-case1-after-dark.png) |

### 4. Case Study 02 — Pillar AI Platform (2-Layer Prompt Governance SVG)

| Trước / Before | Sau / After |
| :---: | :---: |
| ![Case 2 Before](./assets/2026-12-07/05-case2-before.png) | ![Case 2 After](./assets/2026-12-07/05-case2-after.png) |

### 5. Shipped Builds (Đẩy từ mục #5 lên ngay dưới Selected Work)

| Trước / Before (`05 · Start list`) | Sau / After (`Shipped Builds` tại vị trí #2) |
| :---: | :---: |
| ![Builds Before](./assets/2026-12-07/06-builds-before.png) | ![Builds After](./assets/2026-12-07/06-builds-after.png) |

### 6. Experience Timeline (Mốc `Dec 2026` & bỏ callout gap 2022)

| Trước / Before (`Present` + `Between roles · SEP–NOV 2022`) | Sau / After (`Dec 2026`, bỏ callout `Base training`) |
| :---: | :---: |
| ![Experience Before](./assets/2026-12-07/07-experience-before.png) | ![Experience After](./assets/2026-12-07/07-experience-after.png) |

---

## Chi tiết thay đổi | Detailed Breakdown

### A. CV PDF (`resume.pdf` & `resume-remote.pdf`)

| Hạng mục / Area | Trước / Before (`e67c8ac`) | Sau / After (`4fa83a3`) | Lý do / Why |
|---|---|---|---|
| **Title Line** | `Product Manager · Platform, APIs & AI (Ex-Software Engineer)` | `Product Manager · AI, APIs & Fintech (Ex-Software Engineer)` | **VI:** Tránh xung đột nghĩa TPM = Program Manager; giữ trọng tâm Product + AI/APIs/Fintech.<br>**EN:** Avoids TPM-vs-Program-Manager title confusion while matching AI/API/Fintech PM screens. |
| **Biến thể địa điểm / Location Variants** | 1 bản chung: `Ho Chi Minh City, Vietnam · Hybrid, Remote, or International Relocation (Visa Sponsorship)` | **2 bản:** `resume.pdf` (`Open to Hybrid / SEA`) và `resume-remote.pdf` (`Ho Chi Minh City, Vietnam (UTC+7) · Remote (APAC / Global EOR)`) | **VI:** Gỡ tự loại kép khi nộp nội địa lẫn job quốc tế không bảo lãnh visa.<br>**EN:** Eliminates two-way self-knockout across local VN/SEA and EOR remote applications. |
| **Contact Header** | 4 link (`email · phone · linkedin · duypham.me`) | 5 link trên 1 dòng (`... · github.com/duypham9895`) | **VI:** Đưa mã nguồn và các bản dựng AI ra ngay đầu trang.<br>**EN:** Surfaces live engineering and AI-prototyping output directly in the header. |
| **Summary** | `"Product Manager with nearly 4 years at Ringkas... Targeting Technical Product Manager roles."` | Nhấn mạnh **5+ years across fintech and B2B SaaS** (`3.5+ years backend & ML` + PM tại Ringkas), phủ `Vietnam, Indonesia, and Saudi Arabia`, bỏ câu `"Targeting..."` | **VI:** Khôi phục đủ ~6 năm thâm niên thực (tính cả Bizzi) và bỏ câu Objective cũ.<br>**EN:** Restores full 5+ YOE across Bizzi + Ringkas and replaces the outdated objective line. |
| **Experience Schema & Dates** | Trộn stacked header ở Ringkas (`Aug 2024 - Present`, Role 2 bỏ tên Ringkas) với flat header ở Bizzi | Thống nhất định dạng phẳng `Job Title \| Company Name` cho cả 3 vị trí; cập nhật mốc kết thúc Ringkas **`Aug 2024 - Dec 2026`** | **VI:** Giúp Workday/Taleo parse đúng từng khối kinh nghiệm; khóa mốc kết thúc theo xác nhận thực tế.<br>**EN:** Prevents Workday parser attribution splits and updates Ringkas tenure to `Dec 2026`. |
| **Ringkas PM Bullets** | Dòng `Scope:` + 7 bullet dài không in đậm, nặng các đầu việc QA/test (`tested live APIs`, `filed a pagination bug`, `authored demo test scenarios`) | Bỏ dòng `Scope:`, rút còn **5 bullet có tiêu đề & chỉ số in đậm** (`Pillar 0-to-1`, `AI Financial Assistant Rollout`, `OCR Pipeline Root-Cause Fix`, `Saudi Bank API & Enterprise Compliance`, `Support-Led Discovery & Ops Tooling`) | **VI:** Thoát bẫy đọc như BA/QA trong 7 giây; neo mắt vào tác động và quyết định sản phẩm.<br>**EN:** Removes BA/QA framing and adds bold scan anchors for 7-second recruiter skims. |
| **Selected Live Builds** | Không có trên PDF | Thêm mục **Selected Live Builds** ngay dưới Experience (`Where Money Sleeps` và `PM Bench & EVoyage` gắn `Claude Code` + link clickable) | **VI:** Đưa lợi thế build sản phẩm AI thật lên CV 1 trang.<br>**EN:** Elevates shipped AI/fintech side products onto page 1. |
| **Skills, Certs & Education** | Giữ `GraphQL` (lệch với web), liệt kê `Coursera Product Management, Anthropic Claude 101`, Education ghi `(Undergraduate coursework, non-degree)` | Đồng bộ web/PDF (`REST & GraphQL API Specs`, `Prompt Governance`, `Claude Code`), bỏ 2 chứng chỉ nhập môn khỏi PDF (vẫn giữ trên web), Education sửa thành `Undergraduate Coursework in Software Engineering` | **VI:** Bỏ nhãn phủ định `non-degree` và tín hiệu junior `101` khỏi mặt giấy 1 trang.<br>**EN:** Drops negative `non-degree` and beginner `101` signals while keeping facts verifiable. |

---

### B. Portfolio Website (`duypham.me`)

1. **Dọn Hero (`src/components/Hero.astro`):**
   - **VI:** Bỏ khối `2020 Career start`, bỏ dòng `Visa Sponsorship` khỏi Location, thay pill PoC có chỉ số âm (`VLM POC · −87% cost, +74% latency`) bằng **`AI rollout · 3-phase spend-capped release (on-time production)`**, mở rộng địa bàn thành `Vietnam × Indonesia × Saudi Arabia`, đưa `GitHub` lên đầu cụm profile phụ và đặt link **`Remote / EOR Resume (PDF) ↗`** (`/resume-remote.pdf`) trong ngăn chi tiết.
   - **EN:** Removed the `2020 Career start` block and `Visa Sponsorship` label, replaced the negative-latency unshipped PoC pill with `AI rollout · 3-phase spend-capped release`, expanded region framing to `Vietnam × Indonesia × Saudi Arabia`, and added `/resume-remote.pdf` inside the disclosure panel.

2. **TL;DR & Sơ đồ SVG trong Case Studies (`src/components/SelectedWork.astro`, `src/data/caseStudies.ts`):**
   - **VI:** Mỗi case study có thêm thanh **TL;DR 3 cột** (`Role`, `Key call`, `Outcome`) và **sơ đồ kiến trúc SVG** tự thích ứng 2 giao diện Light/Dark: Case 01 vẽ luồng OCR `Before (~40%)` vs `After (~89%)`; Case 02 vẽ 2 lớp `Prompt Governance` (Base khóa cứng của Ringkas + Extension theo tenant) và cổng `Template Upgrade Gate`.
   - **EN:** Added a 3-column TL;DR summary strip and responsive theme-aware inline SVG architecture diagrams to Case 01 (OCR Before/After pipeline) and Case 02 (2-layer Prompt Governance and Template Upgrade Gate).

3. **Thứ tự trang & Ngôn ngữ điều hướng (`src/pages/index.astro`, `Navbar.astro`, `LabsPreview.astro`, `Footer.astro`, `404.astro`):**

| Vị trí / Element | Trước / Before | Sau / After |
|---|---|---|
| Thứ tự mục trên trang chủ | `Work → Experience → About → Skills → Labs → Certs` | `Work → Shipped Builds (#labs) → Experience → About → Skills → Certs` |
| Nhãn Navbar | `PM · RINGKAS` / `Labs` / `Certifications` | `PM · AI & FINTECH` / `Builds` / `Credentials` |
| Selected work kicker | `01 · Stage results` | `Case Studies · Production decisions` |
| Builds section | `05 · Start list` / `Labs` | `Self-directed builds · Built with Claude Code` / `Shipped Builds` (hiển thị câu hỏi sản phẩm `focus` dưới từng build) |
| Experience kicker | `02 · Oct 2020 – Present · roles listed newest first` | `Oct 2020 – Dec 2026 · Roles listed newest first` |
| About / Skills / Certs / Footer / 404 | `03 · How I work` / `04` / `06 · Palmarès` / `Café stop` / `404 · Off route` | `How I work` / `Capabilities` / `Credentials & Education` / `Get in touch` / `404 · Not found` |

4. **Làm sạch Timeline & Mốc `Dec 2026` (`src/components/ExperienceCard.astro`, `src/lib/seasonStrip.ts`):**
   - **VI:** Gỡ callout `Between roles · SEP–NOV 2022`, tooltip `Base training`, thanh chia `.m-break` trên mobile và script phím Escape đi kèm; cập nhật `seasonStrip()` để khi toàn bộ vai trò đã có `endDate` tường minh (`Dec 2026`), trục thời gian tự đóng cố định tại `Dec 2026` (vẫn giữ nhánh `Now` nếu có `endDate: null`).
   - **EN:** Removed the 4-year-old `SEP–NOV 2022` gap callout, `Base training` tooltip, and mobile `.m-break` block; updated `seasonStrip()` to lock the timeline horizon cleanly at `Dec 2026` when no role is open-ended.

---

### C. Hạ tầng, Worker & Kiểm thử (`Under the Hood & QA`)

- **Resume Pipeline (`scripts/resume/transform.ts`, `template.ts`, `generate.ts`, `preview.ts`, `.gitignore`):**
  - **VI:** Hỗ trợ `ResumeVariant` (`"default" | "remote"`), render `**bold**` qua `renderInlineBold()`, xuất đồng thời `public/resume.pdf` (kèm bản tương thích `resume-light.pdf` / `resume-dark.pdf`) và `public/resume-remote.pdf`, cả 2 ép cứng 1 trang A4 có tag cấu trúc và nhúng font Arial đầy đủ `ToUnicode` CMap; bỏ theo dõi git với `public/resume-remote.pdf` và `public/resume.*.overflow.pdf`.
  - **EN:** Added typed `ResumeVariant` generation (`default` and `remote`), inline bold parsing, single-page Chromium tagged-PDF enforcement across both variants, and `.gitignore` entries for generated remote/overflow PDFs.
- **Cloudflare Referral Worker (`workers/referral-tracker/index.ts`):**
  - **VI / EN:** Added `"/resume-remote.pdf"` to `RESUME_PATHS` so downloads of the Remote/EOR PDF log to Cloudflare D1 (`referral_hits`) under channel `resume_pdf`. Deployed live (`d26148e9-ff1d-47ee-8dc8-0340955a0efa`) and verified in D1.
- **Phạm vi file đã sửa (`PR #41` — 35 files, `+624 / -512`):**
  - `.gitignore`
  - `src/data/`: `personal.ts`, `experiences.ts`, `skills.ts`, `caseStudies.ts`, `labs.ts`, `resume.ts`
  - `scripts/resume/`: `transform.ts`, `template.ts`, `generate.ts`, `preview.ts`
  - `src/`: `layouts/Layout.astro`, `lib/seasonStrip.ts`, `pages/index.astro`, `pages/labs.astro`, `pages/404.astro`, `styles/kit-room.css`, `components/{AboutCard,CertsCoursesCard,ExperienceCard,Footer,Hero,LabCard,LabsPreview,Navbar,SelectedWork,SkillsCard}.astro`
  - `workers/referral-tracker/index.ts`
  - `tests/`: `fixtures/resume-body.txt`, `unit/{data,referral-worker,resume,seasonStrip}.test.ts`, `e2e/{404,portfolio}.spec.ts`
- **Biên bản kiểm thử (`Verification Receipt`):**
  - `npm test`: `11/11` file test, `104/104` passed.
  - `npm run build` + `npm run qa:scan`: `3` trang static + 2 PDF 1 trang A4 tagged, `0` lỗi từ cấm/private.
  - `npm run test:e2e`: `41/41` Playwright E2E passed.
  - `npm run qa:contrast`: `0` lỗi tương phản WCAG AA trên `/`, `/labs`, `/404` (`1440px` & `390px`, Light & Dark).
  - Live production check: `duypham.me`, `resume.pdf` (`74,747` bytes), `resume-remote.pdf` (`74,906` bytes) trả HTTP 200, sạch khi đọc lại bằng `pdftotext`, và hit `/resume-remote.pdf` ghi nhận thành công vào D1.
