import type { Contract, Role } from "../types";
import { formatCurrency, statusTone } from "../utils";

export function ContractList({
  activeId,
  contracts,
  onSelect,
  role,
}: {
  activeId: string;
  contracts: Contract[];
  onSelect: (id: string) => void;
  role: Role;
}) {
  return (
    <div className="space-y-5">
      <div className="border-y border-[#d8ded4] bg-[#eef2ea] px-4 py-4">
        <h3 className="text-base font-semibold">Danh sách xử lý</h3>
        <p className="mt-1 text-sm text-[#61705b]">
          {role === "Sale"
            ? "Hợp đồng cần Sale lập, kiểm tra hoặc theo dõi."
            : role === "Kế toán"
              ? "Hợp đồng cần lập hoặc xác nhận phiếu thu kỳ đầu."
              : "Hợp đồng cần lập biên bản bàn giao hoặc theo dõi sau bàn giao."}
        </p>
      </div>

      <div className="overflow-hidden border border-[#d8ded4] bg-white">
        <div className="grid grid-cols-[1fr_150px_170px] border-b border-[#d8ded4] bg-[#fbfcf8] px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#61705b] max-md:hidden">
          <span>Khách thuê</span>
          <span>Tiền kỳ đầu</span>
          <span>Trạng thái</span>
        </div>
        {contracts.map((contract) => (
          <button
            className={`grid w-full gap-3 border-b border-[#e5e9e0] px-4 py-4 text-left transition last:border-b-0 md:grid-cols-[1fr_150px_170px] md:items-center ${
              activeId === contract.id
                ? "bg-[#f4f7ef]"
                : "bg-white hover:bg-[#fafbf7]"
            }`}
            key={contract.id}
            onClick={() => onSelect(contract.id)}
          >
            <span>
              <span className="block font-semibold">
                {contract.id} - {contract.customer}
              </span>
              <span className="mt-1 block text-sm text-[#61705b]">
                {contract.room} | {contract.term}
              </span>
            </span>
            <span className="text-sm font-semibold">
              {formatCurrency(contract.initialFee)}
            </span>
            <span
              className={`w-fit border px-2.5 py-1 text-xs font-semibold ${statusTone[contract.status]}`}
            >
              {contract.status}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
