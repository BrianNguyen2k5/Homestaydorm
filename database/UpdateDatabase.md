# BÁO CÁO TỔNG HỢP CẬP NHẬT CƠ SỞ DỮ LIỆU (12/07/2026)

Tài liệu này tổng hợp toàn bộ các thay đổi về cấu trúc bảng (Schema), dữ liệu mẫu (Seeding) và các bảng dữ liệu đã được bổ sung nhằm đồng bộ hóa với luồng nghiệp vụ thực tế của hệ thống Homestay Dorm.
Dựa vào nội dung của PROJECT_FLOW.md

---

## I. THAY ĐỔI CẤU TRÚC DATABASE (`001_schema.sql`)

Dưới đây là chi tiết các cột được thêm, xóa và thay đổi giá trị mặc định để phù hợp với luồng nghiệp vụ:

### 1. Bảng Phiếu Đặt Cọc (`PhieuDatCoc`)

- **Bổ sung cột `"PhuongThucThanhToan"`**: `VARCHAR(50)` đi kèm ràng buộc `CHECK ("PhuongThucThanhToan" IN ('Tiền mặt', 'Banking'))`. Dùng để ghi nhận phương thức khách hàng đóng tiền cọc.
- **Bổ sung cột `"AnhBill"`**: `VARCHAR(255)`. Dùng để lưu trữ link ảnh bill chuyển khoản (Minh chứng giao dịch) khi khách chọn thanh toán Banking.
- **Bổ sung cột `"MaPhieuDK"`**: `VARCHAR(20) NOT NULL` và khóa ngoại liên kết tới `"PhieuDangKy"("MaPhieuDK")` để lưu giữ thông tin phiếu đăng ký tạo ra giao dịch đặt cọc này.

### 2. Bảng Hợp Đồng Thuê (`HopDongThue`)

- **Loại bỏ cột `"KyThanhToan"`**: Xóa cột `"KyThanhToan" VARCHAR(50) NOT NULL` vì nghiệp vụ thanh toán của Homestay Dorm là mặc định hàng tháng (đã được cấu hình cứng trong cách tính toán kỳ thu), việc lưu thêm cột này là dư thừa.
- **Thay đổi giá trị mặc định của `"TrangThai"`**:
  - Cũ: `DEFAULT 'Đang hoạt động'`
  - Mới: `DEFAULT 'Chờ thanh toán kỳ đầu'`
  - _Lý do_: Hợp đồng mới lập bắt buộc phải ở trạng thái chờ đóng tiền kỳ đầu, chỉ sau khi có phiếu thu kỳ đầu được thanh toán thành công mới chuyển sang chờ bàn giao và đang hoạt động.

### 3. Bảng Phiếu Thu (`PhieuThu`)

- **Thay đổi giá trị mặc định của `"TrangThai"`**:
  - Cũ: `DEFAULT 'Chờ thanh toán'`
  - Mới: `DEFAULT 'Chưa thanh toán'`
  - _Lý do_: Đồng bộ hóa thuật ngữ với NestJS backend (code backend định nghĩa trạng thái chưa đóng tiền của phiếu thu là `'Chưa thanh toán'`).

### 4. Bảng Phiếu Trả Phòng (`PhieuTraPhong`)

- **Thay đổi giá trị mặc định của `"TrangThai"`**:
  - Cũ: `DEFAULT 'Chờ duyệt'`
  - Mới: `DEFAULT 'Chờ ghi nhận tình trạng tài sản'`
  - _Lý do_: Loại bỏ trạng thái `'Chờ duyệt'` không có trong tài liệu luồng nghiệp vụ. Khi Sale lập phiếu trả phòng, hệ thống tự động đưa về trạng thái chờ Quản lý đi kiểm tra và ghi nhận tài sản.

### 5. Bảng Phòng (`Phong`)

