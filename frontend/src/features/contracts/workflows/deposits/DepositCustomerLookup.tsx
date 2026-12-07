import { getErrorMessage } from "../../utils";
import { lookupCustomer } from "@/features/contracts/api";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    "formData" | "lookupLoading" | "setFormData" | "setLookupLoading"
  >;
};

export function DepositCustomerLookup({
  model: { formData, lookupLoading, setFormData, setLookupLoading },
}: Props) {
  return (
    <div className="bg-neutral-50 p-4 border border-neutral-200 rounded flex gap-4 items-end">
      <div className="flex-1">
        <label className="block text-xs font-bold uppercase mb-1 text-neutral-700 font-semibold">
          Nhập CCCD / SĐT / Mã phiếu đăng ký để tìm kiếm
        </label>
        <input
          type="text"
          className="w-full border border-neutral-300 p-2 text-sm bg-white focus:outline-none rounded-sm"
          value={formData.cccd || ""}
          onChange={(e) => {
            setFormData({ ...formData, cccd: e.target.value });
          }}
          maxLength={30}
          placeholder="Nhập số CCCD, SĐT hoặc Mã phiếu đăng ký..."
        />
      </div>
      <button
        type="button"
        className="bg-[#DAE8FC] text-black border border-black font-bold px-6 py-2 text-sm hover:bg-blue-100 transition h-[38px] rounded-sm"
        onClick={async () => {
          if (!formData.cccd) {
            alert("Vui lòng nhập CCCD, SĐT hoặc Mã phiếu đăng ký để tìm kiếm.");
            return;
          }
          const rawInput = String(formData.cccd).trim();
          const isPDK = /^pdk/i.test(rawInput);
          if (!isPDK) {
            const searchVal = rawInput.replace(/\D/g, "");
            if (searchVal.length !== 10 && searchVal.length !== 12) {
              alert(
                "Vui lòng nhập số điện thoại đúng 10 chữ số, CCCD đúng 12 chữ số, hoặc Mã phiếu đăng ký bắt đầu bằng 'PDK'.",
              );
              return;
            }
          }
          try {
            setLookupLoading(true);
            const res = await lookupCustomer(formData.cccd);
            if (res && res.customer) {
              const cust = res.customer;

              // Kiểm tra xem khách hàng có hợp đồng đang hoạt động không
              const activeContract =
                res.contracts &&
                res.contracts.find(
                  (c: any) =>
                    c.trangThai !== "Đã thanh lý" && c.trangThai !== "Hủy",
                );
              if (activeContract) {
                alert(
                  `Khách hàng ${cust.hoTen} hiện đang có hợp đồng hoạt động (Mã HĐ: ${activeContract.maHopDong}, Trạng thái: ${activeContract.trangThai}). Từ chối lập phiếu mới.`,
                );
                setLookupLoading(false);
                return;
              }

              const activeReg =
                res.registrations &&
                res.registrations.find(
                  (r: any) =>
                    r.trangThai === "Đang đặt cọc" ||
                    r.trangThai === "Chờ xử lý" ||
                    r.trangThai === "Hoàn tất",
                );
              const autoIds = res.viewedItems || [];
              const isBedType = autoIds.length > 0 && autoIds[0].includes("-");

              if (!activeReg || activeReg.trangThai !== "Đang đặt cọc") {
                const statusText = activeReg
                  ? activeReg.trangThai === "Chờ xử lý"
                    ? "chưa xem phòng thành công (Chờ xử lý)"
                    : `đã hoàn tất hoặc ở trạng thái khác (${activeReg.trangThai})`
                  : "không tìm thấy phiếu đăng ký hoạt động";
                alert(
                  `Khách hàng ${cust.hoTen} ${statusText}. Yêu cầu phiếu đăng ký phải ở trạng thái "Đang đặt cọc" (đã xem phòng thành công) để lập phiếu cọc.`,
                );
                setLookupLoading(false);
                return;
              }
              setFormData({
                ...formData,
                maKH: cust.maKh,
                hoTen: cust.hoTen,
                email: cust.email,
                soDienThoai: cust.soDienThoai,
                cccd: cust.cccd,
                gioiTinh: cust.gioiTinh || "Nam",
                ngaySinh: cust.ngaySinh ? cust.ngaySinh.substring(0, 10) : "",
                maPhieuDK: activeReg ? activeReg.maPhieuDk : "",
                type: isBedType ? "Đặt giường" : "Phong",
                selectionIds: autoIds,
                selectionInput: autoIds.join(", "),
                schedules: res.schedules || [], // Save schedules
              });
              alert(`Tìm thấy thông tin khách hàng: ${cust.hoTen}`);
            }
          } catch (e) {
            alert(
              getErrorMessage(
                e,
                "Không tìm thấy khách hàng. Vui lòng điền thông tin chi tiết bên dưới.",
              ),
            );
          } finally {
            setLookupLoading(false);
          }
        }}
        disabled={lookupLoading}
      >
        Tìm kiếm
      </button>
    </div>
  );
}
