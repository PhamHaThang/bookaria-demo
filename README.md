# Bookaria Demo

Trang xem video giới thiệu chính thức của hệ thống **Bookaria**, thiết kế đồng nhất theo giao diện sáng/tối (`Cal.com neutral palette`, font `Inter`, header kính mờ, footer đồng bộ với Bookaria Studio) và cấu hình sẵn để triển khai trên **Cloudflare Pages**.

## Video riêng theo theme Sáng / Tối

Ứng dụng hỗ trợ tự đổi video (và poster) khớp với giao diện người xem đang bật, đồng thời giữ nguyên giây đang phát khi chuyển giữa theme Sáng và Tối:

- `VITE_DEMO_VIDEO_URL_LIGHT` / `videoUrlLight`: Video bản giao diện Sáng.
- `VITE_DEMO_VIDEO_URL_DARK` / `videoUrlDark`: Video bản giao diện Tối.
- `VITE_DEMO_VIDEO_URL` / `videoUrl`: Link dùng chung nếu chỉ có 1 video (hoặc làm fallback nếu thiếu 1 bên).

## Triển khai lên Cloudflare Pages

1. Đẩy thư mục `bookaria-demo` lên một repository GitHub (hoặc GitLab).
2. Vào **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git** và chọn repository `bookaria-demo`.
3. Thiết lập thông số build:
   - **Framework preset**: `Vite` (hoặc `None`)
   - **Build command**: `pnpm build`
   - **Build output directory**: `dist`
4. Thêm các biến môi trường trong **Settings → Environment variables** (cho `Production` và `Preview` nếu cần):
   - `VITE_DEMO_VIDEO_URL_LIGHT` (bản Sáng)
   - `VITE_DEMO_VIDEO_URL_DARK` (bản Tối)
   - hoặc `VITE_DEMO_VIDEO_URL` (dùng chung 1 video).
5. Quy tắc cache cho `/demo-config.json` (`must-revalidate`) và `/assets/*` (`immutable`) đã được cấu hình sẵn trong [public/_headers](public/_headers).

> **Lưu ý:** Với ứng dụng Vite, các biến `VITE_*` được nhúng vào mã nguồn tại thời điểm build. Sau khi thay đổi biến môi trường trên Cloudflare Pages, hãy vào **Deployments → Retry deployment** để cập nhật bản build mới.

## Cách thay đổi video và mục lục demo

1. **Cloudflare R2 (Khuyên dùng nhất):**
   - Upload 2 file cố định lên bucket R2 gắn domain (vd `https://cdn.bookaria.id.vn/demo/light.mp4` và `https://cdn.bookaria.id.vn/demo/dark.mp4`), rồi điền vào `VITE_DEMO_VIDEO_URL_LIGHT` và `VITE_DEMO_VIDEO_URL_DARK` (hoặc `public/demo-config.json`).
   - Khi có bản quay mới, chỉ cần **upload đè đúng tên file trên R2** (và Purge Cache trên Cloudflare nếu cần) — **không cần sửa code hay deploy lại web**.
2. **YouTube Unlisted (Nhẹ nhất):**
   - Tải video lên YouTube ở chế độ *Không công khai (Unlisted)* rồi dán link vào biến môi trường hoặc `public/demo-config.json`.
3. **Sửa trực tiếp `public/demo-config.json`:**
   - Mở `public/demo-config.json` để sửa `title`, `subtitle`, `videoUrlLight`, `videoUrlDark` hoặc danh sách phân đoạn `chapters`. Khi commit và push lên Git, Cloudflare Pages sẽ tự build lại (nhớ để trống `VITE_DEMO_VIDEO_URL*` nếu muốn lấy link từ file JSON).

## Phát triển cục bộ

```sh
pnpm install
pnpm dev
```

Kiểm tra trước khi đẩy code:

```sh
pnpm check
pnpm test
pnpm build
```
