import { cancelDeposit } from "@/features/contracts/api";
import {
  formatCurrency,
  formatDisplayDate,
  formatDisplayDateTime,
} from "@/features/contracts/utils";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "depositPage"
    | "deposits"
    | "fetchData"
    | "filterStatus"
    | "handleAction"
    | "role"
    | "searchTerm"
    | "selectedItem"
    | "setActiveModal"
    | "setDepositPage"
    | "setFilterStatus"
    | "setFormData"
    | "setSearchTerm"
    | "setSelectedItem"
  >;
};

export default function DepositsPanel({
  model: {
    depositPage,
    deposits,
    fetchData,
    filterStatus,
    handleAction,
    role,
    searchTerm,
    selectedItem,
    setActiveModal,
    setDepositPage,
    setFilterStatus,
    setFormData,
    setSearchTerm,
    setSelectedItem,
  },
}: Props) {
  return (
    <div className="space-y-4">
      {/* Title */}
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold text-gray-900">
          Quản lý Phiếu đặt cọc
        </h3>
      </div>

      {/* Bộ lọc box (x=270, y=140, w=590, h=70) */}
      <div className="border border-neutral-300 bg-white p-4 mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <span className="text-sm font-semibold text-neutral-700">
            Bộ lọc:
          </span>
          <input
            type="text"
            placeholder="Từ khóa (Mã/CCCD)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="border border-neutral-300 bg-[#F9FAFB] text-sm text-gray-700 px-3 py-2 w-64 focus:outline-none focus:border-neutral-500"
          />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="border border-neutral-300 bg-[#F9FAFB] text-sm text-gray-700 px-3 py-2 focus:outline-none cursor-pointer"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="Chờ xử lý">Chờ xử lý</option>
            <option value="Chờ thanh toán">Chờ thanh toán</option>
            <option value="Chờ duyệt">Chờ duyệt</option>
            <option value="Đã đặt cọc">Đã đặt cọc</option>
            <option value="Hủy đặt cọc">Hủy đặt cọc</option>
            <option value="Hoàn cọc">Hoàn cọc</option>
          </select>
          <button
            type="button"
            onClick={() => {
              void fetchData();
            }}
            className="bg-[#DAE8FC] text-black border border-black font-bold px-5 py-2 text-sm hover:bg-blue-100 transition"
          >
            Lọc
          </button>
        </div>
        <div>
          <button
            onClick={() => {
              const now = new Date();
              const deadline = new Date(now.getTime() + 24 * 60 * 60 * 1000);
              const hh = String(deadline.getHours()).padStart(2, "0");
              const min = String(deadline.getMinutes()).padStart(2, "0");
              const ss = String(deadline.getSeconds()).padStart(2, "0");
              const dd = String(deadline.getDate()).padStart(2, "0");
              const mm = String(deadline.getMonth() + 1).padStart(2, "0");
              const yyyy = deadline.getFullYear();
              const displayStr = `${hh}:${min}:${ss} ${dd}/${mm}/${yyyy}`;

              const nextDay = new Date();
              nextDay.setDate(nextDay.getDate() + 2); // set default to +2 days to satisfy constraints
              setFormData({
                type: "Đặt giường",
                selectionIds: [],
                ngayNhanPhong: nextDay.toISOString().slice(0, 10),
                hanThanhToan: deadline.toISOString().slice(0, 10),
                hanThanhToanDisplay: displayStr,
                schedules: [],
              });
              setActiveModal("createDeposit");
            }}
            className="bg-[#10B981] text-white font-bold px-5 py-2 text-sm hover:bg-[#059669] transition"
          >
            + Thêm Mới
          </button>
        </div>
      </div>

      {/* Master-Detail Side-by-Side Layout */}
      {(() => {
        const itemsPerPage = 5;
        const totalPages = Math.ceil(deposits.length / itemsPerPage) || 1;
        const paginatedDeposits = deposits.slice(
          (depositPage - 1) * itemsPerPage,
          depositPage * itemsPerPage,
        );
        const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

        return (
          <div className="flex flex-col lg:flex-row gap-6 items-start w-full">
            {/* Left Pane - List of Deposits */}
            <div className="flex-1 w-full border border-black bg-white rounded-sm">
              <div className="bg-[#F9FAFB] border-b border-black px-4 py-3">
                <h4 className="text-sm font-bold text-gray-900">
                  Danh sách dữ liệu
                </h4>
              </div>
              <div className="divide-y divide-neutral-200">
                {paginatedDeposits.length === 0 ? (
                  <div className="p-4 text-center text-neutral-400 text-sm">
                    Không có dữ liệu
                  </div>
                ) : (
                  paginatedDeposits.map((d, index) => {
                    const isSelected =
                      selectedItem?.ma_phieu_dc === d.ma_phieu_dc;
                    return (
                      <div
                        key={d.ma_phieu_dc}
                        className={`p-4 transition flex justify-between items-center cursor-pointer ${
                          isSelected
                            ? "bg-blue-50/50"
                            : index % 2 === 0
                              ? "bg-[#F3F4F6]"
                              : "bg-white"
                        } hover:bg-neutral-50`}
                        onClick={() => {
                          setSelectedItem(d);
                        }}
                      >
                        <div className="text-xs text-neutral-800 space-y-1">
                          <div>
                            <span className="font-bold text-sm">
                              Mã Cọc: {d.ma_phieu_dc}
                            </span>
                            <span className="ml-2 font-medium">
                              - KH: {d.hoTen || "Không rõ"}
                            </span>
                          </div>
                          <div>
                            Số tiền:{" "}
                            <span className="font-semibold">
                              {formatCurrency(d.so_tien_coc)}
                            </span>
                            <span className="mx-2">|</span>
                            Hạn TT:{" "}
                            <span className="font-semibold">
                              {formatDisplayDate(d.han_thanh_toan)}
                            </span>
                            <span className="mx-2">|</span>
                            Trạng thái:{" "}
                            <span className="font-bold">{d.trang_thai}</span>
                          </div>
                          {d.ly_do_tu_choi && (
                            <div className="text-red-600 font-bold mt-1 bg-red-50 px-2 py-1 border border-red-200 rounded">
                              ⚠️ Từ chối cọc: {d.ly_do_tu_choi}
                            </div>
                          )}
                        </div>
                        <div
                          className="flex items-center gap-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedItem(d)}
                            className="bg-white border border-black text-black font-semibold px-3 py-1 text-xs hover:bg-neutral-100 transition rounded-sm"
                          >
                            Chi tiết
                          </button>
                          {d.trang_thai === "Chờ thanh toán" && (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedItem(d);
                                setFormData({ method: "Tiền mặt" });
                                setActiveModal("payDeposit");
                              }}
                              className="bg-[#10B981] border border-black text-white font-semibold px-3 py-1 text-xs hover:bg-[#059669] transition rounded-sm"
                            >
                              Đóng Cọc
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Pagination Row */}
              <div className="border-t border-neutral-200 px-4 py-3 flex justify-center items-center gap-1 bg-white text-xs select-none">
                <button
                  type="button"
                  disabled={depositPage === 1}
                  onClick={() =>
                    setDepositPage((prev) => Math.max(prev - 1, 1))
                  }
                  className={`border px-3 py-1.5 rounded-sm transition ${
                    depositPage === 1
                      ? "border-neutral-200 bg-neutral-50 text-neutral-300 cursor-not-allowed"
                      : "border-neutral-300 bg-white text-neutral-600 hover:bg-neutral-50 cursor-pointer"
                  }`}
                >
                  Trước
                </button>

                {pageNumbers.map((page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setDepositPage(page)}
                    className={`border px-3 py-1.5 rounded-sm font-semibold transition cursor-pointer ${
                      depositPage === page
                        ? "border-black bg-[#DAE8FC] text-black font-bold"
                        : "border-neutral-300 bg-white text-neutral-600 hover:bg-neutral-50"
                    }`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  type="button"
                  disabled={depositPage === totalPages}
                  onClick={() =>
                    setDepositPage((prev) => Math.min(prev + 1, totalPages))
                  }
                  className={`border px-3 py-1.5 rounded-sm transition ${
                    depositPage === totalPages
                      ? "border-neutral-200 bg-neutral-50 text-neutral-300 cursor-not-allowed"
                      : "border-neutral-300 bg-white text-neutral-600 hover:bg-neutral-50 cursor-pointer"
                  }`}
                >
                  Sau
                </button>
              </div>
            </div>

            {/* Right Pane - Deposit Profile Detail */}
            {selectedItem && (
              <div className="w-full lg:w-[320px] border border-black bg-white rounded-sm flex flex-col justify-between self-stretch lg:self-auto min-h-[420px]">
                <div>
                  <div className="bg-[#F9FAFB] border-b border-black px-4 py-3 flex justify-between items-center">
                    <h4 className="text-sm font-bold text-gray-900">
                      Hồ sơ Đặt Cọc {selectedItem.ma_phieu_dc}
                    </h4>
                    <button
                      onClick={() => setSelectedItem(null)}
                      className="text-gray-400 hover:text-gray-600 text-lg font-bold"
                    >
                      ×
                    </button>
                  </div>
                  <div className="p-4 space-y-4 text-xs text-neutral-800 leading-relaxed border border-[#CCCCCC] m-3 bg-[#FBFBFB] rounded-sm">
                    <p className="font-bold text-sm tracking-wide text-neutral-700">
                      THÔNG TIN PHIẾU ĐẶT CỌC
                    </p>
                    <ul className="space-y-2">
                      <li>
                        • Mã phiếu cọc:{" "}
                        <span className="font-semibold">
                          {selectedItem.ma_phieu_dc}
                        </span>
                      </li>
                      <li>
                        • Số tiền đặt cọc:{" "}
                        <span className="font-semibold text-emerald-700">
                          {formatCurrency(selectedItem.so_tien_coc)}
                        </span>
                      </li>
                      <li>
                        • Ngày nhận phòng dự kiến:{" "}
                        <span className="font-semibold">
                          {formatDisplayDate(selectedItem.ngay_nhan_phong)}
                        </span>
                      </li>
                      <li>
                        • Hạn thanh toán:{" "}
                        <span className="font-semibold">
                          {formatDisplayDateTime(selectedItem.han_thanh_toan)}
                        </span>
                      </li>
                      <li>
                        • Khách hàng:{" "}
                        <span className="font-semibold">
                          {selectedItem.hoTen || "Không rõ"} (
                          {selectedItem.soDienThoai || "Không rõ"})
                        </span>
                      </li>
                      <li>
                        • Phòng cọc:{" "}
                        <span className="font-semibold">
                          {selectedItem.rooms && selectedItem.rooms.length > 0
                            ? selectedItem.rooms.join(", ")
                            : selectedItem.beds && selectedItem.beds.length > 0
                              ? selectedItem.beds.join(", ")
                              : "Chưa chọn"}
                        </span>
                      </li>
                      <li>
                        • Trạng thái:{" "}
                        <span className="font-semibold">
                          {selectedItem.trang_thai}
                        </span>
                      </li>
                      {selectedItem.ly_do_huy && (
                        <li className="mt-2 pt-2 border-t border-dashed border-red-200 bg-red-50 p-2 rounded text-red-800">
                          <span className="block font-bold mb-0.5">
                            ⚠️ Lý do hủy cọc:
                          </span>
                          <span>{selectedItem.ly_do_huy}</span>
                        </li>
                      )}
                      {selectedItem.ly_do_tu_choi && (
                        <li className="mt-2 pt-2 border-t border-dashed border-red-200 bg-red-50 p-2 rounded text-red-800">
                          <span className="block font-bold mb-0.5">
                            Lý do từ chối cọc:
                          </span>
                          <span>{selectedItem.ly_do_tu_choi}</span>
                        </li>
                      )}
                      {selectedItem.anh_bill && (
                        <li className="mt-2 pt-2 border-t border-dashed border-neutral-300">
                          <span className="block font-bold text-neutral-700 mb-1">
                            Minh chứng giao dịch:
                          </span>
                          <a
                            href={selectedItem.anh_bill}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block border border-blue-200 rounded overflow-hidden max-w-[150px] hover:opacity-90"
                          >
                            <img
                              src={selectedItem.anh_bill}
                              alt="Minh chứng"
                              className="max-w-full h-auto object-cover max-h-32"
                            />
                          </a>
                        </li>
                      )}
                    </ul>
                  </div>
                </div>
                <div className="p-3 border-t border-neutral-100 bg-[#F9FAFB] space-y-2">
                  {selectedItem.trang_thai === "Chờ thanh toán" && (
                    <button
                      type="button"
                      onClick={() => {
                        setFormData({ method: "Tiền mặt" });
                        setActiveModal("payDeposit");
                      }}
                      className="w-full bg-[#1447E6] text-white font-bold py-2.5 text-sm hover:bg-[#0f34b2] transition rounded-sm text-center"
                    >
                      Xử Lý Thanh Toán Đặt Cọc
                    </button>
                  )}

                  {role === "Sale" &&
                    [
                      "Chờ xử lý",
                      "Chờ thanh toán",
                      "Chờ duyệt",
                      "Đã đặt cọc",
                    ].includes(selectedItem.trang_thai) && (
                      <button
                        type="button"
                        onClick={() => {
                          const reason = window.prompt(
                            "Nhập lý do hủy đặt cọc:",
                            "Khách không thuê nữa",
                          );
                          if (reason === null) return; // User clicked Cancel
                          const confirmCancel = window.confirm(
                            "Bạn có chắc chắn muốn hủy phiếu đặt cọc này?",
                          );
                          if (confirmCancel) {
                            handleAction(
                              () =>
                                cancelDeposit(selectedItem.ma_phieu_dc, {
                                  lyDoHuy: reason,
                                }),
                              "Hủy đặt cọc thành công.",
                            );
                          }
                        }}
                        className="w-full bg-red-600 text-white font-bold py-2.5 text-sm hover:bg-red-700 transition rounded-sm text-center"
                      >
                        Hủy Đặt Cọc
                      </button>
                    )}

                  <button
                    type="button"
                    onClick={() => setSelectedItem(null)}
                    className="w-full bg-neutral-200 text-neutral-700 font-semibold py-2 text-sm hover:bg-neutral-300 transition rounded-sm text-center"
                  >
                    Đóng
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })()}
    </div>
  );
}
