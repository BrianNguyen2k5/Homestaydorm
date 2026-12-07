import { createAdminRule, updateAdminRule } from "@/features/contracts/api";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "actionBusy"
    | "activeTab"
    | "formData"
    | "formMode"
    | "handleAction"
    | "selectedItem"
    | "setActiveTab"
    | "setFormData"
    | "setSelectedItem"
  >;
};

export default function RuleForm({
  model: {
    actionBusy,
    activeTab,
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
            setActiveTab(
              activeTab === "admin_rental_condition_form"
                ? "admin_rental_conditions"
                : "admin_rules",
            );
            setFormData({});
            setSelectedItem(null);
          }}
          className="hover:text-neutral-900 font-semibold cursor-pointer"
        >
          {activeTab === "admin_rental_condition_form"
            ? "Danh mục Điều kiện thuê"
            : "Danh mục Nội quy"}
        </button>
        <span>/</span>
        <span className="font-semibold text-neutral-900">
          {formMode === "create" ? "Thêm nội dung mới" : "Cập nhật nội dung"}
        </span>
      </div>

      <h3 className="text-xl font-bold text-neutral-900">
        {formMode === "create"
          ? activeTab === "admin_rental_condition_form"
            ? "Thêm Điều Kiện Thuê"
            : "Thêm Nội Quy"
          : activeTab === "admin_rental_condition_form"
            ? "Cập Nhật Điều Kiện Thuê"
            : "Cập Nhật Nội Quy"}
      </h3>

      <div className="space-y-4">
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
              Phân loại *
            </label>
            <input
              type="text"
              className="w-full border border-neutral-300 rounded p-2 text-sm bg-neutral-50 focus:outline-none text-neutral-500 font-bold font-mono"
              readOnly
              value={formData.type || ""}
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
              Mã nội dung (tự tạo nếu trống)
            </label>
            {formMode === "create" ? (
              <input
                type="text"
                className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
                placeholder="Ví dụ: NQ_003 hoặc DKT_001"
                value={formData.code || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    code: e.target.value,
                  })
                }
              />
            ) : (
              <input
                type="text"
                className="w-full border border-neutral-300 rounded p-2 text-sm bg-neutral-50 focus:outline-none text-neutral-500 font-bold font-mono"
                readOnly
                value={selectedItem?.code}
              />
            )}
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
            Tên nội dung *
          </label>
          <input
            type="text"
            className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
            required
            placeholder="Nhập tên nội quy hoặc tên điều kiện"
            value={formData.name || ""}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
            Mô tả chi tiết *
          </label>
          <textarea
            className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900 h-24"
            required
            placeholder="Nhập nội dung chi tiết mô tả quy định..."
            value={formData.desc || ""}
            onChange={(e) => setFormData({ ...formData, desc: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
            Trạng thái áp dụng *
          </label>
          <select
            className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900 bg-white"
            value={formData.status}
            onChange={(e) =>
              setFormData({ ...formData, status: e.target.value })
            }
          >
            <option value="Hoạt động">Hoạt động</option>
            <option value="Ngừng áp dụng">Ngừng áp dụng</option>
          </select>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t">
        <button
          className="border border-neutral-300 rounded px-5 py-2 text-sm hover:bg-neutral-50 font-semibold cursor-pointer"
          onClick={() => {
            setActiveTab(
              activeTab === "admin_rental_condition_form"
                ? "admin_rental_conditions"
                : "admin_rules",
            );
            setFormData({});
            setSelectedItem(null);
          }}
        >
          Hủy bỏ
        </button>
        <button
          className="bg-neutral-950 text-white px-5 py-2 rounded text-sm font-semibold hover:bg-neutral-800 transition cursor-pointer"
          onClick={() => {
            if (!formData.name || !String(formData.name).trim()) {
              alert("Vui lòng nhập tên nội dung.");
              return;
            }
            if (!formData.desc || !String(formData.desc).trim()) {
              alert("Vui lòng nhập mô tả chi tiết.");
              return;
            }

            if (formMode === "create") {
              void handleAction(
                () => createAdminRule(formData),
                "Thêm nội dung thành công.",
              );
            } else {
              if (!selectedItem) return;
              void handleAction(
                () =>
                  updateAdminRule(
                    selectedItem.type,
                    selectedItem.code,
                    formData,
                  ),
                "Cập nhật thành công.",
              );
            }
            setActiveTab(
              activeTab === "admin_rental_condition_form"
                ? "admin_rental_conditions"
                : "admin_rules",
            );
          }}
          disabled={actionBusy}
        >
          Lưu nội dung
        </button>
      </div>
    </div>
  );
}
