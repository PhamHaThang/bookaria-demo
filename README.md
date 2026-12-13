# Bookaria Demo

Trang xem video demo chính thức của nền tảng **Bookaria**, thiết kế đồng nhất theo hệ thống giao diện trung tính sáng/tối (`Cal.com neutral palette`, font `Inter`, header kính mờ, footer tối) và tối ưu để triển khai trên **Vercel**.

## Triển khai lên Vercel

1. Đẩy thư mục `bookaria-demo` lên một repository GitHub mới (ví dụ `bookaria-demo`).
2. Vào **Vercel → Add New Project** → chọn repo `bookaria-demo`.
3. Vercel tự nhận diện cấu hình Vite (`pnpm build` → `dist/`) từ `vercel.json`.
4. (Tùy chọn) Gắn biến môi trường `VITE_DEMO_VIDEO_URL` trong **Settings → Environment Variables**.

## Cách thay đổi video demo dễ dàng

Ứng dụng tự nhận diện loại nguồn video từ `VITE_DEMO_VIDEO_URL` (ưu tiên) hoặc `public/demo-config.json`:

1. **Cách khuyên dùng (Cloudflare R2 / Vercel Blob — không giới hạn 100 MB của GitHub):**
   - Upload file `.mp4` lên R2 (bạn đã có sẵn R2 trong hệ thống Bookaria) hoặc Vercel Blob, lấy link công khai `https://.../bookaria-demo.mp4`.
   - Dán link vào biến môi trường `VITE_DEMO_VIDEO_URL` trên Vercel hoặc `public/demo-config.json`.
   - **Mẹo cập nhật 0 giây:** Nếu giữ nguyên tên file trên R2 và ghi đè file mới cùng key, trang Vercel tự phát video mới mà **không cần sửa code hay redeploy**.
2. **Cách nhẹ nhất (YouTube Unlisted):**
   - Tải video lên YouTube ở chế độ *Không công khai (Unlisted)* rồi dán thẳng link YouTube vào `VITE_DEMO_VIDEO_URL` hoặc `public/demo-config.json`. Hỗ trợ tự chuyển độ phân giải và nhảy tới từng chapter.
3. **Sửa nhanh trên GitHub (không đụng code React):**
   - Mở trực tiếp `public/demo-config.json` trên GitHub, nhấn biểu tượng cây bút sửa `videoUrl`, `title`, `subtitle` hoặc mốc thời gian `chapters`, commit là Vercel tự deploy lại trong ~30 giây.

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
