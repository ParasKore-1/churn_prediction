import React from 'react';
import {
  Search,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Eye,
  Sparkles,
  AlertCircle,
} from 'lucide-react';

export default function AtRiskTable({
  customers = [],
  total = 0,
  page = 1,
  limit = 15,
  totalPages = 1,
  onPageChange,
  riskFilter,
  setRiskFilter,
  contractFilter,
  setContractFilter,
  internetFilter,
  setInternetFilter,
  sortBy,
  setSortBy,
  sortOrder,
  setSortOrder,
  onSelectCustomer,
  onSimulateCustomer,
  isLoading,
}) {
  const getRiskBadge = (risk, prob) => {
    if (risk === 'High' || prob >= 0.6) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
          High Risk ({Math.round(prob * 100)}%)
        </span>
      );
    }
    if (risk === 'Medium' || prob >= 0.35) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
          Medium ({Math.round(prob * 100)}%)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
        Low Risk ({Math.round(prob * 100)}%)
      </span>
    );
  };

  const toggleSort = (col) => {
    if (sortBy === col) {
      setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
    } else {
      setSortBy(col);
      setSortOrder('desc');
    }
  };

  return (
    <div className="glass-card rounded-2xl border border-slate-800/80 overflow-hidden">
      {/* Table Controls Header */}
      <div className="p-5 border-b border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/50">
        <div>
          <h3 className="font-bold text-white text-base">Customer Intelligence Directory</h3>
          <p className="text-xs text-slate-400">
            Showing {customers.length} of {total.toLocaleString()} customer accounts
          </p>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Risk Level Filter */}
          <div className="flex items-center gap-1.5 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 text-xs">
            <span className="text-slate-400">Risk:</span>
            <select
              value={riskFilter}
              onChange={(e) => {
                setRiskFilter(e.target.value);
                onPageChange(1);
              }}
              className="bg-transparent text-white focus:outline-none font-medium cursor-pointer"
            >
              <option value="All" className="bg-slate-900 text-white">All Levels</option>
              <option value="High" className="bg-slate-900 text-rose-400">High Risk (&ge;60%)</option>
              <option value="Medium" className="bg-slate-900 text-amber-400">Medium Risk (35-60%)</option>
              <option value="Low" className="bg-slate-900 text-emerald-400">Low Risk (&lt;35%)</option>
            </select>
          </div>

          {/* Contract Filter */}
          <div className="flex items-center gap-1.5 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 text-xs">
            <span className="text-slate-400">Contract:</span>
            <select
              value={contractFilter}
              onChange={(e) => {
                setContractFilter(e.target.value);
                onPageChange(1);
              }}
              className="bg-transparent text-white focus:outline-none font-medium cursor-pointer"
            >
              <option value="All" className="bg-slate-900 text-white">All Contracts</option>
              <option value="Month-to-month" className="bg-slate-900 text-white">Month-to-month</option>
              <option value="One year" className="bg-slate-900 text-white">One year</option>
              <option value="Two year" className="bg-slate-900 text-white">Two year</option>
            </select>
          </div>

          {/* Internet Service Filter */}
          <div className="flex items-center gap-1.5 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 text-xs">
            <span className="text-slate-400">Internet:</span>
            <select
              value={internetFilter}
              onChange={(e) => {
                setInternetFilter(e.target.value);
                onPageChange(1);
              }}
              className="bg-transparent text-white focus:outline-none font-medium cursor-pointer"
            >
              <option value="All" className="bg-slate-900 text-white">All Internet</option>
              <option value="Fiber optic" className="bg-slate-900 text-white">Fiber optic</option>
              <option value="DSL" className="bg-slate-900 text-white">DSL</option>
              <option value="No" className="bg-slate-900 text-white">No Internet</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-900/80 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800/80">
            <tr>
              <th className="py-3.5 px-4 cursor-pointer hover:text-white" onClick={() => toggleSort('customer_id')}>
                <div className="flex items-center gap-1">
                  Customer ID
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th className="py-3.5 px-4 cursor-pointer hover:text-white" onClick={() => toggleSort('churn_predicted_probability')}>
                <div className="flex items-center gap-1">
                  Churn Risk Score
                  <ArrowUpDown className="w-3 h-3 text-emerald-400" />
                </div>
              </th>
              <th className="py-3.5 px-4 cursor-pointer hover:text-white" onClick={() => toggleSort('tenure')}>
                <div className="flex items-center gap-1">
                  Tenure
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th className="py-3.5 px-4 cursor-pointer hover:text-white" onClick={() => toggleSort('monthly_charges')}>
                <div className="flex items-center gap-1">
                  Monthly Cost
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th className="py-3.5 px-4">Contract Plan</th>
              <th className="py-3.5 px-4">Internet Tier</th>
              <th className="py-3.5 px-4">Payment Method</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 font-medium">
            {isLoading ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-slate-400">
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                    <span>Loading customer records...</span>
                  </div>
                </td>
              </tr>
            ) : customers.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <AlertCircle className="w-8 h-8 text-slate-500" />
                    <span>No customer records match your filter criteria.</span>
                  </div>
                </td>
              </tr>
            ) : (
              customers.map((c) => {
                const prob = c.churn_predicted_probability;
                const isHigh = c.churn_risk_label === 'High';
                return (
                  <tr
                    key={c.customer_id}
                    className={`hover:bg-slate-800/40 transition-colors group cursor-pointer ${
                      isHigh ? 'bg-rose-950/10' : ''
                    }`}
                    onClick={() => onSelectCustomer(c.customer_id)}
                  >
                    {/* Customer ID */}
                    <td className="py-3 px-4 font-mono text-slate-300 font-semibold group-hover:text-emerald-400 transition-colors">
                      {c.customer_id}
                    </td>

                    {/* Churn Probability Gauge */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-20 bg-slate-800 h-2 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              prob >= 0.6 ? 'bg-rose-500 shadow-sm shadow-rose-500' : prob >= 0.35 ? 'bg-amber-500' : 'bg-emerald-500'
                            }`}
                            style={{ width: `${Math.min(100, prob * 100)}%` }}
                          ></div>
                        </div>
                        {getRiskBadge(c.churn_risk_label, prob)}
                      </div>
                    </td>

                    {/* Tenure */}
                    <td className="py-3 px-4 text-slate-300">
                      {c.tenure} {c.tenure === 1 ? 'mo' : 'mos'}
                    </td>

                    {/* Monthly Charges */}
                    <td className="py-3 px-4 text-slate-200 font-semibold">
                      ${c.monthly_charges?.toFixed(2)}
                    </td>

                    {/* Contract */}
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-[11px] ${
                        c.contract_type === 'Month-to-month'
                          ? 'bg-slate-800 text-rose-300 border border-rose-900/50'
                          : 'bg-slate-800 text-slate-300'
                      }`}>
                        {c.contract_type}
                      </span>
                    </td>

                    {/* Internet */}
                    <td className="py-3 px-4 text-slate-300">
                      {c.internet_service}
                    </td>

                    {/* Payment Method */}
                    <td className="py-3 px-4 text-slate-400 text-[11px] truncate max-w-[140px]">
                      {c.payment_method}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right space-x-1.5" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => onSelectCustomer(c.customer_id)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                        title="View Full Profile & Risk Drivers"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onSimulateCustomer(c)}
                        className="p-1.5 rounded-lg bg-emerald-950/60 hover:bg-emerald-900/80 text-emerald-300 border border-emerald-800/60 transition-colors"
                        title="Simulate Retention Strategy"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-900/50 flex items-center justify-between text-xs">
        <div className="text-slate-400">
          Page <span className="text-white font-semibold">{page}</span> of{' '}
          <span className="text-white font-semibold">{totalPages}</span> ({total.toLocaleString()} accounts)
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Previous</span>
          </button>

          <button
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            <span>Next</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
