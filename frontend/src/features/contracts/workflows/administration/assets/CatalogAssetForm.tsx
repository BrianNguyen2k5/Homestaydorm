import { createAdminAsset, updateAdminAsset } from "@/features/contracts/api";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "actionBusy"
    | "formData"
    | "formMode"
    | "handleAction"
    | "selectedItem"
    | "setActiveTab"
    | "setFormData"
    | "setSelectedItem"
  >;
};

export default function CatalogAssetForm({
  model: {
    actionBusy,
    formData,
    formMode,
    handleAction,
    selectedItem,
    setActiveTab,
    setFormData,
    setSelectedItem,
  },
}: Props) {
  return (
    <div className="space-y-6 max-w-2xl bg-white border border-[#d8ded4] rounded-xl p-6 shadow-sm">
      <div className="flex items-center space-x-2 text-sm text-neutral-500 border-b pb-4">
        <button
          onClick={() => {
            setActiveTab("admin_assets");
            setFormData({});
            setSelectedItem(null);
          }}
          className="hover:text-neutral-900 font-semibold cursor-pointer"
        >
          Danh mục tài sản
        </button>
        <span>/</span>
        <span className="font-semibold text-neutral-900">
          {formMode === "create" ? "Thêm tài sản mới" : "Cập nhật tài sản"}
        </span>
      </div>

      <h3 className="text-xl font-bold text-neutral-900">
        {formMode === "create"
          ? "Thêm Danh Mục Tài Sản Mới"
          : "Cập Nhật Danh Mục Tài Sản"}
      </h3>

      <div className="space-y-4">
        {formMode === "create" && (
          <div>
            <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
              Mã tài sản (tự tạo nếu trống)
            </label>
            <input
              type="text"
              className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
              placeholder="Ví dụ: TS_005"
              value={formData.ma_tai_san || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  ma_tai_san: e.target.value,
                })
              }
            />
          </div>
        )}
        <div>
          <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
            Tên tài sản *
          </label>
          <input
            type="text"
            className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
            required
            placeholder="Nhập tên tài sản (VD: Máy lạnh Daikin 1.5 HP)"
            value={formData.ten_tai_san || ""}
            onChange={(e) =>
              setFormData({
                ...formData,
                ten_tai_san: e.target.value,
              })
            }
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
            Giá trị tài sản (VNĐ) *
          </label>
          <input
            type="number"
            className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
            required
            placeholder="Nhập giá trị tài sản"
            value={formData.gia_tien_tai_san || 0}
            onChange={(e) =>
              setFormData({
                ...formData,
                gia_tien_tai_san: Number(e.target.value),
              })
            }
          />
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t">
        <button
          className="border border-neutral-300 rounded px-5 py-2 text-sm hover:bg-neutral-50 font-semibold cursor-pointer"
          onClick={() => {
            setActiveTab("admin_assets");
            setFormData({});
            setSelectedItem(null);
          }}
        >
          Hủy bỏ
        </button>
        <button
          className="bg-neutral-950 text-white px-5 py-2 rounded text-sm font-semibold hover:bg-neutral-800 transition cursor-pointer"
          onClick={() => {
            if (formMode === "create") {
              void handleAction(
                () => createAdminAsset(formData),
                "Thêm tài sản mới thành công.",
              );
            } else {
              if (!selectedItem) return;
              void handleAction(
                () => updateAdminAsset(selectedItem.ma_tai_san, formData),
                "Cập nhật tài sản thành công.",
              );
            }
            setActiveTab("admin_assets");
          }}
          disabled={actionBusy}
        >
          Lưu tài sản
        </button>
      </div>
    </div>
  );
}
