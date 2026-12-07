import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = { model: Pick<WorkspaceModel, "selectedItem"> };

export function ScheduleDetails({ model: { selectedItem } }: Props) {
  if (!selectedItem) return null;

  return (
    <>
      <div className="col-span-1 md:col-span-2 border-b pb-1 mb-1 mt-2">
        <h4 className="font-bold text-[#172018] text-base">
          Thông tin cơ bản của khách hàng
        </h4>
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Khách hàng:</span>{" "}
        {selectedItem.hoTen || selectedItem.khachHang || "Chưa rõ"}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Số điện thoại:</span>{" "}
        {selectedItem.soDienThoai ||
          selectedItem.so_dien_thoai ||
          selectedItem.phone ||
          "Chưa rõ"}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Số CCCD:</span>{" "}
        {selectedItem.cccd || "Chưa rõ"}
      </div>

      <div className="col-span-1 md:col-span-2 border-b pb-1 mb-1 mt-4">
        <h4 className="font-bold text-[#172018] text-base">
          Thông tin lịch hẹn
        </h4>
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Mã lịch hẹn:</span>{" "}
        {selectedItem.ma_lich}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">
          Mã phiếu đăng ký liên quan:
        </span>{" "}
        {selectedItem.ma_phieu_dk}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">Ngày giờ hẹn:</span>{" "}
        {selectedItem.ngay_hen
          ? new Date(selectedItem.ngay_hen).toLocaleString("vi-VN")
          : "Chưa rõ"}
      </div>
      <div>
        <span className="font-semibold text-neutral-500">
          Trạng thái lịch hẹn:
        </span>{" "}
        <span
          className={`font-semibold ${
            selectedItem.trang_thai === "Thành công"
              ? "text-green-600"
              : selectedItem.trang_thai === "Hủy"
                ? "text-red-600"
                : "text-blue-600"
          }`}
        >
          {selectedItem.trang_thai}
        </span>
      </div>

      <div className="col-span-1 md:col-span-2 border-b pb-1 mb-1 mt-4">
        <h4 className="font-bold text-[#172018] text-base">
          Chi tiết xem phòng
        </h4>
      </div>
      <div className="col-span-1 md:col-span-2">
        <span className="font-semibold text-neutral-500">
          Danh sách các phòng/giường lên lịch dẫn đi xem:
        </span>{" "}
        {Array.isArray(selectedItem.rooms)
          ? selectedItem.rooms.join(", ")
          : selectedItem.rooms || "Chưa rõ"}
      </div>
      {selectedItem.trang_thai === "Thành công" && (
        <div className="col-span-1 md:col-span-2 mt-2 bg-green-50 border border-green-200 rounded p-3">
          <span className="font-semibold text-green-700">
            Phòng/giường mà khách hàng đã chốt:
          </span>{" "}
          <strong className="text-green-800 text-sm">
            {Array.isArray(selectedItem.chotRooms) &&
            selectedItem.chotRooms.length > 0
              ? selectedItem.chotRooms.join(", ")
              : Array.isArray(selectedItem.rooms)
                ? selectedItem.rooms.join(", ")
                : selectedItem.rooms || "Chưa rõ"}
          </strong>
        </div>
      )}
    </>
  );
}
