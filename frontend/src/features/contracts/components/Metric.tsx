export function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="border border-[#d8ded4] bg-white px-5 py-4">
      <p className="text-sm font-semibold text-[#61705b]">{label}</p>
      <p className="mt-3 text-3xl font-semibold">{value}</p>
    </div>
  );
}
