import {
  createAdminService,
  updateAdminService,
} from "@/features/contracts/api";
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

export default function ServiceForm({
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
            setActiveTab("admin_services");
            setFormData({});
            setSelectedItem(null);
          }}
          className="hover:text-neutral-900 font-semibold cursor-pointer"
        >
          Quản lý dịch vụ
        </button>
        <span>/</span>
        <span className="font-semibold text-neutral-900">
          {formMode === "create" ? "Thêm dịch vụ mới" : "Cập nhật dịch vụ"}
        </span>
      </div>

      <h3 className="text-xl font-bold text-neutral-900">
        {formMode === "create"
          ? "Thêm Dịch Vụ Tiện Ích Mới"
          : "Cập Nhật Dịch Vụ"}
      </h3>

      <div className="space-y-4">
        {formMode === "create" && (
          <div>
            <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
              Mã dịch vụ (tự tạo nếu trống)
            </label>
            <input
              type="text"
              className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
              placeholder="Ví dụ: DV_006"
              value={formData.ma_dv || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  ma_dv: e.target.value,
                })
              }
            />
          </div>
        )}
        <div>
          <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
            Tên dịch vụ *
          </label>
          <input
            type="text"
            className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
            required
            placeholder="Nhập tên dịch vụ (VD: Tiền Rác)"
            value={formData.ten_dv || ""}
            onChange={(e) =>
              setFormData({ ...formData, ten_dv: e.target.value })
            }
          />
        </div>
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
              Đơn giá (VNĐ) *
            </label>
            <input
              type="number"
              className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
              required
              placeholder="Nhập số tiền"
              value={formData.don_gia || 0}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  don_gia: Number(e.target.value),
                })
              }
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
              Đơn vị tính *
            </label>
            <input
              type="text"
              className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
              required
              placeholder="VD: Tháng, Người, kWh..."
              value={formData.don_vi_tinh || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  don_vi_tinh: e.target.value,
                })
              }
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
            Tình trạng *
          </label>
          <select
            className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900 bg-white"
            value={formData.tinh_trang}
            onChange={(e) =>
              setFormData({
                ...formData,
                tinh_trang: e.target.value,
              })
            }
          >
            <option value="Đang kinh doanh">Đang kinh doanh</option>
            <option value="Ngừng kinh doanh">Ngừng kinh doanh</option>
          </select>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t">
        <button
          className="border border-neutral-300 rounded px-5 py-2 text-sm hover:bg-neutral-50 font-semibold cursor-pointer"
          onClick={() => {
            setActiveTab("admin_services");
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
                () => createAdminService(formData),
                "Đã thêm dịch vụ thành công.",
              );
            } else {
              if (!selectedItem) return;
              void handleAction(
                () => updateAdminService(selectedItem.ma_dv, formData),
                "Cập nhật dịch vụ thành công.",
              );
            }
            setActiveTab("admin_services");
          }}
          disabled={actionBusy}
        >
          Lưu dịch vụ
        </button>
      </div>
    </div>
  );
}
