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

Yêu cầu Node.js 22, npm, Docker Compose v2 và một dự án Supabase để cấu hình Storage.

### 1. Clone và cài thư viện

```bash
git clone https://github.com/BrianNguyen2k5/Homestaydorm.git
cd Homestaydorm
npm --prefix backend ci
npm --prefix frontend ci
```

### 2. Khởi động PostgreSQL

```bash
docker compose up -d --wait postgres
```

PostgreSQL lắng nghe ở cổng `5433`. Khi tạo volume lần đầu, container chạy các tệp trong [database/migration](database/migration/) theo số thứ tự. Tệp `002_data_seeding.sql` nạp dữ liệu demo và xóa dữ liệu nghiệp vụ hiện có trước khi nạp lại.

Nếu volume đã có dữ liệu từ bản trước, chạy riêng bản cập nhật phiếu cọc sau khi PostgreSQL khởi động.

```bash
docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U homestay -d homestay_dorm -f /docker-entrypoint-initdb.d/003_deposit_rejection_reason.sql
```

### 3. Cấu hình API và lưu trữ

Sao chép [backend/.env.example](backend/.env.example) thành `backend/.env.local`. Giữ `DATABASE_URL` mẫu nếu dùng PostgreSQL từ Docker Compose. Điền URL và khóa Supabase của dự án riêng, đồng thời đặt `AUTH_TOKEN_SECRET` cho phiên đăng nhập.

NestJS cần `SUPABASE_URL` và `SUPABASE_KEY` để khởi động. Để thử tải minh chứng thanh toán, tạo hai bucket `minh_chung_thanh_toan` và `banking_bills`. Ứng dụng tải tệp bằng khóa backend và trả về URL công khai. Cấu hình quyền upload cho khóa đã chọn và dùng tệp mẫu khi thử.

Nếu đổi địa chỉ API, đặt `NEXT_PUBLIC_API_BASE_URL` trong `frontend/.env.local`. Khi đổi địa chỉ frontend, cập nhật `FRONTEND_ORIGIN` ở backend cho khớp.

### 4. Chạy ứng dụng

Mở hai terminal ở thư mục gốc và chạy mỗi lệnh trong một terminal.

```bash
npm --prefix backend run start:dev
npm --prefix frontend run dev
```

Mở [trang đăng nhập](http://localhost:3006/login). Có thể kiểm tra API tại [localhost:3001](http://localhost:3001). Cả bốn tài khoản trong dữ liệu demo dùng mật khẩu `123`. Khi thử chức năng tra cứu khách, nhập số điện thoại mẫu `0000000001` hoặc CCCD mẫu `000000000001`.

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

Mỗi tệp `.drawio.xml` trong [thư mục sơ đồ](3-layer-and-sequence-diagram/) gồm hai trang. Sơ đồ ba lớp thể hiện cách phân chia trách nhiệm của giao diện, xử lý nghiệp vụ và truy cập dữ liệu. Sơ đồ tuần tự mô tả thứ tự tương tác giữa các thành phần khi thực hiện một ca sử dụng. Mở tệp bằng diagrams.net để xem cả hai trang.

| Thư mục | Ca sử dụng tiêu biểu |
| --- | --- |
| [Sale](3-layer-and-sequence-diagram/Sale/) | Đăng ký, lịch xem phòng, đặt cọc, lập hợp đồng |
| [KeToan](3-layer-and-sequence-diagram/KeToan/) | Tính tiền cọc, lập phiếu thu, đối soát trả phòng |
| [Quanly](3-layer-and-sequence-diagram/Quanly/) | Bàn giao, kiểm tra tài sản, xác nhận đối soát |
| [QuanTri](3-layer-and-sequence-diagram/QuanTri/) | Quản trị người dùng, phòng, giường, dịch vụ và tài sản |

Xem thêm [danh mục ca sử dụng theo vai trò](3-layer-and-sequence-diagram/DanhSach_UseCase_Theo_VaiTro.txt) và [tài liệu nghiệp vụ đồ án](Prompt/PROJECT_INFO.md).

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
├── 3-layer-and-sequence-diagram/    # Sơ đồ draw.io theo vai trò
├── Prompt/                         # Đặc tả nghiệp vụ và tài liệu thiết kế
└── docker-compose.yml              # PostgreSQL cho môi trường phát triển
```

## Kiểm tra và build

```bash
npm --prefix backend test
npm --prefix backend run build
npm --prefix frontend run lint
npm --prefix frontend run build
```
