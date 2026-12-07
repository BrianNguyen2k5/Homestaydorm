import { formatCurrency } from "@/features/contracts/utils";
import { processDepositAmount } from "@/features/contracts/api";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    "deposits" | "handleAction" | "setActiveModal" | "setSelectedItem"
  >;
};

export default function DepositReviewPanel({
  model: { deposits, handleAction, setActiveModal, setSelectedItem },
}: Props) {
  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold">Duyệt và xử lý tiền đặt cọc</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-semibold">
              <th className="p-3">Mã phiếu</th>
              <th className="p-3">Khách hàng</th>
              <th className="p-3">Hạn thanh toán</th>
              <th className="p-3">Số tiền cọc</th>
              <th className="p-3">Trạng thái</th>
              <th className="p-3 text-right">Duyệt</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {deposits.filter((d) =>
              ["Chờ xử lý", "Chờ thanh toán"].includes(d.trang_thai),
            ).length === 0 ? (
              <tr>
                <td colSpan={6} className="p-3 text-center text-neutral-400">
                  Không có phiếu cọc chờ xử lý
                </td>
              </tr>
            ) : (
              deposits
                .filter((d) =>
                  ["Chờ xử lý", "Chờ thanh toán"].includes(d.trang_thai),
                )
                .map((d) => (
                  <tr
                    key={d.ma_phieu_dc}
                    className="cursor-pointer hover:bg-neutral-50"
                    onClick={() => {
                      setSelectedItem(d);
                      setActiveModal("viewDetails");
                    }}
                  >
                    <td className="p-3 font-semibold">{d.ma_phieu_dc}</td>
                    <td className="p-3">{d.hoTen}</td>
                    <td className="p-3">
                      {new Date(d.han_thanh_toan).toLocaleString("vi-VN")}
                    </td>
                    <td className="p-3">
                      {d.so_tien_coc > 0
                        ? formatCurrency(d.so_tien_coc)
                        : "Chưa tính"}
                    </td>
                    <td className="p-3">
                      <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-800">
                        {d.trang_thai}
                      </span>
                    </td>
                    <td
                      className="p-3 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {d.trang_thai === "Chờ xử lý" && (
                        <button
                          className="bg-neutral-900 text-white px-3 py-1.5 text-xs font-semibold hover:bg-neutral-800 rounded"
                          onClick={() =>
                            handleAction(
                              () => processDepositAmount(d.ma_phieu_dc),
                              "Đã tính toán và phê duyệt mức đặt cọc (2 tháng tiền thuê).",
                            )
                          }
                        >
                          Tính & Duyệt tiền cọc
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
