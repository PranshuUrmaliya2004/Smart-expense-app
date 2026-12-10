import { ChartNoAxesCombined } from "lucide-react";

export default function ChartEmpty({ text }) {
  return (
    <div className="chart-empty">
      <span>
        <ChartNoAxesCombined size={19} />
      </span>
      <p>{text}</p>
    </div>
  );
}
