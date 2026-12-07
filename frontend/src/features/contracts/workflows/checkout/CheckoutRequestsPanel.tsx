import { cancelCheckoutRequest } from "@/features/contracts/api";
import { formatDisplayDate } from "@/features/contracts/utils";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "checkouts"
    | "handleAction"
    | "setActiveModal"
    | "setFormData"
    | "setSelectedItem"
  >;
};

export default function CheckoutRequestsPanel({
  model: {
    checkouts,
    handleAction,
    setActiveModal,
    setFormData,
    setSelectedItem,
  },
}: Props) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-semibold">Danh sách phiếu trả phòng</h3>
        <button
          className="bg-[#172018] text-white px-4 py-2 text-sm font-semibold rounded hover:bg-neutral-800 transition"
          onClick={() => {
            setFormData({});
            setActiveModal("createCheckoutRequest");
          }}
        >
          Yêu cầu trả phòng
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-semibold">
              <th className="p-3">Mã phiếu</th>
              <th className="p-3">Hợp đồng</th>
              <th className="p-3">Khách hàng</th>
              <th className="p-3">Ngày đăng ký trả</th>
              <th className="p-3">Lý do</th>
              <th className="p-3">Trạng thái</th>
              <th className="p-3 text-right">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {checkouts.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-3 text-center text-neutral-400">
                  Không có dữ liệu
                </td>
              </tr>
            ) : (
              checkouts.map((c) => (
                <tr
                  key={c.ma_phieu_tp}
                  className="cursor-pointer hover:bg-neutral-50"
                  onClick={() => {
                    setSelectedItem(c);
                    setActiveModal("viewDetails");
                  }}
                >
                  <td className="p-3 font-semibold">{c.ma_phieu_tp}</td>
                  <td className="p-3">{c.ma_hop_dong}</td>
                  <td className="p-3">{c.hoTen}</td>
                  <td className="p-3">{formatDisplayDate(c.ngay_dk_tra)}</td>
                  <td className="p-3">{c.ly_do}</td>
                  <td className="p-3">
                    <span
                      className={`px-2.5 py-1 text-xs font-semibold rounded-full ${
                        c.trang_thai === "Chờ ghi nhận tình trạng tài sản"
                          ? "bg-neutral-200 text-neutral-800"
                          : c.trang_thai === "Đã ghi nhận tình trạng tài sản"
                            ? "bg-amber-100 text-amber-800"
                            : c.trang_thai === "Chờ xác nhận bảng đối soát"
                              ? "bg-blue-100 text-blue-800"
                              : c.trang_thai === "Khách hàng xác nhận"
                                ? "bg-teal-100 text-teal-800"
                                : c.trang_thai === "Đã thanh toán"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : c.trang_thai === "Hủy"
                                    ? "bg-red-100 text-red-800"
                                    : "bg-green-100 text-green-800"
                      }`}
                    >
                      {c.trang_thai}
                    </span>
                  </td>
                  <td
                    className="p-3 text-right"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {c.trang_thai === "Chờ ghi nhận tình trạng tài sản" && (
                      <button
                        className="border border-red-300 text-red-600 px-3 py-1.5 text-xs font-semibold hover:bg-red-50 rounded"
                        onClick={() => {
                          if (
                            window.confirm(
                              "Bạn có chắc chắn muốn hủy yêu cầu trả phòng này không?",
                            )
                          ) {
                            handleAction(
                              () => cancelCheckoutRequest(c.ma_phieu_tp),
                              "Đã hủy yêu cầu trả phòng.",
                            );
                          }
                        }}
                      >
                        Hủy yêu cầu
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
