import { formatCurrency } from "@/features/contracts/utils";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = { model: Pick<WorkspaceModel, "selectedItem"> };

export function BedDetails({ model: { selectedItem } }: Props) {
  if (!selectedItem) return null;

  return (
    <>
      <div>
        <span className="font-semibold text-neutral-500">Mã phòng:</span>{" "}
        {selectedItem.ma_phong}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">
          Số thứ tự giường:
        </span>{" "}
        Giường G{selectedItem.stt_giuong}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Giá thuê giường:</span>{" "}
        {formatCurrency(selectedItem.gia_thue_giuong)}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Trạng thái:</span>{" "}
        {selectedItem.trang_thai}
      </div>
    </>
  );
}
