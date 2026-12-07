import {
  DialogCloseButton,
  DialogSurface,
} from "@/features/contracts/components/shared/DialogSurface";
import { formatCurrency } from "@/features/contracts/utils";
import { recordCheckoutAssets } from "@/features/contracts/api";
import type { WorkspaceModel } from "@/features/contracts/state/useWorkspaceModel";

type Props = {
  model: Pick<
    WorkspaceModel,
    | "actionBusy"
    | "assets"
    | "currentUser"
    | "damagesList"
    | "formData"
    | "handleAction"
    | "roomAssets"
    | "selectedItem"
    | "setActiveModal"
    | "setDamagesList"
    | "setFormData"
  >;
};

export default function RecordCheckoutAssetsDialog({
  model: {
    actionBusy,
    assets,
    currentUser,
    damagesList,
    formData,
    handleAction,
    roomAssets,
    selectedItem,
    setActiveModal,
    setDamagesList,
    setFormData,
  },
}: Props) {
  if (!selectedItem) return null;

  return (
    <DialogSurface
      className="w-full max-w-2xl bg-white border border-neutral-200 rounded-xl shadow-2xl p-6 space-y-6 transform transition-all scale-100"
      label="Ghi nhận tình trạng tài sản"
      backdropClassName="animate-fade-in"
    >
      {/* Header */}
      <div className="flex justify-between items-center border-b pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-neutral-100 flex items-center justify-center text-neutral-700 shadow-sm">
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M11.35 3.836c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.03 0 1.9.693 2.166 1.638m-7.3 0A2.25 2.25 0 017.5 6.076V19.5A2.25 2.25 0 009.75 21.75h9a2.25 2.25 0 002.25-2.25V6.076c0-1.03-.693-1.9-1.638-2.166m-1.138 0a2.25 2.25 0 01-2.25 2.25h-1.5a2.25 2.25 0 01-2.25-2.25m-.75 11.25l2.25 2.25 3.75-3.75"
              />
            </svg>
          </div>
          <div>
            <h3 className="text-lg font-bold text-neutral-900 leading-tight">
              Kiểm Tra Ghi Nhận Tài Sản Hao Hụt
            </h3>
            <p className="text-[11px] text-neutral-500 mt-0.5">
              Ghi nhận hiện trạng, hư hỏng và tính chi phí khấu trừ trước khi
              trả phòng
            </p>
          </div>
        </div>
        <DialogCloseButton
          onClick={() => {
            setActiveModal(null);
            setDamagesList([]);
          }}
          className="text-neutral-400 hover:text-neutral-600 p-1.5 hover:bg-neutral-100 rounded-full transition cursor-pointer"
        />
      </div>

      {/* Input Form Group */}
      <div className="bg-neutral-50 rounded-lg p-4 border border-neutral-100 space-y-4">
        <p className="text-xs font-bold text-neutral-700 uppercase tracking-wider flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#172018]"></span>
          Thêm hư hỏng/mất mát tài sản
        </p>

        <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
          <div>
            <label className="block text-[11px] font-bold text-neutral-500 uppercase tracking-wide mb-1">
              Tài sản bị hư hỏng/hao hụt
            </label>
            <select
              className="w-full border border-neutral-300 rounded p-2 text-xs bg-white focus:ring-1 focus:ring-[#172018] outline-none"
              value={formData.roomAssetId || ""}
              onChange={(e) =>
                setFormData({ ...formData, roomAssetId: e.target.value })
              }
            >
              <option value="">-- Chọn tài sản phòng --</option>
              {roomAssets
                .filter(
                  (ra) =>
                    selectedItem?.ma_phong &&
                    (ra.ma_phong === selectedItem.ma_phong ||
                      ra.MaPhong === selectedItem.ma_phong),
                )
                .map((ra) => {
                  const name = ra.ten_tai_san || ra.TenTaiSan || ra.ma_tai_san;
                  const catAsset = assets.find(
                    (a) => a.ma_tai_san === ra.ma_tai_san,
                  );
                  const price = catAsset
                    ? Number(
                        catAsset.gia_tien_tai_san ||
                          catAsset.GiaTienTaiSan ||
                          0,
                      )
                    : 0;
                  return (
                    <option
                      key={ra.stt_tai_san || ra.STTTaiSan}
                      value={ra.stt_tai_san || ra.STTTaiSan}
                    >
                      {name} (STT: {ra.stt_tai_san || ra.STTTaiSan}) -{" "}
                      {price.toLocaleString()}đ
                    </option>
                  );
                })}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-neutral-500 uppercase tracking-wide mb-1">
              Nội dung hư hỏng/lý do khấu trừ
            </label>
            <input
              type="text"
              placeholder="Nhập lý do hư hỏng (e.g. Mất chìa khóa phòng)..."
              className="w-full border border-neutral-300 rounded p-2 text-xs bg-white focus:ring-1 focus:ring-[#172018] outline-none"
              value={formData.damageText || ""}
              onChange={(e) =>
                setFormData({ ...formData, damageText: e.target.value })
              }
            />
          </div>
        </div>

        <div className="flex justify-center pt-1">
          <button
            type="button"
            className="bg-neutral-900 text-white text-xs px-4 py-2 hover:bg-neutral-800 rounded font-semibold transition cursor-pointer flex items-center gap-1 shadow-sm"
            onClick={() => {
              if (!formData.roomAssetId) return;
              const stt = Number(formData.roomAssetId);
              const ra = roomAssets.find(
                (x) => (x.stt_tai_san || x.STTTaiSan) === stt,
              );
              if (!ra) return;
              const catAsset = assets.find(
                (a) =>
                  a.ma_tai_san &&
                  ra.ma_tai_san &&
                  a.ma_tai_san === ra.ma_tai_san,
              );
              const cost = catAsset
                ? Number(
                    catAsset.gia_tien_tai_san || catAsset.GiaTienTaiSan || 0,
                  )
                : 0;

              setDamagesList([
                ...damagesList,
                {
                  sttTaiSan: stt,
                  maTaiSan: ra.ma_tai_san || ra.MaTaiSan,
                  content:
                    formData.damageText ||
                    `Hư hỏng ${catAsset?.ten_tai_san || "tài sản"}`,
                  cost: cost,
                  tenTaiSan: catAsset?.ten_tai_san || ra.ma_tai_san,
                },
              ]);
              setFormData({
                ...formData,
                damageText: "",
                roomAssetId: "",
              });
            }}
          >
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 4.5v15m7.5-7.5h-15"
              />
            </svg>
            Thêm dòng ghi nhận
          </button>
        </div>
      </div>

      {/* List */}
      <div className="space-y-2">
        <p className="text-xs font-bold text-neutral-700 uppercase tracking-wider flex items-center gap-1.5">
          <span>Danh sách hao hụt ghi nhận</span>
          <span className="bg-red-50 text-red-700 text-[10px] px-1.5 py-0.5 rounded-full font-bold">
            {damagesList.length}
          </span>
        </p>

        <div className="max-h-[220px] overflow-y-auto border border-neutral-200 rounded-lg bg-white shadow-sm">
          {damagesList.length === 0 ? (
            <div className="text-center py-8 text-neutral-400 text-xs flex flex-col items-center justify-center gap-2">
              <svg
                className="w-8 h-8 text-neutral-300"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5m8.25 3v6.75m0 0l-3-3m3 3l3-3M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z"
                />
              </svg>
              <span>Chưa có tài sản hao hụt nào được ghi nhận.</span>
            </div>
          ) : (
            <table className="w-full text-xs text-left text-neutral-600 border-collapse">
              <thead className="text-[10px] text-neutral-700 uppercase bg-neutral-50 border-b border-neutral-200 sticky top-0">
                <tr>
                  <th className="px-4 py-2.5 font-bold">Tài sản (STT)</th>
                  <th className="px-4 py-2.5 font-bold">
                    Nội dung hư hỏng/Lý do
                  </th>
                  <th className="px-4 py-2.5 font-bold text-right">
                    Chi phí khấu trừ
                  </th>
                  <th className="px-4 py-2.5 font-bold text-center w-12">
                    Xóa
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {damagesList.map((d, i: number) => (
                  <tr key={i} className="hover:bg-neutral-50 transition">
                    <td className="px-4 py-2.5 font-semibold text-neutral-800">
                      {d.tenTaiSan || d.maTaiSan} (STT: {d.sttTaiSan})
                    </td>
                    <td className="px-4 py-2.5 text-neutral-500">
                      {d.content}
                    </td>
                    <td className="px-4 py-2.5 font-bold text-red-600 text-right">
                      {formatCurrency(d.cost)}
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      <button
                        type="button"
                        className="text-neutral-400 hover:text-red-600 p-1 hover:bg-red-50 rounded transition cursor-pointer"
                        onClick={() => {
                          setDamagesList(
                            damagesList.filter((_, idx) => idx !== i),
                          );
                        }}
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex justify-center gap-3 pt-3 border-t">
        <button
          type="button"
          className="border border-neutral-300 px-5 py-2.5 rounded text-sm font-semibold text-neutral-700 hover:bg-neutral-50 transition cursor-pointer"
          onClick={() => {
            setActiveModal(null);
            setDamagesList([]);
          }}
        >
          Hủy
        </button>
        <button
          type="button"
          className="bg-neutral-900 text-white px-5 py-2.5 rounded text-sm font-semibold hover:bg-neutral-800 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
          onClick={() =>
            handleAction(
              () =>
                recordCheckoutAssets(selectedItem.ma_phieu_tp, {
                  damages: damagesList,
                  managerId: currentUser.id,
                }),
              "Đã lập phiếu hiện trạng tài sản.",
            )
          }
          disabled={actionBusy}
        >
          Ghi nhận tình trạng tài sản
        </button>
      </div>
    </DialogSurface>
  );
}
