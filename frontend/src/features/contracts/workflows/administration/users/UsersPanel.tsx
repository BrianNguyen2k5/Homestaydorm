import { deleteAdminUser } from "@/features/contracts/api";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "handleAction"
    | "setActiveModal"
    | "setActiveTab"
    | "setFormData"
    | "setFormMode"
    | "setSelectedItem"
    | "users"
  >;
};

export default function UsersPanel({
  model: {
    handleAction,
    setActiveModal,
    setActiveTab,
    setFormData,
    setFormMode,
    setSelectedItem,
    users,
  },
}: Props) {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-semibold">
          Danh sách Tài khoản Người dùng
        </h3>
        <button
          className="bg-neutral-900 text-white px-4 py-2 text-sm font-semibold rounded hover:bg-neutral-800"
          onClick={() => {
            setFormData({
              loai_nd: "sale",
              trang_thai: "Hoạt động",
            });
            setFormMode("create");
            setActiveTab("admin_user_form");
          }}
        >
          Thêm người dùng mới
        </button>
      </div>

      <div className="overflow-x-auto border border-[#d8ded4] rounded bg-white">
        <table className="min-w-full divide-y divide-neutral-200 text-left text-sm">
          <thead className="bg-neutral-50 text-xs font-bold uppercase tracking-wider text-neutral-500">
            <tr>
              <th className="px-6 py-3">Mã ND</th>
              <th className="px-6 py-3">Họ tên</th>
              <th className="px-6 py-3">Email</th>
              <th className="px-6 py-3">Số điện thoại</th>
              <th className="px-6 py-3">CCCD</th>
              <th className="px-6 py-3">Giới tính</th>
              <th className="px-6 py-3">Ngày sinh</th>
              <th className="px-6 py-3">Trạng thái</th>
              <th className="px-6 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {users.map((u) => (
              <tr
                key={u.ma_nd}
                className="cursor-pointer hover:bg-neutral-50"
                onClick={() => {
                  setSelectedItem(u);
                  setActiveModal("viewDetails");
                }}
              >
                <td className="px-6 py-4 font-mono font-semibold">{u.ma_nd}</td>
                <td className="px-6 py-4">{u.ho_ten}</td>
                <td className="px-6 py-4">{u.email}</td>
                <td className="px-6 py-4">{u.so_dien_thoai || "-"}</td>
                <td className="px-6 py-4">{u.cccd || "-"}</td>
                <td className="px-6 py-4">{u.gioi_tinh || "-"}</td>
                <td className="px-6 py-4">
                  {u.ngay_sinh
                    ? new Date(u.ngay_sinh).toLocaleDateString("vi-VN")
                    : "-"}
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`px-2 py-0.5 text-xs font-semibold rounded-full ${u.trang_thai === "Hoạt động" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
                  >
                    {u.trang_thai}
                  </span>
                </td>
                <td
                  className="px-6 py-4 text-right space-x-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    className="text-blue-600 hover:underline font-semibold mr-3"
                    onClick={() => {
                      setSelectedItem(u);
                      setFormData({ ...u, mat_khau: "" });
                      setFormMode("update");
                      setActiveTab("admin_user_form");
                    }}
                  >
                    Sửa
                  </button>
                  <button
                    className="text-red-600 hover:underline font-semibold"
                    onClick={() => {
                      if (
                        window.confirm(
                          `Bạn có chắc muốn xóa tài khoản "${u.ho_ten}" (${u.email})?\nThao tác này sẽ vô hiệu hóa tài khoản.`,
                        )
                      ) {
                        void handleAction(
                          () => deleteAdminUser(u.ma_nd),
                          "Đã xóa tài khoản người dùng thành công.",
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
  );
}
