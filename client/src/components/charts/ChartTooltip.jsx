import { money } from "../../api.js";

export default function ChartTooltip({ active, payload, label, currency = "INR" }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <span>{label || payload[0].name}</span>
      <strong>{money(payload[0].value, currency)}</strong>
    </div>
  );
}
