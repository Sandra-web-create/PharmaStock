import React, { useState } from 'react';
import { Check, Lock, TrendingUp } from 'lucide-react';
import {
  ForecastRecommendation,
  ScreenId,
  TransitionType,
  UserRole,
} from '../types';

interface AiPredictionsScreenProps {
  currentUserRole: UserRole;
  forecasts: ForecastRecommendation[];
  onApplyRecommendation: (forecastId: string) => void;
  onNavigate: (screen: ScreenId, transition: TransitionType) => void;
}

type HorizonDays = 7 | 14 | 30;

export const AiPredictionsScreen: React.FC<AiPredictionsScreenProps> = ({
  currentUserRole,
  forecasts,
  onApplyRecommendation,
  onNavigate,
}) => {
  const isStockManager = currentUserRole === 'Gestionnaire de stock';
  const [horizon, setHorizon] = useState<HorizonDays>(14);

  const getPredictedDemand = (item: ForecastRecommendation) => {
    if (horizon === 7) return item.predictedDemand7d;
    if (horizon === 14) return item.predictedDemand14d;
    return item.predictedDemand30d;
  };

  // Build SVG comparison bars across forecasted items
  const maxVal = Math.max(
    ...forecasts.map((f) => Math.max(f.currentStock, getPredictedDemand(f))),
    1
  );

  return (
    <div className="space-y-8">
      {/* Header & Horizon Switch */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#0D6E52] mb-1">
            Modèle saisonnier officinal · Mise à jour quotidienne
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F1C18]">
            Prévisions de demande IA
          </h1>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-white border border-[#E2E8E5] rounded-xl self-start">
          {([7, 14, 30] as const).map((days) => (
            <button
              key={days}
              type="button"
              onClick={() => setHorizon(days)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                horizon === days
                  ? 'bg-[#0D6E52] text-white'
                  : 'text-[#5C6F67] hover:text-[#0F1C18]'
              }`}
            >
              {days} jours
            </button>
          ))}
        </div>
      </div>

      {/* Forecast Chart Card */}
      <section className="bg-white border border-[#E2E8E5] rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[#0F1C18]">
              Stock actuel vs. demande prévue ({horizon} jours)
            </h2>
            <p className="text-xs text-[#5C6F67]">
              Comparaison des unités disponibles face au besoin estimé
            </p>
          </div>
          <div className="flex items-center gap-5 text-xs text-[#4A5D55]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-2.5 rounded-xs bg-[#CBD7D1] inline-block" />
              Stock actuel
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-2.5 rounded-xs bg-[#0D6E52] inline-block" />
              Demande prévue ({horizon}j)
            </span>
          </div>
        </div>

        <div className="space-y-4">
          {forecasts.map((item) => {
            const demand = getPredictedDemand(item);
            const stockPct = Math.round((item.currentStock / maxVal) * 100);
            const demandPct = Math.round((demand / maxVal) * 100);
            const gap = demand - item.currentStock;

            return (
              <div key={item.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="font-semibold text-[#0F1C18] truncate">
                    {item.medicineName}
                  </span>
                  <span className="font-mono tabular-nums text-[#5C6F67] shrink-0">
                    Stock {item.currentStock} / Besoin {demand}{' '}
                    {gap > 0 && (
                      <span className="text-[#B45309] font-semibold">
                        (−{gap})
                      </span>
                    )}
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="h-2 bg-[#F1F5F3] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#B9C9C2] rounded-full transition-all duration-200"
                      style={{ width: `${stockPct}%` }}
                    />
                  </div>
                  <div className="h-2 bg-[#F1F5F3] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#0D6E52] rounded-full transition-all duration-200"
                      style={{ width: `${demandPct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Actionable Restock Recommendations */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#0F1C18]">
            Recommandations de réapprovisionnement
          </h2>
          {isStockManager ? (
            <button
              type="button"
              onClick={() => onNavigate('gestion-stock', 'push')}
              className="text-xs font-medium text-[#0D6E52] hover:underline cursor-pointer"
            >
              Voir la file de réassort
            </button>
          ) : (
            <span className="inline-flex items-center gap-1 text-xs text-[#6B7F77]">
              <Lock className="w-3.5 h-3.5" />
              <span>Réassort réservé au gestionnaire de stock</span>
            </span>
          )}
        </div>

        <div className="space-y-3">
          {forecasts.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-[#E2E8E5] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <TrendingUp className="w-4 h-4 text-[#0D6E52] shrink-0" />
                  <h3 className="text-[15px] font-semibold text-[#0F1C18]">
                    {item.medicineName}
                  </h3>
                  <span className="text-xs text-[#5C6F67] font-mono tabular-nums">
                    · Fiabilité {item.confidence}%
                  </span>
                </div>
                <p className="text-xs text-[#5C6F67]">
                  {item.driver} · Priorité{' '}
                  <span
                    className={
                      item.urgency === 'Haute'
                        ? 'text-[#B91C1C] font-semibold'
                        : item.urgency === 'Modérée'
                        ? 'text-[#B45309] font-semibold'
                        : 'text-[#15803D] font-semibold'
                    }
                  >
                    {item.urgency}
                  </span>
                </p>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                <div className="text-left sm:text-right">
                  <span className="block text-xs text-[#5C6F67]">Suggestion</span>
                  <span className="text-sm font-bold font-mono tabular-nums text-[#0F1C18]">
                    +{item.recommendedOrderQty} boîtes
                  </span>
                </div>

                {item.applied ? (
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#15803D] bg-[#ECFDF3] border border-[#BBF7D0] rounded-xl whitespace-nowrap">
                    <Check className="w-3.5 h-3.5" />
                    <span>Ajouté au réassort</span>
                  </span>
                ) : isStockManager ? (
                  <button
                    type="button"
                    onClick={() => onApplyRecommendation(item.id)}
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#0D6E52] hover:bg-[#09553F] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Appliquer
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-[#6B7F77] bg-[#F4F6F5] border border-[#E2E8E5] rounded-xl whitespace-nowrap">
                    <Lock className="w-3 h-3" />
                    <span>Gestionnaire requis</span>
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
