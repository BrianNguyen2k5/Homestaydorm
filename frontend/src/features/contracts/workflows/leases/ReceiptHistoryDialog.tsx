import {
  DialogCloseButton,
  DialogSurface,
} from "@/features/contracts/components/shared/DialogSurface";
import {
  confirmReceipt,
  deleteReceipt,
  fetchReceipts,
} from "@/features/contracts/api";
import { formatCurrency } from "@/features/contracts/utils";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "handleAction"
    | "receiptsList"
    | "selectedItem"
    | "setActiveModal"
    | "setReceiptsList"
  >;
};

export default function ReceiptHistoryDialog({
  model: {
    handleAction,
    receiptsList,
    selectedItem,
    setActiveModal,
    setReceiptsList,
  },
}: Props) {
  if (!selectedItem) return null;

  return (
    <DialogSurface
      className="w-full max-w-4xl rounded border border-neutral-300 bg-white p-6 shadow-lg"
      label="Lịch sử phiếu thu"
    >
      <div className="flex items-start justify-between gap-4 border-b border-neutral-200 pb-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-700">
            Lịch sử phiếu thu
          </p>
          <h3 className="mt-1 text-2xl font-bold">
            Hợp đồng {selectedItem?.maHopDong}
          </h3>
        </div>
        <DialogCloseButton
          onClick={() => setActiveModal(null)}
          className="text-2xl font-bold leading-none text-neutral-500 hover:text-black"
          glyph="×"
        />
      </div>

      <div className="mt-5 max-h-[420px] overflow-auto rounded border border-neutral-200">
        <table className="min-w-[820px] w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-neutral-200 bg-neutral-50 text-xs font-bold uppercase tracking-[0.08em] text-neutral-500">
              <th className="px-4 py-3">Kỳ</th>
              <th className="px-4 py-3">Loại</th>
              <th className="px-4 py-3 text-right">Tổng tiền</th>
              <th className="px-4 py-3 text-center">Điện mới</th>
              <th className="px-4 py-3 text-center">Nước mới</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3 text-right">Xử lý</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 bg-white">
            {receiptsList.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-8 text-center text-neutral-400"
                >
                  Chưa có phiếu thu nào
                </td>
              </tr>
            ) : (
              receiptsList.map((r) => (
                <tr key={r.stt_ky_thu} className="hover:bg-neutral-50">
                  <td className="p-2 font-semibold">Kỳ {r.stt_ky_thu}</td>
                  <td className="p-2">{r.loai_phieu_thu}</td>
                  <td className="p-2 font-bold text-emerald-800">
                    {formatCurrency(r.tong_tien_can_dong)}
                  </td>
                  <td className="p-2">{r.chi_so_dien || "-"}</td>
                  <td className="p-2">{r.chi_so_nuoc || "-"}</td>
                  <td className="p-2">
                    <span
                      className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                        r.trang_thai === "Đã thanh toán"
                          ? "bg-green-100 text-green-800"
                          : r.trang_thai === "Chưa thanh toán"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-red-100 text-red-800"
                      }`}
                    >
                      {r.trang_thai}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="ml-auto flex w-[170px] flex-col gap-2">
                      {r.trang_thai === "Chưa thanh toán" && (
                        <button
                          className="rounded bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                          onClick={async () => {
                            await handleAction(
                              () =>
                                confirmReceipt(
                                  selectedItem.maHopDong,
                                  r.stt_ky_thu,
                                  { paymentMethod: "Tiền mặt" },
                                ),
                              `Đã xác nhận thanh toán phiếu thu kỳ ${r.stt_ky_thu}.`,
                            );
                            const list = await fetchReceipts(
                              selectedItem.maHopDong,
                            );
                            setReceiptsList(list);
                          }}
                        >
                          Xác nhận thanh toán
                        </button>
                      )}
                      {r.trang_thai !== "Hủy" && (
                        <button
                          className="rounded border border-red-300 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                          onClick={async () => {
                            if (
                              !window.confirm(
                                "Bạn có thật sự muốn xóa/hủy phiếu thu này không?",
                              )
                            ) {
                              return;
                            }
                            await handleAction(
                              () =>
                                deleteReceipt(
                                  selectedItem.maHopDong,
                                  r.stt_ky_thu,
                                ),
                              `Đã hủy hóa đơn kỳ ${r.stt_ky_thu} do lỗi nhầm chỉ số.`,
                            );
                            const list = await fetchReceipts(
                              selectedItem.maHopDong,
                            );
                            setReceiptsList(list);
                          }}
                        >
                          Xóa/Hủy
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </DialogSurface>
  );
}
