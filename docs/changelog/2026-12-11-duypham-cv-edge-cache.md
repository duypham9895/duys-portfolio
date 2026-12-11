# Changelog — 2026-12-11 · Tối Ưu Cache Edge & Giao Thức Cho `duypham.cv`

- **Ngày / Date:** 2026-12-11
- **Nhánh / Branch:** `perf/duypham-cv-edge-cache`
- **Cloudflare Worker:** `duypham-referral-tracker` + Vercel `vercel.json` + Cloudflare zone `duypham.cv`

---

## Tóm tắt thay đổi | Summary

**Tiếng Việt:** Trước đợt tối ưu này, mọi lượt tải `/vn` và `/remote` trên `duypham.cv` đều phải proxy qua `www.duypham.me` rồi gọi ngược về Vercel (`cf-cache-status: REVALIDATED`, `x-vercel-cache: MISS`), cộng thêm `HTTP/3` (QUIC UDP 443) dễ gây trễ khi mạng rớt gói UDP. Bản cập nhật bật `caches.default` ngay trong Worker `duypham-referral-tracker` (chuẩn hoá key theo path bỏ query param để mọi biến thể vẫn hit cache nhưng vẫn ghi đủ log Radar/query), bổ sung `Cache-Control` (`s-maxage=3600, stale-while-revalidate=86400`) cho `/resume(.*)\.pdf` trong `vercel.json`, và tắt `http3` trên zone `duypham.cv`.

**English:** Previously, every request to `duypham.cv/vn` and `duypham.cv/remote` bypassed Edge storage and revalidated upstream at Vercel (`cf-cache-status: REVALIDATED`, `x-vercel-cache: MISS`), while `HTTP/3` (QUIC over UDP 443) risked handshake stalls on lossy networks. This update caches `duypham.cv` PDF and favicon responses in Cloudflare Worker `caches.default` using canonical query-stripped cache keys (while keeping per-request Radar logging intact on cache hits), adds `s-maxage=3600, stale-while-revalidate=86400` headers for `/resume(.*)\.pdf` in `vercel.json`, and disables `http3` on the `duypham.cv` zone.

---

## Chi tiết thay đổi | Detailed Breakdown

| Hạng mục / Area | Trước / Before | Sau / After | Tệp / File |
|---|---|---|---|
| **Worker Edge Cache (`duypham.cv`)** | Luôn gọi `originFetch` sang `www.duypham.me` trên mọi request `/vn`, `/remote`, favicon. | Tra `caches.default` theo canonical URL (`https://duypham.cv/vn`, `/remote`, favicon), trả `X-CV-Cache: HIT/MISS`, vẫn log Radar D1/Discord đủ query params ngay cả khi HIT. | `workers/referral-tracker/index.ts` |
| **Header CDN Vercel (`duypham.me`)** | Chưa khai báo `Cache-Control` riêng cho `/resume*.pdf` trong `vercel.json`. | Thêm `Cache-Control: public, max-age=300, s-maxage=3600, stale-while-revalidate=86400` cho `/resume(.*)\.pdf`. | `vercel.json` |
| **Giao thức Cloudflare (`duypham.cv`)** | Zone `duypham.cv` bật `http3: on`. | Tắt `http3` (`off`) qua Cloudflare API để ưu tiên TCP/TLS HTTP/2 ổn định. | Cloudflare Zone `duypham.cv` |
| **Kiểm thử tự động** | Chưa test cache HIT/MISS và header `resume*.pdf`. | Bổ sung unit test cho `EdgeCacheLike` (HIT/MISS, Radar dedup/logging, lỗi 502 không cache) và kiểm tra rule `vercel.json`. | `tests/unit/referral-worker.test.ts`, `tests/unit/vercel-redirects.test.ts` |
