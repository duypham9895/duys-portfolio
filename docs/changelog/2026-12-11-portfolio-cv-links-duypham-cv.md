# Changelog — 2026-12-11 · Trỏ Nút Xem CV Trên `duypham.me` Sang `duypham.cv`

- **Ngày / Date:** 2026-12-11
- **Nhánh / Branch:** `feat/portfolio-cv-links-duypham-cv`
- **Production Live:** `https://www.duypham.me/` & `https://www.duypham.me/labs`

---

## Tóm tắt thay đổi | Summary

**Tiếng Việt:** Các nút xem CV PDF ở Hero (`Hero.astro`) và Footer (`Footer.astro`, dùng chung trên `/`, `/labs`, `/404`) trước đây trỏ thẳng vào đường dẫn nội bộ `/resume.pdf` và `/resume-remote.pdf`. Bản cập nhật chuyển hai trường cấu hình trong `src/data/personal.ts` sang `https://duypham.cv/vn` và `https://duypham.cv/remote`, giữ nguyên `target="_blank" rel="noopener"` để giữ `Referer` khi người đọc mở tab mới, đồng thời giữ nguyên `/resume.pdf` và `/resume-remote.pdf` làm nguồn tĩnh cho proxy Cloudflare Worker trên `duypham.cv`.

**English:** Both CV PDF buttons in `Hero.astro` and `Footer.astro` (shared across `/`, `/labs`, and `/404`) previously linked to relative `/resume.pdf` and `/resume-remote.pdf` paths. This update points `personal.resumeUrl` and `personal.remoteResumeUrl` in `src/data/personal.ts` directly to `https://duypham.cv/vn` and `https://duypham.cv/remote`, preserving `target="_blank" rel="noopener"` for origin `Referer` attribution while keeping `/resume.pdf` and `/resume-remote.pdf` online as the static origin for the `duypham.cv` Worker proxy.

---

## Chi tiết thay đổi | Detailed Breakdown

| Hạng mục / Area | Trước / Before | Sau / After | Tệp / File |
|---|---|---|---|
| **Nút xem CV (VN/SEA & Remote)** | Trỏ `/resume.pdf` và `/resume-remote.pdf` trên `duypham.me`. | Trỏ sang `https://duypham.cv/vn` (`Resume · VN/SEA (PDF)`) và `https://duypham.cv/remote` (`Resume · Remote/EOR (PDF)`). | `src/data/personal.ts` |
| **Nguồn PDF tĩnh & Kiểm thử** | Unit test và E2E kiểm tra href `/resume.pdf` và `/resume-remote.pdf`. | Cập nhật unit test và Playwright E2E trên `/` lẫn `/labs` khớp URL `duypham.cv`, vẫn kiểm tra nguồn gốc `/resume.pdf` và `/resume-remote.pdf` trả `200 application/pdf`. | `tests/unit/data.test.ts`, `tests/e2e/portfolio.spec.ts`, `tests/e2e/labs.spec.ts` |
