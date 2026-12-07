import {
  approveDepositBanking,
  rejectDepositBanking,
} from "@/features/contracts/api";
import { formatCurrency } from "@/features/contracts/utils";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    "deposits" | "handleAction" | "setActiveModal" | "setSelectedItem"
  >;
};

export default function BankingReviewPanel({
  model: { deposits, handleAction, setActiveModal, setSelectedItem },
}: Props) {
  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold">
        Duyệt đặt cọc chuyển khoản (Banking)
      </h3>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-semibold">
              <th className="p-3">Mã phiếu cọc</th>
              <th className="p-3">Khách hàng</th>
              <th className="p-3">Số tiền cọc</th>
              <th className="p-3">Phương thức</th>
              <th className="p-3">Minh chứng</th>
              <th className="p-3">Trạng thái</th>
              <th className="p-3 text-right">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {deposits.filter((d) => d.trang_thai === "Chờ duyệt").length ===
            0 ? (
              <tr>
                <td colSpan={7} className="p-3 text-center text-neutral-400">
                  Không có phiếu cọc chờ duyệt banking
                </td>
              </tr>
            ) : (
              deposits
                .filter((d) => d.trang_thai === "Chờ duyệt")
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
                    <td className="p-3">{formatCurrency(d.so_tien_coc)}</td>
                    <td className="p-3">{d.phuong_thuc_thanh_toan}</td>
                    <td className="p-3" onClick={(e) => e.stopPropagation()}>
                      {d.anh_bill ? (
                        <a
                          href={d.anh_bill}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block border border-neutral-200 rounded overflow-hidden max-w-[60px] hover:opacity-80 transition shadow-sm"
                        >
                          <img
                            src={d.anh_bill}
                            alt="Bill"
                            className="w-12 h-12 object-cover"
                            onError={(e) => {
                              e.currentTarget.src =
                                "https://placehold.co/48x48?text=Lỗi";
                            }}
                          />
                        </a>
                      ) : (
                        <span className="text-xs text-neutral-400 italic">
                          Không có
                        </span>
                      )}
                    </td>
                    <td className="p-3">
                      <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                        {d.trang_thai}
                      </span>
                    </td>
                    <td
                      className="p-3 text-right flex justify-end gap-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        className="bg-emerald-700 text-white px-3 py-1.5 text-xs font-semibold hover:bg-emerald-800 rounded"
                        onClick={() =>
                          handleAction(
                            () => approveDepositBanking(d.ma_phieu_dc),
                            "Đã duyệt giao dịch chuyển khoản đặt cọc thành công.",
                          )
                        }
                      >
                        Duyệt đặt cọc
                      </button>
                      <button
                        className="bg-rose-600 text-white px-3 py-1.5 text-xs font-semibold hover:bg-rose-700 rounded"
                        onClick={() => {
                          const lyDo = prompt(
                            "Nhập lý do từ chối duyệt cọc:",
                            "Minh chứng chuyển khoản không hợp lệ",
                          );
                          if (lyDo === null) return;
                          handleAction(
                            () => rejectDepositBanking(d.ma_phieu_dc, { lyDo }),
                            "Đã từ chối duyệt giao dịch chuyển khoản đặt cọc.",
                          );
                        }}
                      >
                        Từ chối
                      </button>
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
