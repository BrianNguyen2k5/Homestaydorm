import { formatCurrency } from "@/features/contracts/utils";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "depositSelectionSearch"
    | "formData"
    | "rawRoomsData"
    | "setDepositSelectionSearch"
    | "setFormData"
  >;
};

export function DepositRoomSelection({
  model: {
    depositSelectionSearch,
    formData,
    rawRoomsData,
    setDepositSelectionSearch,
    setFormData,
  },
}: Props) {
  return (
    <div className="space-y-2">
      <label className="block text-xs font-bold uppercase text-neutral-700">
        Phòng / Giường Cọc
      </label>

      {/* Selected items tags */}
      {formData.selectionIds && formData.selectionIds.length > 0 && (
        <div className="flex flex-wrap gap-1.5 p-2 border border-dashed border-neutral-300 bg-neutral-50 rounded-sm">
          {formData.selectionIds.map((id: string) => {
            let label = id;
            if (id.includes("-")) {
              const [maPhong, sttGiuong] = id.split("-");
              const room = (rawRoomsData.rooms || []).find(
                (r) => r.ma_phong === maPhong,
              );
              label = `Giường G${sttGiuong} (${room?.so_phong || maPhong})`;
            } else {
              const room = (rawRoomsData.rooms || []).find(
                (r) => r.ma_phong === id,
              );
              label = `Phòng ${room?.so_phong || id}`;
            }
            return (
              <span
                key={id}
                className="inline-flex items-center gap-1 bg-[#DAE8FC] text-black font-semibold px-2 py-1 rounded text-xs select-none"
              >
                {label}
                <button
                  type="button"
                  onClick={() => {
                    const updated = (formData.selectionIds || []).filter(
                      (x: string) => x !== id,
                    );
                    setFormData({
                      ...formData,
                      selectionIds: updated,
                      selectionInput: updated.join(", "),
                    });
                  }}
                  className="text-neutral-500 hover:text-black font-bold text-sm leading-none ml-1 cursor-pointer"
                >
                  ×
                </button>
              </span>
            );
          })}
        </div>
      )}

      {/* Autocomplete Input */}
      <div className="relative">
        <input
          type="text"
          placeholder={
            formData.type === "Phong"
              ? "Tìm phòng (Số phòng e.g. 101, Mã phòng e.g. PH_001)..."
              : "Tìm giường (Số phòng, Số giường, Mã giường e.g. PH_001-1)..."
          }
          value={depositSelectionSearch}
          onChange={(e) => setDepositSelectionSearch(e.target.value)}
          className="w-full border border-neutral-300 p-2 text-sm rounded bg-white focus:border-neutral-500 focus:outline-none"
        />

        {/* Suggestions Dropdown */}
        {depositSelectionSearch.trim() && (
          <div className="absolute z-10 w-full mt-1 max-h-48 overflow-y-auto bg-white border border-neutral-300 rounded shadow-lg divide-y divide-neutral-100 text-xs">
            {(() => {
              const query = depositSelectionSearch.toLowerCase().trim();

              if (formData.type === "Phong") {
                const matchedRooms = (rawRoomsData.rooms || []).filter(
                  (room) => {
                    if (
                      room.trang_thai === "Bảo trì" ||
                      room.trang_thai === "Có người ở"
                    )
                      return false;

                    const matchNo = room.so_phong
                      ? room.so_phong.toLowerCase().includes(query)
                      : false;
                    const matchId = room.ma_phong
                      ? room.ma_phong.toLowerCase().includes(query)
                      : false;

                    if (
                      formData.selectionIds &&
                      formData.selectionIds.includes(room.ma_phong)
                    )
                      return false;
                    return matchNo || matchId;
                  },
                );

                if (matchedRooms.length === 0) {
                  return (
                    <div className="p-2 text-neutral-400 text-center">
                      Không tìm thấy phòng khả dụng
                    </div>
                  );
                }

                return matchedRooms.map((room) => (
                  <button
                    key={room.ma_phong}
                    type="button"
                    onClick={() => {
                      const current = formData.selectionIds || [];
                      const updated = [...current, room.ma_phong];
                      setFormData({
                        ...formData,
                        selectionIds: updated,
                        selectionInput: updated.join(", "),
                      });
                      setDepositSelectionSearch("");
                    }}
                    className="w-full text-left p-2.5 hover:bg-neutral-50 flex justify-between items-center"
                  >
                    <span>
                      Phòng <strong>{room.so_phong}</strong> ({room.ma_phong})
                    </span>
                    <span className="text-neutral-500 text-[10px]">
                      {room.trang_thai} -{" "}
                      {room.gioi_tinh_cho_phep === "Nam" ? "Nam" : "Nữ"}
                    </span>
                  </button>
                ));
              } else {
                const matchedBeds = (rawRoomsData.beds || []).filter((bed) => {
                  if (
                    bed.trang_thai === "Bảo trì" ||
                    bed.trang_thai === "Có người ở" ||
                    bed.trang_thai === "Đã đặt"
                  )
                    return false;

                  const room = (rawRoomsData.rooms || []).find(
                    (r) => r.ma_phong === bed.ma_phong,
                  );
                  if (!room || room.trang_thai === "Bảo trì") return false;

                  const bedKey = `${bed.ma_phong}-${bed.stt_giuong}`;
                  if (
                    formData.selectionIds &&
                    formData.selectionIds.includes(bedKey)
                  )
                    return false;

                  const matchBedKey = bedKey.toLowerCase().includes(query);
                  const matchBedNo = `g${bed.stt_giuong}`.includes(query);
                  const matchRoomNo = room.so_phong
                    ? room.so_phong.toLowerCase().includes(query)
                    : false;
                  const matchRoomId = room.ma_phong
                    ? room.ma_phong.toLowerCase().includes(query)
                    : false;
                  return (
                    matchBedKey || matchBedNo || matchRoomNo || matchRoomId
                  );
                });

                if (matchedBeds.length === 0) {
                  return (
                    <div className="p-2 text-neutral-400 text-center">
                      Không tìm thấy giường khả dụng
                    </div>
                  );
                }

                return matchedBeds.map((bed) => {
                  const room = (rawRoomsData.rooms || []).find(
                    (r) => r.ma_phong === bed.ma_phong,
                  );
                  const bedKey = `${bed.ma_phong}-${bed.stt_giuong}`;
                  return (
                    <button
                      key={bedKey}
                      type="button"
                      onClick={() => {
                        const current = formData.selectionIds || [];
                        const updated = [...current, bedKey];
                        setFormData({
                          ...formData,
                          selectionIds: updated,
                          selectionInput: updated.join(", "),
                        });
                        setDepositSelectionSearch("");
                      }}
                      className="w-full text-left p-2.5 hover:bg-neutral-50 flex justify-between items-center"
                    >
                      <span>
                        Giường <strong>G{bed.stt_giuong}</strong> (Mã:{" "}
                        <strong>{bedKey}</strong>) - Phòng{" "}
                        {room?.so_phong || bed.ma_phong}
                      </span>
                      <span className="text-neutral-500 text-[10px]">
                        {formatCurrency(bed.gia_thue_giuong)}
                      </span>
                    </button>
                  );
                });
              }
            })()}
          </div>
        )}
      </div>
    </div>
  );
}
