import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Lock,
  PackagePlus,
  Pill,
  ShoppingBag,
} from 'lucide-react';
import {
  formatFCFA,
  Medicine,
  SaleRecord,
  ScreenId,
  TransitionType,
  UserRole,
} from '../types';

interface HomeScreenProps {
  pharmacyName: string;
  currentUserName: string;
  currentUserRole: UserRole;
  medicines: Medicine[];
  sales: SaleRecord[];
  restockPendingCount: number;
  onNavigate: (screen: ScreenId, transition: TransitionType) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  pharmacyName,
  currentUserName,
  currentUserRole,
  medicines,
  sales,
  restockPendingCount,
  onNavigate,
}) => {
  const isStockManager = currentUserRole === 'Gestionnaire de stock';
  const lowStockItems = medicines.filter((m) => m.stock <= m.minThreshold);
  const todayRevenue = sales.reduce((sum, s) => sum + s.total, 0);
  const prescriptionsCount = sales.filter((s) => s.type === 'Ordonnance').length;
  const totalBoxes = medicines.reduce((sum, m) => sum + m.stock, 0);

  return (
    <div className="space-y-8">
      {/* Greeting & Quick Summary */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-sm text-[#5C6F67] mb-1">
            {pharmacyName}
          </p>
          <h1
            className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F1C18]"
            style={{ textWrap: 'balance' }}
          >
            Bonjour, {currentUserName}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('ia-predictions', 'none')}
          className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2.5 text-sm font-medium text-[#0D6E52] bg-[#EAF4F0] hover:bg-[#DCEEE7] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>Voir les prévisions saisonnières</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>

      {/* Primary Quick Actions (Exact XPath triggers for navigation spec) */}
      <section aria-label="Actions rapides">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => onNavigate('medicaments-simplifie', 'push')}
            className="flex items-center justify-between gap-4 p-5 bg-white border border-[#E2E8E5] hover:border-[#0D6E52] rounded-2xl text-left transition-colors min-h-[72px] cursor-pointer group"
          >
            <div className="flex items-center gap-3.5">
              <span className="w-11 h-11 rounded-xl bg-[#EAF4F0] text-[#0D6E52] flex items-center justify-center shrink-0">
                <Pill className="w-5 h-5" />
              </span>
              <div>
                <span className="block text-base font-semibold text-[#0F1C18] whitespace-nowrap">
                  Catalogue
                </span>
                <span className="block text-xs text-[#5C6F67]">
                  {medicines.length} références suivies
                </span>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#6B7F77] group-hover:text-[#0D6E52] shrink-0 transition-colors" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('ventes', 'push')}
            className="flex items-center justify-between gap-4 p-5 bg-[#0D6E52] hover:bg-[#09553F] text-white rounded-2xl text-left transition-colors min-h-[72px] cursor-pointer group"
          >
            <div className="flex items-center gap-3.5">
              <span className="w-11 h-11 rounded-xl bg-white/15 text-white flex items-center justify-center shrink-0">
                <ShoppingBag className="w-5 h-5" />
              </span>
              <div>
                <span className="block text-base font-semibold whitespace-nowrap">
                  {'  Vente'}
                </span>
                <span className="block text-xs text-white/80">
                  Nouvelle délivrance comptoir
                </span>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-white/80 group-hover:translate-x-0.5 shrink-0 transition-transform" />
          </button>

          <button
            type="button"
            disabled={!isStockManager}
            onClick={() => isStockManager && onNavigate('gestion-stock', 'push')}
            className={`flex items-center justify-between gap-4 p-5 rounded-2xl text-left transition-colors min-h-[72px] group ${
              isStockManager
                ? 'bg-white border border-[#E2E8E5] hover:border-[#0D6E52] cursor-pointer'
                : 'bg-[#F9FBFA] border border-[#E2E8E5] opacity-75 cursor-not-allowed'
            }`}
          >
            <div className="flex items-center gap-3.5">
              <span
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                  isStockManager
                    ? 'bg-[#FEF3C7] text-[#B45309]'
                    : 'bg-[#EFF3F1] text-[#6B7F77]'
                }`}
              >
                {isStockManager ? (
                  <PackagePlus className="w-5 h-5" />
                ) : (
                  <Lock className="w-5 h-5" />
                )}
              </span>
              <div>
                <span className="block text-base font-semibold text-[#0F1C18] whitespace-nowrap">
                  Réassort
                </span>
                <span className="block text-xs text-[#5C6F67]">
                  {isStockManager
                    ? `${restockPendingCount} lignes à commander`
                    : 'Réservé au gestionnaire de stock'}
                </span>
              </div>
            </div>
            {isStockManager && (
              <ArrowRight className="w-4 h-4 text-[#6B7F77] group-hover:text-[#0D6E52] shrink-0 transition-colors" />
            )}
          </button>
        </div>
      </section>

      {/* 4-column Key Pharmacy Metrics */}
      <section aria-label="Indicateurs du jour">
        <div className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-[#E2E8E5] rounded-2xl divide-y lg:divide-y-0 lg:divide-x divide-[#E2E8E5]">
          <div className="p-5">
            <p className="text-xs font-medium text-[#5C6F67] mb-1">Chiffre du jour</p>
            <p className="text-2xl font-bold text-[#0F1C18] font-mono tabular-nums">
              {formatFCFA(todayRevenue)}
            </p>
            <p className="text-xs text-[#15803D] mt-1">
              {sales.length} passages caisse
            </p>
          </div>
          <div className="p-5 border-l border-[#E2E8E5] lg:border-l-0">
            <p className="text-xs font-medium text-[#5C6F67] mb-1">Ordonnances servies</p>
            <p className="text-2xl font-bold text-[#0F1C18] font-mono tabular-nums">
              {prescriptionsCount}
            </p>
            <p className="text-xs text-[#5C6F67] mt-1">Tiers payant vérifié</p>
          </div>
          <div className="p-5">
            <p className="text-xs font-medium text-[#5C6F67] mb-1">Alertes stock bas</p>
            <p className="text-2xl font-bold text-[#B45309] font-mono tabular-nums">
              {lowStockItems.length}
            </p>
            <p className="text-xs text-[#5C6F67] mt-1">Sous seuil minimal</p>
          </div>
          <div className="p-5 border-l border-[#E2E8E5] lg:border-l-0">
            <p className="text-xs font-medium text-[#5C6F67] mb-1">Unités en rayon</p>
            <p className="text-2xl font-bold text-[#0F1C18] font-mono tabular-nums">
              {totalBoxes}
            </p>
            <p className="text-xs text-[#5C6F67] mt-1">Boîtes disponibles</p>
          </div>
        </div>
      </section>

      {/* Priority Alerts & Recent Sales Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Priority Alerts */}
        <section className="bg-white border border-[#E2E8E5] rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E8E5] flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#0F1C18]">
              Alertes prioritaires
            </h2>
            {isStockManager && (
              <button
                type="button"
                onClick={() => onNavigate('gestion-stock', 'push')}
                className="text-xs font-medium text-[#0D6E52] hover:underline cursor-pointer whitespace-nowrap"
              >
                Tout traiter
              </button>
            )}
          </div>

          {lowStockItems.length === 0 ? (
            <div className="p-6 text-sm text-[#5C6F67]">
              Aucune référence sous le seuil critique pour le moment.
            </div>
          ) : (
            <ul className="divide-y divide-[#EFF3F1]">
              {lowStockItems.map((item) => {
                const isCritical = item.stock <= Math.floor(item.minThreshold * 0.45);
                return (
                  <li
                    key={item.id}
                    className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-[#F9FBFA] transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <AlertTriangle
                          className={`w-4 h-4 shrink-0 ${
                            isCritical ? 'text-[#B91C1C]' : 'text-[#B45309]'
                          }`}
                        />
                        <p className="text-sm font-semibold text-[#0F1C18] truncate">
                          {item.name}
                        </p>
                      </div>
                      <p className="text-xs text-[#5C6F67] mt-0.5 pl-6">
                        {item.aisle} · Seuil min : {item.minThreshold} ·{' '}
                        <span className={isCritical ? 'text-[#B91C1C] font-medium' : 'text-[#B45309] font-medium'}>
                          {isCritical ? 'Critique' : 'Stock faible'}
                        </span>
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-sm font-semibold font-mono tabular-nums text-[#0F1C18]">
                        {item.stock} btes
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Recent Sales */}
        <section className="bg-white border border-[#E2E8E5] rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E8E5] flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#0F1C18]">
              Dernières ventes comptoir
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('ventes', 'push')}
              className="text-xs font-medium text-[#0D6E52] hover:underline cursor-pointer whitespace-nowrap"
            >
              Ouvrir la caisse
            </button>
          </div>
          <ul className="divide-y divide-[#EFF3F1]">
            {sales.slice(0, 5).map((sale) => (
              <li
                key={sale.id}
                className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-[#F9FBFA] transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0F1C18] truncate">
                    {sale.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                  </p>
                  <p className="text-xs text-[#5C6F67] mt-0.5">
                    {sale.time} · {sale.type} · {sale.paymentMethod}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-sm font-semibold font-mono tabular-nums text-[#0F1C18]">
                    {formatFCFA(sale.total)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
};
