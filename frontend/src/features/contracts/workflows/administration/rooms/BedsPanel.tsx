import { deleteAdminBed } from "@/features/contracts/api";
import { formatCurrency } from "@/features/contracts/utils";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "handleAction"
    | "roomsData"
    | "setActiveModal"
    | "setActiveTab"
    | "setFormData"
    | "setFormMode"
    | "setSelectedItem"
    | "setSelectedRoom"
  >;
};

export default function BedsPanel({
  model: {
    handleAction,
    roomsData,
    setActiveModal,
    setActiveTab,
    setFormData,
    setFormMode,
    setSelectedItem,
    setSelectedRoom,
  },
}: Props) {
  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-xl font-semibold">Danh sách Giường ngủ</h3>
          <button
            className="bg-neutral-900 text-white px-4 py-2 text-sm font-semibold rounded hover:bg-neutral-800"
            onClick={() => {
              setFormData({
                gia_thue_giuong: 1500000,
                trang_thai: "Trống",
              });
              setFormMode("create");
              setSelectedRoom(null);
              setActiveTab("admin_bed_form");
            }}
          >
            Thêm giường mới
          </button>
        </div>

        <div className="overflow-x-auto border border-[#d8ded4] rounded bg-white">
          <table className="min-w-full divide-y divide-neutral-200 text-left text-sm">
            <thead className="bg-neutral-50 text-xs font-bold uppercase tracking-wider text-neutral-500">
              <tr>
                <th className="px-6 py-3">Mã phòng</th>
                <th className="px-6 py-3">STT giường</th>
                <th className="px-6 py-3">Giá thuê giường</th>
                <th className="px-6 py-3">Trạng thái</th>
                <th className="px-6 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {roomsData.beds.map((b) => (
                <tr
                  key={`${b.ma_phong}-${b.stt_giuong}`}
                  className="cursor-pointer hover:bg-neutral-50"
                  onClick={() => {
                    setSelectedItem(b);
                    setActiveModal("viewDetails");
                  }}
                >
                  <td className="px-6 py-4 font-mono font-semibold">
                    {b.ma_phong}
                  </td>
                  <td className="px-6 py-4 font-bold">
                    Giường G{b.stt_giuong}
                  </td>
                  <td className="px-6 py-4 text-[#166534] font-semibold">
                    {formatCurrency(b.gia_thue_giuong)}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                        b.trang_thai === "Trống"
                          ? "bg-neutral-100 text-neutral-700"
                          : b.trang_thai === "Đang xử lý"
                            ? "bg-amber-100 text-amber-800"
                            : b.trang_thai === "Đã đặt"
                              ? "bg-blue-100 text-blue-800"
                              : b.trang_thai === "Có người ở"
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                      }`}
                    >
                      {b.trang_thai}
                    </span>
                  </td>
                  <td
                    className="px-6 py-4 text-right space-x-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      className="text-blue-600 hover:underline font-semibold mr-3"
                      onClick={() => {
                        setSelectedItem(b);
                        setFormData({ ...b });
                        setFormMode("update");
                        setSelectedRoom(null);
                        setActiveTab("admin_bed_form");
                      }}
                    >
                      Sửa
                    </button>
                    <button
                      className="text-red-600 hover:underline font-semibold"
                      onClick={() => {
                        if (
                          confirm(
                            `Bạn chắc chắn muốn xóa giường G${b.stt_giuong} thuộc phòng ${b.ma_phong}?`,
                          )
                        ) {
                          void handleAction(
                            () => deleteAdminBed(b.ma_phong, b.stt_giuong),
                            "Đã xóa giường thành công.",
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
    </div>
  );
}
