import {
  assignAdminAsset,
  updateRoomAssetStatus,
} from "@/features/contracts/api";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "actionBusy"
    | "assets"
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

export default function RoomAssetForm({
  model: {
    actionBusy,
    assets,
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
            ? "Thêm tài sản vào phòng"
            : "Cập nhật trạng thái tài sản"}
        </span>
      </div>

      <h3 className="text-xl font-bold text-neutral-900">
        {formMode === "create"
          ? "Phân Bổ Tài Sản Vào Phòng"
          : `Cập Nhật Trạng Thái: ${selectedItem?.ten_tai_san}`}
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
              value={`Phòng ${roomsData.rooms.find((r) => r.ma_phong === formData.ma_phong || r.ma_phong === selectedItem?.ma_phong)?.so_phong || ""} (${formData.ma_phong || selectedItem?.ma_phong})`}
            />
          )}
        </div>
        {formMode === "create" ? (
          <div>
            <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
              Chọn loại tài sản *
            </label>
            <select
              className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900 bg-white"
              required
              value={formData.ma_tai_san || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  ma_tai_san: e.target.value,
                })
              }
            >
              <option value="">-- Chọn tài sản --</option>
              {assets.map((a) => (
                <option key={a.ma_tai_san} value={a.ma_tai_san}>
                  {a.ten_tai_san} ({a.ma_tai_san})
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div>
            <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
              Tài sản
            </label>
            <input
              type="text"
              className="w-full border border-neutral-300 rounded p-2 text-sm bg-neutral-50 focus:outline-none text-neutral-500 font-semibold"
              readOnly
              value={`${selectedItem?.ten_tai_san} (STT: ${selectedItem?.stt_tai_san})`}
            />
          </div>
        )}
        <div>
          <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
            Trạng thái tài sản *
          </label>
          <select
            className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900 bg-white"
            value={formData.trang_thai || "Tốt"}
            onChange={(e) =>
              setFormData({
                ...formData,
                trang_thai: e.target.value,
              })
            }
          >
            <option value="Tốt">Tốt</option>
            <option value="Hỏng">Hỏng</option>
            <option value="Đang bảo trì">Đang bảo trì</option>
          </select>
        </div>

        {formMode === "update" &&
          (formData.trang_thai === "Hỏng" ||
            formData.trang_thai === "Đang bảo trì") && (
            <div className="space-y-3 bg-red-50/50 border border-red-100 rounded-lg p-4">
              <p className="text-xs font-bold text-red-800 uppercase font-mono">
                Tạo phiếu bảo trì/sửa chữa tài sản
              </p>
              <div>
                <label className="block text-xs font-semibold mb-1 text-neutral-600 font-mono">
                  Lý do hư hỏng / bảo trì *
                </label>
                <input
                  type="text"
                  className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-red-600 bg-white"
                  required
                  placeholder="Nhập lý do chi tiết..."
                  value={formData.reason || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      reason: e.target.value,
                    })
                  }
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-neutral-600 font-mono">
                  Mức độ hư hỏng *
                </label>
                <select
                  className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-red-600 bg-white"
                  value={formData.severity || "Thường"}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      severity: e.target.value,
                    })
                  }
                >
                  <option value="Thường">Thường</option>
                  <option value="Nghiêm trọng">Nghiêm trọng</option>
                </select>
              </div>
            </div>
          )}
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t">
        <button
          className="border border-neutral-300 rounded px-5 py-2 text-sm hover:bg-neutral-50 font-semibold cursor-pointer"
          onClick={() => {
            if (selectedRoom) {
              setActiveTab("admin_room_details");
            } else {
              setActiveTab("admin_assets");
            }
            setFormData({});
            setSelectedItem(null);
          }}
        >
          Hủy bỏ
        </button>
        <button
          className="bg-neutral-950 text-white px-5 py-2 rounded text-sm font-semibold hover:bg-neutral-800 transition cursor-pointer"
          onClick={() => {
            if (!formData.ma_phong && !selectedItem?.ma_phong) {
              alert("Vui lòng chọn phòng trang bị.");
              return;
            }
            if (formMode === "create") {
              void handleAction(
                () => assignAdminAsset(formData),
                "Đã phân bổ tài sản vào phòng.",
              );
            } else {
              if (!selectedItem) return;
              void handleAction(
                () =>
                  updateRoomAssetStatus(
                    selectedItem.ma_phong || formData.ma_phong,
                    selectedItem.ma_tai_san,
                    selectedItem.stt_tai_san,
                    formData,
                  ),
                "Cập nhật trạng thái tài sản thành công.",
              );
            }
            if (selectedRoom) {
              setActiveTab("admin_room_details");
            } else {
              setActiveTab("admin_assets");
            }
          }}
          disabled={actionBusy}
        >
          Lưu tài sản
        </button>
      </div>
    </div>
  );
}
