import { DialogSurface } from "@/features/contracts/components/shared/DialogSurface";
import { DateCalendarField } from "@/features/contracts/components/shared/DateCalendarField";
import { toInputDateString } from "@/features/contracts/components/shared/date-values";
import { completeHandover } from "@/features/contracts/api";
import { format } from "date-fns";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "actionBusy"
    | "contracts"
    | "currentUser"
    | "formData"
    | "handleAction"
    | "selectedItem"
    | "setActiveModal"
    | "setFormData"
  >;
};

export default function CompleteHandoverDialog({
  model: {
    actionBusy,
    contracts,
    currentUser,
    formData,
    handleAction,
    selectedItem,
    setActiveModal,
    setFormData,
  },
}: Props) {
  return (
    <DialogSurface
      className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded border border-neutral-300 bg-white p-6 shadow-lg"
      label="Bàn Giao Phòng/Giường"
    >
      <div className="border-b border-neutral-200 pb-4">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-700">
          Biên bản bàn giao
        </p>
        <h3 className="mt-1 text-2xl font-bold">Bàn Giao Phòng/Giường</h3>
        <p className="mt-1 text-sm text-neutral-500">
          Kiểm tra chìa khóa, thẻ ra vào và hiện trạng trước khi kích hoạt hợp
          đồng.
        </p>
      </div>

      {!selectedItem ? (
        <div className="mt-5 space-y-3 rounded border border-neutral-200 bg-neutral-50 p-4 text-sm">
          <label className="block">
            <span className="mb-1 block text-xs font-bold uppercase tracking-[0.08em] text-neutral-500 font-semibold">
              Chọn hợp đồng chờ bàn giao *
            </span>
            <select
              className="h-11 w-full rounded border border-neutral-300 bg-white px-3 text-sm font-semibold"
              value={formData.maHopDong || ""}
              onChange={(e) => {
                const contractId = e.target.value;
                setFormData({
                  ...formData,
                  maHopDong: contractId,
                });
              }}
            >
              <option value="">-- Chọn hợp đồng --</option>
              {contracts
                .filter((c) => c.trangThai === "Chờ bàn giao")
                .map((c) => (
                  <option key={c.maHopDong} value={c.maHopDong}>
                    {c.maHopDong} - {c.khachHang} ({c.phongGiuong})
                  </option>
                ))}
            </select>
          </label>
          {formData.maHopDong &&
            (() => {
              const matched = contracts.find(
                (c) => c.maHopDong === formData.maHopDong,
              );
              if (!matched) return null;
              return (
                <div className="grid gap-2 border-t border-neutral-200 pt-3 text-xs sm:grid-cols-2">
                  <p>
                    <span className="text-neutral-500 font-medium">
                      Khách hàng:
                    </span>{" "}
                    <span className="font-semibold text-neutral-900">
                      {matched.khachHang}
                    </span>
                  </p>
                  <p>
                    <span className="text-neutral-500 font-medium">
                      Phòng/Giường:
                    </span>{" "}
                    <span className="font-semibold text-neutral-900">
                      {matched.phongGiuong}
                    </span>
                  </p>
                  <p>
                    <span className="text-neutral-500 font-medium">
                      Ngày bắt đầu:
                    </span>{" "}
                    <span className="font-semibold text-neutral-900">
                      {matched.ngayBD}
                    </span>
                  </p>
                  <p>
                    <span className="text-neutral-500 font-medium">
                      Số điện thoại:
                    </span>{" "}
                    <span className="font-semibold text-neutral-900">
                      {matched.soDienThoai || "N/A"}
                    </span>
                  </p>
                </div>
              );
            })()}
        </div>
      ) : (
        <div className="mt-5 grid gap-3 rounded border border-neutral-200 bg-neutral-50 p-4 text-sm sm:grid-cols-2">
          <p>
            <span className="text-neutral-500">Hợp đồng:</span>{" "}
            <span className="font-semibold">{selectedItem?.maHopDong}</span>
          </p>
          <p>
            <span className="text-neutral-500">Khách hàng:</span>{" "}
            <span className="font-semibold">
              {selectedItem?.khachHang ||
                selectedItem?.hoTen ||
                "Chưa có dữ liệu"}
            </span>
          </p>
          <p>
            <span className="text-neutral-500">Phòng/Giường:</span>{" "}
            <span className="font-semibold">
              {selectedItem?.phongGiuong || "Chưa có dữ liệu"}
            </span>
          </p>
          <p>
            <span className="text-neutral-500">Trạng thái:</span>{" "}
            <span className="font-semibold text-blue-700">
              {selectedItem?.trangThai}
            </span>
          </p>
        </div>
      )}

      <div className="mt-5 space-y-4">
        <section className="rounded border border-neutral-200 bg-white p-4">
          <h4 className="text-sm font-bold uppercase tracking-[0.1em] text-neutral-600">
            Thời gian bàn giao
          </h4>
          <div className="mt-3">
            <DateCalendarField
              label="Ngày bàn giao"
              value={formData.handoverDate || ""}
              onChange={(val) =>
                setFormData({ ...formData, handoverDate: val })
              }
              inputClassName="h-11 w-full rounded border border-neutral-300 bg-white px-3 text-sm font-semibold"
            />
          </div>
        </section>

        <section className="rounded border border-neutral-200 bg-white p-4">
          <h4 className="text-sm font-bold uppercase tracking-[0.1em] text-neutral-600">
            Vật dụng bàn giao
          </h4>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-xs font-bold uppercase tracking-[0.08em] text-neutral-500">
                Chìa khóa
              </span>
              <input
                type="number"
                min={0}
                className="h-11 w-full rounded border border-neutral-300 bg-white px-3 text-sm font-semibold"
                value={formData.keys}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    keys: Number(e.target.value),
                  })
                }
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-bold uppercase tracking-[0.08em] text-neutral-500">
                Thẻ ra vào
              </span>
              <input
                type="number"
                min={0}
                className="h-11 w-full rounded border border-neutral-300 bg-white px-3 text-sm font-semibold"
                value={formData.cards}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    cards: Number(e.target.value),
                  })
                }
              />
            </label>
          </div>
        </section>

        <section className="rounded border border-neutral-200 bg-white p-4">
          <h4 className="text-sm font-bold uppercase tracking-[0.1em] text-neutral-600">
            Hiện trạng bàn giao
          </h4>
          <div className="mt-3 space-y-4">
            <label className="block">
              <span className="mb-1 block text-xs font-bold uppercase tracking-[0.08em] text-neutral-500">
                Khu vực phòng/giường
              </span>
              <input
                type="text"
                className="h-11 w-full rounded border border-neutral-300 bg-white px-3 text-sm"
                value={formData.areaCondition || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    areaCondition: e.target.value,
                  })
                }
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-bold uppercase tracking-[0.08em] text-neutral-500">
                Tài sản và thiết bị
              </span>
              <input
                type="text"
                className="h-11 w-full rounded border border-neutral-300 bg-white px-3 text-sm"
                value={formData.assetCondition || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    assetCondition: e.target.value,
                  })
                }
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-bold uppercase tracking-[0.08em] text-neutral-500">
                Ghi chú
              </span>
              <textarea
                className="min-h-[88px] w-full resize-y rounded border border-neutral-300 bg-white px-3 py-2 text-sm"
                value={formData.note || ""}
                onChange={(e) =>
                  setFormData({ ...formData, note: e.target.value })
                }
              />
            </label>
          </div>
        </section>
      </div>

      <div className="mt-5 flex flex-col-reverse gap-2 border-t border-neutral-200 pt-4 sm:flex-row sm:justify-end">
        <button
          className="border border-neutral-300 px-4 py-2.5 text-sm hover:bg-neutral-50"
          onClick={() => setActiveModal(null)}
        >
          Hủy
        </button>
        <button
          className="bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
          onClick={() => {
            const targetContractId =
              selectedItem?.maHopDong || formData.maHopDong;
            if (!targetContractId) {
              alert("Vui lòng chọn hợp đồng!");
              return;
            }
            if (!formData.handoverDate) {
              alert("Vui lòng chọn ngày bàn giao!");
              return;
            }
            const todayStr = toInputDateString(new Date());
            const handoverStr = formData.handoverDate;
            if (handoverStr < todayStr) {
              alert("Lỗi: Ngày bàn giao không được trước ngày hiện tại.");
              return;
            }

            const contract =
              selectedItem ||
              contracts.find((c) => c.maHopDong === formData.maHopDong);
            if (contract && contract.ngayBD) {
              if (handoverStr > contract.ngayBD) {
                alert(
                  `Lỗi: Ngày bàn giao không được sau ngày bắt đầu dọn vào ở của hợp đồng (${format(new Date(contract.ngayBD), "dd/MM/yyyy")}).`,
                );
                return;
              }
            }

            handleAction(
              () =>
                completeHandover(targetContractId, {
                  ...formData,
                  managerId: currentUser.id,
                }),
              "Biên bản bàn giao hoàn thành, kích hoạt hợp đồng đang hoạt động.",
            );
          }}
          disabled={actionBusy}
        >
          {actionBusy ? "Đang xử lý..." : "Ký bàn giao & bàn giao phòng"}
        </button>
      </div>
    </DialogSurface>
  );
}
