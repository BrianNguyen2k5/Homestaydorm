import { fetchReceipts } from "@/features/contracts/api";
import { formatCurrency } from "@/features/contracts/utils";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "contracts"
    | "setActiveModal"
    | "setApiError"
    | "setFormData"
    | "setReceiptsList"
    | "setSelectedItem"
  >;
};

export default function ReceiptsPanel({
  model: {
    contracts,
    setActiveModal,
    setApiError,
    setFormData,
    setReceiptsList,
    setSelectedItem,
  },
}: Props) {
  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold">Quản lý hóa đơn & Phiếu thu</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-semibold">
              <th className="p-3">Mã hợp đồng</th>
              <th className="p-3">Khách hàng</th>
              <th className="p-3">Phòng/Giường</th>
              <th className="p-3">Tiền thuê</th>
              <th className="p-3">Trạng thái HĐ</th>
              <th className="p-3 text-right">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {contracts.map((c) => (
              <tr
                key={c.maHopDong}
                className="cursor-pointer hover:bg-neutral-50"
                onClick={() => {
                  setSelectedItem(c);
                  setActiveModal("viewDetails");
                }}
              >
                <td className="p-3 font-semibold">{c.maHopDong}</td>
                <td className="p-3">{c.khachHang}</td>
                <td className="p-3">{c.phongGiuong}</td>
                <td className="p-3">{formatCurrency(c.tienThuePhongGiuong)}</td>
                <td className="p-3">
                  <span
                    className={`px-2.5 py-1 text-xs font-semibold rounded-full ${
                      c.trangThai === "Chờ thanh toán kỳ đầu"
                        ? "bg-amber-100 text-amber-800"
                        : c.trangThai === "Chờ bàn giao"
                          ? "bg-blue-100 text-blue-800"
                          : c.trangThai === "Đang hoạt động"
                            ? "bg-green-100 text-green-800"
                            : "bg-neutral-200 text-neutral-800"
                    }`}
                  >
                    {c.trangThai}
                  </span>
                </td>
                <td className="p-3" onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center justify-end gap-2">
                    <button
                      className="border border-neutral-300 px-2.5 py-1.5 text-xs font-semibold rounded hover:bg-neutral-50"
                      onClick={async () => {
                        setSelectedItem(c);
                        const list = await fetchReceipts(c.maHopDong);
                        setReceiptsList(list);
                        setActiveModal("receipts");
                      }}
                    >
                      Lịch sử phiếu thu
                    </button>
                    {c.trangThai === "Chờ thanh toán kỳ đầu" && (
                      <button
                        className="bg-neutral-900 text-white px-2.5 py-1.5 text-xs font-semibold rounded hover:bg-neutral-800"
                        onClick={() => {
                          setSelectedItem(c);
                          setApiError("");
                          setFormData({
                            total: Number(c.tienThuePhongGiuong || 0) + 450000,
                            paymentMethod: "Tiền mặt",
                          });
                          setActiveModal("createInitialReceipt");
                        }}
                      >
                        Thực hiện lập phiếu thu
                      </button>
                    )}
                    {c.trangThai === "Đang hoạt động" && (
                      <button
                        className="bg-emerald-700 text-white px-2.5 py-1.5 text-xs font-semibold rounded hover:bg-emerald-800"
                        onClick={() => {
                          setSelectedItem(c);
                          setFormData({
                            dienCu: 100,
                            dienMoi: 150,
                            nuocCu: 20,
                            nuocMoi: 25,
                          });
                          setActiveModal("createMonthlyReceipt");
                        }}
                      >
                        Lập hóa đơn điện nước
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
