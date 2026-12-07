# Đặc tả Use Case: Lập lịch xem phòng, cập nhật xem phòng và tra cứu phòng/giường

## 1. Phạm vi nghiệp vụ

Tài liệu này đặc tả 3 use case thuộc nghiệp vụ đăng ký thuê phòng của hệ thống HomeStay Dorm:

- UC-01: Lập lịch xem phòng.
- UC-02: Cập nhật kết quả xem phòng.
- UC-03: Tra cứu phòng/giường.

Ba use case này do nhân viên Sale thực hiện trong giai đoạn sau khi đã lập Phiếu đăng ký và trước khi lập Phiếu đặt cọc. Kết quả của UC cập nhật xem phòng có thể chuyển Phiếu đăng ký sang trạng thái `Đang đặt cọc` và khóa tạm phòng/giường bằng trạng thái `Đang xử lý`.

## 2. Tác nhân và đối tượng liên quan

| Thành phần | Mô tả |
| --- | --- |
| Tác nhân chính | Nhân viên Sale |
| Tác nhân phụ | Khách hàng |
| Đối tượng dữ liệu chính | `PhieuDangKy`, `LichXemPhong`, `DanhSachPhongHenXem`, `Phong`, `Giuong` |
| Use case liên quan | Lập phiếu đăng ký, Tra cứu lịch xem phòng, Lập phiếu đặt cọc |

## 3. Trạng thái sử dụng

| Đối tượng | Trạng thái liên quan |
| --- | --- |
| Phiếu đăng ký | `Chờ xử lý`, `Đang đặt cọc`, `Hủy` |
| Lịch xem phòng | `Chờ xem`, `Đã xem`, `Thành công`, `Hủy` |
| Phòng/Giường | `Trống`, `Đang xử lý`, `Đã đặt`, `Có người ở`, `Bảo trì` |

## 4. UC-01: Lập lịch xem phòng

### 4.1. Mục tiêu

Cho phép nhân viên Sale tạo lịch hẹn xem phòng/giường cho khách hàng dựa trên Phiếu đăng ký đã có, đồng thời ghi nhận danh sách phòng/giường dự kiến dẫn khách đi xem.

### 4.2. Tác nhân

| Loại | Tác nhân |
| --- | --- |
| Chính | Nhân viên Sale |
| Phụ | Khách hàng |

### 4.3. Tiền điều kiện

- Sale đã đăng nhập hệ thống.
- Tồn tại Phiếu đăng ký hợp lệ của khách hàng.
- Phiếu đăng ký đang ở trạng thái `Chờ xử lý`.
- Có ít nhất một phòng/giường phù hợp và đang ở trạng thái `Trống`.

### 4.4. Hậu điều kiện

- Hệ thống tạo mới một bản ghi `LichXemPhong` với trạng thái `Chờ xem`.
- Hệ thống tạo các bản ghi `DanhSachPhongHenXem` tương ứng với danh sách phòng được chọn.
- Trạng thái Phiếu đăng ký chưa thay đổi, vẫn là `Chờ xử lý`.
- Trạng thái Phòng/Giường chưa bị khóa, vẫn là `Trống` cho đến khi khách chốt thuê.

### 4.5. Dữ liệu đầu vào

| Trường | Bắt buộc | Mô tả |
| --- | --- | --- |
| Mã phiếu đăng ký | Có | Dùng để lấy thông tin khách hàng và nhu cầu thuê |
| Danh sách phòng/giường dự kiến xem | Có | Sale chọn từ kết quả tra cứu phòng/giường trống |
| Ngày giờ hẹn xem | Có | Thời điểm Sale dẫn khách đi xem |
| Nhân viên Sale phụ trách | Có | Lấy từ tài khoản đang đăng nhập |

### 4.6. Luồng chính

