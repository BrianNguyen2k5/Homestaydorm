import { DialogSurface } from "@/features/contracts/components/shared/DialogSurface";
import { updateRegistrationStatus } from "@/features/contracts/api";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "actionBusy"
    | "formData"
    | "handleAction"
    | "selectedItem"
    | "setActiveModal"
    | "setFormData"
  >;
};

export default function UpdateRegistrationStatusDialog({
  model: {
    actionBusy,
    formData,
    handleAction,
    selectedItem,
    setActiveModal,
    setFormData,
  },
}: Props) {
  if (!selectedItem) return null;

  return (
    <DialogSurface
      className="w-full max-w-md bg-white border border-neutral-300 rounded shadow-lg p-6 space-y-4"
      label="Cập nhật trạng thái đăng ký"
    >
      <h3 className="text-lg font-bold">Cập Nhật Trạng Thái Phiếu Đăng Ký</h3>
      <div className="space-y-3">
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Kết quả xử lý
          </label>
          <select
            className="w-full border p-2 text-sm bg-white rounded"
            value={formData.status}
            onChange={(e) =>
              setFormData({ ...formData, status: e.target.value })
            }
          >
            <option value="Hủy">Hủy phiếu</option>
          </select>
        </div>

        {formData.status === "Hoàn tất" && (
          <>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">
                Hình thức thuê chốt
              </label>
              <select
                className="w-full border p-2 text-sm bg-white rounded"
                value={formData.type || "Đặt giường"}
                onChange={(e) =>
                  setFormData({ ...formData, type: e.target.value })
                }
              >
                <option value="Đặt giường">Đặt giường</option>
                <option value="Đặt phòng">Đặt phòng</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">
                Mã phòng/giường chốt (phân cách bằng dấu phẩy)
              </label>
              <input
                type="text"
                className="w-full border p-2 text-sm rounded bg-white"
                placeholder={
                  formData.type === "Đặt phòng"
                    ? "ví dụ: P203"
                    : "ví dụ: P203-2"
                }
                value={formData.selectionInput || ""}
                onChange={(e) => {
                  const val = e.target.value;
                  setFormData({
                    ...formData,
                    selectionInput: val,
                    selectionIds: val
                      .split(",")
                      .map((x) => x.trim())
                      .filter(Boolean),
                  });
                }}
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
          onClick={() =>
            handleAction(
              () =>
                updateRegistrationStatus(selectedItem.ma_phieu_dk, formData),
              "Đã cập nhật trạng thái phiếu đăng ký.",
            )
          }
          disabled={actionBusy}
        >
          Cập nhật
        </button>
      </div>
    </DialogSurface>
  );
}
