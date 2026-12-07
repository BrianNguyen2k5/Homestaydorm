import { formatCurrency } from "@/features/contracts/utils";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = { model: Pick<WorkspaceModel, "selectedItem"> };

export function ServiceDetails({ model: { selectedItem } }: Props) {
  if (!selectedItem) return null;

  return (
    <>
      <div>
        <span className="font-semibold text-neutral-500">Mã dịch vụ:</span>{" "}
        {selectedItem.ma_dv}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Tên dịch vụ:</span>{" "}
        {selectedItem.ten_dv}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Đơn giá:</span>{" "}
        {formatCurrency(selectedItem.don_gia)}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Đơn vị tính:</span>{" "}
        {selectedItem.don_vi_tinh}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Tình trạng:</span>{" "}
        {selectedItem.tinh_trang}
      </div>
    </>
  );
}
