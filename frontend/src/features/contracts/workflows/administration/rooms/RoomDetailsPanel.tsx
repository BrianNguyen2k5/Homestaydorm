import { deleteAdminBed, unassignAdminAsset } from "@/features/contracts/api";
import { formatCurrency } from "@/features/contracts/utils";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "handleAction"
    | "roomAssets"
    | "roomsData"
    | "selectedRoom"
    | "setActiveTab"
    | "setFormData"
    | "setFormMode"
    | "setSelectedItem"
    | "setSelectedRoom"
  >;
};

export default function RoomDetailsPanel({
  model: {
    handleAction,
    roomAssets,
    roomsData,
    selectedRoom,
    setActiveTab,
    setFormData,
    setFormMode,
    setSelectedItem,
    setSelectedRoom,
  },
}: Props) {
  if (!selectedRoom) return null;

  const currentRoomDetails =
    roomsData.rooms.find((r) => r.ma_phong === selectedRoom.ma_phong) ||
    selectedRoom;
  return (
    <div className="space-y-8">
      {/* Header with Back button */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b pb-4 gap-4">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => {
              setActiveTab("admin_rooms");
              setSelectedRoom(null);
            }}
            className="flex items-center space-x-1 text-sm font-semibold text-neutral-600 hover:text-neutral-900 border border-neutral-300 rounded px-3 py-1.5 bg-white hover:bg-neutral-50 transition cursor-pointer"
          >
            <span>←</span> <span>Quay lại</span>
          </button>
          <div>
            <h3 className="text-xl font-bold text-neutral-900">
              Cập nhật phòng: Phòng {currentRoomDetails.so_phong}
            </h3>
            <p className="text-xs text-neutral-500 mt-0.5 font-mono">
              Mã phòng: {currentRoomDetails.ma_phong}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap space-x-6 text-sm text-neutral-600 bg-neutral-50 border border-[#d8ded4] rounded-lg px-4 py-2">
          <div>
            <span className="font-semibold text-neutral-500 font-mono">
              Giới tính:
            </span>{" "}
            {currentRoomDetails.gioi_tinh_cho_phep}
          </div>
          <div>
            <span className="font-semibold text-neutral-500 font-mono">
              Giường tối đa:
            </span>{" "}
            {currentRoomDetails.so_giuong_toi_da}
          </div>
          <div>
            <span className="font-semibold text-neutral-500 font-mono">
              Đã thuê:
            </span>{" "}
            {currentRoomDetails.so_giuong_da_thue}
          </div>
          <div>
            <span className="font-semibold text-neutral-500 font-mono">
              Giá phòng:
            </span>{" "}
            <span className="text-[#166534] font-bold font-mono">
              {formatCurrency(currentRoomDetails.gia_thue_nguyen_phong)}
            </span>
          </div>
        </div>
      </div>

      {/* Beds and Assets side-by-side or stacked layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Bed Management Section */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h4 className="text-lg font-bold text-neutral-800">
              Quản trị Giường ngủ
            </h4>
            <button
              className="bg-neutral-900 text-white px-3 py-1.5 text-xs font-semibold rounded hover:bg-neutral-800 transition cursor-pointer"
              onClick={() => {
                const roomBeds = roomsData.beds.filter(
                  (b) => b.ma_phong === currentRoomDetails.ma_phong,
                );
                const nextStt =
                  roomBeds.reduce(
                    (max: number, b) => Math.max(max, Number(b.stt_giuong)),
                    0,
                  ) + 1;
                setFormData({
                  ma_phong: currentRoomDetails.ma_phong,
                  stt_giuong: nextStt,
                  gia_thue_giuong: 1500000,
                  trang_thai: "Trống",
                });
                setFormMode("create");
                setActiveTab("admin_bed_form");
              }}
            >
              + Thêm giường
            </button>
          </div>

          <div className="overflow-x-auto border border-[#d8ded4] rounded-lg bg-white">
            <table className="min-w-full divide-y divide-neutral-200 text-left text-sm">
              <thead className="bg-neutral-50 text-xs font-bold uppercase tracking-wider text-neutral-500">
                <tr>
                  <th className="px-4 py-3">STT</th>
                  <th className="px-4 py-3">Giá thuê giường</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {roomsData.beds
                  .filter((b) => b.ma_phong === currentRoomDetails.ma_phong)
                  .map((b) => (
                    <tr
                      key={`${b.ma_phong}-${b.stt_giuong}`}
                      className="hover:bg-neutral-50"
                    >
                      <td className="px-4 py-3 font-bold">
                        Giường G{b.stt_giuong}
                      </td>
                      <td className="px-4 py-3 text-[#166534] font-semibold font-mono">
                        {formatCurrency(b.gia_thue_giuong)}
                      </td>
                      <td className="px-4 py-3">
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
                      <td className="px-4 py-3 text-right space-x-2">
                        <button
                          className="text-blue-600 hover:underline font-semibold"
                          onClick={() => {
                            setSelectedItem(b);
                            setFormData({ ...b });
                            setFormMode("update");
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
                {roomsData.beds.filter(
                  (b) => b.ma_phong === currentRoomDetails.ma_phong,
                ).length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-6 text-center text-neutral-400 text-xs"
                    >
                      Chưa có giường nào được thêm vào phòng này.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Asset Management Section */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h4 className="text-lg font-bold text-neutral-800">
              Quản trị Tài sản
            </h4>
            <button
              className="bg-neutral-900 text-white px-3 py-1.5 text-xs font-semibold rounded hover:bg-neutral-800 transition cursor-pointer"
              onClick={() => {
                setFormData({
                  ma_phong: currentRoomDetails.ma_phong,
                  trang_thai: "Tốt",
                });
                setFormMode("create");
                setActiveTab("admin_asset_form");
              }}
            >
              + Phân bổ tài sản
            </button>
          </div>

          <div className="overflow-x-auto border border-[#d8ded4] rounded-lg bg-white">
            <table className="min-w-full divide-y divide-neutral-200 text-left text-sm">
              <thead className="bg-neutral-50 text-xs font-bold uppercase tracking-wider text-neutral-500">
                <tr>
                  <th className="px-4 py-3">STT</th>
                  <th className="px-4 py-3">Tên tài sản</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {roomAssets
                  .filter((ra) => ra.ma_phong === currentRoomDetails.ma_phong)
                  .map((ra) => (
                    <tr
                      key={`${ra.ma_phong}-${ra.ma_tai_san}-${ra.stt_tai_san}`}
                      className="hover:bg-neutral-50"
                    >
                      <td className="px-4 py-3 font-mono text-xs">
                        TS#{ra.stt_tai_san}
                      </td>
                      <td className="px-4 py-3 font-bold">{ra.ten_tai_san}</td>
                      <td className="px-4 py-3">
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
                      <td className="px-4 py-3 text-right space-x-2">
                        <button
                          className="text-blue-600 hover:underline font-semibold"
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
                          Cập nhật
                        </button>
                        <button
                          className="text-red-600 hover:underline font-semibold"
                          onClick={() => {
                            if (
                              confirm(
                                `Bạn chắc chắn muốn thu hồi tài sản ${ra.ten_tai_san} khỏi phòng ${ra.ma_phong}?`,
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
                {roomAssets.filter(
                  (ra) => ra.ma_phong === currentRoomDetails.ma_phong,
                ).length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-6 text-center text-neutral-400 text-xs"
                    >
                      Chưa có tài sản nào được phân bổ cho phòng này.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