- **Bổ sung khóa ngoại cho `"MaCN"`**: Thêm ràng buộc `FOREIGN KEY ("MaCN") REFERENCES "ChiNhanh"("MaCN") ON DELETE RESTRICT` để liên kết chính xác Phòng với Chi nhánh tương ứng.

---

## II. CẬP NHẬT DỮ LIỆU SEEDING (`002_data_seeding.sql`)

Dữ liệu mẫu đã được mở rộng mạnh mẽ nhằm đảm bảo **mọi bảng có cột trạng thái đều chứa đầy đủ tất cả các loại trạng thái có thể xảy ra**. Đồng thời, thiết lập thêm các phòng và giường mới để tránh xung đột dữ liệu.

### 1. Bổ sung thực thể vật lý (Phòng & Giường)

- Đã bổ sung thêm các phòng từ `PH_005` đến `PH_009` và các giường tương ứng từ `G13` đến `G20` tại chi nhánh Bình Thạnh (`CN_002`) để làm dữ liệu nền biểu diễn đủ loại trạng thái phòng/giường:
  - **Trống**: Phòng `PH_002` (còn trống giường G6), `PH_005` (giường G14), `PH_007` (giường G20).
  - **Đang xử lý**: Các giường `G6` (sau khi xem phòng thành công), `G7` (chờ đóng cọc), `G8` (chờ duyệt cọc banking), `G9` (phiếu cọc nháp), phòng `PH_008` (đang xử lý).
  - **Đã đặt**: Các giường `G10` (đã cọc thành công, chờ ký HĐ), `G11` (chờ bàn giao), phòng `PH_009` (đã cọc nguyên phòng).
  - **Có người ở**: Phòng `PH_001`, giường `G12`, `G15`, `G16`, `G17`, `G18`, `G19`.
  - **Bảo trì**: Phòng `PH_005` và giường `G13`.

### 2. Các bảng nghiệp vụ đã bổ sung & Trạng thái mẫu bao phủ