1. Sale chọn tab `Lịch xem phòng`.
2. Hệ thống mở màn hình `Tra cứu lịch xem phòng`.
3. Sale nhấn nút `Lập`.
4. Hệ thống mở form `Lập lịch xem phòng`.
5. Sale chọn Phiếu đăng ký của khách hàng bằng searchable combobox.
6. Hệ thống hiển thị thông tin khách hàng và nhu cầu thuê từ Phiếu đăng ký.
7. Sale sử dụng UC-03 `Tra cứu phòng/giường` để tìm phòng/giường phù hợp.
8. Sale chọn một hoặc nhiều phòng/giường dự kiến dẫn khách đi xem.
9. Sale nhập ngày giờ hẹn xem.
10. Sale nhấn `Xác nhận`.
11. Hệ thống kiểm tra dữ liệu hợp lệ.
12. Hệ thống tạo `LichXemPhong` ở trạng thái `Chờ xem`.
13. Hệ thống ghi danh sách phòng hẹn xem vào `DanhSachPhongHenXem`, kết quả ban đầu là `Chưa xem`.
14. Hệ thống thông báo lập lịch xem phòng thành công.

### 4.7. Luồng thay thế và ngoại lệ

| Mã | Trường hợp | Xử lý |
| --- | --- | --- |
| A1 | Không tìm thấy Phiếu đăng ký | Hệ thống báo lỗi và không cho tạo lịch |
| A2 | Phiếu đăng ký không ở trạng thái `Chờ xử lý` | Hệ thống báo Phiếu đăng ký không còn hợp lệ để lập lịch xem |
| A3 | Sale chưa chọn phòng/giường | Hệ thống yêu cầu chọn ít nhất một phòng/giường |
| A4 | Ngày giờ hẹn xem không hợp lệ | Hệ thống yêu cầu nhập lại ngày giờ |
| A5 | Phòng/giường được chọn không còn `Trống` tại thời điểm xác nhận | Hệ thống báo danh sách không khả dụng và yêu cầu chọn lại |

### 4.8. Yêu cầu giao diện

- Trường chọn Phiếu đăng ký phải là searchable combobox, cho phép tìm theo:
  - Mã phiếu đăng ký.
  - Họ tên khách hàng.
  - Số điện thoại khách hàng.
- Trường chọn phòng/giường phải hỗ trợ tìm kiếm nhanh và chọn nhiều.
- Các phòng/giường đã chọn phải hiển thị dưới dạng tag/badge và có nút xóa nhanh.
- Không sử dụng input text tự do để nhập mã phòng/giường nếu dữ liệu cần liên kết với CSDL.

## 5. UC-02: Cập nhật kết quả xem phòng

### 5.1. Mục tiêu

Cho phép Sale cập nhật kết quả sau buổi xem phòng: khách đồng ý thuê, đã xem nhưng chưa quyết định, hoặc không đến xem/hủy lịch.

### 5.2. Tác nhân

| Loại | Tác nhân |
| --- | --- |
| Chính | Nhân viên Sale |
| Phụ | Khách hàng |

### 5.3. Tiền điều kiện

- Sale đã đăng nhập hệ thống.
- Tồn tại lịch xem phòng cần cập nhật.
- Lịch xem phòng đang ở trạng thái `Chờ xem` hoặc trạng thái còn cho phép cập nhật theo quy định hệ thống.
- Danh sách phòng/giường đã hẹn xem được lưu trong `DanhSachPhongHenXem`.

### 5.4. Hậu điều kiện

Tùy kết quả cập nhật:

- Nếu khách đồng ý thuê:
  - `LichXemPhong` chuyển sang `Thành công`.
  - `PhieuDangKy` liên quan chuyển sang `Đang đặt cọc`.
  - Phòng/giường khách chốt thuê chuyển sang `Đang xử lý`.
  - Các phòng/giường đã xem nhưng không chọn được ghi nhận là không thuê.
- Nếu khách đã xem nhưng chưa quyết định:
  - `LichXemPhong` chuyển sang `Đã xem`.
  - `PhieuDangKy` giữ nguyên `Chờ xử lý`.
  - Phòng/giường không bị khóa.
- Nếu khách không đến hoặc hủy:
  - `LichXemPhong` chuyển sang `Hủy`.
  - `PhieuDangKy` chuyển sang `Hủy`.
  - Phòng/giường không bị khóa.

### 5.5. Dữ liệu đầu vào

