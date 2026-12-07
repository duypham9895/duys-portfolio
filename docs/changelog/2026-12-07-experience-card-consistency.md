# Changelog — 2026-12-07 · Đồng Bộ Khung, Nhóm Công Ty & Viền Thẻ Experience (`fix/experience-bizzi-card-consistency`)

- **Ngày / Date:** 2026-12-07
- **Nhánh / Branch:** `fix/experience-bizzi-card-consistency` (tách từ `01597df`)
- **Production Live:** [`duypham.me/#experience`](https://www.duypham.me/#experience)

---

## Tóm tắt thay đổi | Summary

**Tiếng Việt:** Trước khi sửa, thẻ `Bizzi Vietnam` bị kẹt ở một cột 50% bên trái trong lưới 2 cột `.seasons` (vì hai thẻ Ringkas đều chiếm `grid-column: 1 / -1`), không dùng header nhóm `.co-group` như Ringkas và có dải màu đỉnh dày `10px` khiến cạnh phải lệch hẳn so với tổng thể trang. Bản cập nhật này chuẩn hóa toàn bộ mục `#experience` sang lưới 1 cột `1fr`, cấp header `.co-group` đồng bộ kèm đường kẻ phân cách cho cả `Ringkas` và `Bizzi Vietnam`, giảm độ dày dải đỉnh xuống `6px`, đồng thời áp dụng lưới 2 cột cho Ringkas và 3 cột cân đối (`.cols-3`) cho thẻ 3 gạch đầu dòng của Bizzi trên desktop (`> 1180px`, tự gập về 1 cột trên mobile/tablet).

**English:** Previously, the `Bizzi Vietnam` card sat stranded in the left 50% column of `.seasons`'s 2-column grid (while both Ringkas cards spanned `1 / -1`), skipped the shared `.co-group` company header, and carried a heavy `10px` top band—leaving its right border misaligned against the rest of the section. This fix converts `.seasons` to a unified `1fr` full-width stack, renders a `.co-group` company header with bottom rule for every tenure (`Ringkas` and `Bizzi Vietnam`), refines `.season .band` to `6px`, and balances desktop bullet grids (`2` columns on 6–7 bullet Ringkas cards, symmetric `3` columns via `.cols-3` on Bizzi's 3-bullet card, collapsing to `1fr` below `1180px`).

---

## So sánh trực quan Trước & Sau | Before vs After Visual Comparison

### 1. Desktop Light (`1440×900`)

| Trước / Before (`01597df`) | Sau / After (`100%` width + `.co-group` + `.cols-3`) |
| :---: | :---: |
| ![Experience Light Before](./assets/2026-12-07-experience/01-experience-light-before.png) | ![Experience Light After](./assets/2026-12-07-experience/01-experience-light-after.png) |

### 2. Desktop Dark (`1440×900` — Night Stage)

| Trước / Before (`01597df`) | Sau / After (`100%` width + `--kit` 6px band + `.cols-3`) |
| :---: | :---: |
| ![Experience Dark Before](./assets/2026-12-07-experience/02-experience-dark-before.png) | ![Experience Dark After](./assets/2026-12-07-experience/02-experience-dark-after.png) |

### 3. Mobile (`390×844`)

| Trước / Before (`01597df`) | Sau / After (`.co-group` thống nhất + `1fr`) |
| :---: | :---: |
| ![Experience Mobile Before](./assets/2026-12-07-experience/03-experience-mobile-before.png) | ![Experience Mobile After](./assets/2026-12-07-experience/03-experience-mobile-after.png) |

---

## Chi tiết thay đổi | Detailed Breakdown

| Hạng mục / Area | Trước / Before | Sau / After | Tệp / File |
|---|---|---|---|
| **Cấu trúc nhóm công ty (`ExperienceCard.astro`)** | Chỉ Ringkas (nhiều vai trò) có `.co-group`; `Bizzi Vietnam` dùng link nhỏ `15px` bên trong thẻ. | Mọi công ty (`Ringkas` và `Bizzi Vietnam`) đều mở đầu bằng `.co-group` (`20px`, gạch chân phân tách và mốc thời gian tổng), bỏ link trùng trong thẻ và bỏ `inCompanyRun` / `.in-group`. | `src/components/ExperienceCard.astro` |
| **Chiều rộng thẻ & viền (`kit-room.css`)** | `.seasons` dùng 2 cột làm Bizzi chỉ rộng 50% và cụt cạnh phải; `.season .band` cao `10px`. | `.seasons` đổi thành `1fr` để cả 3 thẻ thẳng mép 100%; thêm khoảng cách `margin-top: 24px` giữa các `.co-group`; giảm `.season .band` còn `6px`. | `src/styles/kit-room.css` |
| **Cân đối cột gạch đầu dòng** | Chỉ thẻ đầu `.lead` chia 2 cột; Ringkas SWE kéo 1 cột rất dài, Bizzi bó 50%. | Thống nhất lưới 2 cột cho các thẻ nhiều ý (Ringkas PM & Ringkas SWE) và `.cols-3` cho thẻ 3 ý (Bizzi SWE) trên desktop `> 1180px`, tự động gập `1fr` ở `<= 1180px`. | `src/components/ExperienceCard.astro`, `src/styles/kit-room.css` |
| **Regression Guard E2E** | Chưa kiểm tra đồng nhất mép thẻ Experience trên desktop. | Thêm test kiểm tra `#experience .co-group` đủ 2 công ty và 3 thẻ `.season` trùng khít `left`, `right`, `width` (`<= 1px`). | `tests/e2e/portfolio.spec.ts` |

---

## Biên bản kiểm thử | Verification Receipt

- `npm test`: `11/11` file, `104/104` passed.
- `npm run build` + `npm run qa:scan`: `3` trang static + `2` PDF 1 trang A4, `0` lỗi nội dung.
- `npm run qa:contrast`: `0` lỗi tương phản WCAG AA trên `/`, `/labs`, `/404` (`1440px` & `390px`, Light & Dark).
- Experience overlap & overflow audit (`1440×900`, `667×375`, `390×844`, Light & Dark): `0` tràn ngang, `0` chồng chéo `> 0.5px`.
- `npm run test:e2e`: `42/42` passed (bao gồm test kiểm tra chiều rộng và mép viền thẻ Experience).
- Visual QA subagent: duyệt đạt cả Desktop Light, Desktop Dark và Mobile `390×844`.
