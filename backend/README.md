# Homestay Dorm Backend

API NestJS phục vụ đăng nhập, quản lý quy trình thuê và trả phòng, thanh toán và quản trị. Dữ liệu nghiệp vụ lưu trên PostgreSQL. Minh chứng thanh toán được lưu qua Supabase Storage.

Xem [README của dự án](../README.md#chạy-trên-máy-cá-nhân) để cấu hình và khởi chạy ứng dụng. Các biến môi trường được khai báo trong [mẫu cấu hình](.env.example).

## Tổ chức mã nguồn

- `src/contracts/` đăng ký các controller qua `ContractsModule`. Các thư mục nghiệp vụ bao gồm đăng ký, lịch xem, đặt cọc, hợp đồng, phiếu thu, bàn giao, trả phòng, danh mục phòng/giường và quản trị.
- `src/auth/` chịu trách nhiệm xác thực, băm mật khẩu và kiểm tra quyền theo vai trò. Các API `/contracts/...` nhận `Authorization: Bearer <accessToken>`. Endpoint dọn phiếu cọc hết hạn yêu cầu tài khoản quản trị.
- `src/database/` quản lý kết nối và giao dịch PostgreSQL. `src/supabase/` quản lý kết nối lưu trữ minh chứng.

Quản trị viên cấp tài khoản nhân sự và đặt mật khẩu khởi tạo. Đặt `AUTH_TOKEN_SECRET` thành một giá trị ngẫu nhiên riêng cho môi trường để giữ hiệu lực phiên sau khi API khởi động lại.

## Kiểm thử

```bash
npm test -- --runInBand
npm run test:e2e -- --runInBand
```

Test nghiệp vụ chạy qua các route NestJS với schema và dữ liệu demo trong database PGlite tạm thời. Tích hợp Supabase được thay bằng dữ liệu giả lập trong test.
