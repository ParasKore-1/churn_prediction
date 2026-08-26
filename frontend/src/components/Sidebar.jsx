import React from 'react';
import {
  LayoutDashboard,
  Users,
  Sliders,
  Cpu,
  ShieldCheck,
  TrendingDown,
  Database,
  HelpCircle,
  ExternalLink,
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, onOpenSimulator }) {
  const navItems = [
    {
      id: 'overview',
      label: 'Executive Dashboard',
      icon: LayoutDashboard,
      badge: 'Live',
    },
    {
      id: 'at-risk',
      label: 'At-Risk Directory',
      icon: Users,
      badge: '2,270 High',
    },
    {
      id: 'simulator',
      label: 'Retention Simulator',
      icon: Sliders,
      badge: 'AI What-If',
    },
    {
      id: 'model-metrics',
      label: 'Model & SQL Metrics',
      icon: Cpu,
      badge: 'XGBoost',
    },
  ];

  return (
    <aside className="w-72 bg-slate-900/90 border-r border-slate-800/80 flex flex-col justify-between shrink-0 h-screen sticky top-0 backdrop-blur-xl">
      {/* Brand Header */}
      <div>
        <div className="p-6 border-b border-slate-800/80 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/20 text-white font-bold">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-extrabold text-base tracking-tight text-white font-['Outfit']">
                ChurnGuard <span className="text-emerald-400 font-medium">AI</span>
              </h1>
            </div>
            <p className="text-xs text-slate-400 font-medium">Retention Intelligence</p>
          </div>
        </div>

        {/* Navigation Items */}
        <div className="px-4 py-6 space-y-1.5">
          <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3">
            Analytics & Actions
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (item.id === 'simulator') {
                    onOpenSimulator();
                  } else {
                    setActiveTab(item.id);
                  }
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shadow-sm shadow-emerald-500/10'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      isActive
                        ? 'bg-emerald-500/25 text-emerald-200'
                        : item.id === 'at-risk'
                        ? 'bg-rose-500/20 text-rose-300'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer System Status & Meta */}
      <div className="p-4 m-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-medium text-slate-300">Inference Engine</span>
          </div>
          <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-800/50">
            XGBoost v2.0
          </span>
        </div>

        <div className="text-[11px] text-slate-400 space-y-1 pt-1 border-t border-slate-800/60">
          <div className="flex justify-between items-center">
            <span className="flex items-center gap-1.5">
              <Database className="w-3 h-3 text-slate-400" /> Dataset
            </span>
            <span className="text-slate-300 font-medium">IBM Telco (7,043)</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="flex items-center gap-1.5">
              <TrendingDown className="w-3 h-3 text-slate-400" /> Target Recall
            </span>
            <span className="text-emerald-400 font-semibold">79.95%</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