| Trường | Bắt buộc | Mô tả |
| --- | --- | --- |
| Mã lịch xem phòng | Có | Lịch cần cập nhật |
| Kết quả xem phòng | Có | `Thành công`, `Đã xem`, hoặc `Hủy` |
| Hình thức chốt thuê | Bắt buộc nếu thành công | `Đặt phòng` hoặc `Đặt giường` |
| Danh sách phòng/giường chốt thuê | Bắt buộc nếu thành công | Mã phòng hoặc mã giường khách đồng ý thuê |
| Ghi chú kết quả | Không | Lý do hủy, khách chưa quyết định, ghi chú tư vấn |

### 5.6. Luồng chính: Khách xem phòng và đồng ý thuê

1. Sale dẫn khách đi xem phòng thực tế theo lịch đã hẹn.
2. Khách đồng ý thuê một hoặc nhiều phòng/giường đã xem.
3. Sale mở tab `Lịch xem phòng`.
4. Sale chọn lịch cần cập nhật.
5. Sale chọn chức năng `Cập nhật lịch xem phòng`.
6. Hệ thống hiển thị thông tin lịch, khách hàng và danh sách phòng/giường đã hẹn xem.
7. Sale chọn kết quả `Thành công`.
8. Hệ thống hiển thị lựa chọn hình thức chốt thuê: `Phòng` hoặc `Giường`.
9. Sale chọn đúng phòng/giường khách đồng ý thuê.
10. Sale nhấn `Xác nhận`.
11. Hệ thống kiểm tra phòng/giường được chọn vẫn ở trạng thái `Trống`.
12. Hệ thống cập nhật `LichXemPhong` sang `Thành công`.
13. Hệ thống cập nhật `PhieuDangKy` liên quan sang `Đang đặt cọc`.
14. Hệ thống cập nhật phòng/giường được chốt sang `Đang xử lý`.
15. Hệ thống ghi kết quả chi tiết vào `DanhSachPhongHenXem`.
16. Hệ thống thông báo cập nhật thành công và cho phép Sale chuyển sang nghiệp vụ lập Phiếu đặt cọc.

### 5.7. Luồng thay thế: Khách đã xem nhưng chưa quyết định

1. Sale mở lịch cần cập nhật.
2. Sale chọn kết quả `Đã xem`.
3. Sale nhập ghi chú nếu có.
4. Sale nhấn `Xác nhận`.
5. Hệ thống cập nhật `LichXemPhong` sang `Đã xem`.
6. Hệ thống giữ nguyên `PhieuDangKy` ở trạng thái `Chờ xử lý`.
7. Hệ thống không thay đổi trạng thái phòng/giường.
8. Sale có thể lập lịch xem phòng mới cho khách trong lần sau.

### 5.8. Luồng thay thế: Khách không đến hoặc hủy lịch

1. Sale mở lịch cần cập nhật.
2. Sale chọn `Hủy`.
3. Sale nhập lý do hủy nếu có.
4. Sale nhấn `Xác nhận`.
5. Hệ thống cập nhật `LichXemPhong` sang `Hủy`.
6. Hệ thống cập nhật `PhieuDangKy` liên quan sang `Hủy`.
7. Hệ thống không thay đổi trạng thái phòng/giường.

### 5.9. Ngoại lệ

| Mã | Trường hợp | Xử lý |
| --- | --- | --- |
| E1 | Không tìm thấy lịch xem phòng | Hệ thống báo lỗi và dừng xử lý |
| E2 | Lịch đã bị hủy hoặc đã hoàn tất trước đó | Hệ thống không cho cập nhật lại nếu không có quyền đặc biệt |
| E3 | Khách chốt phòng/giường không nằm trong danh sách đã hẹn xem | Hệ thống yêu cầu chọn lại hoặc lập lịch xem bổ sung |
| E4 | Phòng/giường đã bị khách khác giữ chỗ | Hệ thống báo không còn khả dụng và không cập nhật thành công |
| E5 | Sale chọn `Thành công` nhưng chưa chọn phòng/giường | Hệ thống yêu cầu chọn ít nhất một đối tượng thuê |

### 5.10. Ràng buộc nghiệp vụ

