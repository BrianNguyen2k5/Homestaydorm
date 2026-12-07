import { formatCurrency } from "@/features/contracts/utils";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = { model: Pick<WorkspaceModel, "selectedItem"> };

export function RoomDetails({ model: { selectedItem } }: Props) {
  if (!selectedItem) return null;

  return (
    <>
      <div>
        <span className="font-semibold text-neutral-500">Mã phòng:</span>{" "}
        {selectedItem.ma_phong}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Số phòng:</span> Phòng{" "}
        {selectedItem.so_phong}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">
          Giới tính cho phép:
        </span>{" "}
        {selectedItem.gioi_tinh_cho_phep}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">
          Số giường tối đa:
        </span>{" "}
        {selectedItem.so_giuong_toi_da}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">
          Số giường đã thuê:
        </span>{" "}
        {selectedItem.so_giuong_da_thue}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">
          Giá thuê nguyên phòng:
        </span>{" "}
        {formatCurrency(selectedItem.gia_thue_nguyen_phong)}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Trạng thái:</span>{" "}
        {selectedItem.trang_thai}
      </div>
    </>
  );
}
