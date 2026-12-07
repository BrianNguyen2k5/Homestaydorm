import { formatCurrency } from "@/features/contracts/utils";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = { model: Pick<WorkspaceModel, "selectedItem"> };

export function CatalogAssetDetails({ model: { selectedItem } }: Props) {
  if (!selectedItem) return null;

  return (
    <>
      <div>
        <span className="font-semibold text-neutral-500">Mã tài sản:</span>{" "}
        {selectedItem.ma_tai_san}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Tên tài sản:</span>{" "}
        {selectedItem.ten_tai_san}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Giá trị đền bù:</span>{" "}
        {formatCurrency(selectedItem.gia_tien_tai_san)}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">
          Phòng được trang bị:
        </span>{" "}
        {selectedItem.phong}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Trạng thái:</span>{" "}
        {selectedItem.trang_thai}
      </div>
    </>
  );
}
