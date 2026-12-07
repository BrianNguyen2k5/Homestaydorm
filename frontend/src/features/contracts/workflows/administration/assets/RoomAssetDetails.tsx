import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = { model: Pick<WorkspaceModel, "selectedItem"> };

export function RoomAssetDetails({ model: { selectedItem } }: Props) {
  if (!selectedItem) return null;

  return (
    <>
      <div>
        <span className="font-semibold text-neutral-500">Mã phòng:</span>{" "}
        {selectedItem.ma_phong}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">
          Số thứ tự tài sản:
        </span>{" "}
        TS#{selectedItem.stt_tai_san}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Tên tài sản:</span>{" "}
        {selectedItem.ten_tai_san}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Mã tài sản gốc:</span>{" "}
        {selectedItem.ma_tai_san}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Trạng thái:</span>{" "}
        {selectedItem.trang_thai}
      </div>
    </>
  );
}
