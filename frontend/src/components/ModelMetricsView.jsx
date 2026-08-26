import React from 'react';
import {
  Cpu,
  CheckCircle2,
  Database,
  BarChart2,
  Award,
  Layers,
  HelpCircle,
  Code2,
} from 'lucide-react';

export default function ModelMetricsView({ metrics, churnSummary }) {
  const models = metrics?.models || {
    logistic_regression: {
      model_name: 'Logistic Regression (Balanced)',
      accuracy: 0.7381,
      precision: 0.5043,
      recall: 0.7834,
      f1_score: 0.6136,
      roc_auc: 0.8417,
      confusion_matrix: { true_negative: 757, false_positive: 278, false_negative: 81, true_positive: 293 },
    },
    logistic_regression_smote: {
      model_name: 'Logistic Regression (SMOTE)',
      accuracy: 0.7395,
      precision: 0.5059,
      recall: 0.7968,
      f1_score: 0.6189,
      roc_auc: 0.8401,
      confusion_matrix: { true_negative: 744, false_positive: 291, false_negative: 76, true_positive: 298 },
    },
    xgboost: {
      model_name: 'XGBoost Classifier (Production Model)',
      accuracy: 0.7523,
      precision: 0.5218,
      recall: 0.7995,
      f1_score: 0.6315,
      roc_auc: 0.8448,
      confusion_matrix: { true_negative: 761, false_positive: 274, false_negative: 75, true_positive: 299 },
    },
  };

  const modelList = [
    models.logistic_regression,
    models.logistic_regression_smote,
    models.xgboost,
  ].filter(Boolean);

  const bestXGB = models.xgboost;
  const cm = bestXGB?.confusion_matrix || { true_negative: 761, false_positive: 274, false_negative: 75, true_positive: 299 };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Overview Banner */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-800/80 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
              <Award className="w-4 h-4" /> Best Performing Model Selected
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-['Outfit']">
              XGBoost Classifier with scale_pos_weight
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Trained on 7,043 IBM Telco customer accounts with 30 one-hot encoded and standardized features.
              Selected for highest <strong className="text-white">ROC-AUC (0.8448)</strong> and superior <strong className="text-emerald-400">Recall (79.95%)</strong> in capturing true customer churners.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 shrink-0">
            <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-2xl text-center">
              <span className="text-[11px] text-slate-400 font-bold uppercase">ROC-AUC Score</span>
              <p className="text-2xl font-extrabold text-white font-['Outfit'] mt-0.5">0.8448</p>
              <span className="text-[10px] text-emerald-400 font-medium">Top Discrimination</span>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-2xl text-center">
              <span className="text-[11px] text-slate-400 font-bold uppercase">Churn Recall</span>
              <p className="text-2xl font-extrabold text-emerald-400 font-['Outfit'] mt-0.5">79.95%</p>
              <span className="text-[10px] text-emerald-300 font-medium">Captures 4 of 5 Churners</span>
            </div>
          </div>
        </div>
      </div>

      {/* Model Benchmark Comparison Table */}
      <div className="glass-card rounded-2xl border border-slate-800/80 overflow-hidden">
        <div className="p-6 border-b border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
              <BarChart2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">Model Benchmark Comparison</h3>
              <p className="text-xs text-slate-400">Test-set evaluation across baseline Logistic Regression, SMOTE, and XGBoost</p>
            </div>
          </div>
          <span className="text-xs text-slate-400 font-medium">20% Holdout Test Set (N = 1,409)</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/80 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
              <tr>
                <th className="py-4 px-6">Model Architecture</th>
                <th className="py-4 px-6">Accuracy</th>
                <th className="py-4 px-6">Precision</th>
                <th className="py-4 px-6">Recall (Sensitivity)</th>
                <th className="py-4 px-6">F1-Score</th>
                <th className="py-4 px-6">ROC-AUC</th>
                <th className="py-4 px-6 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              {modelList.map((m, idx) => {
                const isXGB = m.model_name.includes('XGBoost');
                return (
                  <tr key={idx} className={isXGB ? 'bg-emerald-950/20 font-semibold' : 'hover:bg-slate-900/50'}>
                    <td className="py-4 px-6 text-white flex items-center gap-2">
                      {isXGB && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                      <span>{m.model_name}</span>
                    </td>
                    <td className="py-4 px-6 text-slate-300">{(m.accuracy * 100).toFixed(2)}%</td>
                    <td className="py-4 px-6 text-slate-300">{(m.precision * 100).toFixed(2)}%</td>
                    <td className="py-4 px-6 text-emerald-400 font-bold">{(m.recall * 100).toFixed(2)}%</td>
                    <td className="py-4 px-6 text-slate-300">{m.f1_score.toFixed(4)}</td>
                    <td className="py-4 px-6 text-white font-bold">{m.roc_auc.toFixed(4)}</td>
                    <td className="py-4 px-6 text-right">
                      {isXGB ? (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                          Production Model
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-medium bg-slate-800 text-slate-400">
                          Baseline
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Grid: Confusion Matrix & Domain Knowledge */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Confusion Matrix Visual */}
        <div className="glass-card rounded-2xl p-6 border border-slate-800/80 space-y-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-white text-sm">XGBoost Test Confusion Matrix</h3>
              <p className="text-xs text-slate-400">Classification outcomes on 1,409 holdout customer records</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 text-center">
              <span className="text-[11px] font-bold text-emerald-400 uppercase">True Negatives (TN)</span>
              <p className="text-2xl font-extrabold text-white mt-1">{cm.true_negative}</p>
              <span className="text-[10px] text-slate-400">Retained correctly predicted</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 text-center">
              <span className="text-[11px] font-bold text-amber-400 uppercase">False Positives (FP)</span>
              <p className="text-2xl font-extrabold text-amber-300 mt-1">{cm.false_positive}</p>
              <span className="text-[10px] text-slate-400">Safe customers sent retention offer</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 text-center">
              <span className="text-[11px] font-bold text-rose-400 uppercase">False Negatives (FN)</span>
              <p className="text-2xl font-extrabold text-rose-400 mt-1">{cm.false_negative}</p>
              <span className="text-[10px] text-rose-300">Missed churners (Minimizing this is key!)</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 text-center">
              <span className="text-[11px] font-bold text-emerald-400 uppercase">True Positives (TP)</span>
              <p className="text-2xl font-extrabold text-emerald-300 mt-1">{cm.true_positive}</p>
              <span className="text-[10px] text-slate-400">Successfully caught at-risk accounts</span>
            </div>
          </div>
        </div>

        {/* Why Precision vs Recall in Churn */}
        <div className="glass-card rounded-2xl p-6 border border-slate-800/80 space-y-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-teal-500/10 text-teal-400">
              <HelpCircle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-white text-sm">Why Recall Matters More in Churn</h3>
              <p className="text-xs text-slate-400">Asymmetric cost of business errors</p>
            </div>
          </div>

          <div className="space-y-3 text-xs text-slate-300">
            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1">
              <strong className="text-rose-300 block">False Negative Cost (Lost Customer): ~$600–$1,200 LTV</strong>
              <p className="text-slate-400 text-[11px]">
                If a churner is missed, the company loses entire future customer lifetime value + acquisition cost.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1">
              <strong className="text-amber-300 block">False Positive Cost (Unnecessary Offer): ~$15–$30</strong>
              <p className="text-slate-400 text-[11px]">
                If a loyal customer receives a 15% discount email, they are pleasantly surprised and loyalty is reinforced.
              </p>
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed">
              Therefore, our model is tuned via <code className="text-emerald-400 bg-slate-900 px-1 py-0.5 rounded">scale_pos_weight=2.77</code> to optimize for high recall (79.95%) over precision.
            </p>
          </div>
        </div>
      </div>

      {/* SQL Window Function Code Deep Dive */}
      <div className="glass-card rounded-2xl p-6 border border-slate-800/80 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
              <Code2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">Analytical SQL Query (Window Functions)</h3>
              <p className="text-xs text-slate-400">Demonstrating AVG() OVER (PARTITION BY contract_type) benchmark comparison</p>
            </div>
          </div>
          <span className="text-xs font-mono text-emerald-400 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
            PostgreSQL / SQLite 3.49
          </span>
        </div>

        {/* Code Block */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/90 font-mono text-xs text-slate-300 overflow-x-auto leading-relaxed">
          <pre className="text-emerald-400">
{`WITH customer_segments AS (
    SELECT
        contract_type,
        payment_method,
        CASE
            WHEN tenure <= 12 THEN '0-12m'
            WHEN tenure <= 24 THEN '12-24m'
            ELSE '24m+'
        END AS tenure_bucket,
        churn_predicted_probability
    FROM customers
)
SELECT
    contract_type,
    payment_method,
    tenure_bucket,
    COUNT(*) AS total_customers,
    SUM(CASE WHEN churn_predicted_probability >= 0.5 THEN 1 ELSE 0 END) AS predicted_churners,
    ROUND(AVG(churn_predicted_probability) * 100, 2) AS avg_churn_rate,
    -- WINDOW FUNCTION: computes the overall average churn rate across each contract type
    ROUND(AVG(churn_predicted_probability) OVER (PARTITION BY contract_type) * 100, 2) AS contract_avg_churn_rate
FROM customer_segments
GROUP BY contract_type, payment_method, tenure_bucket
ORDER BY contract_type, avg_churn_rate DESC;`}
          </pre>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-400 flex items-start gap-3">
          <Database className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-white block">How the window function works:</strong>
            <p className="mt-0.5">
              While <code className="text-emerald-300">GROUP BY contract_type, payment_method, tenure_bucket</code> collapses rows into fine-grained segments, the <code className="text-emerald-300">AVG(...) OVER (PARTITION BY contract_type)</code> window function computes the aggregate across all payment methods within that contract plan without requiring a subquery join.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
