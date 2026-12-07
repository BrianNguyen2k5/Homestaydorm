import { DialogSurface } from "@/features/contracts/components/shared/DialogSurface";
import { updateScheduleStatus } from "@/features/contracts/api";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "actionBusy"
    | "formData"
    | "handleAction"
    | "rawRoomsData"
    | "scheduledBeds"
    | "scheduledRooms"
    | "selectedItem"
    | "setActiveModal"
    | "setFormData"
    | "toggleSelectionIds"
  >;
};

export default function UpdateScheduleDialog({
  model: {
    actionBusy,
    formData,
    handleAction,
    rawRoomsData,
    scheduledBeds,
    scheduledRooms,
    selectedItem,
    setActiveModal,
    setFormData,
    toggleSelectionIds,
  },
}: Props) {
  if (!selectedItem) return null;

  return (
    <DialogSurface
      className="w-full max-w-lg bg-white border border-neutral-300 rounded shadow-lg p-6 space-y-4"
      label="Cập nhật lịch xem phòng"
    >
      <h3 className="text-lg font-bold">Cập Nhật Kết Quả Xem Phòng</h3>
      <div className="space-y-3">
        <div>
          <label className="block text-xs font-bold uppercase mb-1">
            Kết quả
          </label>
          <select
            className="w-full border p-2 text-sm bg-white"
            value={formData.status}
            onChange={(e) =>
              setFormData({ ...formData, status: e.target.value })
            }
          >
            <option value="Thành công">Thành công</option>
            <option value="Đã xem">Đã xem</option>
            <option value="Hủy">Hủy</option>
          </select>
        </div>

        {formData.status === "Thành công" && (
          <>
            <div className="border p-3 rounded bg-neutral-50 space-y-2">
              <div>
                <label className="block text-xs font-bold uppercase mb-1 text-neutral-700">
                  Hình thức chốt
                </label>
                <select
                  className="w-full border p-2 text-sm bg-white rounded"
                  value={formData.type || "Đặt giường"}
                  onChange={(e) =>
                    setFormData({ ...formData, type: e.target.value })
                  }
                >
                  <option value="Đặt giường">Giường ghép</option>
                  <option value="Đặt phòng">Nguyên phòng</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase mb-1">
                Danh sách phòng/giường hẹn xem
              </label>
              <div className="h-40 overflow-y-auto border p-2 rounded bg-white space-y-1">
                {formData.type === "Đặt phòng" ? (
                  scheduledRooms.length === 0 ? (
                    <p className="text-xs text-neutral-400 text-center py-4">
                      Không có phòng nào trong lịch hẹn
                    </p>
                  ) : (
                    scheduledRooms.map((room: any) => {
                      const isSelected = (formData.selectionIds || []).includes(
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
                            onChange={() => toggleSelectionIds(room.ma_phong)}
                          />
                          <span className="flex-1">
                            Phòng <strong>{room.so_phong}</strong> (
                            {room.ma_phong})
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
                ) : scheduledBeds.length === 0 ? (
                  <p className="text-xs text-neutral-400 text-center py-4">
                    Không có giường nào trong lịch hẹn
                  </p>
                ) : (
                  scheduledBeds.map((bed: any) => {
                    const room = (rawRoomsData.rooms || []).find(
                      (r) => r.ma_phong === bed.ma_phong,
                    );
                    const bedKey = `${bed.ma_phong}-${bed.stt_giuong}`;
                    const isSelected = (formData.selectionIds || []).includes(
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
                          onChange={() => toggleSelectionIds(bedKey)}
                        />
                        <span className="flex-grow">
                          Giường G{bed.stt_giuong} (Phòng{" "}
                          <strong>{room?.so_phong || bed.ma_phong}</strong>)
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
                Phòng/giường chốt đã chọn
              </label>
              <div className="w-full border p-2 text-sm bg-neutral-50 rounded min-h-[42px] flex flex-wrap gap-1.5 max-h-[100px] overflow-y-auto">
                {!formData.selectionIds ||
                formData.selectionIds.length === 0 ? (
                  <span className="text-neutral-400 text-xs py-1">
                    Chưa chốt phòng/giường nào...
                  </span>
                ) : (
                  formData.selectionIds.map((item: string) => {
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
                          onClick={() => toggleSelectionIds(item)}
                        >
                          ×
                        </button>
                      </span>
                    );
                  })
                )}
              </div>
            </div>
          </>
        )}

        {formData.status === "Hủy" && (
          <div>
            <label className="block text-xs font-bold uppercase mb-1">
              Lý do
            </label>
            <textarea
              className="w-full border p-2 text-sm h-20"
              value={formData.resultText || ""}
              onChange={(e) =>
                setFormData({ ...formData, resultText: e.target.value })
              }
            />
          </div>
        )}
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
            if (
              formData.status === "Thành công" &&
              (!formData.selectionIds || formData.selectionIds.length === 0)
            ) {
              alert("Vui lòng chọn ít nhất 1 phòng/giường.");
              return;
            }
            handleAction(
              () => updateScheduleStatus(selectedItem.ma_lich, formData),
              "Đã cập nhật tình trạng lịch xem phòng.",
            );
          }}
          disabled={actionBusy}
        >
          Cập nhật kết quả
        </button>
      </div>
    </DialogSurface>
  );
}
