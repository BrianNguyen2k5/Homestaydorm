import { getErrorMessage } from "../../utils";
import {
  DialogCloseButton,
  DialogSurface,
} from "@/features/contracts/components/shared/DialogSurface";
import { createRegistration, lookupCustomer } from "@/features/contracts/api";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "actionBusy"
    | "formData"
    | "handleAction"
    | "loading"
    | "rawContracts"
    | "setActiveModal"
    | "setFormData"
    | "setLoading"
  >;
};

export default function CreateRegistrationDialog({
  model: {
    actionBusy,
    formData,
    handleAction,
    loading,
    rawContracts,
    setActiveModal,
    setFormData,
    setLoading,
  },
}: Props) {
  return (
    <DialogSurface
      className="w-full max-w-xl bg-white border border-neutral-300 rounded shadow-lg p-6 space-y-4"
      label="Lập Phiếu Đăng Ký"
    >
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold">Lập Phiếu Đăng Ký</h3>
        <DialogCloseButton
          onClick={() => setActiveModal(null)}
          className="text-neutral-400 hover:text-neutral-600 transition cursor-pointer"
        />
      </div>
      <div className="flex gap-2 items-end mb-3 border-b pb-3">
        <div className="flex-1">
          <label className="block text-xs font-bold uppercase mb-1">
            Tìm kiếm khách hàng bằng CCCD / SĐT
          </label>
          <input
            type="text"
            className="w-full border p-2 text-sm"
            value={formData.cccdSearch || ""}
            onChange={(e) =>
              setFormData({ ...formData, cccdSearch: e.target.value })
            }
            placeholder="Nhập CCCD hoặc SĐT..."
          />
        </div>
        {formData.maKH ? (
          <button
            type="button"
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 text-sm font-semibold rounded h-[38px] shrink-0"
            onClick={() => {
              setFormData({
                ...formData,
                maKH: undefined,
                hoTen: "",
                email: "",
                soDienThoai: "",
                cccd: "",
                cccdSearch: "",
              });
            }}
          >
            Xoá tìm kiếm
          </button>
        ) : (
          <button
            type="button"
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 text-sm font-semibold rounded h-[38px] shrink-0"
            onClick={async () => {
              if (!formData.cccdSearch) {
                alert("Vui lòng nhập CCCD hoặc SĐT để tìm kiếm.");
                return;
              }
              try {
                setLoading(true);
                const res = await lookupCustomer(formData.cccdSearch);
                if (res && res.customer) {
                  const cust = res.customer;
                  setFormData({
                    ...formData,
                    maKH: cust.maKh,
                    hoTen: cust.hoTen,
                    email: cust.email,
                    soDienThoai: cust.soDienThoai,
                    cccd: cust.cccd,
                    gioiTinh: cust.gioiTinh || "Nam",
                    ngaySinh: cust.ngaySinh
                      ? cust.ngaySinh.substring(0, 10)
                      : "",
                  });
                  alert(`Tìm thấy thông tin khách hàng: ${cust.hoTen}`);
                }
              } catch (e) {
                alert(
                  getErrorMessage(
                    e,
                    "Không tìm thấy khách hàng. Hãy điền thông tin bên dưới để tạo mới.",
                  ),
                );
              } finally {
                setLoading(false);
              }
            }}
            disabled={loading}
          >
            Tìm kiếm
          </button>
        )}
      </div>
      <div className="grid gap-3 grid-cols-2">
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Họ tên <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            className="w-full border p-2 text-sm"
            value={formData.hoTen || ""}
            onChange={(e) =>
              setFormData({ ...formData, hoTen: e.target.value })
            }
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Email
          </label>
          <input
            type="email"
            className="w-full border p-2 text-sm"
            value={formData.email || ""}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Số điện thoại <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            className="w-full border p-2 text-sm"
            value={formData.soDienThoai || ""}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, "");
              setFormData({ ...formData, soDienThoai: val });
            }}
            maxLength={10}
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            CCCD <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            className={`w-full border p-2 text-sm ${
              formData.maKH ? "bg-neutral-100 cursor-not-allowed" : "bg-white"
            }`}
            value={formData.cccd || ""}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, "");
              setFormData({ ...formData, cccd: val });
            }}
            maxLength={12}
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Giới tính
          </label>
          <select
            className="w-full border p-2 text-sm"
            value={formData.gioiTinh || "Nam"}
            onChange={(e) =>
              setFormData({ ...formData, gioiTinh: e.target.value })
            }
          >
            <option value="Nam">Nam</option>
            <option value="Nữ">Nữ</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Ngày sinh
          </label>
          <input
            type="date"
            className="w-full border p-2 text-sm"
            value={formData.ngaySinh || ""}
            onChange={(e) =>
              setFormData({ ...formData, ngaySinh: e.target.value })
            }
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Hình thức thuê <span className="text-red-500">*</span>
          </label>
          <select
            className="w-full border p-2 text-sm"
            value={formData.hinhThucDatPhong || "Đặt giường"}
            onChange={(e) =>
              setFormData({
                ...formData,
                hinhThucDatPhong: e.target.value,
              })
            }
          >
            <option value="Đặt giường">Đặt giường</option>
            <option value="Đặt phòng">Đặt phòng</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Số lượng khách ở <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            className="w-full border p-2 text-sm bg-white rounded"
            placeholder="Nhập số lượng..."
            value={formData.soLuong || ""}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, "");
              setFormData({
                ...formData,
                soLuong: val ? Number(val) : "",
              });
            }}
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Mức giá mong muốn
          </label>
          <input
            type="text"
            className="w-full border p-2 text-sm bg-white rounded"
            placeholder="Nhập mức giá mong muốn"
            value={formData.mucGia || ""}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, "");
              setFormData({
                ...formData,
                mucGia: val ? Number(val) : "",
              });
            }}
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Khu vực mong muốn
          </label>
          <input
            type="text"
            list="existing-areas"
            className="w-full border p-2 text-sm bg-white rounded"
            placeholder="Chọn hoặc nhập khu vực"
            value={formData.khuVucMongMuon || ""}
            onChange={(e) =>
              setFormData({ ...formData, khuVucMongMuon: e.target.value })
            }
          />
          <datalist id="existing-areas">
            <option value="Quận 1" />
            <option value="Bình Thạnh" />
          </datalist>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Thời hạn thuê (số tháng) <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            className="w-full border p-2 text-sm bg-white rounded focus:outline-none"
            value={formData.thoiGianThue || ""}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, "");
              setFormData({
                ...formData,
                thoiGianThue: val ? Number(val) : "",
              });
            }}
            placeholder="Nhập số tháng (1-12)"
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Ngày dự kiến dọn vào <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            className="w-full border p-2 text-sm"
            value={formData.ngayDuKienVaoO || ""}
            onChange={(e) =>
              setFormData({ ...formData, ngayDuKienVaoO: e.target.value })
            }
          />
        </div>
      </div>
      <div>
        <label className="block text-xs font-bold uppercase mb-1">
          Yêu cầu/Tiêu chí khác
        </label>
        <textarea
          className="w-full border p-2 text-sm h-16"
          value={formData.tieuChiKhac || ""}
          onChange={(e) =>
            setFormData({ ...formData, tieuChiKhac: e.target.value })
          }
        />
      </div>
      <div className="flex justify-end gap-2 pt-2 border-t">
        <button
          className="border px-4 py-2 text-sm hover:bg-neutral-50"
          onClick={() => setActiveModal(null)}
        >
          Hủy
        </button>
        <button
          className="bg-neutral-900 text-white px-4 py-2 text-sm font-semibold hover:bg-neutral-800"
          onClick={() => {
            if (!formData.hoTen || !formData.soDienThoai || !formData.cccd) {
              alert(
                "Vui lòng điền đầy đủ thông tin bắt buộc (Họ tên, Số điện thoại, CCCD).",
              );
              return;
            }
            const cleanPhone = String(formData.soDienThoai).replace(/\D/g, "");
            if (cleanPhone.length !== 10) {
              alert("Số điện thoại phải có đúng 10 chữ số.");
              return;
            }
            const cleanCCCD = String(formData.cccd).replace(/\D/g, "");
            if (cleanCCCD.length !== 12) {
              alert("Số CCCD phải có đúng 12 chữ số.");
              return;
            }
            if (!formData.thoiGianThue) {
              alert("Vui lòng nhập thời hạn thuê.");
              return;
            }
            const termMonths = Number(formData.thoiGianThue);
            if (isNaN(termMonths) || termMonths < 1 || termMonths > 12) {
              alert("Thời hạn thuê phải từ 1 đến 12 tháng.");
              return;
            }
            if (
              formData.mucGia !== undefined &&
              formData.mucGia !== null &&
              formData.mucGia !== ""
            ) {
              const price = Number(formData.mucGia);
              if (isNaN(price) || price <= 100000) {
                alert("Mức giá mong muốn phải trên 100,000đ.");
                return;
              }
            }
            if (!formData.ngayDuKienVaoO) {
              alert("Vui lòng chọn ngày dự kiến dọn vào.");
              return;
            }
            const chosenDate = new Date(formData.ngayDuKienVaoO);
            chosenDate.setHours(0, 0, 0, 0);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            if (chosenDate.getTime() <= today.getTime()) {
              alert("Ngày dự kiến dọn vào phải lớn hơn ngày hôm nay.");
              return;
            }

            // Kiểm tra khách hàng có hợp đồng đang hoạt động trong dữ liệu có sẵn
            const activeContract = rawContracts.find((c) => {
              const ccc = String(c.cccd || "").replace(/\D/g, "");
              const ph = String(
                c.soDienThoai || c.so_dien_thoai || c.phone || "",
              ).replace(/\D/g, "");
              const status = c.trangThai || c.trang_thai || "";
              const isOccupying = status !== "Đã thanh lý" && status !== "Hủy";
              return isOccupying && (ccc === cleanCCCD || ph === cleanPhone);
            });
            if (activeContract) {
              alert(
                `Khách hàng hiện đang có hợp đồng hoạt động (Mã HĐ: ${activeContract.maHopDong || activeContract.ma_hop_dong}, Trạng thái: ${activeContract.trangThai || activeContract.trang_thai}). Từ chối lập phiếu mới.`,
              );
              return;
            }
            void handleAction(
              () => createRegistration(formData),
              "Đã lập hồ sơ phiếu đăng ký mới.",
            );
          }}
          disabled={actionBusy}
        >
          {actionBusy ? "Đang xử lý..." : "Xác nhận lập"}
        </button>
      </div>
    </DialogSurface>
  );
}
