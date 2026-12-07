# ĐỒ ÁN MÔN HỌC: PHÂN TÍCH THIẾT KẾ HỆ THỐNG (CSC12004)

## 1. Thông Tin Chung

* **Mã số bài tập:** 2026 DATH
* **Thời lượng dự kiến:** 8 tuần
* **Hạn nộp bài (Deadline):** 11/04/2026
* **Hình thức:** Bài tập nhóm
* **Hình thức nộp bài:** Nộp qua Moodle môn học
* **Giảng viên hướng dẫn (GVTH):** * Tiết Gia Hồng
  * Nguyễn Ngọc Minh Châu
* **Đơn vị công tác:** Khoa Công nghệ Thông tin – Trường Đại học Khoa học Tự nhiên – ĐHQG-HCM

---

## 2. Chuẩn Đầu Ra Cần Đạt (CLOs)

Bài tập này nhằm mục tiêu giúp sinh viên đạt được các chuẩn đầu ra sau:
* **G1.1:** Rèn luyện kỹ năng thực hành: thành lập nhóm, quản lý nhóm, thương lượng và giải quyết xung đột trong thảo luận nhóm.
* **G1.2:** Thực hành viết các tài liệu kỹ thuật theo yêu cầu.
* **G3.2:** Áp dụng tư duy phản biện (so sánh và đối chiếu, suy luận, đánh giá) vào quá trình phân tích và thiết kế.
* **G6.1:** Phân tích và mô hình hóa tiến trình động của hệ thống thông tin bằng các biểu đồ UML.
* **G6.2:** Phân tích và mô hình hóa tiến trình tĩnh của hệ thống thông tin bằng các biểu đồ UML.
* **G7.1:** Sử dụng một số kiến trúc để phát triển ứng dụng hệ thống thông tin (Kiến trúc Client/Server, mô hình phân lớp, SOA,...).
* **G7.2:** Thiết kế chức năng hệ thống, giao diện người dùng.
* **G7.3:** Thiết kế cơ sở dữ liệu và lưu trữ dữ liệu vật lý.

---

## 3. Mô Tả Ngữ Cảnh Nghiệp Vụ

### 3.1. Ngữ cảnh Hệ thống
Hệ thống ký túc xá tư nhân **HomeStay Dorm** chuyên cung cấp các dịch vụ lưu trú dài hạn cho khách hàng cá nhân và tổ chức với các quy trình nghiệp vụ cốt lõi sau:

#### 3.1.1. Quy trình đăng ký thuê phòng
* **Hình thức lưu trú:** Hỗ trợ thuê phòng nguyên căn hoặc thuê giường ở ghép.
* **Tiếp nhận yêu cầu:** Khi có nhu cầu, người thuê (hoặc người đại diện nhóm) liên hệ với nhân viên kinh doanh (sale) để được tư vấn và sắp xếp lịch xem phòng.
* **Thông tin thu thập:** Khách hàng cung cấp thông tin cá nhân, số lượng người dự kiến ở, giới tính, khu vực mong muốn, loại phòng, mức giá, thời gian dự kiến vào ở, thời hạn thuê và một số tiêu chí ưu tiên khác (giờ giấc sinh hoạt, yêu cầu yên tĩnh, gửi xe, trang bị điều hòa,...).
* **Xử lý thông tin:** Nhân viên sale kiểm tra tình trạng giường/phòng trống trên hệ thống (chưa được đặt cọc), đối chiếu thông tin khách thuê với các điều kiện của ký túc xá (khu vực, giới tính, sức chứa, mức giá, tiêu chí đi kèm). Thông tin đăng ký được ghi nhận để xếp lịch hẹn và thông báo cho khách qua email/SĐT.
* **Xem phòng trực tiếp:** Nhân viên sale dẫn khách đi xem phòng theo lịch hẹn, giới thiệu chi tiết về giá thuê, số người ở tối đa, nội quy, chi phí điện nước, dịch vụ đi kèm, quy định đặt cọc – giữ phòng và quy định lưu trú.
  * *Đối với nhóm:* Sale làm rõ 2 hình thức: Thuê nguyên phòng (số người $\le$ sức chứa tối đa) hoặc đăng ký ở ghép (số lượng ít hơn sức chứa và chấp nhận ở cùng người khác).
* **Kết thúc buổi hẹn:** Khách hàng có thể lựa chọn đặt cọc ngay cho một/nhiều giường/phòng đã xem, hoặc chưa quyết định và hẹn xem thêm/điều chỉnh tiêu chí lần sau.

