import { deleteAdminService } from "@/features/contracts/api";
import { formatCurrency } from "@/features/contracts/utils";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "handleAction"
    | "services"
    | "setActiveModal"
    | "setActiveTab"
    | "setFormData"
    | "setFormMode"
    | "setSelectedItem"
  >;
};

export default function ServicesPanel({
  model: {
    handleAction,
    services,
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
        <h3 className="text-xl font-semibold">
          Quản lý các Dịch vụ & Tiện ích
        </h3>
        <button
          className="bg-neutral-900 text-white px-4 py-2 text-sm font-semibold rounded hover:bg-neutral-800"
          onClick={() => {
            setFormData({ don_gia: 0, tinh_trang: "Đang kinh doanh" });
            setFormMode("create");
            setActiveTab("admin_service_form");
          }}
        >
          Thêm dịch vụ mới
        </button>
      </div>

      <div className="overflow-x-auto border border-[#d8ded4] rounded bg-white">
        <table className="min-w-full divide-y divide-neutral-200 text-left text-sm">
          <thead className="bg-neutral-50 text-xs font-bold uppercase tracking-wider text-neutral-500">
            <tr>
              <th className="px-6 py-3">Mã DV</th>
              <th className="px-6 py-3">Tên dịch vụ</th>
              <th className="px-6 py-3">Đơn giá</th>
              <th className="px-6 py-3">Đơn vị tính</th>
              <th className="px-6 py-3">Tình trạng</th>
              <th className="px-6 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {services.map((s) => (
              <tr
                key={s.ma_dv}
                className="cursor-pointer hover:bg-neutral-50"
                onClick={() => {
                  setSelectedItem(s);
                  setActiveModal("viewDetails");
                }}
              >
                <td className="px-6 py-4 font-mono font-semibold">{s.ma_dv}</td>
                <td className="px-6 py-4 font-bold">{s.ten_dv}</td>
                <td className="px-6 py-4 text-[#166534] font-semibold">
                  {formatCurrency(s.don_gia)}
                </td>
                <td className="px-6 py-4">{s.don_vi_tinh}</td>
                <td className="px-6 py-4">
                  <span
                    className={`px-2 py-0.5 text-xs font-semibold rounded-full ${s.tinh_trang === "Đang kinh doanh" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
                  >
                    {s.tinh_trang}
                  </span>
                </td>
                <td
                  className="px-6 py-4 text-right space-x-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    className="text-blue-600 hover:underline font-semibold mr-3"
                    onClick={() => {
                      setSelectedItem(s);
                      setFormData({ ...s });
                      setFormMode("update");
                      setActiveTab("admin_service_form");
                    }}
                  >
                    Sửa
                  </button>
                  <button
                    className="text-red-600 hover:underline font-semibold"
                    onClick={() => {
                      if (
                        confirm(`Bạn chắc chắn muốn xóa dịch vụ ${s.ten_dv}?`)
                      ) {
                        void handleAction(
                          () => deleteAdminService(s.ma_dv),
                          "Đã xóa dịch vụ thành công.",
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
