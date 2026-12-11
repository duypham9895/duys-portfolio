# Changelog

Ghi lại toàn bộ các đợt nâng cấp tính năng, giao diện, nội dung CV/Portfolio và hạ tầng của `duypham.me` theo định dạng song ngữ (`VI | EN`) kèm ảnh đối chiếu Trước/Sau.

All notable feature updates, UI/UX improvements, CV/Portfolio content changes, and infrastructure releases for `duypham.me`, documented bilingually (`VI | EN`) with Before/After visuals.

## Releases

| Ngày / Date | Mốc / Release | Tóm tắt / Summary | Chi tiết / Details |
|---|---|---|---|
| **2026-12-11** | **`perf/duypham-cv-edge-cache`** | Bật Cloudflare Edge cache (`caches.default`) cho `duypham.cv` giữ nguyên Radar log, gắn `Cache-Control` (`s-maxage=3600`) cho `/resume*.pdf` trong `vercel.json` và tắt `http3` trên zone `duypham.cv`. | [2026-12-11-duypham-cv-edge-cache.md](docs/changelog/2026-12-11-duypham-cv-edge-cache.md) |
| **2026-12-11** | **`feat/portfolio-cv-links-duypham-cv`** | Trỏ toàn bộ nút xem CV PDF trên `duypham.me` (Hero & Footer ở `/`, `/labs`, `/404`) sang `https://duypham.cv/vn` và `https://duypham.cv/remote`, giữ nguyên nguồn PDF gốc `/resume.pdf` và `/resume-remote.pdf`. | [2026-12-11-portfolio-cv-links-duypham-cv.md](docs/changelog/2026-12-11-portfolio-cv-links-duypham-cv.md) |
| **2026-12-11** | **`feat/duypham-cv-domain`** | Ánh xạ tên miền `duypham.cv` qua Cloudflare Worker `duypham-referral-tracker`: `duypham.cv/vn` (VN/SEA), `duypham.cv/remote` (Remote EOR), geo-route `302` tại `/`, `308` từ `www`, tên file tải xuống chuẩn và Radar dedup. | [2026-12-11-duypham-cv-domain.md](docs/changelog/2026-12-11-duypham-cv-domain.md) |
| **2026-12-07** | **PR [#44](https://github.com/duypham9895/duys-portfolio/pull/44)** | Đồng bộ thẻ `Bizzi Vietnam` lên full-width `1fr` cùng header `.co-group` và bottom rule nhất quán với Ringkas, giảm `.band` còn `6px`, cân đối lưới 3 cột `.cols-3` trên desktop và bổ sung E2E guard mép viền. | [2026-12-07-experience-card-consistency.md](docs/changelog/2026-12-07-experience-card-consistency.md) |
| **2026-12-07** | **PR [#43](https://github.com/duypham9895/duys-portfolio/pull/43)** | Tái tạo OG card `AI, APIs & Digital Lending` (`?v=2` + `twitter:image`), hiển thị trực tiếp 2 nút CV + `GitHub ↗`, lọc 3 chứng chỉ trọng tâm, ưu tiên `Haven` & sản phẩm đã ship, tinh chỉnh câu chữ CV PDF 1 trang và gỡ chặn AI bots trong Cloudflare `robots.txt`. | [2026-12-07-p0-conversion-polish.md](docs/changelog/2026-12-07-p0-conversion-polish.md) |
| **2026-12-07** | **PR [#41](https://github.com/duypham9895/duys-portfolio/pull/41) (`4fa83a3`)** | Tái cấu trúc CV PDF thành 2 biến thể (`resume.pdf` & `resume-remote.pdf`), gỡ knock-out `Visa Sponsorship` × `non-degree`, phẳng hóa header Workday, viết lại 5 bullet PM có neo đậm kèm `Selected Live Builds`, thêm TL;DR + sơ đồ SVG vào Case Studies và đẩy `Shipped Builds` lên trang chủ. | [2026-12-07-cv-portfolio-conversion-overhaul.md](docs/changelog/2026-12-07-cv-portfolio-conversion-overhaul.md) |