#### 3.1.2. Quy trình đặt cọc & xác nhận thuê
* **Rà soát điều kiện:** Khi khách xác nhận thuê, nhân viên sale rà soát lại toàn bộ thông tin của khách (giới tính, quốc tịch, giấy tờ, tài chính nếu áp dụng). Đồng thời liên hệ quản lý để kiểm tra tình trạng thực tế tại thời điểm xác nhận nhằm tránh trùng lặp với sale khác.
  * Nếu phòng/giường vẫn còn khả năng nhận cọc, sale thông báo khách tiến hành đặt cọc.
  * Nếu đã có khách khác giữ chỗ/đặt cọc trước, sale thông báo và đề xuất lựa chọn khác.
* **Xử lý đặt cọc:** Khách hàng đồng ý tuân thủ nội quy và điều kiện thuê sẽ thực hiện đặt cọc. Nếu có thay đổi so với lúc đăng ký, khách phải cập nhật thông tin trước khi cọc.
* **Thanh toán:** Sale chuyển thông tin sang bộ phận kế toán để tính số tiền cọc và gửi yêu cầu thanh toán. Khách có thể trả bằng tiền mặt hoặc chuyển khoản.
  * **Thời hạn thanh toán:** Trong vòng **24 giờ** kể từ khi nhận yêu cầu; quá thời hạn hệ thống sẽ tự động hủy yêu cầu đặt cọc.
* **Công thức tính tiền cọc:**
  $$	ext{Tiền cọc} = (	ext{Tiền thuê 2 tháng}) 	imes (	ext{Số giường thuê})$$
  *(Lưu ý: Nếu thuê nguyên phòng, số giường thuê được tính theo sức chứa tối đa của phòng đó)*.
* **Xác nhận hoàn tất:** Khách thanh toán xong, chứng từ hoặc ảnh giao dịch được gửi cho quản lý đối chiếu. Khi quản lý xác nhận đã nhận tiền hợp lệ, sale thông báo hoàn tất đặt cọc cho khách và thống nhất thời gian nhận phòng.
* **Cập nhật hệ thống:** Thông tin cọc (khách cọc, phòng/giường, thời điểm, chi nhánh) được lưu lại. Kể từ lúc này, hệ thống khóa phòng/giường đó, không tiếp nhận cọc từ khách khác và không hiển thị là phòng trống.

#### 3.1.3. Quy trình nhận phòng, ký thỏa thuận thuê và bàn giao phòng
* **Kiểm tra thông tin:** Khách đến nhận phòng theo lịch hẹn, nhân viên sale tại chi nhánh kiểm tra thông tin cọc, đối chiếu giấy tờ tùy thân và thu thập thông tin cư trú. Trường hợp nhóm, người đại diện cung cấp thông tin các thành viên (đảm bảo đúng số lượng, quy định giới tính/khu vực).
* **Duyệt điều kiện lưu trú:** Quản lý thực hiện kiểm tra lại điều kiện của khách thuê.
  * *Đối với cá nhân:* Nếu không đáp ứng điều kiện, quản lý sẽ từ chối ký hợp đồng.
  * *Đối với nhóm:* Thành viên nào không đáp ứng sẽ không được tham gia ký hợp đồng và không được ở. Nhóm có thể chọn tiếp tục ký hợp đồng với các thành viên còn lại (nếu số người thực tế vẫn phù hợp số giường đã đặt) hoặc hủy thủ tục thuê.
* **Ký hợp đồng:** Nhân viên phụ trách lập và hướng dẫn khách ký thỏa thuận hợp đồng thuê (ghi rõ phòng/giường, giá thuê, kỳ thanh toán, các khoản phí dịch vụ, quy định hoàn/khấu trừ cọc, nội quy, xử lý vi phạm).
* **Thu phí đầu vào:** Khách ký xong, kế toán tính các khoản cần thanh toán (thường gồm tiền thuê kỳ đầu và các phí liên quan). Kế toán xác nhận đã thu đủ tiền trước khi tiến hành bàn giao.
* **Bàn giao tài sản:** Quản lý bàn giao phòng/giường và tài sản (kiểm tra hiện trạng, ghi nhận vật dụng cấp phát như giường, nệm, tủ, chìa khóa/thẻ từ, hướng dẫn tiện ích chung và an toàn). Nhân viên và khách hàng cùng ký vào biên bản bàn giao để chính thức bắt đầu thời gian cư trú.

