import React, { useState, useEffect } from 'react';
import {
  X,
  Sparkles,
  Sliders,
  ArrowRight,
  TrendingDown,
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
  Zap,
} from 'lucide-react';
import api from '../services/api';

export default function ChurnSimulatorModal({ isOpen, onClose, initialCustomer }) {
  if (!isOpen) return null;

  // Form State
  const [formData, setFormData] = useState({
    gender: 'Female',
    senior_citizen: 0,
    partner: 'No',
    dependents: 'No',
    tenure: 3,
    phone_service: 'Yes',
    multiple_lines: 'No',
    internet_service: 'Fiber optic',
    online_security: 'No',
    online_backup: 'No',
    device_protection: 'No',
    tech_support: 'No',
    streaming_tv: 'No',
    streaming_movies: 'No',
    contract_type: 'Month-to-month',
    paperless_billing: 'Yes',
    payment_method: 'Electronic check',
    monthly_charges: 85.0,
  });

  const [baselineProb, setBaselineProb] = useState(0.85);
  const [simulatedResult, setSimulatedResult] = useState(null);
  const [isCalculating, setIsCalculating] = useState(false);

  // Initialize from initialCustomer if provided
  useEffect(() => {
    if (initialCustomer) {
      const data = {
        gender: initialCustomer.gender || 'Female',
        senior_citizen: initialCustomer.senior_citizen || 0,
        partner: initialCustomer.partner || 'No',
        dependents: initialCustomer.dependents || 'No',
        tenure: initialCustomer.tenure || 3,
        phone_service: initialCustomer.phone_service || 'Yes',
        multiple_lines: initialCustomer.multiple_lines || 'No',
        internet_service: initialCustomer.internet_service || 'Fiber optic',
        online_security: initialCustomer.online_security || 'No',
        online_backup: initialCustomer.online_backup || 'No',
        device_protection: initialCustomer.device_protection || 'No',
        tech_support: initialCustomer.tech_support || 'No',
        streaming_tv: initialCustomer.streaming_tv || 'No',
        streaming_movies: initialCustomer.streaming_movies || 'No',
        contract_type: initialCustomer.contract_type || 'Month-to-month',
        paperless_billing: initialCustomer.paperless_billing || 'Yes',
        payment_method: initialCustomer.payment_method || 'Electronic check',
        monthly_charges: initialCustomer.monthly_charges || 85.0,
      };
      setFormData(data);
      setBaselineProb(initialCustomer.churn_predicted_probability || 0.85);
      runPrediction(data);
    } else {
      runPrediction(formData);
    }
  }, [initialCustomer]);

  const runPrediction = async (payload) => {
    setIsCalculating(true);
    try {
      const res = await api.predictChurn(payload);
      setSimulatedResult(res);
    } catch (err) {
      console.error('Simulation error:', err);
    } finally {
      setIsCalculating(false);
    }
  };

  const handleChange = (field, value) => {
    const updated = { ...formData, [field]: value };
    setFormData(updated);
    runPrediction(updated);
  };

  const simProb = simulatedResult?.churn_predicted_probability ?? 0.5;
  const probDelta = Number(((simProb - baselineProb) * 100).toFixed(1));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="glass-card rounded-3xl border border-slate-700/80 max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6 sm:p-8 space-y-6 relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title */}
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 text-slate-950 shadow-lg shadow-emerald-500/20 font-bold">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight font-['Outfit'] flex items-center gap-2">
              Retention Strategy "What-If" Simulator
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30">
                Live ML Inference
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Adjust contract terms, pricing, and service offerings to evaluate their immediate impact on churn risk.
            </p>
          </div>
        </div>

        {/* Live Impact Comparison Banner */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-inner">
          {/* Baseline Risk */}
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Baseline Risk</span>
            <p className="text-2xl font-extrabold text-slate-300 font-['Outfit']">
              {Math.round(baselineProb * 100)}%
            </p>
            <span className="text-xs text-slate-400">Original Profile</span>
          </div>

          {/* Delta Arrow */}
          <div className="flex flex-col items-center justify-center py-2">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 font-medium">Model Delta</span>
              <ArrowRight className="w-4 h-4 text-emerald-400" />
            </div>
            <div className={`text-sm font-bold flex items-center gap-1 mt-1 ${probDelta <= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {probDelta <= 0 ? <TrendingDown className="w-4 h-4" /> : <TrendingUp className="w-4 h-4" />}
              <span>{Math.abs(probDelta)}% {probDelta <= 0 ? 'Risk Reduction' : 'Risk Increase'}</span>
            </div>
          </div>

          {/* Simulated Risk */}
          <div className="space-y-1 text-right md:text-left">
            <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider flex items-center justify-end md:justify-start gap-1">
              <Zap className="w-3.5 h-3.5" /> Simulated Churn Risk
            </span>
            <div className="flex items-baseline justify-end md:justify-start gap-2">
              <p className={`text-3xl font-extrabold font-['Outfit'] ${simProb >= 0.6 ? 'text-rose-400' : simProb >= 0.35 ? 'text-amber-400' : 'text-emerald-400'}`}>
                {Math.round(simProb * 100)}%
              </p>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${
                simulatedResult?.churn_risk_label === 'High'
                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                  : simulatedResult?.churn_risk_label === 'Medium'
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                  : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
              }`}>
                {simulatedResult?.churn_risk_label || 'Low'}
              </span>
            </div>
            <span className="text-xs text-slate-400">After Retention Offer</span>
          </div>
        </div>

        {/* Interactive Controls Form */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-900/40 p-6 rounded-2xl border border-slate-800">
          {/* Contract Plan */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              Contract Term Length
            </label>
            <div className="grid grid-cols-3 gap-2">
              {['Month-to-month', 'One year', 'Two year'].map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => handleChange('contract_type', term)}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all ${
                    formData.contract_type === term
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-sm shadow-emerald-500/20'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  {term}
                </button>
              ))}
            </div>
          </div>

          {/* Payment Method */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              Payment Method
            </label>
            <select
              value={formData.payment_method}
              onChange={(e) => handleChange('payment_method', e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500/50"
            >
              <option value="Electronic check">Electronic check (Highest Risk)</option>
              <option value="Mailed check">Mailed check</option>
              <option value="Bank transfer (automatic)">Bank transfer (automatic)</option>
              <option value="Credit card (automatic)">Credit card (automatic)</option>
            </select>
          </div>

          {/* Monthly Charges Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-slate-300 uppercase tracking-wider">Monthly Charges Discount</span>
              <span className="font-bold text-emerald-400">${formData.monthly_charges.toFixed(2)}/mo</span>
            </div>
            <input
              type="range"
              min="20"
              max="120"
              step="1"
              value={formData.monthly_charges}
              onChange={(e) => handleChange('monthly_charges', parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>$20 (Budget)</span>
              <span>$70 (Standard)</span>
              <span>$120 (Premium)</span>
            </div>
          </div>

          {/* Tenure Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-slate-300 uppercase tracking-wider">Simulated Tenure</span>
              <span className="font-bold text-white">{formData.tenure} Months</span>
            </div>
            <input
              type="range"
              min="1"
              max="72"
              step="1"
              value={formData.tenure}
              onChange={(e) => handleChange('tenure', parseInt(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>1 Month (New)</span>
              <span>36 Months</span>
              <span>72 Months (Loyal)</span>
            </div>
          </div>

          {/* Add-On Services Toggle Switches */}
          <div className="md:col-span-2 space-y-3 pt-2 border-t border-slate-800">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
              Incentive Add-on Bundles (Toggle to Offer)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Tech Support', field: 'tech_support' },
                { label: 'Online Security', field: 'online_security' },
                { label: 'Online Backup', field: 'online_backup' },
                { label: 'Device Protection', field: 'device_protection' },
              ].map((srv) => {
                const active = formData[srv.field] === 'Yes';
                return (
                  <button
                    key={srv.field}
                    type="button"
                    onClick={() => handleChange(srv.field, active ? 'No' : 'Yes')}
                    className={`p-3 rounded-xl border flex items-center justify-between text-xs transition-all ${
                      active
                        ? 'bg-emerald-950/40 text-emerald-300 border-emerald-700/60 shadow-sm shadow-emerald-500/10'
                        : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:bg-slate-800'
                    }`}
                  >
                    <span className="font-semibold">{srv.label}</span>
                    <span className={`h-2 w-2 rounded-full ${active ? 'bg-emerald-400' : 'bg-slate-600'}`}></span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Recommended Actions Feedback */}
        {simulatedResult?.recommended_retention_actions && (
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Dynamic Strategy Assessment
            </span>
            <ul className="text-xs text-slate-300 space-y-1">
              {simulatedResult.recommended_retention_actions.map((act, i) => (
                <li key={i} className="flex items-center gap-2">
                  <span className="h-1 w-1 rounded-full bg-emerald-400"></span>
                  <span>{act}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Modal Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
          >
            Close Simulator
          </button>
        </div>
      </div>
    </div>
  );
}
