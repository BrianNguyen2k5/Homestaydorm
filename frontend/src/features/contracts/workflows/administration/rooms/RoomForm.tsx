import { createAdminRoom, updateAdminRoom } from "@/features/contracts/api";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "actionBusy"
    | "formData"
    | "formMode"
    | "handleAction"
    | "selectedItem"
    | "setActiveTab"
    | "setFormData"
    | "setSelectedItem"
  >;
};

export default function RoomForm({
  model: {
    actionBusy,
    formData,
    formMode,
    handleAction,
    selectedItem,
    setActiveTab,
    setFormData,
    setSelectedItem,
  },
}: Props) {
  return (
    <div className="space-y-6 max-w-2xl bg-white border border-[#d8ded4] rounded-xl p-6 shadow-sm">
      <div className="flex items-center space-x-2 text-sm text-neutral-500 border-b pb-4">
        <button
          onClick={() => {
            setActiveTab("admin_rooms");
            setFormData({});
            setSelectedItem(null);
          }}
          className="hover:text-neutral-900 font-semibold cursor-pointer"
        >
          Danh sách phòng
        </button>
        <span>/</span>
        <span className="font-semibold text-neutral-900">
          {formMode === "create" ? "Thêm phòng mới" : "Cập nhật phòng"}
        </span>
      </div>

      <h3 className="text-xl font-bold text-neutral-900">
        {formMode === "create" ? "Tạo Phòng Mới" : "Cập Nhật Phòng"}
      </h3>

      <div className="space-y-4">
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
              Số phòng *
            </label>
            <input
              type="text"
              className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
              required
              placeholder="Ví dụ: P101"
              value={formData.so_phong || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  so_phong: e.target.value,
                })
              }
            />
          </div>
          {formMode === "create" && (
            <div>
              <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                Mã phòng (tự tạo nếu trống)
              </label>
              <input
                type="text"
                className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
                placeholder="Ví dụ: PH_101"
                value={formData.ma_phong || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    ma_phong: e.target.value,
                  })
                }
              />
            </div>
          )}
        </div>
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
              Giới tính cho phép *
            </label>
            <select
              className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900 bg-white"
              value={formData.gioi_tinh_cho_phep}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  gioi_tinh_cho_phep: e.target.value,
                })
              }
            >
              <option value="Nam">Nam</option>
              <option value="Nữ">Nữ</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
              Số giường tối đa *
            </label>
            <input
              type="number"
              className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
              required
              placeholder="Nhập số lượng (VD: 4)"
              value={formData.so_giuong_toi_da || 0}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  so_giuong_toi_da: Number(e.target.value),
                })
              }
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
            Giá thuê nguyên phòng (VNĐ) *
          </label>
          <input
            type="number"
            className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
            required
            placeholder="Nhập giá thuê"
            value={formData.gia_thue_nguyen_phong || 0}
            onChange={(e) =>
              setFormData({
                ...formData,
                gia_thue_nguyen_phong: Number(e.target.value),
              })
            }
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
            Mô tả phòng
          </label>
          <textarea
            className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900 h-24"
            placeholder="Nhập mô tả (view, tiện ích...)"
            value={formData.mo_ta_phong || ""}
            onChange={(e) =>
              setFormData({
                ...formData,
                mo_ta_phong: e.target.value,
              })
            }
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
            Trạng thái phòng *
          </label>
          <select
            className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900 bg-white"
            value={formData.trang_thai}
            onChange={(e) =>
              setFormData({
                ...formData,
                trang_thai: e.target.value,
              })
            }
          >
            <option value="Trống">Trống</option>
            <option value="Đang bảo trì">Đang bảo trì</option>
            <option value="Đang xử lý">Đang xử lý</option>
            <option value="Đã đặt">Đã đặt</option>
            <option value="Có người ở">Có người ở</option>
          </select>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t">
        <button
          className="border border-neutral-300 rounded px-5 py-2 text-sm hover:bg-neutral-50 font-semibold cursor-pointer"
          onClick={() => {
            setActiveTab("admin_rooms");
            setFormData({});
            setSelectedItem(null);
          }}
        >
          Hủy bỏ
        </button>
        <button
          className="bg-neutral-950 text-white px-5 py-2 rounded text-sm font-semibold hover:bg-neutral-800 transition cursor-pointer"
          onClick={() => {
            if (formMode === "create") {
              void handleAction(
                () => createAdminRoom(formData),
                "Tạo phòng mới thành công.",
              );
            } else {
              if (!selectedItem) return;
              void handleAction(
                () => updateAdminRoom(selectedItem.ma_phong, formData),
                "Cập nhật phòng thành công.",
              );
            }
            setActiveTab("admin_rooms");
          }}
          disabled={actionBusy}
        >
          Lưu phòng
        </button>
      </div>
    </div>
  );
}
