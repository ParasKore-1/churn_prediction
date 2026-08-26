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
import { Flame, TrendingUp, TrendingDown, HelpCircle } from 'lucide-react';

export default function ChurnDriversChart({ drivers = [] }) {
  // Take top 8 drivers
  const chartData = (drivers.length > 0 ? drivers : [
    { display_name: 'Contract: Two year', importance: 0.2678, direction: 'Decreases Risk' },
    { display_name: 'Contract: One year', importance: 0.1847, direction: 'Decreases Risk' },
    { display_name: 'Internet: Fiber optic', importance: 0.1106, direction: 'Increases Risk' },
    { display_name: 'Online Security: None', importance: 0.0691, direction: 'Decreases Risk' },
    { display_name: 'Internet: None', importance: 0.0544, direction: 'Decreases Risk' },
    { display_name: 'Payment: Electronic check', importance: 0.0445, direction: 'Increases Risk' },
    { display_name: 'Streaming Movies: Yes', importance: 0.0342, direction: 'Increases Risk' },
    { display_name: 'Tenure (Months)', importance: 0.0261, direction: 'Decreases Risk' },
  ])
    .slice(0, 8)
    .map((d) => ({
      ...d,
      pctImportance: Number((d.importance * 100).toFixed(1)),
    }));

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const d = payload[0].payload;
      const isIncrease = d.direction === 'Increases Risk';
      return (
        <div className="bg-slate-900 border border-slate-700 p-3 rounded-xl shadow-xl text-xs space-y-1.5 z-50">
          <p className="font-bold text-white text-sm">{d.display_name}</p>
          <div className="flex items-center justify-between gap-4 text-slate-300">
            <span>Model Importance:</span>
            <span className="font-bold text-white">{d.pctImportance}%</span>
          </div>
          <div className="flex items-center gap-1.5 font-semibold">
            {isIncrease ? (
              <span className="text-rose-400 flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" /> Increases Churn Risk
              </span>
            ) : (
              <span className="text-emerald-400 flex items-center gap-1">
                <TrendingDown className="w-3.5 h-3.5" /> Decreases Churn Risk
              </span>
            )}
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
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
              <Flame className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-white text-sm">Key Churn Drivers (XGBoost Feature Importance)</h3>
              <p className="text-xs text-slate-400">Top behavioral & service factors influencing churn probability</p>
            </div>
          </div>
          <span className="text-[10px] font-semibold text-slate-400 bg-slate-800/70 px-2 py-1 rounded-md border border-slate-700/50">
            Gini / Gain Score
          </span>
        </div>
      </div>

      {/* Horizontal Bar Chart */}
      <div className="h-72 w-full mt-3">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            layout="vertical"
            data={chartData}
            margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
            <XAxis
              type="number"
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: '#334155' }}
              tickFormatter={(v) => `${v}%`}
            />
            <YAxis
              type="category"
              dataKey="display_name"
              stroke="#94a3b8"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: '#334155' }}
              width={140}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="pctImportance" radius={[0, 6, 6, 0]}>
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-driver-${index}`}
                  fill={entry.direction === 'Increases Risk' ? '#f43f5e' : '#10b981'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Legend & Insight */}
      <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500"></span>
            <span className="text-[11px] text-slate-300">Increases Churn Risk</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
            <span className="text-[11px] text-slate-300">Protective Factor (Decreases Risk)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