| Tên bảng                     | Các trạng thái hiện có trong file Seeding mới                                                                                                                     | Ghi chú & Ràng buộc nhất quán dữ liệu                                                                                                                                                                                                                                                                 |
| :--------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`PhieuDangKy`**            | `Chờ xử lý`, `Đang đặt cọc`, `Hoàn tất`, `Hủy`                                                                                                                    | Phủ đủ 4 trạng thái. Chuyển sang `Đang đặt cọc` khi chốt xem phòng thành công và chuyển sang `Hoàn tất` sau khi thanh toán cọc thành công.                |
| **`LichXemPhong`**           | `Chờ xem`, `Đã xem`, `Thành công`, `Hủy`                                                                                                                          | Phủ đủ 4 trạng thái. Lịch xem `LXP_004` trạng thái `Thành công` dẫn tới việc khóa giữ phòng G6 thành `Đang xử lý`.                                                                                                                                                                                    |
| **`PhieuDatCoc`**            | `Chờ xử lý`, `Chờ thanh toán`, `Chờ duyệt`, `Đã đặt cọc`, `Hủy đặt cọc`, `Hoàn cọc`                                                                               | **Phủ đủ 6 trạng thái**.<br>Mỗi phiếu đặt cọc liên kết trực tiếp tới một Phiếu đăng ký qua cột `MaPhieuDK`. Các phiếu đặt cọc đã thanh toán thành công chuyển Phiếu đăng ký liên kết sang `Hoàn tất`. |
| **`HopDongThue`**            | `Chờ thanh toán kỳ đầu`, `Chờ bàn giao`, `Đang hoạt động`, `Đã thanh lý`                                                                                          | **Phủ đủ 4 trạng thái**.<br>Hợp đồng mới lập `HD_003` ở trạng thái `Chờ thanh toán kỳ đầu`. Hợp đồng đã đóng tiền kỳ đầu `HD_004` ở trạng thái `Chờ bàn giao`.                                                                                                                                        |
| **`PhieuThu`**               | `Chưa thanh toán`, `Đã thanh toán`, `Hủy`                                                                                                                         | Phủ đủ 3 trạng thái. Phiếu thu `HD_001` kỳ 2 được đặt trạng thái `Hủy` biểu diễn trường hợp hủy hóa đơn sai lệch chỉ số điện nước.                                                                                                                                                                    |
| **`PhieuTraPhong`**          | `Chờ ghi nhận tình trạng tài sản`, `Đã ghi nhận tình trạng tài sản`, `Chờ xác nhận bảng đối soát`, `Khách hàng xác nhận`, `Đã thanh toán`, `Đã hoàn thành`, `Hủy` | **Phủ đủ 7 trạng thái**.<br>Từ khởi tạo (`PTP_002`), đã nghiệm thu tài sản (`PTP_003`), đã lập bảng đối soát (`PTP_004`), khách đồng ý đối soát (`PTP_005`), đã hoàn tiền/thu thêm (`PTP_006`), đã ký biên bản trả phòng (`PTP_001`), và cả trường hợp khách đổi ý hủy yêu cầu trả phòng (`PTP_007`). |
| **`BangDoiSoat`**            | `Chờ xác nhận`, `Đã xác nhận`, `Đã thanh toán`, `Hoàn tất`                                                                                                        | Phủ đủ 4 trạng thái đối soát thực tế của nghiệp vụ kế toán trả phòng.                                                                                                                                                                                                                                 |
| **`BienBanTraPhong`**        | _(Không có cột trạng thái)_                                                                                                                                       | Bổ sung các biên bản `BBTP_001` và `BBTP_006` liên kết với phiếu trả phòng tương ứng.                                                                                                                                                                                                                 |
| **`PhieuBaoTriPhongGiuong`** | `Đang bảo trì`, `Đã bảo trì xong`                                                                                                                                 | Bổ sung thêm phiếu bảo trì `MBT_002` cho giường `G13` (đang bảo trì).                                                                                                                                                                                                                                 |

---

## III. ĐỒNG BỘ LOGIC BACKEND CODE (NESTJS)

Để tránh phát sinh lỗi biên dịch và runtime, code backend đã được cập nhật tương ứng:

1. **`contracts.service.ts`**: Bỏ trường `KyThanhToan` và tham số `paymentCycle` trong câu lệnh insert SQL Hợp đồng thuê.
2. **`contracts-sale.service.ts`**:
    - Cập nhật hàm `payDeposit` để lưu trữ cột `PhuongThucThanhToan` và `AnhBill` khi ghi nhận thanh toán cọc.
    - Loại bỏ toàn bộ các câu lệnh tự động cập nhật trạng thái `PhieuDangKy` sang `'Hủy'` khi phiếu cọc bị hủy/quá hạn để giữ tính đúng đắn cho lịch sử phiếu đăng ký.
    - Thêm kiểm tra validation (bắt buộc nhập `hoTen`, `soDienThoai`, `cccd`, `ngayDuKienVaoO`) trong `createRegistration` để tránh lỗi ràng buộc `NOT NULL` của CSDL.
    - Cập nhật hàm `createDeposit` để nhận `maPhieuDK` từ Client, kiểm tra tính hợp lệ (phiếu đăng ký phải tồn tại và đang ở trạng thái `'Chờ xử lý'`), lấy trực tiếp thông tin khách hàng liên kết để lưu trữ khóa ngoại `MaPhieuDK` vào bảng `PhieuDatCoc`.
    - Thêm logic tự động cập nhật trạng thái `PhieuDangKy` liên kết thành `'Hoàn tất'` khi phiếu cọc được ghi nhận thanh toán thành công (trạng thái `'Đã đặt cọc'`) bằng tiền mặt (trong `payDeposit`) hoặc banking được phê duyệt (trong `approveDepositBanking`).
