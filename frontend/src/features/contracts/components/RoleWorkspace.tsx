export function RoleWorkspace({
  action,
  busy = false,
  disabled,
  fields,
  onAction,
  primary,
  summary,
}: {
  action: string;
  busy?: boolean;
  disabled: boolean;
  fields: [string, string][];
  onAction?: () => void;
  primary: string;
  summary: string;
}) {
  return (
    <form className="border border-[#d8ded4] bg-white p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold">{action}</h3>
          <p className="mt-1 text-sm text-[#61705b]">{summary}</p>
        </div>
        <span
          className={`shrink-0 border px-2.5 py-1 text-xs font-semibold ${
            disabled
              ? "border-[#d8ded4] bg-[#f1f3ee] text-[#8b9686]"
              : "border-emerald-300 bg-emerald-50 text-emerald-800"
          }`}
        >
          {disabled ? "Không khả dụng" : "Có thể xử lý"}
        </span>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {fields.map(([label, value]) => (
          <label className="block" key={label}>
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#61705b]">
              {label}
            </span>
            <input
              className="mt-1 w-full border border-[#aeb8aa] bg-[#fbfcf8] px-3 py-2 text-sm font-medium text-[#172018]"
              readOnly
              value={value}
            />
          </label>
        ))}
        <label className="block sm:col-span-2">
          <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#61705b]">
            Ghi chú xử lý
          </span>
          <textarea
            className="mt-1 min-h-20 w-full resize-none border border-[#aeb8aa] bg-white px-3 py-2 text-sm text-[#172018]"
            defaultValue="Kiểm tra đúng trạng thái trước khi xác nhận."
          />
        </label>
      </div>
      <button
        className={`mt-5 w-full border px-4 py-2 text-sm font-semibold ${
          disabled || busy
            ? "cursor-not-allowed border-[#d8ded4] bg-[#f1f3ee] text-[#8b9686]"
            : "border-[#172018] bg-[#172018] text-white"
        }`}
        disabled={disabled || busy}
        onClick={onAction}
        type="button"
      >
        {busy ? "Đang xử lý..." : disabled ? "Chưa đủ điều kiện" : primary}
      </button>
    </form>
  );
}
