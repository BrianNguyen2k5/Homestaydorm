import { createAdminUser, updateAdminUser } from "@/features/contracts/api";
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

export default function UserForm({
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
            setActiveTab("admin_users");
            setFormData({});
            setSelectedItem(null);
          }}
          className="hover:text-neutral-900 font-semibold cursor-pointer"
        >
          Danh sách người dùng
        </button>
        <span>/</span>
        <span className="font-semibold text-neutral-900">
          {formMode === "create"
            ? "Thêm người dùng mới"
            : "Cập nhật người dùng"}
        </span>
      </div>

      <h3 className="text-xl font-bold text-neutral-900">
        {formMode === "create"
          ? "Thêm Tài Khoản Người Dùng Mới"
          : "Cập Nhật Thông Tin Người Dùng"}
      </h3>

      <div className="space-y-4">
        {formMode === "create" && (
          <div>
            <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
              Mã Người dùng (tự sinh nếu trống)
            </label>
            <input
              type="text"
              className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
              value={formData.ma_nd || ""}
              placeholder="Ví dụ: NVSALE005"
              onChange={(e) =>
                setFormData({
                  ...formData,
                  ma_nd: e.target.value,
                })
              }
            />
          </div>
        )}
        <div>
          <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
            Họ và tên *
          </label>
          <input
            type="text"
            className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
            required
            placeholder="Nhập họ và tên"
            value={formData.ho_ten || ""}
            onChange={(e) =>
              setFormData({ ...formData, ho_ten: e.target.value })
            }
          />
        </div>
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
              Email *
            </label>
            <input
              type="email"
              className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
              required
              placeholder="Nhập email"
              value={formData.email || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  email: e.target.value,
                })
              }
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
              {formMode === "create"
                ? "Mật khẩu khởi tạo"
                : "Mật khẩu mới (để trống nếu không đổi)"}
            </label>
            <input
              type="password"
              className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
              placeholder={
                formMode === "create"
                  ? "Mặc định: 123456"
                  : "Nhập mật khẩu mới..."
              }
              value={formData.mat_khau || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  mat_khau: e.target.value,
                })
              }
            />
          </div>
        </div>
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
              Số điện thoại
            </label>
            <input
              type="text"
              className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
              placeholder="Nhập số điện thoại"
              value={formData.so_dien_thoai || ""}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, "");
                setFormData({
                  ...formData,
                  so_dien_thoai: val,
                });
              }}
              maxLength={10}
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
              Số CCCD
            </label>
            <input
              type="text"
              className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
              placeholder="Nhập số CCCD"
              value={formData.cccd || ""}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, "");
                setFormData({ ...formData, cccd: val });
              }}
              maxLength={12}
            />
          </div>
        </div>
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
              Giới tính
            </label>
            <select
              className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900 bg-white"
              value={formData.gioi_tinh || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  gioi_tinh: e.target.value,
                })
              }
            >
              <option value="">-- Chọn giới tính --</option>
              <option value="Nam">Nam</option>
              <option value="Nữ">Nữ</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
              Ngày sinh
            </label>
            <input
              type="date"
              className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
              value={
                formData.ngay_sinh ? formData.ngay_sinh.substring(0, 10) : ""
              }
              onChange={(e) =>
                setFormData({
                  ...formData,
                  ngay_sinh: e.target.value,
                })
              }
            />
          </div>
        </div>
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
              Vai trò hệ thống *
            </label>
            <select
              className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900 bg-white"
              value={formData.loai_nd}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  loai_nd: e.target.value,
                })
              }
            >
              <option value="sale">Nhân viên Sale</option>
              <option value="accounting">Nhân viên Kế toán</option>
              <option value="management">Quản lý</option>
              <option value="staff">Quản trị hệ thống</option>
              <option value="customer">Khách hàng</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
              Trạng thái tài khoản *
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
              <option value="Hoạt động">Hoạt động</option>
              <option value="Khóa">Khóa</option>
            </select>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t">
        <button
          className="border border-neutral-300 rounded px-5 py-2 text-sm hover:bg-neutral-50 font-semibold cursor-pointer"
          onClick={() => {
            setActiveTab("admin_users");
            setFormData({});
            setSelectedItem(null);
          }}
        >
          Hủy bỏ
        </button>
        <button
          className="bg-neutral-950 text-white px-5 py-2 rounded text-sm font-semibold hover:bg-neutral-800 transition cursor-pointer"
          onClick={() => {
            // --- Kiểm tra trường bắt buộc ---
            if (!formData.ho_ten || !String(formData.ho_ten).trim()) {
              alert("Họ và tên là bắt buộc.");
              return;
            }
            if (!formData.email || !String(formData.email).trim()) {
              alert("Email là bắt buộc.");
              return;
            }
            // --- Kiểm tra định dạng email ---
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(String(formData.email).trim())) {
              alert("Email không đúng định dạng.");
              return;
            }
            // --- Kiểm tra số điện thoại ---
            if (formData.so_dien_thoai) {
              const cleanPhone = String(formData.so_dien_thoai).replace(
                /\D/g,
                "",
              );
              if (cleanPhone.length !== 10) {
                alert("Số điện thoại phải có đúng 10 chữ số.");
                return;
              }
            }
            // --- Kiểm tra CCCD ---
            if (formData.cccd) {
              const cleanCCCD = String(formData.cccd).replace(/\D/g, "");
              if (cleanCCCD.length !== 12) {
                alert("Số CCCD phải có đúng 12 chữ số.");
                return;
              }
            }
            // --- Kiểm tra Ngày sinh ---
            if (formData.ngay_sinh) {
              const birthDate = new Date(formData.ngay_sinh);
              if (birthDate > new Date()) {
                alert(
                  "Ngày sinh không hợp lệ (không thể lớn hơn ngày hiện tại).",
                );
                return;
              }
            }
            // --- Kiểm tra mật khẩu khi tạo mới ---
            if (formMode === "create") {
              const pwd = String(formData.mat_khau || "").trim();
              if (pwd.length === 0) {
                // Dùng mặc định 123456 nếu để trống → hợp lệ
              } else if (pwd.length < 6) {
                alert("Mật khẩu phải có ít nhất 6 ký tự.");
                return;
              } else if (!/[a-zA-Z]/.test(pwd) || !/[0-9]/.test(pwd)) {
                alert("Mật khẩu phải chứa ít nhất 1 chữ cái và 1 chữ số.");
                return;
              }
            }
            // --- Kiểm tra mật khẩu khi cập nhật (nếu có nhập) ---
            if (
              formMode === "update" &&
              formData.mat_khau &&
              String(formData.mat_khau).trim().length > 0
            ) {
              const pwd = String(formData.mat_khau).trim();
              if (pwd.length < 6) {
                alert("Mật khẩu mới phải có ít nhất 6 ký tự.");
                return;
              }
              if (!/[a-zA-Z]/.test(pwd) || !/[0-9]/.test(pwd)) {
                alert("Mật khẩu mới phải chứa ít nhất 1 chữ cái và 1 chữ số.");
                return;
              }
            }
            // --- Gửi request ---
            if (formMode === "create") {
              void handleAction(
                () => createAdminUser(formData),
                "Đã thêm người dùng thành công.",
              );
            } else {
              if (!selectedItem) return;
              void handleAction(
                () => updateAdminUser(selectedItem.ma_nd, formData),
                "Đã cập nhật thông tin người dùng.",
              );
            }
            setActiveTab("admin_users");
          }}
          disabled={actionBusy}
        >
          Lưu người dùng
        </button>
      </div>
    </div>
  );
}
