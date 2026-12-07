import { formatCurrency } from "@/features/contracts/utils";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "currentUser"
    | "deposits"
    | "refundReports"
    | "setActiveModal"
    | "setFormData"
    | "setSelectedItem"
  >;
};

export default function RefundReportsPanel({
  model: {
    currentUser,
    deposits,
    refundReports,
    setActiveModal,
    setFormData,
    setSelectedItem,
  },
}: Props) {
  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h3 className="text-xl font-semibold">
          Danh sách phiếu cọc bị hủy chờ hoàn 80% cọc
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-semibold">
                <th className="p-3">Mã phiếu cọc</th>
                <th className="p-3">Khách hàng</th>
                <th className="p-3">Số tiền cọc gốc</th>
                <th className="p-3">Tiền hoàn cọc dự kiến (80%)</th>
                <th className="p-3">Trạng thái</th>
                <th className="p-3 text-right">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {deposits.filter((d) => d.trang_thai === "Hủy đặt cọc").length ===
              0 ? (
                <tr>
                  <td colSpan={6} className="p-3 text-center text-neutral-400">
                    Không có phiếu cọc chờ hoàn cọc
                  </td>
                </tr>
              ) : (
                deposits
                  .filter((d) => d.trang_thai === "Hủy đặt cọc")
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
                      <td className="p-3 text-red-600 font-semibold">
                        {formatCurrency(d.so_tien_coc * 0.8)}
                      </td>
                      <td className="p-3">
                        <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                          {d.trang_thai}
                        </span>
                      </td>
                      <td
                        className="p-3 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          className="bg-neutral-900 text-white px-3 py-1.5 text-xs font-semibold hover:bg-neutral-800 rounded"
                          onClick={() => {
                            setSelectedItem(d);
                            setFormData({
                              lyDoHuy:
                                "Khách hàng không đáp ứng điều kiện hoặc dừng thủ tục thuê",
                              phuongThucThanhToan: "Banking",
                              maKeToan: currentUser.id,
                            });
                            setActiveModal("createRefundReport");
                          }}
                        >
                          Lập báo cáo hủy
                        </button>
                      </td>
                    </tr>
                  ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="space-y-4 pt-6 border-t border-neutral-200">
        <h3 className="text-xl font-semibold">
          Lịch sử báo cáo hủy lập hợp đồng (Hoàn 80% cọc)
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-semibold">
                <th className="p-3">Mã phiếu hủy</th>
                <th className="p-3">Mã phiếu cọc</th>
                <th className="p-3">Khách hàng</th>
                <th className="p-3">Số tiền cọc gốc</th>
                <th className="p-3">Số tiền hoàn lại (80%)</th>
                <th className="p-3">Lý do hủy</th>
                <th className="p-3">Ngày lập</th>
                <th className="p-3">Phương thức</th>
                <th className="p-3">Kế toán lập</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {refundReports.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-3 text-center text-neutral-400">
                    Chưa có báo cáo hủy hợp đồng nào
                  </td>
                </tr>
              ) : (
                refundReports.map((r) => (
                  <tr
                    key={r.ma_phieu_huy}
                    className="cursor-pointer hover:bg-neutral-50"
                    onClick={() => {
                      setSelectedItem(r);
                      setActiveModal("viewDetails");
                    }}
                  >
                    <td className="p-3 font-semibold">{r.ma_phieu_huy}</td>
                    <td className="p-3">{r.ma_phieu_dc}</td>
                    <td className="p-3">{r.hoTenKhachHang}</td>
                    <td className="p-3">{formatCurrency(r.soTienCoc)}</td>
                    <td className="p-3 text-red-600 font-semibold">
                      {formatCurrency(r.so_tien_hoan_lai)}
                    </td>
                    <td className="p-3 text-neutral-600">{r.ly_do_huy}</td>
                    <td className="p-3">{r.ngay_lap}</td>
                    <td className="p-3">{r.phuong_thuc_thanh_toan}</td>
                    <td className="p-3">{r.hoTenKeToan || r.ma_nv_ke_toan}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
