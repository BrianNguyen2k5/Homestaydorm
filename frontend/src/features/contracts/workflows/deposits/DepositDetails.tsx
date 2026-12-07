import {
  formatCurrency,
  formatDisplayDate,
  formatDisplayDateTime,
} from "@/features/contracts/utils";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = { model: Pick<WorkspaceModel, "selectedItem"> };

export function DepositDetails({ model: { selectedItem } }: Props) {
  if (!selectedItem) return null;

  return (
    <>
      <div>
        <span className="font-semibold text-neutral-500">
          Mã phiếu đặt cọc:
        </span>{" "}
        {selectedItem.ma_phieu_dc}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Khách hàng:</span>{" "}
        {selectedItem.hoTen || selectedItem.khachHang}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Số điện thoại:</span>{" "}
        {selectedItem.soDienThoai || selectedItem.phone}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Số tiền đặt cọc:</span>{" "}
        {formatCurrency(selectedItem.so_tien_coc)}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Hạn thanh toán:</span>{" "}
        {formatDisplayDateTime(selectedItem.han_thanh_toan)}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Ngày nhận phòng:</span>{" "}
        {formatDisplayDate(selectedItem.ngay_nhan_phong)}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Trạng thái:</span>{" "}
        {selectedItem.trang_thai}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Phòng đã chọn:</span>{" "}
        {Array.isArray(selectedItem.rooms)
          ? selectedItem.rooms.join(", ")
          : selectedItem.rooms || "Chưa chọn"}
      </div>
      {selectedItem.beds && (
        <div>
          <span className="font-semibold text-neutral-500">
            Giường đã chọn:
          </span>{" "}
          {Array.isArray(selectedItem.beds)
            ? selectedItem.beds.join(", ")
            : selectedItem.beds}
        </div>
      )}
      {selectedItem.phuong_thuc_thanh_toan && (
        <div>
          <span className="font-semibold text-neutral-500">
            Phương thức TT:
          </span>{" "}
          {selectedItem.phuong_thuc_thanh_toan}
        </div>
      )}
      {selectedItem.anh_bill && (
        <div className="col-span-1 md:col-span-2 mt-3 p-3 bg-neutral-50 border border-neutral-200 rounded">
          <span className="font-semibold text-neutral-600 block mb-1">
            Minh chứng giao dịch:
          </span>
          <a
            href={selectedItem.anh_bill}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block border border-blue-300 rounded overflow-hidden hover:opacity-90 max-w-[240px] bg-white shadow-sm"
          >
            <img
              src={selectedItem.anh_bill}
              alt="Minh chứng chuyển khoản"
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
      )}
    </>
  );
}
