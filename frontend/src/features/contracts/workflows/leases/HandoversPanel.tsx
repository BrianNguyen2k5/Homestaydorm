import { Pagination } from "@/features/contracts/components/shared/Pagination";
import { formatDateValue } from "@/features/contracts/components/shared/date-values";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "contracts"
    | "handoverPage"
    | "itemsPerPage"
    | "setActiveModal"
    | "setFormData"
    | "setHandoverPage"
    | "setSelectedItem"
  >;
};

export default function HandoversPanel({
  model: {
    contracts,
    handoverPage,
    itemsPerPage,
    setActiveModal,
    setFormData,
    setHandoverPage,
    setSelectedItem,
  },
}: Props) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
        <h3 className="text-xl font-semibold">
          Lập biên bản bàn giao phòng/giường
        </h3>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-semibold">
              <th className="p-3">Mã hợp đồng</th>
              <th className="p-3">Khách hàng</th>
              <th className="p-3">Phòng/Giường</th>
              <th className="p-3">Ngày bắt đầu</th>
              <th className="p-3">Trạng thái HĐ</th>
              <th className="p-3 text-right">Bàn giao</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {(() => {
              const pendingHandover = contracts.filter(
                (c) => c.trangThai === "Chờ bàn giao",
              );
              if (pendingHandover.length === 0) {
                return (
                  <tr>
                    <td
                      colSpan={6}
                      className="p-3 text-center text-neutral-400"
                    >
                      Không có hợp đồng chờ bàn giao
                    </td>
                  </tr>
                );
              }
              return pendingHandover
                .slice(
                  (handoverPage - 1) * itemsPerPage,
                  handoverPage * itemsPerPage,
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
                    <td className="p-3">{c.phongGiuong}</td>
                    <td className="p-3">{c.ngayBD}</td>
                    <td className="p-3">
                      <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                        {c.trangThai}
                      </span>
                    </td>
                    <td
                      className="p-3 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        className="bg-neutral-950 text-white px-3 py-1.5 text-xs font-semibold hover:bg-neutral-800 rounded"
                        onClick={() => {
                          setSelectedItem(c);
                          setFormData({
                            keys: 1,
                            cards: 1,
                            areaCondition: "Khu vực phòng sạch sẽ, ngăn nắp",
                            assetCondition:
                              "Đầy đủ tài sản cơ bản và thiết bị hoạt động tốt.",
                            note: "Khách đã đồng ý và ký thỏa thuận bàn giao.",
                            handoverDate: formatDateValue(new Date()),
                          });
                          setActiveModal("completeHandover");
                        }}
                      >
                        Lập biên bản bàn giao
                      </button>
                    </td>
                  </tr>
                ));
            })()}
          </tbody>
        </table>
      </div>
      <Pagination
        page={handoverPage}
        totalPages={Math.ceil(
          contracts.filter((c) => c.trangThai === "Chờ bàn giao").length /
            itemsPerPage,
        )}
        onPageChange={setHandoverPage}
      />
    </div>
  );
}
