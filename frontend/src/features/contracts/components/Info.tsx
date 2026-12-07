export function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#61705b]">
        {label}
      </p>
      <p className="mt-1 font-semibold text-[#172018]">{value}</p>
    </div>
  );
}
