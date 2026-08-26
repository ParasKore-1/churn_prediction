import React from 'react';
import {
  X,
  ShieldAlert,
  ShieldCheck,
  Zap,
  DollarSign,
  Calendar,
  CreditCard,
  Wifi,
  Sparkles,
  TrendingUp,
  TrendingDown,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

export default function CustomerDetailModal({
  customer,
  isOpen,
  onClose,
  onOpenSimulatorWithCustomer,
}) {
  if (!isOpen || !customer) return null;

  const prob = customer.churn_predicted_probability ?? 0.0;
  const isHigh = customer.churn_risk_label === 'High' || prob >= 0.6;
  const isMed = customer.churn_risk_label === 'Medium' || (prob >= 0.35 && prob < 0.6);

  const getGaugeColor = () => {
    if (isHigh) return 'text-rose-500 stroke-rose-500';
    if (isMed) return 'text-amber-500 stroke-amber-500';
    return 'text-emerald-500 stroke-emerald-500';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="glass-card rounded-3xl border border-slate-700/80 max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6 sm:p-8 space-y-6 relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-slate-800">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-extrabold text-white font-mono tracking-tight">
                {customer.customer_id}
              </h2>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold border ${
                  isHigh
                    ? 'bg-rose-500/20 text-rose-300 border-rose-500/30 shadow-sm shadow-rose-500/20'
                    : isMed
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                    : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                }`}
              >
                {customer.churn_risk_label} Churn Risk
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Customer Profile: {customer.gender} • {customer.senior_citizen ? 'Senior Citizen' : 'Non-Senior'} • Partner: {customer.partner} • Dependents: {customer.dependents}
            </p>
          </div>

          {/* Probability Score Badge */}
          <div className="flex items-center gap-4 bg-slate-900/90 p-3.5 px-5 rounded-2xl border border-slate-800">
            <div className="text-right">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Churn Probability</span>
              <p className={`text-2xl font-extrabold font-['Outfit'] ${isHigh ? 'text-rose-400' : isMed ? 'text-amber-400' : 'text-emerald-400'}`}>
                {Math.round(prob * 100)}%
              </p>
            </div>
            <div className="relative h-12 w-12 flex items-center justify-center">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-slate-800 stroke-current"
                  strokeWidth="3.5"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className={`${getGaugeColor()} transition-all duration-500`}
                  strokeDasharray={`${Math.round(prob * 100)}, 100`}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <Zap className={`w-4 h-4 absolute ${isHigh ? 'text-rose-400' : 'text-emerald-400'}`} />
            </div>
          </div>
        </div>

        {/* Subscription & Billing Attributes */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-slate-900/70 p-3.5 rounded-2xl border border-slate-800">
            <span className="text-[11px] text-slate-400 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-slate-400" /> Tenure
            </span>
            <p className="text-base font-bold text-white mt-0.5">{customer.tenure} Months</p>
          </div>

          <div className="bg-slate-900/70 p-3.5 rounded-2xl border border-slate-800">
            <span className="text-[11px] text-slate-400 flex items-center gap-1">
              <DollarSign className="w-3.5 h-3.5 text-emerald-400" /> Monthly Bill
            </span>
            <p className="text-base font-bold text-white mt-0.5">${customer.monthly_charges?.toFixed(2)}</p>
          </div>

          <div className="bg-slate-900/70 p-3.5 rounded-2xl border border-slate-800">
            <span className="text-[11px] text-slate-400 flex items-center gap-1">
              <CreditCard className="w-3.5 h-3.5 text-blue-400" /> Contract
            </span>
            <p className="text-sm font-bold text-white mt-0.5 truncate">{customer.contract_type}</p>
          </div>

          <div className="bg-slate-900/70 p-3.5 rounded-2xl border border-slate-800">
            <span className="text-[11px] text-slate-400 flex items-center gap-1">
              <Wifi className="w-3.5 h-3.5 text-amber-400" /> Internet
            </span>
            <p className="text-sm font-bold text-white mt-0.5">{customer.internet_service}</p>
          </div>
        </div>

        {/* Services Matrix */}
        <div className="bg-slate-900/40 p-4 rounded-2xl border border-slate-800 space-y-2">
          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Subscribed Add-On Services</h4>
          <div className="flex flex-wrap gap-2 pt-1">
            {[
              { name: 'Phone Service', val: customer.phone_service },
              { name: 'Multiple Lines', val: customer.multiple_lines },
              { name: 'Online Security', val: customer.online_security },
              { name: 'Online Backup', val: customer.online_backup },
              { name: 'Device Protection', val: customer.device_protection },
              { name: 'Tech Support', val: customer.tech_support },
              { name: 'Streaming TV', val: customer.streaming_tv },
              { name: 'Streaming Movies', val: customer.streaming_movies },
              { name: 'Paperless Billing', val: customer.paperless_billing },
            ].map((srv, idx) => {
              const isEnabled = srv.val === 'Yes';
              return (
                <span
                  key={idx}
                  className={`text-[11px] px-2.5 py-1 rounded-lg border flex items-center gap-1.5 ${
                    isEnabled
                      ? 'bg-emerald-950/40 text-emerald-300 border-emerald-800/40'
                      : 'bg-slate-900 text-slate-500 border-slate-800'
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${isEnabled ? 'bg-emerald-400' : 'bg-slate-600'}`}></span>
                  {srv.name}: <strong className="font-semibold text-slate-300">{srv.val}</strong>
                </span>
              );
            })}
          </div>
        </div>

        {/* Why At Risk (Individual Risk Factors) */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400" />
            Top Individual Churn Drivers & Behavioral Flags
          </h4>
          <div className="space-y-2">
            {customer.top_risk_factors && customer.top_risk_factors.length > 0 ? (
              customer.top_risk_factors.map((factor, idx) => {
                const isInc = factor.direction === 'Increases Risk';
                return (
                  <div
                    key={idx}
                    className={`p-3 rounded-xl border flex items-start gap-3 text-xs ${
                      isInc
                        ? 'bg-rose-950/20 border-rose-900/40 text-rose-200'
                        : 'bg-emerald-950/20 border-emerald-900/40 text-emerald-200'
                    }`}
                  >
                    {isInc ? (
                      <TrendingUp className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    ) : (
                      <TrendingDown className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p className="font-bold">{factor.factor}</p>
                      <p className="text-slate-300 mt-0.5 text-[11px]">{factor.description}</p>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-slate-400">No active high-risk warning flags detected for this account.</p>
            )}
          </div>
        </div>

        {/* AI Retention Recommendations */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-950/40 to-teal-950/30 border border-emerald-800/40 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-emerald-300 uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              Recommended Retention Actions (AI Agent Playbook)
            </h4>
          </div>
          <ul className="space-y-2 text-xs text-slate-300">
            {customer.retention_recommendations && customer.retention_recommendations.length > 0 ? (
              customer.retention_recommendations.map((rec, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{rec}</span>
                </li>
              ))
            ) : (
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Account in healthy state. Maintain quarterly relationship check-ins.</span>
              </li>
            )}
          </ul>
        </div>

        {/* Actions Footer */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
          >
            Close Dossier
          </button>

          <button
            onClick={() => {
              onClose();
              onOpenSimulatorWithCustomer(customer);
            }}
            className="flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 shadow-lg shadow-emerald-500/20 transition-all active:scale-95"
          >
            <Sparkles className="w-4 h-4" />
            <span>Test Retention Offer in Simulator</span>
          </button>
        </div>
      </div>
    </div>
  );
}
