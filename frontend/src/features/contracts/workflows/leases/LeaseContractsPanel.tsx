import { Pagination } from "@/features/contracts/components/shared/Pagination";
import { formatCurrency } from "@/features/contracts/utils";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "contracts"
    | "contractsPage"
    | "itemsPerPage"
    | "resetCreateContractForm"
    | "setActiveModal"
    | "setContractsPage"
    | "setSelectedItem"
  >;
};

export default function LeaseContractsPanel({
  model: {
    contracts,
    contractsPage,
    itemsPerPage,
    resetCreateContractForm,
    setActiveModal,
    setContractsPage,
    setSelectedItem,
  },
}: Props) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-semibold">Danh sách hợp đồng thuê</h3>
        <button
          className="bg-[#172018] text-white px-4 py-2 text-sm font-semibold rounded hover:bg-neutral-800 transition"
          onClick={() => {
            resetCreateContractForm();
            setActiveModal("createContract");
          }}
        >
          Lập hợp đồng mới
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-semibold">
              <th className="p-3">Mã hợp đồng</th>
              <th className="p-3">Khách hàng</th>
              <th className="p-3">SĐT</th>
              <th className="p-3">Tiền thuê/tháng</th>
              <th className="p-3">Ngày bắt đầu</th>
              <th className="p-3">Ngày kết thúc</th>
              <th className="p-3">Số tháng</th>
              <th className="p-3">Trạng thái</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {contracts.length === 0 ? (
              <tr>
                <td colSpan={8} className="p-3 text-center text-neutral-400">
                  Không có dữ liệu
                </td>
              </tr>
            ) : (
              contracts
                .slice(
                  (contractsPage - 1) * itemsPerPage,
                  contractsPage * itemsPerPage,
                )
                .map((c) => (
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
                    <td className="p-3">{c.soDienThoai}</td>
                    <td className="p-3">
                      {formatCurrency(c.tienThuePhongGiuong)}
                    </td>
                    <td className="p-3">{c.ngayBD}</td>
                    <td className="p-3">{c.ngayKT}</td>
                    <td className="p-3">{c.soThangThue} tháng</td>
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
                  </tr>
                ))
            )}
          </tbody>
        </table>
      </div>
      <Pagination
        page={contractsPage}
        totalPages={Math.ceil(contracts.length / itemsPerPage)}
        onPageChange={setContractsPage}
      />
    </div>
  );
}
