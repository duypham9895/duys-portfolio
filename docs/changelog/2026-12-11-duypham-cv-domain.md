# Changelog — 2026-12-11 · Ánh Xạ Tên Miền `duypham.cv` Cho CV PDF (VN & Remote)

- **Ngày / Date:** 2026-12-11
- **Nhánh / Branch:** `feat/duypham-cv-domain`
- **Cloudflare Worker:** `duypham-referral-tracker` (`duypham.cv/*`, `www.duypham.cv/*`)

---

## Tóm tắt thay đổi | Summary

**Tiếng Việt:** Trước đợt cập nhật này, hai bản CV PDF chỉ nằm trên `www.duypham.me/resume.pdf` (VN/SEA) và `www.duypham.me/resume-remote.pdf` (Remote EOR), chưa dùng tên miền ngắn `duypham.cv`. Worker `duypham-referral-tracker` nay tiếp nhận trực tiếp lưu lượng từ zone Cloudflare `duypham.cv` và `www.duypham.cv`: bản `www` chuyển hướng `308` về apex, root `duypham.cv/` tự điều hướng `302` theo mã quốc gia IP (`VN` hoặc khuyết geo sang `/vn`, quốc gia khác sang `/remote`), còn `/vn` và `/remote` proxy nguyên bản PDF về giữ nguyên thanh địa chỉ `duypham.cv`, gắn tên file tải xuống rõ ràng qua `Content-Disposition` và ghi nhận log về Radar (chống trùng lặp khi gọi sang `www.duypham.me`).

**English:** Both resume PDFs previously lived solely at `www.duypham.me/resume.pdf` (VN/SEA) and `www.duypham.me/resume-remote.pdf` (Remote EOR) without a dedicated `.cv` domain. The `duypham-referral-tracker` Cloudflare Worker now routes `duypham.cv` and `www.duypham.cv`: `www.duypham.cv/*` returns a `308` redirect to apex `duypham.cv`, root `duypham.cv/` issues a geo-aware `302` (`VN` or missing country to `/vn`, other countries to `/remote`), and `/vn` plus `/remote` proxy the corresponding PDF inline with descriptive download filenames while deduplicating Radar D1/Discord logging across zones.

---

## Chi tiết thay đổi | Detailed Breakdown

| Hạng mục / Area | Trước / Before | Sau / After | Tệp / File |
|---|---|---|---|
| **Domain & Paths** | Chỉ dùng `/resume.pdf` và `/resume-remote.pdf` trên `www.duypham.me`. | Thêm `duypham.cv/vn` (VN/SEA), `duypham.cv/remote` (Remote EOR), `www.duypham.cv/*` (`308` về apex) và `/robots.txt` (`Disallow: /`) + favicon proxy. | `workers/referral-tracker/index.ts`, `workers/referral-tracker/wrangler.toml` |
| **Geo-Routing Root** | Chưa có xử lý host `duypham.cv`. | `duypham.cv/` kiểm tra `request.cf.country`: `VN` (hoặc trống) chuyển `302` sang `/vn`, các nước khác sang `/remote`, kèm `Cache-Control: no-store` và `Vary: CF-IPCountry`. | `workers/referral-tracker/index.ts` |
| **Proxy Headers & Tên File** | Trình duyệt tải về tên gốc `resume.pdf` / `resume-remote.pdf`. | Proxy từ `www.duypham.me` kèm header `x-cv-proxy: duypham.cv`, trả `Content-Disposition: inline` với `Duy-Pham-Product-Manager-CV.pdf` (`/vn`) và `Duy-Pham-Product-Manager-CV-Remote.pdf` (`/remote`), kèm `X-Robots-Tag: noindex, nofollow`. | `workers/referral-tracker/index.ts` |
| **Radar Tracking & Bảo Mật** | Chỉ đặt cookie `.duypham.me`; `/__radar` khớp theo path trên mọi host. | Chặn `/__radar` khỏi `duypham.cv` (redirect về `/`), hỗ trợ `?radar=off`/`on` với `Domain=.duypham.cv`, ghi log `channel: "resume_pdf"` theo path `duypham.cv/vn` và `duypham.cv/remote`, bỏ qua log lặp tại `duypham.me` khi có `x-cv-proxy`, cập nhật nhãn bảng điều khiển. | `workers/referral-tracker/index.ts`, `workers/referral-tracker/dashboard.ts` |
| **Kiểm Thử & Hạ Tầng DNS** | Chưa có test cho host `.cv` và chưa có zone `duypham.cv`. | Bổ sung unit tests cho toàn bộ luồng `duypham.cv`; khởi tạo zone Cloudflare `duypham.cv` với bản ghi `AAAA 100::` proxied cho `@` và `www`. | `tests/unit/referral-worker.test.ts` |
