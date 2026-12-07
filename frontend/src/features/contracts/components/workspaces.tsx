import type { Contract } from "../types";
import { formatCurrency } from "../utils";
import { RoleWorkspace } from "./RoleWorkspace";

export function SaleWorkspace({ contract }: { contract: Contract }) {
  return (
    <RoleWorkspace
      action="Sale - Lập hợp đồng"
      disabled={contract.status !== "Chờ thanh toán kỳ đầu"}
      fields={[
        ["Mã hợp đồng", contract.id],
        ["CCCD khách hàng", contract.cccd],
        ["Phòng/Giường", contract.room],
        ["Danh sách người thuê", contract.members.join(", ")],
        ["Thời hạn thuê", contract.term],
      ]}
      primary="Xác nhận hợp đồng"
      summary="Sau khi xác nhận, hợp đồng ở trạng thái Chờ thanh toán kỳ đầu."
    />
  );
}

export function AccountingWorkspace({
  busy,
  contract,
  onConfirmPayment,
}: {
  busy?: boolean;
  contract: Contract;
  onConfirmPayment?: () => void;
}) {
  return (
    <RoleWorkspace
      action="Kế toán - Phiếu thu kỳ đầu"
      busy={busy}
      disabled={contract.firstPayment === "Đã thanh toán"}
      fields={[
        ["Loại phiếu thu", "Kỳ đầu"],
        ["Tổng tiền cần đóng", formatCurrency(contract.initialFee)],
        ["Chỉ số điện", "Không áp dụng"],
        ["Chỉ số nước", "Không áp dụng"],
        ["Trạng thái sau thanh toán", "Chờ bàn giao"],
      ]}
      onAction={onConfirmPayment}
      primary="Xác nhận thanh toán"
      summary="Kỳ đầu chỉ gồm tiền phòng và phí cố định, không nhập điện nước."
    />
  );
}

export function ManagementWorkspace({
  busy,
  contract,
  onCompleteHandover,
}: {
  busy?: boolean;
  contract: Contract;
  onCompleteHandover?: () => void;
}) {
  return (
    <RoleWorkspace
      action="Quản lý - Biên bản bàn giao"
      busy={busy}
      disabled={contract.status !== "Chờ bàn giao"}
      fields={[
        ["Mã biên bản", `BB-${contract.id}`],
        ["Số chìa khóa", `${contract.keys}`],
        ["Số thẻ", `${contract.cards}`],
        ["Tình trạng tài sản", "Đạt điều kiện bàn giao"],
        ["Trạng thái sau bàn giao", "Đang hoạt động"],
      ]}
      onAction={onCompleteHandover}
      primary="Hoàn tất bàn giao"
      summary="Sau khi biên bản hoàn tất, phòng/giường chuyển sang Có người ở."
    />
  );
}
