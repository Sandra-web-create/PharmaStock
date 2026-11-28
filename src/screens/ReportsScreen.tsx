import React, { useState } from 'react';
import { ArrowLeft, Download } from 'lucide-react';
import {
  MONTHLY_REVENUE_SERIES,
  WEEKLY_REVENUE_SERIES,
} from '../data/pharmacyData';
import { formatFCFA, Medicine, SaleRecord, ScreenId, TransitionType } from '../types';

interface ReportsScreenProps {
  medicines: Medicine[];
  sales: SaleRecord[];
  onNavigate: (screen: ScreenId, transition: TransitionType) => void;
}

export const ReportsScreen: React.FC<ReportsScreenProps> = ({
  medicines,
  sales,
  onNavigate,
}) => {
  const [period, setPeriod] = useState<'week' | 'month'>('week');
  const [exported, setExported] = useState(false);

  const series = period === 'week' ? WEEKLY_REVENUE_SERIES : MONTHLY_REVENUE_SERIES;
  const maxRevenue = Math.max(...series.map((d) => d.revenue), 1);
  const totalPeriodRevenue = series.reduce((sum, d) => sum + d.revenue, 0);
  const totalPrescriptions = series.reduce((sum, d) => sum + d.prescriptions, 0);

  const categoryTotals = medicines.reduce<Record<string, number>>((acc, med) => {
    acc[med.category] = (acc[med.category] || 0) + med.stock * med.unitPrice;
    return acc;
  }, {});

  const sortedCategories = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);
  const maxCatValue = sortedCategories[0]?.[1] || 1;

  const handleExportCsv = () => {
    const header = 'Periode,ChiffreAffairesFCFA,Ordonnances\n';
    const rows = series.map((r) => `${r.day},${r.revenue},${r.prescriptions}`).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pharmastock-rapport-${period}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setExported(true);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <a
            href="#plus"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('plus', 'push_back');
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0D6E52] hover:underline mb-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Retour à Plus</span>
          </a>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F1C18]">
            Rapports et statistiques
          </h1>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="inline-flex items-center gap-1 p-1 bg-white border border-[#E2E8E5] rounded-xl">
            <button
              type="button"
              onClick={() => {
                setPeriod('week');
                setExported(false);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                period === 'week'
                  ? 'bg-[#0D6E52] text-white'
                  : 'text-[#5C6F67] hover:text-[#0F1C18]'
              }`}
            >
              Cette semaine
            </button>
            <button
              type="button"
              onClick={() => {
                setPeriod('month');
                setExported(false);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                period === 'month'
                  ? 'bg-[#0D6E52] text-white'
                  : 'text-[#5C6F67] hover:text-[#0F1C18]'
              }`}
            >
              Ce mois
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0F1C18] bg-white border border-[#D4DFDA] hover:border-[#0D6E52] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{exported ? 'CSV exporté' : 'Exporter CSV'}</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 bg-white border border-[#E2E8E5] rounded-2xl divide-y sm:divide-y-0 sm:divide-x divide-[#E2E8E5]">
        <div className="p-5">
          <p className="text-xs font-medium text-[#5C6F67] mb-1">
            Chiffre d’affaires ({period === 'week' ? '7 jours' : '30 jours'})
          </p>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#0F1C18]">
            {formatFCFA(totalPeriodRevenue)}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-[#5C6F67] mb-1">
            Ordonnances traitées
          </p>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#0F1C18]">
            {totalPrescriptions}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-[#5C6F67] mb-1">
            Panier moyen comptoir (aujourd’hui)
          </p>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#0D6E52]">
            {sales.length
              ? formatFCFA(sales.reduce((s, x) => s + x.total, 0) / sales.length)
              : '0 FCFA'}
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Revenue Bar Chart */}
        <section className="lg:col-span-7 bg-white border border-[#E2E8E5] rounded-2xl p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-[#0F1C18]">
              Évolution des encaissements
            </h2>
            <p className="text-xs text-[#5C6F67]">
              Montants TTC journaliers et hebdomadaires
            </p>
          </div>

          <div className="h-56 flex items-end justify-between gap-3 pt-4">
            {series.map((point) => {
              const heightPct = Math.max(8, Math.round((point.revenue / maxRevenue) * 100));
              return (
                <div
                  key={point.day}
                  className="flex-1 flex flex-col items-center justify-end h-full gap-2"
                >
                  <span className="text-[11px] font-mono tabular-nums text-[#4A5D55]">
                    {point.revenue >= 1000000
                      ? `${(point.revenue / 1000000).toFixed(1).replace('.', ',')}M`
                      : `${Math.round(point.revenue / 1000)}k`}
                  </span>
                  <div className="w-full max-w-[48px] bg-[#EAF4F0] rounded-t-lg h-full flex items-end overflow-hidden">
                    <div
                      className="w-full bg-[#0D6E52] rounded-t-lg transition-all duration-200"
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium text-[#5C6F67]">
                    {point.day}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Stock Valuation by Category */}
        <section className="lg:col-span-5 bg-white border border-[#E2E8E5] rounded-2xl p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-[#0F1C18]">
              Valorisation du stock par classe
            </h2>
            <p className="text-xs text-[#5C6F67]">
              Répartition de la valeur marchande actuelle
            </p>
          </div>

          <div className="space-y-3.5">
            {sortedCategories.map(([cat, value]) => {
              const pct = Math.round((value / maxCatValue) * 100);
              return (
                <div key={cat} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#0F1C18]">{cat}</span>
                    <span className="font-mono tabular-nums text-[#4A5D55]">
                      {formatFCFA(value)}
                    </span>
                  </div>
                  <div className="h-2 bg-[#F1F5F3] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#0D6E52] rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
