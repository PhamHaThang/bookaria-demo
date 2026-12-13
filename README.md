# Bookaria Demo

Trang xem video demo chính thức của nền tảng **Bookaria**, thiết kế đồng nhất theo hệ thống giao diện trung tính sáng/tối (`Cal.com neutral palette`, font `Inter`, header kính mờ, footer tối) và tối ưu để triển khai trên **Vercel**.

## Video riêng theo theme Sáng / Tối

Ứng dụng hỗ trợ tự đổi video (và poster) khớp với theme người xem đang bật, đồng thời giữ nguyên giây đang phát khi chuyển theme:

- `VITE_DEMO_VIDEO_URL_LIGHT` / `videoUrlLight`: Video bản giao diện Sáng.
- `VITE_DEMO_VIDEO_URL_DARK` / `videoUrlDark`: Video bản giao diện Tối.
- `VITE_DEMO_VIDEO_URL` / `videoUrl`: Link dùng chung nếu chỉ có 1 video (hoặc làm fallback nếu thiếu 1 bên).

## Triển khai lên Vercel

1. Đẩy thư mục `bookaria-demo` lên một repository GitHub mới (vd `bookaria-demo`).
2. Vào **Vercel → Add New Project** → chọn repo `bookaria-demo`.
3. Vercel tự nhận diện cấu hình Vite (`pnpm build` → `dist/`) từ `vercel.json`.
4. Thêm các biến môi trường trong **Settings → Environment Variables**:
   - `VITE_DEMO_VIDEO_URL_LIGHT` (nếu có bản Sáng)
   - `VITE_DEMO_VIDEO_URL_DARK` (nếu có bản Tối)
   - hoặc `VITE_DEMO_VIDEO_URL` (nếu dùng chung 1 video).

## Cách thay đổi video demo dễ dàng

1. **Cloudflare R2 / Vercel Blob (Khuyên dùng nhất):**
   - Upload 2 file cố định lên R2 (vd `demo/bookaria-demo-light.mp4` và `demo/bookaria-demo-dark.mp4`) rồi điền vào `VITE_DEMO_VIDEO_URL_LIGHT` & `VITE_DEMO_VIDEO_URL_DARK` trên Vercel.
   - Khi có bản quay mới, chỉ cần **upload đè đúng tên file trên R2** → **không cần sửa code hay redeploy Vercel**.
2. **YouTube Unlisted (Nhẹ nhất):**
   - Tải video lên YouTube ở chế độ *Không công khai (Unlisted)* rồi dán link vào `VITE_DEMO_VIDEO_URL_LIGHT` / `VITE_DEMO_VIDEO_URL_DARK` hoặc sửa `public/demo-config.json`.
3. **Sửa nhanh trực tiếp trên GitHub:**
   - Mở `public/demo-config.json` trên GitHub để sửa `videoUrlLight`, `videoUrlDark`, `title`, `subtitle` hoặc mốc thời gian `chapters`, commit là Vercel tự deploy lại trong ~30 giây.

## Phát triển cục bộ

```sh
pnpm install
pnpm dev
```

Kiểm tra trước khi đẩy:

```sh
pnpm check
pnpm test
pnpm build
```
