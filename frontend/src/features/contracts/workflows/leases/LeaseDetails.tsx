import { formatCurrency, formatDisplayDate } from "@/features/contracts/utils";
import {
  selectedContractMemberCount,
  selectedContractMembers,
} from "@/features/contracts/workflows/leases/contract-members";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = { model: Pick<WorkspaceModel, "selectedItem"> };

export function LeaseDetails({ model: { selectedItem } }: Props) {
  if (!selectedItem) return null;

  return (
    <>
      <div>
        <span className="font-semibold text-neutral-500">Mã hợp đồng:</span>{" "}
        {selectedItem.maHopDong}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Khách hàng:</span>{" "}
        {selectedItem.khachHang || selectedItem.hoTen}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Số điện thoại:</span>{" "}
        {selectedItem.soDienThoai || selectedItem.phone}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Số CCCD:</span>{" "}
        {selectedItem.cccd}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">
          Số lượng người ở:
        </span>{" "}
        {selectedContractMemberCount(selectedItem)}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Ngày bắt đầu:</span>{" "}
        {formatDisplayDate(selectedItem.ngayBD)}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Ngày kết thúc:</span>{" "}
        {formatDisplayDate(selectedItem.ngayKT)}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Thời hạn thuê:</span>{" "}
        {selectedItem.soThangThue} tháng
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Tiền thuê/tháng:</span>{" "}
        {formatCurrency(selectedItem.tienThuePhongGiuong)}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">
          Phòng/Giường thuê:
        </span>{" "}
        {selectedItem.phongGiuong}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">
          Trạng thái hợp đồng:
        </span>{" "}
        {selectedItem.trangThai}
      </div>
      <div className="col-span-2">
        <span className="font-semibold text-neutral-500">
          Thành viên ở cùng:
        </span>{" "}
        {selectedContractMembers(selectedItem).length
          ? selectedContractMembers(selectedItem).join(", ")
          : "Không có"}
      </div>
    </>
  );
}