- Chỉ phòng/giường đang `Trống` mới được chuyển sang `Đang xử lý`.
- Khi chốt thuê nguyên phòng, hệ thống khóa phòng bằng trạng thái `Đang xử lý`.
- Khi chốt thuê giường lẻ, hệ thống khóa từng giường được chọn bằng trạng thái `Đang xử lý`.
- Phiếu đăng ký chỉ chuyển sang `Đang đặt cọc` khi lịch xem phòng có kết quả `Thành công`.
- Nếu khách chỉ xem nhưng chưa quyết định, Phiếu đăng ký vẫn ở `Chờ xử lý` để Sale có thể tiếp tục chăm sóc.
- Nếu khách không đến xem và Sale hủy lịch, Phiếu đăng ký được đóng bằng trạng thái `Hủy`.

## 6. UC-03: Tra cứu phòng/giường

### 6.1. Mục tiêu

Cho phép Sale tra cứu danh sách phòng/giường còn khả dụng để tư vấn, lập lịch xem phòng hoặc chọn đối tượng khách chốt thuê sau khi xem.

### 6.2. Tác nhân

| Loại | Tác nhân |
| --- | --- |
| Chính | Nhân viên Sale |
| Phụ | Quản lý, Quản trị viên |

### 6.3. Tiền điều kiện

- Sale đã đăng nhập hệ thống.
- Dữ liệu phòng, giường và chi nhánh đã được cấu hình.
- Trạng thái phòng/giường trong hệ thống được cập nhật đúng thực tế.

### 6.4. Hậu điều kiện

- Hệ thống hiển thị danh sách phòng/giường thỏa điều kiện tra cứu.
- Nếu UC được gọi từ màn hình lập lịch, Sale có thể chọn phòng/giường để đưa vào lịch xem.
- UC tra cứu không tự thay đổi trạng thái phòng/giường.

### 6.5. Tiêu chí tra cứu

| Tiêu chí | Mô tả |
| --- | --- |
| Mã phòng | Tìm theo `MaPhong` |
| Số phòng | Tìm theo `SoPhong` |
| Mã giường | Tìm theo dạng `MaPhong-STTGiuong`, ví dụ `PH_001-1` |
| Chi nhánh | Lọc theo `MaCN` hoặc tên chi nhánh |
| Giới tính cho phép | Lọc theo phòng dành cho Nam/Nữ hoặc phù hợp với nhu cầu |
| Trạng thái | Mặc định ưu tiên hiển thị phòng/giường `Trống` |
| Mức giá | Lọc theo mức giá thuê nguyên phòng hoặc giá thuê giường |
| Hình thức thuê | `Đặt phòng` hoặc `Đặt giường` |

### 6.6. Luồng chính

1. Sale mở chức năng `Tra cứu phòng/giường` hoặc gọi chức năng này từ form `Lập lịch xem phòng`.
2. Hệ thống hiển thị bộ lọc và ô tìm kiếm.
3. Sale nhập từ khóa hoặc chọn các bộ lọc cần thiết.
4. Hệ thống tìm kiếm theo mã phòng, số phòng, mã giường, chi nhánh, giới tính, trạng thái và mức giá.
5. Hệ thống hiển thị danh sách phòng/giường phù hợp.
6. Sale xem thông tin chi tiết gồm mã phòng, số phòng, chi nhánh, giới tính cho phép, số giường, giá thuê, mô tả và trạng thái.
7. Nếu đang lập lịch xem phòng, Sale chọn các phòng/giường phù hợp.
8. Hệ thống đưa các phòng/giường đã chọn về form gọi UC.

### 6.7. Luồng thay thế và ngoại lệ

| Mã | Trường hợp | Xử lý |
| --- | --- | --- |
| A1 | Không có phòng/giường phù hợp | Hệ thống hiển thị danh sách rỗng và thông báo không tìm thấy kết quả |
| A2 | Từ khóa không đúng định dạng | Hệ thống vẫn tìm tương đối theo mã phòng/số phòng; nếu không có kết quả thì báo rỗng |
| A3 | Phòng đang bảo trì | Hệ thống hiển thị trạng thái `Bảo trì` nhưng không cho chọn để lập lịch/chốt thuê |
| A4 | Phòng/giường đang `Đang xử lý`, `Đã đặt`, `Có người ở` | Hệ thống không đưa vào danh sách khả dụng để lập lịch hoặc chốt thuê |

### 6.8. Quy tắc lọc khả dụng

#### 6.8.1. Khi tra cứu để lập lịch xem nguyên phòng

