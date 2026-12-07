import { deleteAdminRoom } from "@/features/contracts/api";
import { formatCurrency } from "@/features/contracts/utils";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "handleAction"
    | "roomsData"
    | "setActiveTab"
    | "setFormData"
    | "setFormMode"
    | "setSelectedItem"
    | "setSelectedRoom"
  >;
};

export default function RoomsPanel({
  model: {
    handleAction,
    roomsData,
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
          <h3 className="text-xl font-semibold">Danh sách Phòng</h3>
          <button
            className="bg-neutral-900 text-white px-4 py-2 text-sm font-semibold rounded hover:bg-neutral-800"
            onClick={() => {
              setFormData({
                gioi_tinh_cho_phep: "Nam",
                so_giuong_toi_da: 4,
                gia_thue_nguyen_phong: 5000000,
                trang_thai: "Trống",
              });
              setFormMode("create");
              setActiveTab("admin_room_form");
            }}
          >
            Tạo phòng mới
          </button>
        </div>

        <div className="overflow-x-auto border border-[#d8ded4] rounded bg-white">
          <table className="min-w-full divide-y divide-neutral-200 text-left text-sm">
            <thead className="bg-neutral-50 text-xs font-bold uppercase tracking-wider text-neutral-500">
              <tr>
                <th className="px-6 py-3 whitespace-nowrap">Mã phòng</th>
                <th className="px-6 py-3 whitespace-nowrap">Số phòng</th>
                <th className="px-6 py-3 whitespace-nowrap">
                  Giới tính cho phép
                </th>
                <th className="px-6 py-3 whitespace-nowrap">
                  Số giường tối đa
                </th>
                <th className="px-6 py-3 whitespace-nowrap">
                  Số giường đã thuê
                </th>
                <th className="px-6 py-3 whitespace-nowrap">
                  Giá thuê nguyên phòng
                </th>
                <th className="px-6 py-3 whitespace-nowrap">Trạng thái</th>
                <th className="px-6 py-3 text-right whitespace-nowrap">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {roomsData.rooms.map((r) => (
                <tr
                  key={r.ma_phong}
                  className="cursor-pointer hover:bg-neutral-50"
                  onClick={() => {
                    setSelectedRoom(r);
                    setActiveTab("admin_room_details");
                  }}
                >
                  <td className="px-6 py-4 font-mono font-semibold whitespace-nowrap">
                    {r.ma_phong}
                  </td>
                  <td className="px-6 py-4 font-bold whitespace-nowrap">
                    {r.so_phong}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {r.gioi_tinh_cho_phep}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {r.so_giuong_toi_da}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {r.so_giuong_da_thue}
                  </td>
                  <td className="px-6 py-4 text-[#166534] font-semibold whitespace-nowrap">
                    {formatCurrency(r.gia_thue_nguyen_phong)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                        r.trang_thai === "Trống"
                          ? "bg-neutral-100 text-neutral-700"
                          : r.trang_thai === "Đang xử lý"
                            ? "bg-amber-100 text-amber-800"
                            : r.trang_thai === "Đã đặt"
                              ? "bg-blue-100 text-blue-800"
                              : r.trang_thai === "Có người ở"
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                      }`}
                    >
                      {r.trang_thai}
                    </span>
                  </td>
                  <td
                    className="px-6 py-4 text-right space-x-2 whitespace-nowrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      className="text-blue-600 hover:underline font-semibold mr-3"
                      onClick={() => {
                        setSelectedItem(r);
                        setFormData({ ...r });
                        setFormMode("update");
                        setActiveTab("admin_room_form");
                      }}
                    >
                      Sửa
                    </button>
                    <button
                      className="text-red-600 hover:underline font-semibold"
                      onClick={() => {
                        if (
                          confirm(`Bạn chắc chắn muốn xóa phòng ${r.so_phong}?`)
                        ) {
                          void handleAction(
                            () => deleteAdminRoom(r.ma_phong),
                            "Đã xóa phòng thành công.",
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
