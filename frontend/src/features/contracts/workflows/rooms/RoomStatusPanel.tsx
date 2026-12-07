import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    "role" | "roomsData" | "setActiveModal" | "setFormData" | "setSelectedItem"
  >;
};

export default function RoomStatusPanel({
  model: { role, roomsData, setActiveModal, setFormData, setSelectedItem },
}: Props) {
  return (
    <div className="space-y-8">
      <div className="border-b border-neutral-200 pb-2">
        <h3 className="text-xl font-bold">
          Trạng thái danh mục phòng / giường
        </h3>
      </div>

      <div className="space-y-6">
        {/* Danh sách Phòng */}
        <div className="space-y-3 bg-white border border-neutral-200 rounded-lg p-5 shadow-sm">
          <h4 className="font-bold text-lg text-neutral-800 border-b pb-2 flex justify-between items-center">
            <span>Danh sách Phòng</span>
            <span className="text-sm font-normal text-neutral-500">
              Tổng cộng: {roomsData.rooms.length} phòng
            </span>
          </h4>
          <div className="divide-y divide-neutral-100 max-h-[450px] overflow-y-auto pr-1">
            {!roomsData.rooms.length && (
              <p className="py-3 text-sm text-neutral-500">
                Không có phòng phù hợp.
              </p>
            )}
            {roomsData.rooms.map((r) => (
              <div
                key={r.ma_phong}
                className="py-3.5 flex justify-between items-center text-sm hover:bg-neutral-50/50 rounded px-3 transition"
                onClick={() => {
                  setSelectedItem(r);
                  setActiveModal("viewDetails");
                }}
              >
                <div className="flex items-center gap-6">
                  <div>
                    <span className="font-bold text-neutral-800 text-base">
                      Phòng {r.so_phong}
                    </span>
                    <span className="text-neutral-500 text-xs ml-2 bg-neutral-100 px-2 py-0.5 rounded-full font-semibold">
                      {r.gioi_tinh_cho_phep}
                    </span>
                  </div>
                  <span className="text-neutral-500 text-xs">
                    Đã thuê:{" "}
                    <span className="font-semibold text-neutral-700">
                      {r.so_giuong_da_thue}/{r.so_giuong_toi_da}
                    </span>{" "}
                    giường
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <span
                    className={`px-2.5 py-1 text-xs font-semibold rounded-full ${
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
                  {role === "Quản lý" && (
                    <button
                      className={`px-3 py-1.5 text-xs font-semibold rounded transition border ${
                        r.trang_thai === "Bảo trì"
                          ? "bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600 hover:border-emerald-700"
                          : "bg-blue-600 hover:bg-blue-700 text-white border-blue-600 hover:border-blue-700"
                      }`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setFormData({
                          maPhong: r.ma_phong,
                          sttGiuong: undefined,
                          status:
                            r.trang_thai === "Bảo trì" ? "Trống" : "Bảo trì",
                          reason:
                            r.trang_thai === "Bảo trì"
                              ? ""
                              : "Bảo trì phòng định kỳ",
                          endDate: "",
                        });
                        setActiveModal("updateRoomMaintenance");
                      }}
                    >
                      Cập nhật trạng thái
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Danh sách Giường */}
        <div className="space-y-3 bg-white border border-neutral-200 rounded-lg p-5 shadow-sm">
          <h4 className="font-bold text-lg text-neutral-800 border-b pb-2 flex justify-between items-center">
            <span>Danh sách Giường</span>
            <span className="text-sm font-normal text-neutral-500">
              Tổng cộng: {roomsData.beds.length} giường
            </span>
          </h4>
          <div className="divide-y divide-neutral-100 max-h-[450px] overflow-y-auto pr-1">
            {!roomsData.beds.length && (
              <p className="py-3 text-sm text-neutral-500">
                Không có giường phù hợp.
              </p>
            )}
            {roomsData.beds.map((b) => (
              <div
                key={`${b.ma_phong}-${b.stt_giuong}`}
                className="py-3.5 flex justify-between items-center text-sm hover:bg-neutral-50/50 rounded px-3 transition"
                onClick={() => {
                  setSelectedItem(b);
                  setActiveModal("viewDetails");
                }}
              >
                <div className="flex items-center gap-6">
                  <div>
                    <span className="font-bold text-neutral-800 text-base">
                      Mã Phòng: {b.ma_phong}
                    </span>
                    <span className="text-neutral-500 text-xs ml-3 bg-neutral-100 px-2 py-0.5 rounded-full font-semibold">
                      Giường G{b.stt_giuong}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span
                    className={`px-2.5 py-1 text-xs font-semibold rounded-full ${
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
                  {role === "Quản lý" && (
                    <button
                      className={`px-3 py-1.5 text-xs font-semibold rounded transition border ${
                        b.trang_thai === "Bảo trì"
                          ? "bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600 hover:border-emerald-700"
                          : "bg-blue-600 hover:bg-blue-700 text-white border-blue-600 hover:border-blue-700"
                      }`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setFormData({
                          maPhong: b.ma_phong,
                          sttGiuong: b.stt_giuong,
                          status:
                            b.trang_thai === "Bảo trì" ? "Trống" : "Bảo trì",
                          reason:
                            b.trang_thai === "Bảo trì"
                              ? ""
                              : "Bảo trì giường định kỳ",
                          endDate: "",
                        });
                        setActiveModal("updateRoomMaintenance");
                      }}
                    >
                      Cập nhật trạng thái
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
