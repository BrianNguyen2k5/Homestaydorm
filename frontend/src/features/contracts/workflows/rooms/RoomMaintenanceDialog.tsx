import { DialogSurface } from "@/features/contracts/components/shared/DialogSurface";
import { updateRoomMaintenance } from "@/features/contracts/api";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "actionBusy"
    | "formData"
    | "handleAction"
    | "setActiveModal"
    | "setFormData"
  >;
};

export default function RoomMaintenanceDialog({
  model: { actionBusy, formData, handleAction, setActiveModal, setFormData },
}: Props) {
  return (
    <DialogSurface
      className="w-full max-w-md bg-white border border-neutral-300 rounded shadow-lg p-6 space-y-4"
      label="Cập nhật trạng thái phòng/giường"
    >
      <h3 className="text-lg font-bold">Cập Nhật Trạng Thái Phòng / Giường</h3>
      <div className="space-y-3">
        <div className="grid gap-2 grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase mb-1">
              Mã Phòng
            </label>
            <input
              type="text"
              disabled={true}
              className="w-full border p-2 text-sm bg-neutral-100 cursor-not-allowed text-neutral-500"
              placeholder="ví dụ: P203"
              value={formData.maPhong || ""}
              onChange={(e) =>
                setFormData({ ...formData, maPhong: e.target.value })
              }
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase mb-1">
              Số thứ tự Giường (nếu có)
            </label>
            <input
              type="number"
              disabled={true}
              className="w-full border p-2 text-sm bg-neutral-100 cursor-not-allowed text-neutral-500"
              placeholder="để trống nếu bảo trì cả phòng"
              value={formData.sttGiuong || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  sttGiuong: e.target.value
                    ? Number(e.target.value)
                    : undefined,
                })
              }
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Trạng thái cập nhật
          </label>
          <select
            className="w-full border p-2 text-sm"
            value={formData.status}
            onChange={(e) =>
              setFormData({ ...formData, status: e.target.value })
            }
          >
            <option value="Bảo trì">Bảo trì sửa chữa</option>
            <option value="Trống">Sẵn sàng sử dụng (Trống)</option>
          </select>
        </div>
        {formData.status === "Bảo trì" && (
          <>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">
                Lý do bảo trì
              </label>
              <input
                type="text"
                className="w-full border p-2 text-sm"
                value={formData.reason || ""}
                onChange={(e) =>
                  setFormData({ ...formData, reason: e.target.value })
                }
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">
                Ngày dự kiến hoàn thành bảo trì
              </label>
              <input
                type="date"
                className="w-full border p-2 text-sm"
                value={formData.endDate || ""}
                onChange={(e) =>
                  setFormData({ ...formData, endDate: e.target.value })
                }
              />
            </div>
          </>
        )}
      </div>
      <div className="flex justify-end gap-2 pt-2 border-t">
        <button
          className="border px-4 py-2 text-sm hover:bg-neutral-50"
          onClick={() => setActiveModal(null)}
        >
          Hủy
        </button>
        <button
          className="bg-neutral-900 text-white px-4 py-2 text-sm font-semibold hover:bg-neutral-800"
          onClick={() => {
            if (formData.status === "Bảo trì") {
              if (!formData.endDate) {
                alert("Vui lòng nhập ngày dự kiến hoàn thành bảo trì.");
                return;
              }
              const selectedDate = new Date(formData.endDate);
              const today = new Date();
              today.setHours(0, 0, 0, 0);
              if (selectedDate <= today) {
                alert("Ngày hoàn thành bảo trì phải lớn hơn ngày hôm nay.");
                return;
              }
            }
            handleAction(
              () => updateRoomMaintenance(formData.maPhong, formData),
              "Đã cập nhật trạng thái hoạt động của phòng/giường.",
            );
          }}
          disabled={actionBusy}
        >
          Cập nhật
        </button>
      </div>
    </DialogSurface>
  );
}
