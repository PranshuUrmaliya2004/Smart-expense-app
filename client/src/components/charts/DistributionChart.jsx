import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { money } from "../../api.js";
import ChartTooltip from "./ChartTooltip.jsx";

export default function DistributionChart({ data, currency = "INR" }) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="distribution-wrap">
      <div className="donut-chart">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius="70%"
              outerRadius="94%"
              paddingAngle={4}
              stroke="none"
            >
              {data.map((item) => (
                <Cell key={item.name} fill={item.color} />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltip currency={currency} />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="donut-center">
          <strong>{money(total, currency)}</strong>
          <span>Total spent</span>
        </div>
      </div>
      <div className="legend-list">
        {data.slice(0, 4).map((item) => (
          <div key={item.name}>
            <span className="legend-dot" style={{ background: item.color }} />
            <span>{item.name}</span>
            <strong>{money(item.value, currency)}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}
