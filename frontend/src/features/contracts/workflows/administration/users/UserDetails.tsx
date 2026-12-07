import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = { model: Pick<WorkspaceModel, "selectedItem"> };

export function UserDetails({ model: { selectedItem } }: Props) {
  if (!selectedItem) return null;

  return (
    <>
      <div>
        <span className="font-semibold text-neutral-500">Mã người dùng:</span>{" "}
        {selectedItem.ma_nd}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Họ và tên:</span>{" "}
        {selectedItem.ho_ten}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Email:</span>{" "}
        {selectedItem.email}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Số điện thoại:</span>{" "}
        {selectedItem.so_dien_thoai || "Chưa cập nhật"}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Số CCCD:</span>{" "}
        {selectedItem.cccd || "Chưa cập nhật"}
      </div>

      <div>
        <span className="font-semibold text-neutral-500">
          Trạng thái tài khoản:
        </span>{" "}
        {selectedItem.trang_thai}
      </div>
    </>
  );
}
