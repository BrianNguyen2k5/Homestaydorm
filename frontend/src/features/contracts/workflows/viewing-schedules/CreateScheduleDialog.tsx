import {
  DialogCloseButton,
  DialogSurface,
} from "@/features/contracts/components/shared/DialogSurface";
import { createSchedule } from "@/features/contracts/api";
import { format } from "date-fns";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "actionBusy"
    | "filteredBedsForSchedule"
    | "filteredRoomsForSchedule"
    | "formData"
    | "handleAction"
    | "rawRoomsData"
    | "regSearchQuery"
    | "registrations"
    | "setActiveModal"
    | "setFormData"
    | "setRegSearchQuery"
    | "setShowRegDropdown"
    | "showRegDropdown"
    | "toggleItemSelection"
    | "uniqueBranches"
  >;
};

export default function CreateScheduleDialog({
  model: {
    actionBusy,
    filteredBedsForSchedule,
    filteredRoomsForSchedule,
    formData,
    handleAction,
    rawRoomsData,
    regSearchQuery,
    registrations,
    setActiveModal,
    setFormData,
    setRegSearchQuery,
    setShowRegDropdown,
    showRegDropdown,
    toggleItemSelection,
    uniqueBranches,
  },
}: Props) {
  return (
    <DialogSurface
      className="w-full max-w-2xl bg-white border border-neutral-300 rounded shadow-lg p-6 space-y-4"
      label="Lập Lịch Xem Phòng"
    >
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold">Lập Lịch Hẹn Xem Phòng</h3>
        <DialogCloseButton
          onClick={() => setActiveModal(null)}
          className="text-neutral-400 hover:text-neutral-600 transition cursor-pointer"
        />
      </div>
      <div className="space-y-3">
        <div className="relative">
          <label className="block text-xs font-bold uppercase mb-1">
            Chọn phiếu đăng ký
          </label>
          <input
            type="text"
            className="w-full border p-2 text-sm rounded bg-white focus:outline-none focus:ring-1 focus:ring-neutral-400"
            placeholder="Nhập mã phiếu, tên khách hàng hoặc SĐT để tìm..."
            value={regSearchQuery}
            onFocus={() => setShowRegDropdown(true)}
            onBlur={() => {
              setTimeout(() => {
                setShowRegDropdown(false);
              }, 200);
            }}
            onChange={(e) => {
              const val = e.target.value;
              setRegSearchQuery(val);
              setShowRegDropdown(true);

              if (!val) {
                setFormData({
                  ...formData,
                  maPhieuDk: "",
                  selectedItems: [],
                  roomIds: [],
                  roomsInput: "",
                });
              }
            }}
          />

          {showRegDropdown && (
            <div className="absolute z-10 w-full mt-1 bg-white border border-neutral-300 rounded shadow-lg max-h-60 overflow-y-auto">
              {(() => {
                const filteredRegs = registrations
                  .filter((r) => r.trang_thai === "Chờ xử lý")
                  .filter((r) => {
                    const q = regSearchQuery.toLowerCase().trim();
                    if (!q) return true;
                    return (
                      String(r.ma_phieu_dk).toLowerCase().includes(q) ||
                      String(r.hoTen).toLowerCase().includes(q) ||
                      String(r.soDienThoai || r.so_dien_thoai || "")
                        .toLowerCase()
                        .includes(q)
                    );
                  });

                if (filteredRegs.length === 0) {
                  return (
                    <div className="p-2.5 text-xs text-neutral-400 text-center">
                      Không tìm thấy phiếu đăng ký nào
                    </div>
                  );
                }

                return filteredRegs.map((r) => (
                  <div
                    key={r.ma_phieu_dk}
                    className="p-2.5 text-sm hover:bg-neutral-50 cursor-pointer border-b last:border-0 border-neutral-100 flex justify-between items-center"
                    onMouseDown={() => {
                      setRegSearchQuery(
                        `${r.ma_phieu_dk} - ${r.hoTen} (${r.hinh_thuc_dat_phong})`,
                      );
                      setShowRegDropdown(false);
                      setFormData({
                        ...formData,
                        maPhieuDk: r.ma_phieu_dk,
                        filterType: r.hinh_thuc_dat_phong || "Đặt giường",
                        filterGender: r.gioi_tinh || "Tất cả",
                        filterBranch: "Tất cả",
                        selectedItems: [],
                        roomIds: [],
                        roomsInput: "",
                      });
                    }}
                  >
                    <div>
                      <span className="font-semibold text-neutral-800">
                        {r.ma_phieu_dk}
                      </span>
                      <span className="text-neutral-500 mx-1">-</span>
                      <span className="text-neutral-700">{r.hoTen}</span>
                      <span className="text-neutral-400 text-xs ml-2">
                        ({r.soDienThoai || r.so_dien_thoai})
                      </span>
                    </div>
                    <span className="text-xs px-2 py-0.5 bg-neutral-100 text-neutral-600 rounded font-medium">
                      {r.hinh_thuc_dat_phong}
                    </span>
                  </div>
                ));
              })()}
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Ngày giờ hẹn
          </label>
          <input
            type="datetime-local"
            className="w-full border p-2 text-sm"
            value={formData.ngayHen || ""}
            onChange={(e) =>
              setFormData({ ...formData, ngayHen: e.target.value })
            }
          />
        </div>

        <div className="border p-3 rounded bg-neutral-50 space-y-2">
          <label className="block text-xs font-bold uppercase text-neutral-700">
            Bộ lọc phòng/giường
          </label>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[10px] text-neutral-500 uppercase mb-0.5">
                Hình thức
              </label>
              <select
                className="w-full border p-1 text-xs bg-white rounded"
                value={formData.filterType || "Đặt giường"}
                onChange={(e) =>
                  setFormData({ ...formData, filterType: e.target.value })
                }
              >
                <option value="Đặt giường">Giường ghép</option>
                <option value="Đặt phòng">Nguyên phòng</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] text-neutral-500 uppercase mb-0.5">
                Giới tính phòng
              </label>
              <select
                className="w-full border p-1 text-xs bg-white rounded"
                value={formData.filterGender || "Tất cả"}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    filterGender: e.target.value,
                  })
                }
              >
                <option value="Tất cả">Tất cả</option>
                <option value="Nam">Nam</option>
                <option value="Nữ">Nữ</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] text-neutral-500 uppercase mb-0.5">
                Chi nhánh
              </label>
              <select
                className="w-full border p-1 text-xs bg-white rounded"
                value={formData.filterBranch || "Tất cả"}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    filterBranch: e.target.value,
                  })
                }
              >
                <option value="Tất cả">Tất cả</option>
                {uniqueBranches.map((br) => (
                  <option key={br.ma_cn} value={br.ma_cn}>
                    {br.ten_cn}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Danh sách phòng/giường phù hợp
          </label>
          <div className="mb-2">
            <input
              type="text"
              className="w-full border p-1.5 text-xs bg-white rounded"
              placeholder="Tìm nhanh số phòng (e.g. 101), mã phòng (e.g. PH_001), số giường hoặc mã giường (e.g. PH_001-1)..."
              value={formData.searchQuery || ""}
              onChange={(e) =>
                setFormData({ ...formData, searchQuery: e.target.value })
              }
            />
          </div>
          <div className="h-40 overflow-y-auto border p-2 rounded bg-white space-y-1">
            {formData.filterType === "Đặt phòng" ? (
              filteredRoomsForSchedule.length === 0 ? (
                <p className="text-xs text-neutral-400 text-center py-4">
                  Không có phòng phù hợp
                </p>
              ) : (
                filteredRoomsForSchedule.map((room) => {
                  const isSelected = (formData.selectedItems || []).includes(
                    room.ma_phong,
                  );
                  return (
                    <label
                      key={room.ma_phong}
                      className="flex items-center gap-2 p-1.5 hover:bg-neutral-50 rounded text-xs cursor-pointer border-b last:border-0 border-neutral-100"
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleItemSelection(room.ma_phong)}
                      />
                      <span className="flex-1">
                        Phòng <strong>{room.so_phong}</strong> ({room.ma_phong})
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 bg-neutral-100 text-neutral-600 rounded">
                        {room.gioi_tinh_cho_phep}
                      </span>
                      <span className="font-semibold text-neutral-800">
                        {Number(
                          room.gia_thue_nguyen_phong || 0,
                        ).toLocaleString()}
                        đ
                      </span>
                    </label>
                  );
                })
              )
            ) : filteredBedsForSchedule.length === 0 ? (
              <p className="text-xs text-neutral-400 text-center py-4">
                Không có giường phù hợp
              </p>
            ) : (
              filteredBedsForSchedule.map((bed) => {
                const room = (rawRoomsData.rooms || []).find(
                  (r) => r.ma_phong === bed.ma_phong,
                );
                const bedKey = `${bed.ma_phong}-${bed.stt_giuong}`;
                const isSelected = (formData.selectedItems || []).includes(
                  bedKey,
                );
                return (
                  <label
                    key={bedKey}
                    className="flex items-center gap-2 p-1.5 hover:bg-neutral-50 rounded text-xs cursor-pointer border-b last:border-0 border-neutral-100"
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleItemSelection(bedKey)}
                    />
                    <span className="flex-1">
                      Giường G{bed.stt_giuong} (Mã: <strong>{bedKey}</strong>)
                      (Phòng <strong>{room?.so_phong || bed.ma_phong}</strong>)
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 bg-neutral-100 text-neutral-600 rounded">
                      {room?.gioi_tinh_cho_phep || "Chưa rõ"}
                    </span>
                    <span className="font-semibold text-neutral-800">
                      {Number(bed.gia_thue_giuong || 0).toLocaleString()}đ
                    </span>
                  </label>
                );
              })
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Các phòng/giường sẽ xem đã chọn
          </label>
          <div className="w-full border p-2 text-sm bg-neutral-50 rounded min-h-[42px] flex flex-wrap gap-1.5 max-h-[100px] overflow-y-auto">
            {!formData.selectedItems || formData.selectedItems.length === 0 ? (
              <span className="text-neutral-400 text-xs py-1">
                Chưa chọn phòng/giường nào...
              </span>
            ) : (
              formData.selectedItems.map((item: string) => {
                const displayLabel = item.includes("-")
                  ? `Giường G${item.split("-")[1]} (Phòng ${item.split("-")[0]})`
                  : `Phòng ${item}`;
                return (
                  <span
                    key={item}
                    className="inline-flex items-center bg-[#172018] text-white px-2.5 py-0.5 text-[11px] font-medium rounded"
                  >
                    {displayLabel}
                    <button
                      type="button"
                      className="ml-1.5 text-neutral-400 hover:text-white font-bold text-xs"
                      onClick={() => toggleItemSelection(item)}
                    >
                      ×
                    </button>
                  </span>
                );
              })
            )}
          </div>
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-2 border-t">
        <button
          className="border px-4 py-2 text-sm hover:bg-neutral-50"
          onClick={() => setActiveModal(null)}
        >
          Hủy
        </button>
        <button
          className="bg-neutral-900 text-white px-4 py-2 text-sm font-semibold hover:bg-neutral-800"
          onClick={() => {
            if (!formData.maPhieuDk) {
              alert("Vui lòng chọn phiếu đăng ký.");
              return;
            }
            if (!formData.ngayHen) {
              alert("Vui lòng nhập ngày giờ hẹn xem phòng.");
              return;
            }
            const chosenDt = new Date(formData.ngayHen);
            const now = new Date();
            if (chosenDt.getTime() <= now.getTime()) {
              alert("Ngày giờ hẹn phải lớn hơn thời gian hiện tại.");
              return;
            }

            const reg = registrations.find(
              (r) => r.ma_phieu_dk === formData.maPhieuDk,
            );
            if (reg && (reg.ngay_du_kien_vao_o || reg.ngayDuKienVaoO)) {
              const vaoODate = new Date(
                reg.ngay_du_kien_vao_o || reg.ngayDuKienVaoO,
              );
              if (chosenDt.getTime() >= vaoODate.getTime()) {
                alert(
                  `Ngày giờ hẹn phải trước Ngày dự kiến vào ở (${format(vaoODate, "dd/MM/yyyy")}).`,
                );
                return;
              }
            }

            if (
              !formData.selectedItems ||
              formData.selectedItems.length === 0
            ) {
              alert("Vui lòng chọn ít nhất một phòng hoặc giường hẹn xem.");
              return;
            }
            void handleAction(
              () => createSchedule(formData),
              "Đã đặt lịch hẹn xem phòng thành công.",
            );
          }}
          disabled={actionBusy}
        >
          {actionBusy ? "Đang xử lý..." : "Xác nhận"}
        </button>
      </div>
    </DialogSurface>
  );
}
