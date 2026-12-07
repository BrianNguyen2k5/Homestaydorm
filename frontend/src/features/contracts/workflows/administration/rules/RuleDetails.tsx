import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = { model: Pick<WorkspaceModel, "selectedItem"> };

export function RuleDetails({ model: { selectedItem } }: Props) {
  if (!selectedItem) return null;

  return (
    <>
      <div>
        <span className="font-semibold text-neutral-500">Mã quy định:</span>{" "}
        {selectedItem.code}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Tên quy định:</span>{" "}
        {selectedItem.name}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Loại quy định:</span>{" "}
        {selectedItem.type}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">
          Trạng thái áp dụng:
        </span>{" "}
        {selectedItem.status}
      </div>
      <div className="col-span-2">
        <span className="font-semibold text-neutral-500">
          Nội dung mô tả chi tiết:
        </span>{" "}
        {selectedItem.desc}
      </div>
    </>
  );
}
