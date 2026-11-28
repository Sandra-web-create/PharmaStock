import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Mail,
  Phone,
  Search,
  X,
} from 'lucide-react';
import { ScreenId, Supplier, TransitionType } from '../types';

interface SuppliersScreenProps {
  suppliers: Supplier[];
  onNavigate: (screen: ScreenId, transition: TransitionType) => void;
  onPlaceSupplierOrder: (supplierId: string) => void;
}

export const SuppliersScreen: React.FC<SuppliersScreenProps> = ({
  suppliers,
  onNavigate,
  onPlaceSupplierOrder,
}) => {
  const [query, setQuery] = useState('');
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [orderNote, setOrderNote] = useState('');
  const [confirmedId, setConfirmedId] = useState<string | null>(null);

  const filtered = suppliers.filter(
    (s) =>
      s.name.toLowerCase().includes(query.toLowerCase()) ||
      s.specialty.toLowerCase().includes(query.toLowerCase())
  );

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSupplier) return;
    onPlaceSupplierOrder(selectedSupplier.id);
    setConfirmedId(selectedSupplier.id);
    setSelectedSupplier(null);
    setOrderNote('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => onNavigate('plus', 'push_back')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0D6E52] hover:underline mb-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Retour à Plus</span>
          </button>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F1C18]">
            Fournisseurs & Répartiteurs
          </h1>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#6B7F77] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un fournisseur..."
            className="w-full h-10 pl-10 pr-4 text-sm bg-white border border-[#E2E8E5] rounded-xl focus:outline-none focus:border-[#0D6E52]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((sup) => (
          <div
            key={sup.id}
            className="bg-white border border-[#E2E8E5] rounded-2xl p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-[#0F1C18]">
                    {sup.name}
                  </h2>
                  <p className="text-xs text-[#5C6F67]">{sup.specialty}</p>
                </div>
                <span className="text-xs font-mono tabular-nums font-semibold text-[#0D6E52] shrink-0">
                  Fiabilité {sup.reliability}%
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#4A5D55] pt-1">
                <span>Délai moyen : {sup.leadTimeHours}h</span>
                <span aria-hidden="true">·</span>
                <span>{sup.activeOrders} commande(s) active(s)</span>
                <span aria-hidden="true">·</span>
                <span>Dernière livraison : {sup.lastDelivery}</span>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-[#5C6F67]">
                <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                  <Phone className="w-3.5 h-3.5" />
                  {sup.phone}
                </span>
                <span className="inline-flex items-center gap-1.5 truncate">
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  {sup.email}
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-[#EFF3F1] flex items-center justify-between gap-3">
              {confirmedId === sup.id ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#15803D]">
                  <Check className="w-3.5 h-3.5" />
                  Bon de commande transmis
                </span>
              ) : (
                <span className="text-xs text-[#6B7F77]">Portail EDI connecté</span>
              )}

              <button
                type="button"
                onClick={() => setSelectedSupplier(sup)}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0D6E52] hover:bg-[#09553F] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
              >
                Passer commande
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Order Modal */}
      {selectedSupplier && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-white border border-[#E2E8E5] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#0F1C18]">
                Commande · {selectedSupplier.name}
              </h2>
              <button
                type="button"
                aria-label="Fermer"
                onClick={() => setSelectedSupplier(null)}
                className="w-9 h-9 flex items-center justify-center rounded-lg text-[#5C6F67] hover:bg-[#F1F5F3] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmOrder} className="space-y-4">
              <p className="text-sm text-[#5C6F67]">
                Délai de livraison estimé :{' '}
                <strong className="text-[#0F1C18]">{selectedSupplier.leadTimeHours} heures</strong>.
              </p>
              <div>
                <label className="block text-xs font-medium text-[#4A5D55] mb-1">
                  Références ou note de réassort
                </label>
                <textarea
                  rows={3}
                  value={orderNote}
                  onChange={(e) => setOrderNote(e.target.value)}
                  placeholder="ex. Réassort urgent Amoxicilline 500 mg + Ventoline"
                  className="w-full p-3 text-sm border border-[#D4DFDA] rounded-xl focus:outline-none focus:border-[#0D6E52]"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedSupplier(null)}
                  className="px-4 py-2 text-sm font-medium text-[#4A5D55] hover:bg-[#F1F5F3] rounded-xl cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold text-white bg-[#0D6E52] hover:bg-[#09553F] rounded-xl cursor-pointer"
                >
                  Envoyer le bon EDI
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
