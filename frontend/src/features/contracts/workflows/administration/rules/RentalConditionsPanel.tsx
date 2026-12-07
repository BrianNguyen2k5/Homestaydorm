import { deleteAdminRule } from "@/features/contracts/api";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "handleAction"
    | "rules"
    | "setActiveModal"
    | "setActiveTab"
    | "setFormData"
    | "setFormMode"
    | "setSelectedItem"
  >;
};

export default function RentalConditionsPanel({
  model: {
    handleAction,
    rules,
    setActiveModal,
    setActiveTab,
    setFormData,
    setFormMode,
    setSelectedItem,
  },
}: Props) {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-semibold">Danh mục Điều kiện thuê</h3>
        <button
          className="bg-neutral-900 text-white px-4 py-2 text-sm font-semibold rounded hover:bg-neutral-800"
          onClick={() => {
            setFormData({ type: "Điều kiện thuê", status: "Hoạt động" });
            setFormMode("create");
            setActiveTab("admin_rental_condition_form");
          }}
        >
          Thêm điều kiện mới
        </button>
      </div>

      <div className="overflow-x-auto border border-[#d8ded4] rounded bg-white">
        <table className="min-w-full divide-y divide-neutral-200 text-left text-sm">
          <thead className="bg-neutral-50 text-xs font-bold uppercase tracking-wider text-neutral-500">
            <tr>
              <th className="px-6 py-3">Mã</th>
              <th className="px-6 py-3">Phân loại</th>
              <th className="px-6 py-3">Tên nội dung</th>
              <th className="px-6 py-3">Chi tiết mô tả</th>
              <th className="px-6 py-3">Trạng thái</th>
              <th className="px-6 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {rules
              .filter((r) => r.type === "Điều kiện thuê")
              .map((r) => (
                <tr
                  key={`${r.type}-${r.code}`}
                  className="cursor-pointer hover:bg-neutral-50"
                  onClick={() => {
                    setSelectedItem(r);
                    setActiveModal("viewDetails");
                  }}
                >
                  <td className="px-6 py-4 font-mono font-semibold">
                    {r.code}
                  </td>
                  <td className="px-6 py-4 font-semibold">{r.type}</td>
                  <td className="px-6 py-4 font-bold">{r.name}</td>
                  <td className="px-6 py-4 max-w-xs truncate" title={r.desc}>
                    {r.desc || "-"}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2 py-0.5 text-xs font-semibold rounded-full ${r.status === "Hoạt động" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td
                    className="px-6 py-4 text-right space-x-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      className="text-blue-600 hover:underline font-semibold mr-3"
                      onClick={() => {
                        setSelectedItem(r);
                        setFormData({ ...r });
                        setFormMode("update");
                        setActiveTab("admin_rental_condition_form");
                      }}
                    >
                      Sửa
                    </button>
                    <button
                      className="text-red-600 hover:underline font-semibold"
                      onClick={() => {
                        if (
                          confirm(
                            `Bạn chắc chắn muốn xóa ${r.type.toLowerCase()} ${r.name}?`,
                          )
                        ) {
                          void handleAction(
                            () => deleteAdminRule(r.type, r.code),
                            "Đã xóa thành công.",
                          );
                        }
                      }}
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
