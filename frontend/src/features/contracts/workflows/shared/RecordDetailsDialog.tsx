import {
  DialogCloseButton,
  DialogSurface,
} from "@/features/contracts/components/shared/DialogSurface";
import { BedDetails } from "@/features/contracts/workflows/administration/rooms/BedDetails";
import { CatalogAssetDetails } from "@/features/contracts/workflows/administration/assets/CatalogAssetDetails";
import { CheckoutDetails } from "@/features/contracts/workflows/checkout/CheckoutDetails";
import { DepositDetails } from "@/features/contracts/workflows/deposits/DepositDetails";
import { LeaseDetails } from "@/features/contracts/workflows/leases/LeaseDetails";
import { RefundReportDetails } from "@/features/contracts/workflows/deposits/RefundReportDetails";
import { RegistrationDetails } from "@/features/contracts/workflows/registrations/RegistrationDetails";
import { RoomAssetDetails } from "@/features/contracts/workflows/administration/assets/RoomAssetDetails";
import { RoomDetails } from "@/features/contracts/workflows/administration/rooms/RoomDetails";
import { RuleDetails } from "@/features/contracts/workflows/administration/rules/RuleDetails";
import { ScheduleDetails } from "@/features/contracts/workflows/viewing-schedules/ScheduleDetails";
import { ServiceDetails } from "@/features/contracts/workflows/administration/services/ServiceDetails";
import { UserDetails } from "@/features/contracts/workflows/administration/users/UserDetails";
import {
  confirmCheckoutDiscrepancy,
  updateRegistration,
} from "@/features/contracts/api";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "actionBusy"
    | "editRegData"
    | "handleAction"
    | "isEditingReg"
    | "role"
    | "selectedItem"
    | "setActiveModal"
    | "setEditRegData"
    | "setIsEditingReg"
    | "setRegistrations"
    | "setSelectedItem"
  >;
};

