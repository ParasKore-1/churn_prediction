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
import { FileText, Info } from 'lucide-react';

export default function ContractChart({ data = [] }) {
  // Default fallback data if API is pending
  const chartData = data.length > 0 ? data : [
    { contract_type: 'Month-to-month', churn_rate: 56.26, total_customers: 3875, predicted_churners: 2706 },
    { contract_type: 'One year', churn_rate: 20.18, total_customers: 1473, predicted_churners: 140 },
    { contract_type: 'Two year', churn_rate: 8.70, total_customers: 1695, predicted_churners: 6 },
  ];

  const getColor = (rate) => {
    if (rate >= 40) return '#f43f5e'; // rose-500
    if (rate >= 15) return '#f59e0b'; // amber-500
    return '#10b981'; // emerald-500
  };

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const d = payload[0].payload;
      return (
        <div className="bg-slate-900 border border-slate-700 p-3 rounded-xl shadow-xl text-xs space-y-1 z-50">
          <p className="font-bold text-white text-sm">{d.contract_type}</p>
          <div className="flex items-center justify-between gap-4 text-slate-300">
            <span>Churn Rate:</span>
            <span className="font-bold text-rose-400">{d.churn_rate}%</span>
          </div>
          <div className="flex items-center justify-between gap-4 text-slate-400">
            <span>Total Accounts:</span>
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
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-white text-sm">Churn Rate by Contract Type</h3>
              <p className="text-xs text-slate-400">Month-to-month contracts have 6.4x higher churn propensity</p>
            </div>
          </div>
          <span className="text-[10px] font-semibold text-slate-400 bg-slate-800/70 px-2 py-1 rounded-md border border-slate-700/50">
            SQL Window AVG()
          </span>
        </div>
      </div>

      {/* Chart */}
      <div className="h-64 w-full mt-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis
              dataKey="contract_type"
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
              domain={[0, 65]}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="churn_rate" radius={[8, 8, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getColor(entry.churn_rate)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Insight footer */}
      <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center gap-2 text-xs text-slate-400">
        <Info className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        <span>Converting month-to-month customers to 1-year terms cuts churn by ~64%.</span>
      </div>
    </div>
  );
}