#### 3.1.4. Quy trình trả phòng và hoàn cọc
* **Đăng ký trả phòng:** Khách liên hệ nhân viên sale tại chi nhánh để đăng ký thời gian trả phòng và cung cấp thông tin hợp đồng/phiếu đặt cọc.
* **Kiểm tra hiện trạng:** Đến hẹn, quản lý kiểm tra thực tế phòng/giường (tài sản, vệ sinh, hư hỏng nếu có), đối chiếu nghĩa vụ hợp đồng rồi chuyển thông tin cho kế toán.
* **Tính toán hoàn cọc (Kế toán):**
  * **Tỷ lệ hoàn cọc cơ bản:**
    * *Đã cọc nhưng chưa ký hợp đồng* (hủy thuê hoặc không đạt điều kiện): Hoàn **80%** tiền cọc.
    * *Đã ký hợp đồng nhưng chưa hết hạn*, thời gian lưu trú **< 6 tháng**: Hoàn **50%** tiền cọc.
    * *Đã ký hợp đồng nhưng chưa hết hạn*, thời gian lưu trú **> 6 tháng**: Hoàn **70%** tiền cọc.
    * *Hết hạn thuê theo đúng hợp đồng:* Hoàn **100%** tiền cọc.
  * **Khấu trừ chi phí:** Kế toán khấu trừ tiền thuê còn nợ, tiền điện nước/dịch vụ nợ, chi phí sửa chữa/bồi thường thiệt hại và các khoản phạt vi phạm (nếu có).
* **Xử lý kết quả đối soát:** Kế toán lập bảng đối soát phiếu thanh toán báo lại cho quản lý làm việc với khách.
  * *Trường hợp 1 (Còn dư):* Khách được nhận lại phần tiền cọc còn lại, thống nhất phương thức hoàn (tiền mặt/chuyển khoản).
  * *Trường hợp 2 (Thiếu hụt):* Các chi phí phát sinh > tiền cọc được hoàn, khách phải thanh toán thêm phần chênh lệch.
* **Thanh lý & Giải phóng phòng:** Khách xác nhận kết quả đối soát và hoàn tất nghĩa vụ tài chính $ightarrow$ Hai bên ký biên bản trả phòng và thanh lý hợp đồng. Kế toán thực hiện chi tiền hoàn cọc (nếu có số dư). Ký túc xá thu hồi lại toàn bộ chìa khóa/thẻ ra vào, cập nhật thông tin tài sản và cập nhật trạng thái phòng trống trên hệ thống để sẵn sàng cho khách hàng tiếp theo.

### 3.2. Yêu cầu đồ án
* Phân tích nghiệp vụ
* Phân tích hệ thống
* Đề xuất giải pháp thiết kế phù hợp
* Cài đặt hệ thống sau thiết kế (ngôn ngữ lập trình tự chọn)

---

## 4. Các Yêu Cầu & Quy Định Chi Tiết Cho Bài Nộp

Tất cả sản phẩm phải được nén lại thành một tệp duy nhất với định dạng tên: **`MaNhom.zip`**. Bên trong bao gồm:
1. **Báo cáo đồ án (PDF):** Đặt tên **`MaNhom_BaoCao.pdf`**. Nội dung mô tả chi tiết quá trình phân tích, thiết kế và triển khai hệ thống.
2. **Cơ sở dữ liệu:** File thiết kế CSDL và tập lệnh Script (`.sql`) tạo CSDL.
3. **Mã nguồn hệ thống:** Toàn bộ Git repository của nhóm, thể hiện minh hoạ rõ ràng lịch sử đóng góp và quá trình tham gia của từng thành viên.
4. **Video demo giải pháp:** Đăng lên Google Drive hoặc Youtube, đính kèm link liên kết trong tệp văn bản đặt tên là **`MaNhom_Demo.txt`**.

---

## 5. Tiêu Chí Đánh Giá

| Nội dung thành phần | Mô tả chi tiết các hạng mục cần đạt | Thang điểm |
| :--- | :--- | :--- |
| **Phân tích nghiệp vụ** | • Use-case nghiệp vụ<br>• Đặc tả use-case nghiệp vụ<br>• Biểu đồ hoạt động (Activity diagram)<br>• Sơ đồ lớp ở mức phân tích | **30%** |
| **Phân tích hệ thống** | • Use-case hệ thống<br>• Đặc tả use-case hệ thống | **20%** |
| **Thiết kế hệ thống** | • Thiết kế CSDL quan hệ (RDBMS)<br>• Thiết kế giao diện người dùng (UI)<br>• Sơ đồ lớp mức phân tích<br>• Biểu đồ tuần tự (Sequence diagram) | **30%** |
| **Cài đặt hệ thống** | • Mỗi sinh viên trong nhóm bắt buộc phải trực tiếp cài đặt hoàn chỉnh một chức năng cụ thể được xác định từ phần nghiệp vụ. | **20%** |
