import { formatCurrency, formatDisplayDate } from "@/features/contracts/utils";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = { model: Pick<WorkspaceModel, "selectedItem"> };

export function RefundReportDetails({ model: { selectedItem } }: Props) {
  if (!selectedItem) return null;

  return (
    <>
      <div>
        <span className="font-semibold text-neutral-500">
          Mã phiếu hủy hợp đồng:
        </span>{" "}
        {selectedItem.ma_phieu_huy}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">
          Mã phiếu đặt cọc:
        </span>{" "}
        {selectedItem.ma_phieu_dc}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Khách hàng:</span>{" "}
        {selectedItem.hoTenKhachHang || selectedItem.khachHang}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Số tiền cọc gốc:</span>{" "}
        {formatCurrency(selectedItem.soTienCoc)}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">
          Số tiền hoàn lại (80%):
        </span>{" "}
        {formatCurrency(selectedItem.so_tien_hoan_lai)}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Lý do hủy:</span>{" "}
        {selectedItem.ly_do_huy}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">
          Ngày lập báo cáo:
        </span>{" "}
        {formatDisplayDate(selectedItem.ngay_lap)}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">
          Phương thức hoàn tiền:
        </span>{" "}
        {selectedItem.phuong_thuc_thanh_toan}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Kế toán lập:</span>{" "}
        {selectedItem.hoTenKeToan || selectedItem.ma_nv_ke_toan}
      </div>
    </>
  );
}
