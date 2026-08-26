import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  CartesianGrid,
} from 'recharts';
import { Clock, Info } from 'lucide-react';

export default function TenureChart({ data = [] }) {
  const chartData = data.length > 0 ? data : [
    { tenure_bucket: '0-12m', churn_rate: 68.42, total_customers: 2186, predicted_churners: 1496 },
    { tenure_bucket: '12-24m', churn_rate: 41.20, total_customers: 1024, predicted_churners: 422 },
    { tenure_bucket: '24m+', churn_rate: 19.85, total_customers: 3833, predicted_churners: 761 },
  ];

  const getColor = (bucket) => {
    if (bucket === '0-12m') return '#f43f5e'; // rose-500
    if (bucket === '12-24m') return '#f59e0b'; // amber-500
    return '#3b82f6'; // blue-500
  };

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const d = payload[0].payload;
      return (
        <div className="bg-slate-900 border border-slate-700 p-3 rounded-xl shadow-xl text-xs space-y-1 z-50">
          <p className="font-bold text-white text-sm">Tenure Window: {d.tenure_bucket}</p>
          <div className="flex items-center justify-between gap-4 text-slate-300">
            <span>Churn Rate:</span>
            <span className="font-bold text-rose-400">{d.churn_rate}%</span>
          </div>
          <div className="flex items-center justify-between gap-4 text-slate-400">
            <span>Customer Volume:</span>
            <span className="font-medium text-slate-200">{d.total_customers?.toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between gap-4 text-slate-400">
            <span>Predicted Churners:</span>
            <span className="font-medium text-rose-300">{d.predicted_churners?.toLocaleString()}</span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="glass-card rounded-2xl p-6 border border-slate-800/80 flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-white text-sm">Churn Rate by Customer Tenure</h3>
              <p className="text-xs text-slate-400">Vulnerability drops sharply once customer crosses year 1</p>
            </div>
          </div>
          <span className="text-[10px] font-semibold text-slate-400 bg-slate-800/70 px-2 py-1 rounded-md border border-slate-700/50">
            SQL Window CASE
          </span>
        </div>
      </div>

      {/* Chart */}
      <div className="h-64 w-full mt-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis
              dataKey="tenure_bucket"
              stroke="#64748b"
              fontSize={12}
              tickLine={false}
              axisLine={{ stroke: '#334155' }}
            />
            <YAxis
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: '#334155' }}
              tickFormatter={(v) => `${v}%`}
              domain={[0, 80]}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="churn_rate" radius={[8, 8, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-tenure-${index}`} fill={getColor(entry.tenure_bucket)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Insight footer */}
      <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center gap-2 text-xs text-slate-400">
        <Info className="w-3.5 h-3.5 text-blue-400 shrink-0" />
        <span>Focus onboarding incentives heavily on months 1–6 to maximize long-term retention.</span>
      </div>
    </div>
  );
}
