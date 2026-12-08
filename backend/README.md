# Homestay Dorm Backend

API NestJS phục vụ đăng nhập, quản lý quy trình thuê và trả phòng, thanh toán và quản trị. Dữ liệu nghiệp vụ lưu trên PostgreSQL. Minh chứng thanh toán được lưu qua Supabase Storage.

## Chạy backend

Cài thư viện và chọn PostgreSQL theo [hướng dẫn ở README gốc](../README.md#chạy-trên-máy-cá-nhân). Từ thư mục gốc, chạy `npm --prefix backend run start:dev`. API mặc định ở `http://localhost:3001`.

## Biến môi trường

Tạo `backend/.env.local` từ [mẫu cấu hình](.env.example). NestJS ưu tiên `.env.local` trước `.env`.

| Biến | Mục đích |
| --- | --- |
| `DATABASE_URL` | Chuỗi kết nối PostgreSQL. Dùng giá trị mẫu cho Docker hoặc chuỗi lấy từ Supabase. |
| `SUPABASE_URL`, `SUPABASE_KEY` | URL dự án và khóa dùng cho Storage. Backend cần hai biến này khi khởi động. |
| `AUTH_TOKEN_SECRET` | Khóa ký phiên đăng nhập. Đặt giá trị ngẫu nhiên riêng cho từng môi trường và giữ ổn định qua các lần khởi động lại. |
| `PORT` | Cổng API, mặc định là `3001`. |
| `FRONTEND_ORIGIN` | Thêm origin của frontend vào danh sách CORS. Backend đã cho phép `http://localhost:3006`. |

Giữ thông tin kết nối và khóa bí mật trong tệp cấu hình local.

## Supabase Storage

1. Tạo bucket `minh_chung_thanh_toan` trong mục **Storage** của Dashboard. Bật **Public bucket** cho môi trường demo vì backend trả URL công khai để hiển thị ảnh. Ai có URL đều xem được tệp, nên dùng ảnh mẫu. [Tài liệu về bucket](https://supabase.com/docs/guides/storage/buckets/fundamentals)
2. Backend ghi ảnh dưới thư mục `public/`. Nếu dùng publishable key, cấp quyền `INSERT`, `SELECT` và `UPDATE` cho vai trò `anon`, giới hạn đúng bucket và thư mục này. Ba quyền này phục vụ lần upload dùng `upsert`. Nếu dùng secret key, chỉ đặt khóa trong cấu hình backend vì khóa có thể bỏ qua RLS. [Quyền Storage](https://supabase.com/docs/guides/storage/security/access-control), [API key Supabase](https://supabase.com/docs/guides/getting-started/api-keys)
3. Mở luồng thanh toán tiền cọc hoặc trả phòng và tải ảnh PNG mẫu. Kiểm tra ảnh hiển thị được từ minh chứng đã lưu.

## Tổ chức mã nguồn

- `src/contracts/` đăng ký các controller qua `ContractsModule`. Các thư mục nghiệp vụ bao gồm đăng ký, lịch xem, đặt cọc, hợp đồng, phiếu thu, bàn giao, trả phòng, danh mục phòng/giường và quản trị.
- `src/auth/` chịu trách nhiệm xác thực, băm mật khẩu và kiểm tra quyền theo vai trò. Các API `/contracts/...` nhận `Authorization: Bearer <accessToken>`. Endpoint dọn phiếu cọc hết hạn yêu cầu tài khoản quản trị.
- `src/database/` quản lý kết nối và giao dịch PostgreSQL. `src/supabase/` quản lý kết nối lưu trữ minh chứng.

Quản trị viên cấp tài khoản nhân sự và đặt mật khẩu khởi tạo.

## Kiểm thử

Chạy từ thư mục gốc của repo.

```bash
npm --prefix backend test -- --runInBand
npm --prefix backend run test:e2e -- --runInBand
npm --prefix backend run build
```

Test nghiệp vụ chạy qua các route NestJS với schema và dữ liệu demo trong database PGlite tạm thời. Tích hợp Supabase được thay bằng dữ liệu giả lập trong test.