- Chỉ cho chọn phòng có `Phong.TrangThai = Trống`.
- Phòng phải phù hợp giới tính theo nhu cầu trên Phiếu đăng ký.
- Phòng phải thuộc chi nhánh/khu vực mong muốn nếu Sale có áp dụng bộ lọc.
- Phòng bảo trì, đang xử lý, đã đặt hoặc có người ở không được chọn.

#### 6.8.2. Khi tra cứu để lập lịch xem giường lẻ

- Chỉ cho chọn giường có `Giuong.TrangThai = Trống`.
- Phòng chứa giường không được ở trạng thái `Bảo trì`, `Đang xử lý`, hoặc `Đã đặt`.
- Phòng phải phù hợp giới tính theo nhu cầu.
- Có thể tìm theo mã giường, số giường, số phòng hoặc mã phòng.

### 6.9. Yêu cầu giao diện

- Màn tra cứu phải có ô tìm kiếm tức thời.
- Danh sách kết quả cần phân biệt rõ phòng nguyên căn và giường lẻ.
- Khi chọn nhiều phòng/giường, các lựa chọn phải hiển thị dạng tag/badge.
- Mỗi tag/badge có nút xóa nhanh.
- Khi một phòng/giường không khả dụng, hệ thống cần thể hiện trạng thái rõ ràng và không cho chọn.

## 7. Dữ liệu lưu trữ liên quan

### 7.1. Bảng `LichXemPhong`

| Cột | Ý nghĩa |
| --- | --- |
| `MaLich` | Mã lịch xem phòng |
| `NgayHen` | Ngày giờ hẹn xem |
| `TrangThai` | Trạng thái lịch xem phòng |
| `MaPhieuDK` | Phiếu đăng ký liên quan |
| `MaNV_Sale` | Nhân viên Sale phụ trách |

### 7.2. Bảng `DanhSachPhongHenXem`

| Cột | Ý nghĩa |
| --- | --- |
| `MaPhong` | Phòng được hẹn xem |
| `MaLich` | Lịch xem phòng liên quan |
| `KetQua` | Kết quả xem/chốt thuê của phòng hoặc giường trong phòng |

### 7.3. Bảng `Phong`

| Cột | Ý nghĩa |
| --- | --- |
| `MaPhong` | Mã phòng |
| `SoPhong` | Số phòng hiển thị |
| `GioiTinhChoPhep` | Giới tính được phép ở |
| `SoGiuongToiDa` | Số giường tối đa |
| `SoGiuongDaThue` | Số giường đã thuê |
| `GiaThueNguyenPhong` | Giá thuê nguyên phòng |
| `TrangThai` | Trạng thái phòng |
| `MaCN` | Chi nhánh |

### 7.4. Bảng `Giuong`

| Cột | Ý nghĩa |
| --- | --- |
| `MaPhong` | Mã phòng chứa giường |
| `STTGiuong` | Số thứ tự giường |
| `GiaThueGiuong` | Giá thuê giường |
| `TrangThai` | Trạng thái giường |

## 8. Ma trận chuyển trạng thái

| Sự kiện | Lịch xem phòng | Phiếu đăng ký | Phòng/Giường |
| --- | --- | --- | --- |
| Lập lịch xem phòng | `Chờ xem` | Giữ `Chờ xử lý` | Giữ `Trống` |
| Khách xem và đồng ý thuê | `Thành công` | `Đang đặt cọc` | `Đang xử lý` |
| Khách đã xem nhưng chưa quyết định | `Đã xem` | Giữ `Chờ xử lý` | Không đổi |
| Khách không đến/hủy xem | `Hủy` | `Hủy` | Không đổi |

## 9. Ghi chú triển khai

- Các thao tác cập nhật kết quả `Thành công` nên chạy trong transaction để tránh tình trạng hai Sale cùng khóa một phòng/giường.
- Khi kiểm tra khả dụng để chốt thuê, cần khóa bản ghi phòng/giường hoặc kiểm tra lại trạng thái ngay trước khi cập nhật.
- UC tra cứu chỉ phục vụ hiển thị và lựa chọn, không tự thay đổi dữ liệu trạng thái.
- Danh sách phòng/giường đã hẹn xem nên được giữ lại để phục vụ lịch sử tư vấn, kể cả khi khách chỉ chốt một phần trong danh sách đã xem.
