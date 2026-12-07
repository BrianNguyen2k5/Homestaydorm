import { Pagination } from "@/features/contracts/components/shared/Pagination";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "itemsPerPage"
    | "schedules"
    | "schedulesPage"
    | "setActiveModal"
    | "setFormData"
    | "setRegSearchQuery"
    | "setSchedulesPage"
    | "setSelectedItem"
    | "setShowRegDropdown"
  >;
};

export default function ViewingSchedulesPanel({
  model: {
    itemsPerPage,
    schedules,
    schedulesPage,
    setActiveModal,
    setFormData,
    setRegSearchQuery,
    setSchedulesPage,
    setSelectedItem,
    setShowRegDropdown,
  },
}: Props) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-semibold">Danh sách lịch hẹn xem phòng</h3>
        <button
          className="bg-[#172018] text-white px-4 py-2 text-sm font-semibold rounded hover:bg-neutral-800 transition"
          onClick={() => {
            setFormData({
              selectedItems: [],
              roomIds: [],
              roomsInput: "",
              filterType: "Đặt giường",
              filterGender: "Tất cả",
              filterBranch: "Tất cả",
            });
            setRegSearchQuery("");
            setShowRegDropdown(false);
            setActiveModal("createSchedule");
          }}
        >
          Lập lịch xem phòng
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-semibold">
              <th className="p-3">Mã lịch</th>
              <th className="p-3">Ngày hẹn</th>
              <th className="p-3">Khách hàng</th>
              <th className="p-3">SĐT</th>
              <th className="p-3">Phòng xem</th>
              <th className="p-3">Trạng thái</th>
              <th className="p-3 text-right">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {schedules.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-3 text-center text-neutral-400">
                  Không có dữ liệu
                </td>
              </tr>
            ) : (
              schedules
                .slice(
                  (schedulesPage - 1) * itemsPerPage,
                  schedulesPage * itemsPerPage,
                )
                .map((s) => (
                  <tr
                    key={s.ma_lich}
                    className="cursor-pointer hover:bg-neutral-50"
                    onClick={() => {
                      setSelectedItem(s);
                      setActiveModal("viewDetails");
                    }}
                  >
                    <td className="p-3 font-semibold">{s.ma_lich}</td>
                    <td className="p-3">
                      {new Date(s.ngay_hen).toLocaleString("vi-VN")}
                    </td>
                    <td className="p-3">{s.hoTen}</td>
                    <td className="p-3">{s.soDienThoai}</td>
                    <td className="p-3">{s.rooms.join(", ")}</td>
                    <td className="p-3">
                      <span
                        className={`px-2.5 py-1 text-xs font-semibold rounded-full ${
                          s.trang_thai === "Chờ xem"
                            ? "bg-amber-100 text-amber-800"
                            : s.trang_thai === "Thành công"
                              ? "bg-green-100 text-green-800"
                              : s.trang_thai === "Đã xem"
                                ? "bg-blue-100 text-blue-800"
                                : s.trang_thai === "Không được xem"
                                  ? "bg-gray-100 text-gray-800"
                                  : "bg-red-100 text-red-800"
                        }`}
                      >
                        {s.trang_thai}
                      </span>
                    </td>
                    <td
                      className="p-3 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {s.trang_thai === "Chờ xem" && (
                        <button
                          className="border border-neutral-300 px-3 py-1.5 text-xs font-semibold hover:bg-neutral-50 rounded"
                          onClick={() => {
                            setSelectedItem(s);
                            setFormData({
                              status: "Thành công",
                              type: "Đặt giường",
                              selectionIds: [],
                            });
                            setActiveModal("updateScheduleStatus");
                          }}
                        >
                          Cập nhật
                        </button>
                      )}
                    </td>
                  </tr>
                ))
            )}
          </tbody>
        </table>
      </div>
      <Pagination
        page={schedulesPage}
        totalPages={Math.ceil(schedules.length / itemsPerPage)}
        onPageChange={setSchedulesPage}
      />
    </div>
  );
}
