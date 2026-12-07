# Changelog — 2026-12-07 · Tối Ưu Chuyển Đổi P0, Dual CV, OG Card, Chứng Chỉ & Robots.txt (`PR #43`)

- **Ngày / Date:** 2026-12-07
- **Pull Request:** [`#43`](https://github.com/duypham9895/duys-portfolio/pull/43) (tách từ `e74286d`)
- **Production Live:** [`duypham.me`](https://www.duypham.me/) · [`resume.pdf`](https://www.duypham.me/resume.pdf) · [`resume-remote.pdf`](https://www.duypham.me/resume-remote.pdf) · [`og-image.png`](https://www.duypham.me/og-image.png?v=2) · [`robots.txt`](https://www.duypham.me/robots.txt)

---

## Tóm tắt thay đổi | Summary

**Tiếng Việt:** Đợt hoàn thiện P0 xử lý 6 điểm nghẽn trực tiếp ảnh hưởng đến tỷ lệ chuyển đổi hồ sơ và khả năng đọc trang bởi bot AI: (1) tái tạo `public/og-image.png` đồng bộ thông điệp `AI, APIs & Digital Lending` + `Vietnam × Indonesia × Saudi Arabia` kèm cache-buster `?v=2` và `twitter:image`; (2) đưa cả hai biến thể CV (`Resume · VN/SEA (PDF)` và `Resume · Remote/EOR (PDF)`) cùng `GitHub ↗` ra thẳng Hero và Footer; (3) chọn lọc 3 chứng chỉ tín hiệu cao cho mặc định trên trang chủ và đưa các chứng chỉ nhập môn vào `Show all (7)`; (4) sắp xếp lại bullet Ringkas PM để các sản phẩm đã ship lên trên PoC chưa triển khai và đưa `Haven` (Cloudflare D1 + AI) vào top 3 `Shipped Builds`; (5) hoàn thiện câu chữ CV PDF 1 trang (thì quá khứ khớp mốc `Dec 2026`, bổ sung `context` cho Ringkas PM, neo đậm `multi-tenant prompt guardrails`, sửa dòng Skills bị rớt 2 chữ); (6) tắt `Cloudflare Managed robots.txt` qua Cloudflare API để không còn chặn các bot user-fetch như `ClaudeBot`, `Claude-Web`, `GPTBot`.

**English:** This P0 conversion pass resolves six friction points across portfolio presentation, ATS CV readability, and crawler access: (1) regenerates `public/og-image.png` with updated `AI, APIs & Digital Lending` and `Vietnam × Indonesia × Saudi Arabia` copy, adds `?v=2` cache-busting, and includes `twitter:image`; (2) surfaces both `Resume · VN/SEA (PDF)` and `Resume · Remote/EOR (PDF)` plus `GitHub ↗` directly in the Hero and Footer; (3) curates 3 high-signal certifications on the default homepage view while keeping intro courses inside `Show all (7)`; (4) orders shipped Ringkas PM work ahead of the deprioritized VLM PoC and features `Haven` (Cloudflare D1 + AI) in the top 3 `Shipped Builds`; (5) tightens both 1-page CV PDFs (past-tense summary matching `Dec 2026`, Role 0 `context` subtitle, `multi-tenant prompt guardrails`, and balanced `Skills` wrapping); and (6) disables Cloudflare's managed `robots.txt` override via API so AI assistant fetchers (`ClaudeBot`, `Claude-Web`, `GPTBot`) are unblocked.

---

## So sánh trực quan Trước & Sau | Before vs After Visual Comparison

### 1. Thẻ chia sẻ mạng xã hội (`public/og-image.png` — 1200×630)

| Trước / Before (`e74286d`) | Sau / After (`v4`) |
| :---: | :---: |
| ![OG Before](./assets/2026-12-07-p0/04-og-before.png) | ![OG After](./assets/2026-12-07-p0/04-og-after.png) |

### 2. Hero Desktop (`1440×900`) & Mobile (`390×844`) — Dual CV & GitHub trực tiếp

| Trước / Before — Desktop | Sau / After — Desktop |
| :---: | :---: |
| ![Hero Desktop Before](./assets/2026-12-07-p0/01-hero-desktop-before.png) | ![Hero Desktop After](./assets/2026-12-07-p0/01-hero-desktop-after.png) |

| Trước / Before — Mobile | Sau / After — Mobile |
| :---: | :---: |
| ![Hero Mobile Before](./assets/2026-12-07-p0/01b-hero-mobile-before.png) | ![Hero Mobile After](./assets/2026-12-07-p0/01b-hero-mobile-after.png) |

### 3. Chứng chỉ hiển thị mặc định (`#certifications`)

| Trước / Before (`3 most recent · newest first`) | Sau / After (`3 selected · technical & PM`) |
| :---: | :---: |
| ![Certs Before](./assets/2026-12-07-p0/02-certs-before.png) | ![Certs After](./assets/2026-12-07-p0/02-certs-after.png) |

### 4. Shipped Builds trên trang chủ (`#labs`)

| Trước / Before (`Where Money Sleeps · PM Bench · EVoyage`) | Sau / After (`Where Money Sleeps · Haven · EVoyage`) |
| :---: | :---: |
| ![Builds Before](./assets/2026-12-07-p0/03-builds-before.png) | ![Builds After](./assets/2026-12-07-p0/03-builds-after.png) |

### 5. CV PDF 1 trang A4 (`resume.pdf` & `resume-remote.pdf`)

| Trước / Before (`resume.pdf`) | Sau · VN/SEA (`resume.pdf`) | Sau · Remote EOR (`resume-remote.pdf`) |
| :---: | :---: | :---: |
| ![CV Before](./assets/2026-12-07-p0/05-cv-default-before.png) | ![CV After Default](./assets/2026-12-07-p0/05-cv-default-after.png) | ![CV After Remote](./assets/2026-12-07-p0/05b-cv-remote-after.png) |

---

## Chi tiết thay đổi | Detailed Breakdown

| Hạng mục / Workstream | Trước / Before | Sau / After | Tệp chính / Key Files |
|---|---|---|---|
| **1. OG Card & Social Meta** | Ảnh OG cũ ghi `MORTGAGE (KPR) FINTECH` \| `VIETNAM × INDONESIA`; thiếu `twitter:image`. | Tái tạo PNG 1200×630 với `PRODUCT · AI, APIS & DIGITAL LENDING` và `VIETNAM × INDONESIA × SAUDI ARABIA`, gắn `?v=2` cho `og:image`, cập nhật `og:image:alt` và thêm `twitter:image`. | `public/og-image.png`, `src/layouts/Layout.astro`, `tests/unit/og-image.test.ts`, `tests/e2e/social-preview.spec.ts` |
| **2. Dual CV & GitHub** | Hero & Footer chỉ hiển thị `Resume (PDF)`; `resume-remote.pdf` và `GitHub` nằm trong `<details>`. | Hero & Footer hiển thị trực tiếp `Resume · VN/SEA (PDF)` và `Resume · Remote/EOR (PDF)`; `LinkedIn ↗` và `GitHub ↗` đặt ở hàng `.bib-profiles`; `<details>` giữ `Phone, Telegram & Zalo`. | `src/components/Hero.astro`, `src/components/Footer.astro`, `src/styles/kit-room.css`, `tests/e2e/portfolio.spec.ts` |
| **3. Curated Certifications** | Sắp xếp 3 chứng chỉ mới nhất khiến `Claude 101` và `Product Management: An Introduction` lên trang chủ, đẩy `Neural Networks and Deep Learning` vào ngăn gập. | Chọn hiển thị 3 chứng chỉ trọng tâm (`Foundations & Stakeholder Collaboration`, `Neural Networks and Deep Learning`, `React - The Complete Guide`); giữ đủ 7 chứng chỉ trong `Show all (7)`. | `src/components/CertsCoursesCard.astro`, `tests/e2e/portfolio.spec.ts` |
| **4. Credibility & Featured AI Build** | VLM PoC chưa ship đứng trên Saudi Bank API và compliance; top 3 builds là `Where Money Sleeps`, `PM Bench`, `EVoyage`. | Đưa Saudi Bank API, privacy/compliance và `Support-led discovery` lên trên VLM PoC; thêm `([case 02](#h-case2))` cho Pillar Portal; thay đổi top 3 builds thành `Where Money Sleeps`, `Haven` (Cloudflare D1 + AI), `EVoyage`. | `src/data/experiences.ts`, `src/data/labs.ts`, `src/components/LabsPreview.astro`, `tests/unit/data.test.ts` |
| **5. CV PDF Copy & Polish** | Tóm tắt dùng thì hiện tại (`Ships`) dù mốc kết thúc là `Dec 2026`; Ringkas PM thiếu dòng `context`; `Delivery PM from mid-project` nhẹ vai trò; `Domain & Stack` rớt dòng 2 chữ `PostgreSQL, AWS`. | Đổi Summary sang `Shipped` (cả bản default & remote), thêm `context` cho Ringkas PM, nhấn **multi-tenant prompt guardrails**, cập nhật `Haven & EVoyage` ở `Selected Live Builds`, mở rộng `Stakeholder Management, Compliance & Risk`, cân dòng `Domain & Stack` không còn orphan. | `src/data/resume.ts`, `src/data/skills.ts`, `tests/fixtures/resume-body.txt` |
| **6. Cloudflare `robots.txt`** | `is_robots_txt_managed: true` + `bot_preference_sync_enabled: true` chèn block `Disallow: /` đối với `ClaudeBot`, `Claude-Web`, `GPTBot`, `Google-Extended`. | Tắt Managed `robots.txt` và `ai_training`/`ai_user`/`ai_search` qua Cloudflare API (`PUT /zones/:id/bot_management`), purge cache `robots.txt`, khôi phục `Allow: /` cho toàn bộ user-agent. | Cloudflare Zone `duypham.me` (`robots.txt`) |

---

## Biên bản kiểm thử | Verification Receipt

- `npm test`: `11/11` file test, `104/104` passed (bao gồm SHA-256 `public/og-image.png`, 1-page tagged PDF cho cả `default` và `remote`, và khớp 100% `tests/fixtures/resume-body.txt`).
- `npm run build` + `npm run qa:scan`: tạo 2 file PDF 1 trang A4 + build 3 trang static (`/` · `/labs` · `/404`), `0` vi phạm trên `20` mẫu kiểm tra nội dung.
- `npm run qa:contrast`: `0` lỗi tương phản WCAG AA trên `/`, `/labs`, `/404` tại `1440px` và `390px` cho cả Light & Dark.
- Playwright overlap & overflow audit (`1440×900`, `667×375`, `390×844`, Light & Dark, idle & hover): `0` tràn ngang, `0` chồng chéo `> 0.5px`.
- `npm run test:e2e`: `41/41` passed.
- Cloudflare `robots.txt`: kiểm tra live `GET https://www.duypham.me/robots.txt` trả về duy nhất `User-agent: * / Allow: / / Sitemap: https://www.duypham.me/sitemap-index.xml`.
