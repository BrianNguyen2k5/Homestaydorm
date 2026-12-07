import { formatCurrency, formatDisplayDate } from "@/features/contracts/utils";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = { model: Pick<WorkspaceModel, "selectedItem"> };

export function CheckoutDetails({ model: { selectedItem } }: Props) {
  if (!selectedItem) return null;

  return (
    <>
      <div>
        <span className="font-semibold text-neutral-500">
          Mã phiếu trả phòng:
        </span>{" "}
        {selectedItem.ma_phieu_tp}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Mã hợp đồng:</span>{" "}
        {selectedItem.ma_hop_dong || selectedItem.maHopDong}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Khách hàng:</span>{" "}
        {selectedItem.hoTen || selectedItem.khachHang}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">
          Ngày đăng ký trả:
        </span>{" "}
        {formatDisplayDate(selectedItem.ngay_dk_tra)}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">
          Ngày trả thực tế:
        </span>{" "}
        {selectedItem.ngay_tra_thuc_te &&
        selectedItem.ngay_tra_thuc_te !== "Chưa bàn giao"
          ? formatDisplayDate(selectedItem.ngay_tra_thuc_te)
          : "Chưa bàn giao"}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Lý do trả phòng:</span>{" "}
        {selectedItem.ly_do || selectedItem.lyDo}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Trạng thái:</span>{" "}
        {selectedItem.trang_thai || selectedItem.trangThai}
      </div>
      {/* Damages List Display */}
      {selectedItem.damages && selectedItem.damages.length > 0 && (
        <div className="col-span-2 border-t pt-3 mt-3">
          <span className="font-bold text-xs block mb-2 text-neutral-700 uppercase">
            Danh sách tài sản hao hụt/hư hỏng:
          </span>
          <div className="space-y-2 max-h-[200px] overflow-y-auto pr-1">
            {selectedItem.damages.map((d: any, idx: number) => (
              <div
                key={idx}
                className="flex justify-between items-center bg-red-50 border border-red-100 rounded p-2 text-xs"
              >
                <div>
                  <span className="font-semibold text-neutral-800">
                    {d.ten_tai_san || `Tài sản #${d.stt_tai_san}`}
                  </span>
                  :{" "}
                  <span className="text-neutral-600">{d.noi_dung_hu_hong}</span>
                </div>
                <span className="font-bold text-red-600">
                  Khấu trừ: {formatCurrency(d.so_tien_khau_tru)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
      {/* Discrepancy Sheet Display */}
      {selectedItem.maDoiSoat && (
        <div className="col-span-2 border-t pt-3 mt-3 space-y-2">
          <span className="font-bold text-xs block mb-2 text-emerald-800 uppercase">
            Thông tin Bảng đối soát quyết toán:
          </span>
          <div className="grid grid-cols-2 gap-2 text-xs bg-emerald-50/50 border border-emerald-100 rounded p-3">
            <div>
              <span className="font-semibold text-neutral-500">
                Mã bảng đối soát:
              </span>{" "}
              {selectedItem.maDoiSoat}
            </div>
            <div>
              <span className="font-semibold text-neutral-500">
                Trạng thái đối soát:
              </span>{" "}
              <span className="font-bold text-emerald-700">
                {selectedItem.trangThaiDoiSoat}
              </span>
            </div>
            <div>
              <span className="font-semibold text-neutral-500">
                Tỷ lệ hoàn cọc:
              </span>{" "}
              {selectedItem.ty_le_hoan_coc != null
                ? selectedItem.ty_le_hoan_coc <= 1.01
                  ? selectedItem.ty_le_hoan_coc * 100
                  : selectedItem.ty_le_hoan_coc
                : 0}
              %
            </div>
            <div>
              <span className="font-semibold text-neutral-500">
                Tiền cọc được nhận:
              </span>{" "}
              {formatCurrency(selectedItem.tien_coc_duoc_nhan)}
            </div>
            <div>
              <span className="font-semibold text-neutral-500">
                Khấu trừ nợ tiền phòng:
              </span>{" "}
              {formatCurrency(selectedItem.tien_thue_no)}
            </div>
            <div>
              <span className="font-semibold text-neutral-500">
                Khấu trừ nợ tiền điện:
              </span>{" "}
              {formatCurrency(selectedItem.tien_dien_no)}
            </div>
            <div>
              <span className="font-semibold text-neutral-500">
                Khấu trừ nợ tiền nước:
              </span>{" "}
              {formatCurrency(selectedItem.tien_nuoc_no)}
            </div>
            <div>
              <span className="font-semibold text-neutral-500">
                Khấu trừ nợ dịch vụ khác:
              </span>{" "}
              {formatCurrency(selectedItem.tong_tien_dv_no)}
            </div>
            <div>
              <span className="font-semibold text-neutral-500">
                Khấu trừ đền bù tài sản:
              </span>{" "}
              {formatCurrency(selectedItem.chi_phi_hu_hong)}
            </div>
            <div>
              <span className="font-semibold text-neutral-500">
                Phạt vi phạm hợp đồng:
              </span>{" "}
              {formatCurrency(selectedItem.tong_tien_phat_do_vi_pham)}
            </div>
            {selectedItem.phuongThucThanhToan && (
              <div className="col-span-2 border-t pt-2 mt-1">
                <span className="font-semibold text-neutral-500">
                  Phương thức thanh toán đối soát:
                </span>{" "}
                <span className="font-bold text-neutral-800">
                  {selectedItem.phuongThucThanhToan}
                </span>
              </div>
            )}
            <div className="col-span-2 border-t pt-2 mt-1 flex justify-between font-bold text-neutral-800 text-sm">
              <span>Số tiền thanh toán cuối cùng:</span>
              <span
                className={
                  Number(
                    selectedItem.so_tien_chenh_lech ||
                      selectedItem.soTienChenhLech,
                  ) >= 0
                    ? "text-emerald-600"
                    : "text-red-600"
                }
              >
                {Number(
                  selectedItem.so_tien_chenh_lech ||
                    selectedItem.soTienChenhLech,
                ) >= 0
                  ? "Hoàn cọc cho khách: "
                  : "Thu thêm của khách: "}
                {formatCurrency(
                  Math.abs(
                    Number(
                      selectedItem.so_tien_chenh_lech ||
                        selectedItem.soTienChenhLech,
                    ),
                  ),
                )}
              </span>
            </div>
          </div>
          {selectedItem.phuongThucThanhToan === "Banking" &&
            selectedItem.minhChungTraTien && (
              <div className="border-t pt-3 mt-2">
                <span className="font-bold text-xs block mb-2 text-neutral-700 uppercase">
                  Minh chứng giao dịch Banking:
                </span>
                {selectedItem.minhChungTraTien.startsWith("http") ||
                selectedItem.minhChungTraTien.includes("/") ? (
                  <div>
                    <a
                      href={selectedItem.minhChungTraTien}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block border border-emerald-300 rounded overflow-hidden hover:opacity-90 max-w-[240px] bg-white shadow-sm"
                    >
                      <img
                        src={selectedItem.minhChungTraTien}
                        alt="Minh chứng chuyển khoản quyết toán"
                        className="max-w-full h-auto object-cover max-h-48"
                        onError={(e) => {
                          e.currentTarget.src =
                            "https://placehold.co/240x180?text=Lỗi+tải+ảnh";
                        }}
                      />
                    </a>
                    <p className="text-[10px] text-neutral-400 mt-1">
                      * Nhấp vào ảnh để xem hình lớn trong tab mới
                    </p>
                  </div>
                ) : (
                  <div className="bg-neutral-50 border border-neutral-200 rounded p-2 text-xs font-mono text-neutral-700">
                    {selectedItem.minhChungTraTien}
                  </div>
                )}
              </div>
            )}
        </div>
      )}
    </>
  );
}
