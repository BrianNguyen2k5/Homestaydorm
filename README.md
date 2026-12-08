# Homestay Dorm

Ứng dụng web quản lý ký túc xá tư nhân, hỗ trợ thuê nguyên phòng hoặc thuê giường ở ghép. Dự án thuộc môn Phân tích Thiết kế Hệ thống (CSC12004).

## Chức năng

| Vai trò | Nghiệp vụ |
| --- | --- |
| Nhân viên kinh doanh (Sale) | Tiếp nhận đăng ký thuê, tra cứu phòng và giường, đặt lịch xem phòng, lập phiếu đặt cọc, hợp đồng và phiếu trả phòng |
| Kế toán | Xử lý tiền cọc, lập và xác nhận phiếu thu, đối soát và thanh toán khi khách trả phòng |
| Quản lý | Xác nhận cọc chuyển khoản, bàn giao phòng và tài sản, theo dõi trạng thái phòng và giường, kiểm tra hiện trạng và xác nhận đối soát trả phòng |
| Quản trị | Quản lý người dùng, phòng, giường, tài sản, dịch vụ, nội quy và điều kiện thuê |

## Chạy trên máy cá nhân

Cần Git để clone, Node.js 22 kèm npm và một dự án Supabase để lưu minh chứng thanh toán. Cài Docker Compose v2 nếu chọn chạy PostgreSQL trên máy.

### 1. Clone và cài thư viện

```bash
git clone https://github.com/BrianNguyen2k5/Homestaydorm.git HomestayDorm
cd HomestayDorm
npm --prefix backend ci
npm --prefix frontend ci
```

### 2. Chọn PostgreSQL và cấu hình backend

Tạo `backend/.env.local` từ [backend/.env.example](backend/.env.example) nếu chưa có. Đặt `DATABASE_URL` theo một trong hai cách dưới đây.

#### PostgreSQL trên máy qua Docker

Giữ `DATABASE_URL` mẫu để backend kết nối tới `localhost:5433`.

```bash
docker compose up -d --wait postgres
```

Khi tạo volume lần đầu, PostgreSQL chạy các tệp trong [database/migration](database/migration/) theo số thứ tự. Tệp `002_data_seeding.sql` xóa dữ liệu nghiệp vụ trước khi nạp lại dữ liệu demo, nên chỉ chạy tệp này trên cơ sở dữ liệu dành cho demo.

Nếu volume đã có dữ liệu từ bản trước, chạy riêng bản cập nhật phiếu cọc sau khi PostgreSQL khởi động.

```bash
docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U homestay -d homestay_dorm -f /docker-entrypoint-initdb.d/003_deposit_rejection_reason.sql
```

#### PostgreSQL trên Supabase

Trong Dashboard Supabase, mở **Connect** và lấy chuỗi kết nối PostgreSQL cho `DATABASE_URL`. Chọn **Session pooler** nếu mạng chỉ hỗ trợ IPv4. Với database mới dành cho demo, chạy lần lượt `001_schema.sql`, `002_data_seeding.sql` và `003_deposit_rejection_reason.sql` trong SQL Editor. Với database đã có dữ liệu, áp dụng riêng `003_deposit_rejection_reason.sql` nếu chưa cập nhật. [Hướng dẫn kết nối PostgreSQL của Supabase](https://supabase.com/docs/guides/database/connecting-to-postgres)

### 3. Cấu hình lưu trữ và đăng nhập

Đặt `SUPABASE_URL`, `SUPABASE_KEY` và `AUTH_TOKEN_SECRET` trong `backend/.env.local`. Backend dùng hai biến Supabase để kết nối Storage dù PostgreSQL chạy ở Docker hay Supabase. Bucket minh chứng chính là `minh_chung_thanh_toan`. Xem [cách thiết lập bucket và quyền upload](backend/README.md#supabase-storage).

Frontend mặc định gọi API tại `http://localhost:3001`. Nếu đổi địa chỉ API hoặc frontend, xem [cấu hình địa chỉ và CORS](frontend/README.md#chạy-frontend).

### 4. Chạy ứng dụng

Mở hai terminal ở thư mục gốc và chạy mỗi lệnh trong một terminal.

```bash
npm --prefix backend run start:dev
npm --prefix frontend run dev
```

Mở [trang đăng nhập](http://localhost:3006/login) hoặc kiểm tra API tại [localhost:3001](http://localhost:3001). Sau khi nạp dữ liệu demo, cả bốn tài khoản dưới đây dùng mật khẩu `123`. Khi thử chức năng tra cứu khách, nhập số điện thoại mẫu `0000000001` hoặc CCCD mẫu `000000000001`.

| Vai trò | Email demo |
| --- | --- |
| Sale | `sale@homestay.local` |
| Kế toán | `accounting@homestay.local` |
| Quản lý | `manager@homestay.local` |
| Quản trị | `staff@homestay.local` |

## Kiến trúc và sơ đồ

Frontend dùng **Next.js**, **TypeScript** và **Tailwind CSS**. Backend dùng **NestJS** và trình điều khiển `pg` để truy vấn **PostgreSQL**. **Supabase Storage** lưu tệp minh chứng thanh toán.

```mermaid
flowchart LR
    UI["Trình duyệt · Next.js"] -->|"HTTP / JSON"| API["NestJS controller"]
    API --> SERVICE["NestJS service"]
    SERVICE --> DB["PostgreSQL"]
    SERVICE --> STORAGE["Supabase Storage"]
```

Xem thêm [tài liệu nghiệp vụ đồ án](Prompt/PROJECT_INFO.md) và [thứ tự xử lý các quy trình](Prompt/PROJECT_FLOW.txt).

## Cấu trúc thư mục

```text
.
├── frontend/
│   └── src/
│       ├── app/                    # Các trang Next.js
│       └── features/               # Đăng nhập, giao diện và API theo nghiệp vụ
├── backend/
│   ├── src/
│   │   ├── auth/                   # Đăng nhập và phiên người dùng
│   │   ├── contracts/              # Quy trình thuê, thanh toán và quản trị
│   │   ├── database/               # Kết nối và giao dịch PostgreSQL
│   │   └── supabase/               # Tích hợp lưu trữ chứng từ
│   └── test/                       # Kiểm thử API
├── database/
│   ├── migration/                  # Schema PostgreSQL và dữ liệu demo
│   └── UpdateDatabase.md           # Ghi chú cập nhật cơ sở dữ liệu
├── Prompt/                         # Đặc tả nghiệp vụ và tài liệu thiết kế
└── docker-compose.yml              # PostgreSQL cho môi trường phát triển
```

## Kiểm tra và build

```bash
npm --prefix backend test -- --runInBand
npm --prefix backend run test:e2e -- --runInBand
npm --prefix backend run build
npm --prefix frontend run lint
npm --prefix frontend run build
```

Xem thêm [README backend](backend/README.md) và [README frontend](frontend/README.md).
