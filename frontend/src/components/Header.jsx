import React from 'react';
import {
  RotateCcw,
  Sliders,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Search,
} from 'lucide-react';

export default function Header({
  activeTab,
  onRefresh,
  onOpenSimulator,
  isRefreshing,
  apiHealthy,
  searchQuery,
  setSearchQuery,
  onSelectCustomer,
}) {
  const getTabInfo = () => {
    switch (activeTab) {
      case 'overview':
        return {
          title: 'Executive Retention Overview',
          subtitle: 'Live portfolio churn analysis, revenue at risk, and contract vulnerability breakdown',
        };
      case 'at-risk':
        return {
          title: 'At-Risk Customer Intelligence',
          subtitle: 'Real-time classification of accounts requiring proactive intervention',
        };
      case 'model-metrics':
        return {
          title: 'Machine Learning Performance & SQL Analytics',
          subtitle: 'Logistic Regression vs XGBoost comparison, Recall trade-offs, and raw SQL window queries',
        };
      default:
        return {
          title: 'Churn Retention Dashboard',
          subtitle: 'Real-time AI churn mitigation & risk scoring',
        };
    }
  };

  const tabInfo = getTabInfo();

  return (
    <header className="px-8 py-5 border-b border-slate-800/80 bg-slate-950/60 backdrop-blur-md sticky top-0 z-20 flex flex-col md:flex-row md:items-center justify-between gap-4">
      {/* Title & Description */}
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight font-['Outfit'] flex items-center gap-2.5">
          {tabInfo.title}
          <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 font-semibold border border-emerald-500/30">
            Real-Time
          </span>
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">{tabInfo.subtitle}</p>
      </div>

      {/* Actions & Search */}
      <div className="flex items-center gap-3">
        {/* Search Bar for Customer ID */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search Customer ID (e.g. 7590-VHVEG)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 pr-4 py-2 bg-slate-900/90 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 w-64 transition-all"
          />
        </div>

        {/* API Health Pill */}
        <div
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border ${
            apiHealthy
              ? 'bg-emerald-950/40 text-emerald-300 border-emerald-800/40'
              : 'bg-rose-950/40 text-rose-300 border-rose-800/40'
          }`}
        >
          {apiHealthy ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>FastAPI Connected</span>
            </>
          ) : (
            <>
              <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
              <span>Backend Offline</span>
            </>
          )}
        </div>

        {/* Refresh Button */}
        <button
          onClick={onRefresh}
          disabled={isRefreshing}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-all active:scale-95 disabled:opacity-50"
          title="Refresh dataset and analytics"
        >
          <RotateCcw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-emerald-400' : ''}`} />
          <span>Refresh</span>
        </button>

        {/* What-If Simulator Trigger */}
        <button
          onClick={() => onOpenSimulator()}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 shadow-md shadow-emerald-500/20 transition-all active:scale-95"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>What-If Simulator</span>
        </button>
      </div>
    </header>
  );
}
