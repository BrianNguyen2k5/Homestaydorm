import { Pagination } from "@/features/contracts/components/shared/Pagination";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "checkoutPage"
    | "checkouts"
    | "itemsPerPage"
    | "setActiveModal"
    | "setCheckoutPage"
    | "setDamagesList"
    | "setFormData"
    | "setSelectedItem"
  >;
};

export default function CheckoutInspectionsPanel({
  model: {
    checkoutPage,
    checkouts,
    itemsPerPage,
    setActiveModal,
    setCheckoutPage,
    setDamagesList,
    setFormData,
    setSelectedItem,
  },
}: Props) {
  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold">
        Ghi nhận hiện trạng & Thanh lý trả phòng
      </h3>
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
            {checkouts.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-3 text-center text-neutral-400">
                  Không có dữ liệu
                </td>
              </tr>
            ) : (
              checkouts
                .slice(
                  (checkoutPage - 1) * itemsPerPage,
                  checkoutPage * itemsPerPage,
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
                      {c.trang_thai === "Chờ ghi nhận tình trạng tài sản" && (
                        <button
                          className="bg-neutral-900 text-white px-3 py-1.5 text-xs font-semibold hover:bg-neutral-800 rounded"
                          onClick={() => {
                            setSelectedItem(c);
                            setDamagesList([]);
                            setFormData({
                              asset: "TS001",
                              damageText: "Mất chìa khóa phòng",
                              costText: "80000",
                            });
                            setActiveModal("recordCheckoutAssets");
                          }}
                        >
                          Kiểm tra tài sản
                        </button>
                      )}
                      {c.trang_thai === "Chờ xác nhận bảng đối soát" && (
                        <button
                          className="bg-emerald-700 text-white px-3 py-1.5 text-xs font-semibold hover:bg-emerald-800 rounded"
                          onClick={() => {
                            setSelectedItem(c);
                            setActiveModal("viewDetails");
                          }}
                        >
                          Xác nhận khách đồng ý đối soát
                        </button>
                      )}
                      {c.trang_thai === "Đã thanh toán" && (
                        <span className="text-xs font-semibold text-neutral-500">
                          Chờ lập biên bản trả phòng
                        </span>
                      )}
                    </td>
                  </tr>
                ))
            )}
          </tbody>
        </table>
      </div>
      <Pagination
        page={checkoutPage}
        totalPages={Math.ceil(checkouts.length / itemsPerPage)}
        onPageChange={setCheckoutPage}
      />
    </div>
  );
}
