import { Pagination } from "@/features/contracts/components/shared/Pagination";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "checkoutProtocolPage"
    | "checkouts"
    | "itemsPerPage"
    | "setActiveModal"
    | "setCheckoutProtocolPage"
    | "setFormData"
    | "setSelectedItem"
  >;
};

export default function CheckoutProtocolsPanel({
  model: {
    checkoutProtocolPage,
    checkouts,
    itemsPerPage,
    setActiveModal,
    setCheckoutProtocolPage,
    setFormData,
    setSelectedItem,
  },
}: Props) {
  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold">Quản lý lập Biên bản trả phòng</h3>
      <p className="text-sm text-neutral-500">
        Chọn các phiếu trả phòng đã thanh toán đối soát để thực hiện lập biên
        bản trả phòng, thu hồi chìa khóa/thẻ và giải phóng phòng/giường.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-semibold">
              <th className="p-3">Mã phiếu</th>
              <th className="p-3">Hợp đồng</th>
              <th className="p-3">Khách hàng</th>
              <th className="p-3">Trạng thái phiếu</th>
              <th className="p-3 text-right">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {checkouts.filter((c) => c.trang_thai === "Đã thanh toán")
              .length === 0 ? (
              <tr>
                <td colSpan={5} className="p-3 text-center text-neutral-400">
                  Không có phiếu trả phòng cần lập biên bản (Trạng thái: Đã
                  thanh toán)
                </td>
              </tr>
            ) : (
              checkouts
                .filter((c) => c.trang_thai === "Đã thanh toán")
                .slice(
                  (checkoutProtocolPage - 1) * itemsPerPage,
                  checkoutProtocolPage * itemsPerPage,
                )
                .map((c) => (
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
                    <td className="p-3">
                      <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-800">
                        {c.trang_thai}
                      </span>
                    </td>
                    <td
                      className="p-3 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        className="bg-neutral-900 text-white px-3 py-1.5 text-xs font-semibold hover:bg-neutral-800 rounded"
                        onClick={() => {
                          setSelectedItem(c);
                          setFormData({
                            soChiaKhoaThuHoi: 1,
                            soTheThuHoi: 1,
                          });
                          setActiveModal("createCheckoutProtocol");
                        }}
                      >
                        Lập biên bản trả phòng
                      </button>
                    </td>
                  </tr>
                ))
            )}
          </tbody>
        </table>
      </div>
      <Pagination
        page={checkoutProtocolPage}
        totalPages={Math.ceil(
          checkouts.filter((c) => c.trang_thai === "Đã thanh toán").length /
            itemsPerPage,
        )}
        onPageChange={setCheckoutProtocolPage}
      />
    </div>
  );
}