export default function RecordDetailsDialog({ model }: Props) {
  const {
    actionBusy,
    editRegData,
    handleAction,
    isEditingReg,
    role,
    selectedItem,
    setActiveModal,
    setIsEditingReg,
    setRegistrations,
    setSelectedItem,
  } = model;
  if (!selectedItem) return null;

  return (
    <DialogSurface
      className="w-full max-w-2xl bg-white border border-[#d8ded4] rounded-xl p-6 shadow-xl text-gray-900 max-h-[90vh] overflow-y-auto"
      label="Chi tiết hồ sơ"
      backdropClassName="backdrop-blur-sm"
    >
      <div className="flex justify-between items-center border-b border-neutral-100 pb-4 mb-4">
        <h3 className="text-xl font-bold text-[#172018]">
          {isEditingReg
            ? "Cập nhật phiếu đăng ký"
            : selectedItem.ma_lich
              ? "Chi tiết lịch hẹn xem phòng"
              : selectedItem.ma_phieu_dc && !selectedItem.maHopDong
                ? "Chi tiết phiếu đặt cọc"
                : selectedItem.maHopDong
                  ? "Chi tiết hợp đồng thuê"
                  : selectedItem.ma_phieu_tp
                    ? "Chi tiết yêu cầu trả phòng"
                    : "Chi tiết phiếu đăng ký"}
        </h3>
        <DialogCloseButton
          onClick={() => {
            setActiveModal(null);
            setSelectedItem(null);
          }}
          className="text-neutral-400 hover:text-neutral-600 font-bold"
          glyph="✕"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
        {/* Registration Details */}
        {selectedItem.ma_phieu_dk && !selectedItem.ma_lich && (
          <RegistrationDetails model={model} />
        )}
        {/* Schedule Details */}
        {selectedItem.ma_lich && <ScheduleDetails model={model} />}
        {/* Deposit Details */}
        {selectedItem.ma_phieu_dc && <DepositDetails model={model} />}
        {/* Contract Details */}
        {selectedItem.maHopDong && <LeaseDetails model={model} />}
        {/* Checkout Details */}
        {selectedItem.ma_phieu_tp && <CheckoutDetails model={model} />}
        {/* Refund Report Details */}
        {selectedItem.ma_phieu_huy && <RefundReportDetails model={model} />}
        {/* User Details */}
        {selectedItem.ma_nd && <UserDetails model={model} />}
        {/* Asset Details */}
        {selectedItem.ma_tai_san && selectedItem.stt_tai_san === undefined && (
          <CatalogAssetDetails model={model} />
        )}
        {/* Room Details */}
        {selectedItem.ma_phong &&
          selectedItem.so_giuong_toi_da !== undefined && (
            <RoomDetails model={model} />
          )}
        {/* Bed Details */}
        {selectedItem.ma_phong && selectedItem.stt_giuong !== undefined && (
          <BedDetails model={model} />
        )}
        {/* Room Asset Details */}
        {selectedItem.ma_phong && selectedItem.stt_tai_san !== undefined && (
          <RoomAssetDetails model={model} />
        )}
        {/* Service Details */}
        {selectedItem.ma_dv && <ServiceDetails model={model} />}
        {/* Rule Details */}
        {selectedItem.code && <RuleDetails model={model} />}
      </div>

      <div className="flex justify-end gap-2 border-t border-neutral-100 pt-4 mt-6">
        {isEditingReg ? (
          <>
            <button
              onClick={() => {
                setIsEditingReg(false);
              }}
              className="border border-neutral-300 hover:bg-neutral-50 text-gray-700 px-5 py-2 rounded text-sm font-semibold transition cursor-pointer"
            >
              Hủy
            </button>
            <button
              onClick={async () => {
                if (!editRegData.soDienThoai) {
                  alert("Vui lòng điền số điện thoại.");
                  return;
                }
                const cleanPhone = String(editRegData.soDienThoai).replace(
                  /\D/g,
                  "",
                );
                if (cleanPhone.length !== 10) {
                  alert("Số điện thoại phải có đúng 10 chữ số.");
                  return;
                }
                if (!editRegData.thoiGianThue) {
                  alert("Vui lòng nhập thời hạn thuê.");
                  return;
                }
                const termMonths = Number(editRegData.thoiGianThue);
                if (isNaN(termMonths) || termMonths < 1 || termMonths > 12) {
                  alert("Thời hạn thuê phải từ 1 đến 12 tháng.");
                  return;
                }
                if (
                  editRegData.mucGia !== undefined &&
                  editRegData.mucGia !== null &&
                  editRegData.mucGia !== ""
                ) {
                  const price = Number(editRegData.mucGia);
                  if (isNaN(price) || price <= 100000) {
                    alert("Mức giá mong muốn phải trên 100,000đ.");
                    return;
                  }
                }
                if (!editRegData.ngayDuKienVaoO) {
                  alert("Vui lòng chọn ngày dự kiến dọn vào.");
                  return;
                }
                const dateDk = new Date(editRegData.ngayDuKienVaoO);
                dateDk.setHours(0, 0, 0, 0);
                const dateLap = new Date(selectedItem.ngay_lap);
                dateLap.setHours(0, 0, 0, 0);
                if (dateDk.getTime() < dateLap.getTime()) {
                  alert("Ngày dự kiến vào không được nhỏ hơn ngày lập phiếu.");
                  return;
                }

                await handleAction(async () => {
                  await updateRegistration(
                    selectedItem.ma_phieu_dk,
                    editRegData,
                  );
                  const updatedItem = {
                    ...selectedItem,
                    soDienThoai: cleanPhone,
                    hinh_thuc_dat_phong: editRegData.hinhThucDatPhong,
                    khu_vuc_mong_muon: editRegData.khuVucMongMuon,
                    muc_gia: editRegData.mucGia,
                    thoi_gian_thue: editRegData.thoiGianThue,
                    tieu_chi_khac: editRegData.tieuChiKhac,
                    ngay_du_kien_vao_o: editRegData.ngayDuKienVaoO,
                    trang_thai:
                      editRegData.trangThai || selectedItem.trang_thai,
                    email: editRegData.email,
                    ngay_sinh: editRegData.ngaySinh,
                    so_luong: editRegData.soLuong,
                  };
                  setSelectedItem(updatedItem);

                  setRegistrations((prev: any[]) =>
                    prev.map((r) =>
                      r.ma_phieu_dk === selectedItem.ma_phieu_dk
                        ? updatedItem
                        : r,
                    ),
                  );

                  setIsEditingReg(false);
                }, "Đã cập nhật phiếu đăng ký.");
              }}
              className="bg-neutral-950 text-white px-5 py-2 rounded text-sm font-semibold hover:bg-neutral-800 transition cursor-pointer"
              disabled={actionBusy}
            >
              {actionBusy ? "Đang xử lý..." : "Lưu"}
            </button>
          </>
        ) : (
          <>
            {role === "Quản lý" &&
              selectedItem?.ma_phieu_tp &&
              selectedItem?.trang_thai === "Chờ xác nhận bảng đối soát" && (
                <button
                  onClick={async () => {
                    await handleAction(
                      () =>
                        confirmCheckoutDiscrepancy(selectedItem.ma_phieu_tp),
                      "Quản lý đã ký xác nhận Khách hàng đồng ý đối soát.",
                    );
                    setActiveModal(null);
                    setSelectedItem(null);
                  }}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white px-5 py-2 rounded text-sm font-semibold transition cursor-pointer mr-2"
                  disabled={actionBusy}
                >
                  {actionBusy
                    ? "Đang xử lý..."
                    : "Xác nhận khách đồng ý đối soát"}
                </button>
              )}
            <button
              onClick={() => {
                setActiveModal(null);
                setSelectedItem(null);
                setIsEditingReg(false);
              }}
              className="bg-[#172018] hover:bg-neutral-800 text-white px-5 py-2 rounded text-sm font-semibold transition cursor-pointer"
            >
              Đóng
            </button>
          </>
        )}
      </div>
    </DialogSurface>
  );
}
