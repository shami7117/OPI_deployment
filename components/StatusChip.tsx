export default function StatusChip({ value }: { value: "ACTIVE"|"PAUSED"|"NON_ACTIVE" }) {
  const style =
    value === "ACTIVE"     ? "bg-green-100 border-green-300 text-green-900" :
    value === "PAUSED"     ? "bg-yellow-100 border-yellow-300 text-yellow-900" :
                             "bg-red-100 border-red-300 text-red-900";
  return (
    <span className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded border ${style}`}>
      <span className="h-2 w-2 rounded-full border" /> {value.replace("_"," ")}
    </span>
  );
}
