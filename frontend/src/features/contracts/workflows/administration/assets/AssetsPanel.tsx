import { deleteAdminAsset, unassignAdminAsset } from "@/features/contracts/api";
import { formatCurrency } from "@/features/contracts/utils";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "assets"
    | "handleAction"
    | "roomAssets"
    | "setActiveModal"
    | "setActiveTab"
    | "setFormData"
    | "setFormMode"
    | "setSelectedItem"
  >;
};

export default function AssetsPanel({
  model: {
    assets,
    handleAction,
    roomAssets,
    setActiveModal,
    setActiveTab,
    setFormData,
    setFormMode,
    setSelectedItem,
  },
}: Props) {
  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-xl font-semibold">Danh mục Tài sản Hệ thống</h3>
          <button
            className="bg-neutral-900 text-white px-4 py-2 text-sm font-semibold rounded hover:bg-neutral-800"
            onClick={() => {
              setFormData({ gia_tien_tai_san: 0 });
              setFormMode("create");
              setActiveTab("admin_catalog_asset_form");
            }}
          >
            Thêm tài sản mới
          </button>
        </div>

        <div className="overflow-x-auto border border-[#d8ded4] rounded bg-white">
          <table className="min-w-full divide-y divide-neutral-200 text-left text-sm">
            <thead className="bg-neutral-50 text-xs font-bold uppercase tracking-wider text-neutral-500">
              <tr>
                <th className="px-6 py-3">Mã tài sản</th>
                <th className="px-6 py-3">Tên tài sản</th>
                <th className="px-6 py-3">Giá tiền trị giá</th>
                <th className="px-6 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {assets.map((a) => (
                <tr
                  key={a.ma_tai_san}
                  className="cursor-pointer hover:bg-neutral-50"
                  onClick={() => {
                    setSelectedItem(a);
                    setActiveModal("viewDetails");
                  }}
                >
                  <td className="px-6 py-4 font-mono font-semibold">
                    {a.ma_tai_san}
                  </td>
                  <td className="px-6 py-4 font-bold">{a.ten_tai_san}</td>
                  <td className="px-6 py-4">
                    {formatCurrency(a.gia_tien_tai_san)}
                  </td>
                  <td
                    className="px-6 py-4 text-right space-x-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      className="text-blue-600 hover:underline font-semibold mr-3"
                      onClick={() => {
                        setSelectedItem(a);
                        setFormData({ ...a });
                        setFormMode("update");
                        setActiveTab("admin_catalog_asset_form");
                      }}
                    >
                      Sửa
                    </button>
                    <button
                      className="text-red-600 hover:underline font-semibold"
                      onClick={() => {
                        if (
                          confirm(
                            `Bạn chắc chắn muốn xóa tài sản ${a.ten_tai_san}?`,
                          )
                        ) {
                          void handleAction(
                            () => deleteAdminAsset(a.ma_tai_san),
                            "Đã xóa danh mục tài sản.",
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

      <div className="space-y-4 border-t pt-8">
        <div className="flex justify-between items-center">
          <h3 className="text-xl font-semibold">
            Tài sản phân bổ tại các Phòng
          </h3>
          <button
            className="bg-neutral-900 text-white px-4 py-2 text-sm font-semibold rounded hover:bg-neutral-800"
            onClick={() => {
              setFormData({ trang_thai: "Tốt" });
              setFormMode("create");
              setActiveTab("admin_asset_form");
            }}
          >
            Phân bổ tài sản vào phòng
          </button>
        </div>

        <div className="overflow-x-auto border border-[#d8ded4] rounded bg-white">
          <table className="min-w-full divide-y divide-neutral-200 text-left text-sm">
            <thead className="bg-neutral-50 text-xs font-bold uppercase tracking-wider text-neutral-500">
              <tr>
                <th className="px-6 py-3">Mã phòng</th>
                <th className="px-6 py-3">STT tài sản</th>
                <th className="px-6 py-3">Tên tài sản</th>
                <th className="px-6 py-3">Mã tài sản</th>
                <th className="px-6 py-3">Trạng thái</th>
                <th className="px-6 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {roomAssets.map((ra) => (
                <tr
                  key={`${ra.ma_phong}-${ra.ma_tai_san}-${ra.stt_tai_san}`}
                  className="cursor-pointer hover:bg-neutral-50"
                  onClick={() => {
                    setSelectedItem(ra);
                    setActiveModal("viewDetails");
                  }}
                >
                  <td className="px-6 py-4 font-mono font-semibold">
                    {ra.ma_phong}
                  </td>
                  <td className="px-6 py-4">TS#{ra.stt_tai_san}</td>
                  <td className="px-6 py-4 font-bold">{ra.ten_tai_san}</td>
                  <td className="px-6 py-4 font-mono text-xs">
                    {ra.ma_tai_san}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                        ra.trang_thai === "Tốt"
                          ? "bg-green-100 text-green-800"
                          : ra.trang_thai === "Hỏng"
                            ? "bg-red-100 text-red-800"
                            : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {ra.trang_thai}
                    </span>
                  </td>
                  <td
                    className="px-6 py-4 text-right space-x-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      className="text-blue-600 hover:underline font-semibold mr-3"
                      onClick={() => {
                        setSelectedItem(ra);
                        setFormData({
                          trang_thai: ra.trang_thai,
                          reason: "",
                          severity: "Thường",
                        });
                        setFormMode("update");
                        setActiveTab("admin_asset_form");
                      }}
                    >
                      Cập nhật trạng thái
                    </button>
                    <button
                      className="text-red-600 hover:underline font-semibold"
                      onClick={() => {
                        if (
                          confirm(
                            `Bạn chắc chắn muốn thu hồi tài sản ${ra.ten_tai_san} (STT ${ra.stt_tai_san}) khỏi phòng ${ra.ma_phong}?`,
                          )
                        ) {
                          void handleAction(
                            () => unassignAdminAsset(ra),
                            "Đã thu hồi tài sản khỏi phòng.",
                          );
                        }
                      }}
                    >
                      Thu hồi
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
