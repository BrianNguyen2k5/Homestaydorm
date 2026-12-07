import { formatDisplayDate } from "@/features/contracts/utils";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";
import { suggestCheckoutRefundRate } from "./refund-rate";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "checkouts"
    | "currentUser"
    | "setActiveModal"
    | "setFormData"
    | "setSelectedItem"
  >;
};

export default function CheckoutSettlementsPanel({
  model: {
    checkouts,
    currentUser,
    setActiveModal,
    setFormData,
    setSelectedItem,
  },
}: Props) {
  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold">
        Đối soát & Giao dịch thanh lý trả phòng
      </h3>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-semibold">
              <th className="p-3">Mã phiếu trả phòng</th>
              <th className="p-3">Hợp đồng</th>
              <th className="p-3">Khách hàng</th>
              <th className="p-3">Ngày đăng ký trả</th>
              <th className="p-3">Trạng thái phiếu</th>
              <th className="p-3 text-right">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {checkouts.map((c) => (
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
                  {c.trang_thai === "Đã ghi nhận tình trạng tài sản" && (
                    <button
                      className="bg-neutral-900 text-white px-3 py-1.5 text-xs font-semibold hover:bg-neutral-800 rounded"
                      onClick={() => {
                        setSelectedItem(c);
                        setFormData({
                          refundRate: suggestCheckoutRefundRate(c),
                          rentDebt: 0,
                          electricityDebt: 0,
                          waterDebt: 0,
                          otherDebt: 0,
                          penaltyDebt: 0,
                          maKeToan: currentUser.id,
                          damages: c.damages
                            ? c.damages.map((d: any) => ({
                                ...d,
                              }))
                            : [],
                        });
                        setActiveModal("createCheckoutDiscrepancy");
                      }}
                    >
                      Lập bảng đối soát
                    </button>
                  )}

                  {c.trang_thai === "Chờ xác nhận bảng đối soát" && (
                    <button
                      className="bg-amber-600 text-white px-3 py-1.5 text-xs font-semibold hover:bg-amber-700 rounded mr-2"
                      onClick={() => {
                        setSelectedItem(c);
                        setFormData({
                          refundRate:
                            c.ty_le_hoan_coc <= 1
                              ? String(c.ty_le_hoan_coc * 100)
                              : String(c.ty_le_hoan_coc || 100),
                          rentDebt: Number(c.tien_thue_no || 0),
                          electricityDebt: Number(c.tien_dien_no || 0),
                          waterDebt: Number(c.tien_nuoc_no || 0),
                          otherDebt: Number(c.tong_tien_dv_no || 0),
                          penaltyDebt: Number(c.tong_tien_phat_do_vi_pham || 0),
                          maKeToan: currentUser.id,
                          damages: c.damages
                            ? c.damages.map((d: any) => ({
                                ...d,
                              }))
                            : [],
                        });
                        setActiveModal("createCheckoutDiscrepancy");
                      }}
                    >
                      Cập nhật đối soát
                    </button>
                  )}
                  {c.trang_thai === "Khách hàng xác nhận" && (
                    <button
                      className="bg-emerald-700 text-white px-3 py-1.5 text-xs font-semibold hover:bg-emerald-800 rounded"
                      onClick={() => {
                        setSelectedItem(c);
                        setFormData({
                          method: "Banking",
                          evidence: "",
                        });
                        setActiveModal("payCheckoutSettlement");
                      }}
                    >
                      Xác nhận thanh toán
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
