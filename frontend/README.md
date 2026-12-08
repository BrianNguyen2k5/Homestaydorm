# Homestay Dorm Frontend

Giao diện Next.js cho nhân viên kinh doanh, kế toán, quản lý và quản trị viên.

## Chạy frontend

Sau khi [cấu hình và khởi động backend](../README.md#chạy-trên-máy-cá-nhân), chạy các lệnh sau từ thư mục gốc.

```bash
npm --prefix frontend ci
npm --prefix frontend run dev
```

Mở [localhost:3006/login](http://localhost:3006/login). Lệnh dev sử dụng Webpack. Next.js biên dịch trang khi mở lần đầu.

Frontend mặc định gọi `http://localhost:3001`. Nếu API chạy ở địa chỉ khác, tạo `frontend/.env.local` và đặt `NEXT_PUBLIC_API_BASE_URL` thành địa chỉ gốc của API. Nếu frontend chạy ở origin khác, cập nhật `FRONTEND_ORIGIN` trong `backend/.env.local`.

## Đường dẫn và mã nguồn

| Đường dẫn | Mục đích |
| --- | --- |
| `/login` | Đăng nhập vào hệ thống. |
| `/operations` | Mở trang nghiệp vụ mặc định theo vai trò. |
| `/operations/[section]` | Các trang nghiệp vụ như `registrations`, `deposits`, `room-status` và `admin-users`. |
| `/contracts` | Đường dẫn cũ chuyển tiếp tới `/operations`. |

Next.js đăng ký trang trong `src/app/`. Mã đăng nhập ở `src/features/auth/`. Trong `src/features/contracts/`, các thư mục `api/`, `state/`, `components/` và `workflows/` chứa phần gọi API, trạng thái, giao diện dùng chung và giao diện theo từng nghiệp vụ.

## Kiểm tra và build

```bash
npm --prefix frontend run lint
npm --prefix frontend run build
```

ESLint hiện báo lỗi `@typescript-eslint/no-explicit-any` ở một số tệp nghiệp vụ. Lệnh build chạy riêng với ESLint.
