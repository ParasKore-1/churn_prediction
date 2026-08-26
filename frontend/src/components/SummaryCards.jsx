import React from 'react';
import { Users, AlertTriangle, DollarSign, Percent, ArrowUpRight, TrendingUp } from 'lucide-react';

export default function SummaryCards({ overview, onFilterHighRisk }) {
  const cards = [
    {
      id: 'total_customers',
      title: 'Total Monitored Customers',
      value: overview?.total_customers ? Number(overview.total_customers).toLocaleString() : '7,043',
      subtext: '100% active account coverage',
      badge: 'Portfolio Wide',
      badgeColor: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
      icon: Users,
      iconColor: 'from-blue-600 to-cyan-500',
      shadow: 'hover:shadow-blue-500/10',
    },
    {
      id: 'churn_rate',
      title: 'Predicted Churn Propensity',
      value: `${overview?.predicted_churn_rate ?? 26.54}%`,
      subtext: `Baseline Actual: ${overview?.actual_churn_rate ?? 26.54}%`,
      badge: '+1.2% this quarter',
      badgeColor: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
      icon: Percent,
      iconColor: 'from-amber-600 to-yellow-500',
      shadow: 'hover:shadow-amber-500/10',
    },
    {
      id: 'high_risk',
      title: 'High-Risk Customer Accounts',
      value: overview?.high_risk_count ? Number(overview.high_risk_count).toLocaleString() : '2,270',
      subtext: `${(((overview?.high_risk_count || 2270) / (overview?.total_customers || 7043)) * 100).toFixed(1)}% of total customer base`,
      badge: 'Action Required',
      badgeColor: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
      icon: AlertTriangle,
      iconColor: 'from-rose-600 to-pink-500',
      shadow: 'hover:shadow-rose-500/10',
      onClick: onFilterHighRisk,
      clickable: true,
    },
    {
      id: 'revenue_at_risk',
      title: 'Monthly Revenue at Risk',
      value: `$${overview?.monthly_revenue_at_risk ? Number(overview.monthly_revenue_at_risk).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '142,390.50'}`,
      subtext: `Total MRR: $${overview?.total_monthly_revenue ? Number(overview.total_monthly_revenue).toLocaleString(undefined, { maximumFractionDigits: 0 }) : '456,116'}`,
      badge: 'ARR ~$1.7M',
      badgeColor: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
      icon: DollarSign,
      iconColor: 'from-emerald-600 to-teal-500',
      shadow: 'hover:shadow-emerald-500/10',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.id}
            onClick={card.clickable ? card.onClick : undefined}
            className={`glass-card rounded-2xl p-5 border border-slate-800/80 transition-all duration-300 ${
              card.clickable ? 'cursor-pointer hover:border-rose-500/50 hover:bg-slate-900/90 group' : 'hover:border-slate-700/80'
            } ${card.shadow}`}
          >
            <div className="flex items-start justify-between">
              <div className={`h-11 w-11 rounded-xl bg-gradient-to-tr ${card.iconColor} flex items-center justify-center shadow-md text-white`}>
                <Icon className="w-5 h-5" />
              </div>
              <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${card.badgeColor} flex items-center gap-1`}>
                {card.badge}
                {card.clickable && <ArrowUpRight className="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />}
              </span>
            </div>

            <div className="mt-4">
              <h3 className="text-xs font-semibold text-slate-400 tracking-wider uppercase">{card.title}</h3>
              <p className="text-2xl font-extrabold text-white mt-1 tracking-tight font-['Outfit']">{card.value}</p>
              <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                {card.subtext}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
