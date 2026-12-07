import { createAdminBed, updateAdminBed } from "@/features/contracts/api";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "actionBusy"
    | "formData"
    | "formMode"
    | "handleAction"
    | "roomsData"
    | "selectedItem"
    | "selectedRoom"
    | "setActiveTab"
    | "setFormData"
    | "setSelectedItem"
    | "setSelectedRoom"
  >;
};

export default function BedForm({
  model: {
    actionBusy,
    formData,
    formMode,
    handleAction,
    roomsData,
    selectedItem,
    selectedRoom,
    setActiveTab,
    setFormData,
    setSelectedItem,
    setSelectedRoom,
  },
}: Props) {
  return (
    <div className="space-y-6 max-w-2xl bg-white border border-[#d8ded4] rounded-xl p-6 shadow-sm">
      <div className="flex items-center space-x-2 text-sm text-neutral-500 border-b pb-4">
        <button
          onClick={() => {
            setActiveTab("admin_rooms");
            setSelectedRoom(null);
          }}
          className="hover:text-neutral-900 font-semibold cursor-pointer"
        >
          Danh sách phòng
        </button>
        {selectedRoom && (
          <>
            <span>/</span>
            <button
              onClick={() => setActiveTab("admin_room_details")}
              className="hover:text-neutral-900 font-semibold cursor-pointer"
            >
              Chi tiết phòng {selectedRoom.so_phong}
            </button>
          </>
        )}
        <span>/</span>
        <span className="font-semibold text-neutral-900">
          {formMode === "create"
            ? "Thêm giường mới"
            : `Cập nhật giường G${selectedItem?.stt_giuong}`}
        </span>
      </div>

      <h3 className="text-xl font-bold text-neutral-900">
        {formMode === "create"
          ? selectedRoom
            ? "Thêm Giường Mới Vào Phòng"
            : "Tạo Giường Mới"
          : `Cập Nhật Giường G${selectedItem?.stt_giuong}`}
      </h3>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
            Phòng trang bị *
          </label>
          {selectedRoom ? (
            <input
              type="text"
              className="w-full border border-neutral-300 rounded p-2 text-sm bg-neutral-50 focus:outline-none text-neutral-500 font-bold font-mono"
              readOnly
              value={`Phòng ${selectedRoom.so_phong} (${selectedRoom.ma_phong})`}
            />
          ) : formMode === "create" ? (
            <select
              className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900 bg-white font-semibold"
              value={formData.ma_phong || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  ma_phong: e.target.value,
                })
              }
            >
              <option value="">-- Chọn phòng trang bị --</option>
              {roomsData.rooms.map((r) => (
                <option key={r.ma_phong} value={r.ma_phong}>
                  Phòng {r.so_phong} ({r.ma_phong})
                </option>
              ))}
            </select>
          ) : (
            <input
              type="text"
              className="w-full border border-neutral-300 rounded p-2 text-sm bg-neutral-50 focus:outline-none text-neutral-500 font-bold font-mono"
              readOnly
              value={`Phòng ${roomsData.rooms.find((r) => r.ma_phong === formData.ma_phong)?.so_phong || ""} (${formData.ma_phong})`}
            />
          )}
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
            Số thứ tự giường *
          </label>
          <input
            type="number"
            className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900 bg-white"
            required
            placeholder="VD: 3"
            disabled={formMode === "update"}
            value={formData.stt_giuong || ""}
            onChange={(e) =>
              setFormData({
                ...formData,
                stt_giuong: Number(e.target.value),
              })
            }
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
            Giá thuê giường (VNĐ) *
          </label>
          <input
            type="number"
            className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
            required
            placeholder="Nhập giá thuê"
            value={formData.gia_thue_giuong || 0}
            onChange={(e) =>
              setFormData({
                ...formData,
                gia_thue_giuong: Number(e.target.value),
              })
            }
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
            Trạng thái giường *
          </label>
          <select
            className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900 bg-white"
            value={formData.trang_thai || "Trống"}
            onChange={(e) =>
              setFormData({
                ...formData,
                trang_thai: e.target.value,
              })
            }
          >
            <option value="Trống">Trống</option>
            <option value="Đang xử lý">Đang xử lý</option>
            <option value="Đã đặt">Đã đặt</option>
            <option value="Có người ở">Có người ở</option>
            <option value="Bảo trì">Bảo trì</option>
          </select>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t">
        <button
          className="border border-neutral-300 rounded px-5 py-2 text-sm hover:bg-neutral-50 font-semibold cursor-pointer"
          onClick={() => {
            if (selectedRoom) {
              setActiveTab("admin_room_details");
            } else {
              setActiveTab("admin_beds");
            }
            setFormData({});
            setSelectedItem(null);
          }}
        >
          Hủy bỏ
        </button>
        <button
          className="bg-neutral-900 text-white px-5 py-2 rounded text-sm font-semibold hover:bg-neutral-800 transition cursor-pointer"
          onClick={() => {
            if (!formData.ma_phong) {
              alert("Vui lòng chọn phòng trang bị.");
              return;
            }
            if (formMode === "create") {
              void handleAction(
                () => createAdminBed(formData),
                "Thêm giường mới thành công.",
              );
            } else {
              if (!selectedItem) return;
              void handleAction(
                () =>
                  updateAdminBed(
                    selectedItem.ma_phong,
                    selectedItem.stt_giuong,
                    formData,
                  ),
                "Cập nhật giường thành công.",
              );
            }
            if (selectedRoom) {
              setActiveTab("admin_room_details");
            } else {
              setActiveTab("admin_beds");
            }
          }}
          disabled={actionBusy}
        >
          Lưu giường
        </button>
      </div>
    </div>
  );
}
