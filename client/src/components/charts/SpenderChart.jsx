import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import ChartTooltip from "./ChartTooltip.jsx";
import { compactMoney } from "../../lib/view-helpers.jsx";

export default function SpenderChart({ data, currency = "INR" }) {
  return (
    <div className="chart-frame spender-chart">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 2, right: 8, left: 0, bottom: 2 }}>
          <defs>
            <linearGradient id="spenderGradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#8b5cf6" />
              <stop offset="100%" stopColor="#6366f1" />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#e2e8f0" horizontal={false} />
          <XAxis
            type="number"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#94a3b8", fontSize: 10 }}
            tickFormatter={(value) => compactMoney(value, currency)}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={76}
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#64748b", fontSize: 10 }}
          />
          <Tooltip content={<ChartTooltip currency={currency} />} />
          <Bar dataKey="amount" fill="url(#spenderGradient)" radius={[0, 7, 7, 0]} barSize={14} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
