import React, { useMemo, useState } from 'react';
import {
  Check,
  Minus,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { formatFCFA, Medicine, SaleLineItem, SaleRecord } from '../types';

interface SalesScreenProps {
  medicines: Medicine[];
  sales: SaleRecord[];
  onCompleteSale: (
    items: SaleLineItem[],
    type: SaleRecord['type'],
    paymentMethod: SaleRecord['paymentMethod']
  ) => void;
}

export const SalesScreen: React.FC<SalesScreenProps> = ({
  medicines,
  sales,
  onCompleteSale,
}) => {
  const [query, setQuery] = useState('');
  const [basket, setBasket] = useState<SaleLineItem[]>([]);
  const [saleType, setSaleType] = useState<SaleRecord['type']>('Ordonnance');
  const [paymentMethod, setPaymentMethod] =
    useState<SaleRecord['paymentMethod']>('Tiers payant');
  const [confirmationMsg, setConfirmationMsg] = useState('');

  const availableMedicines = useMemo(() => {
    return medicines.filter(
      (m) =>
        m.name.toLowerCase().includes(query.toLowerCase()) ||
        m.cip13.includes(query)
    );
  }, [medicines, query]);

  const addToBasket = (med: Medicine) => {
    setConfirmationMsg('');
    setBasket((prev) => {
      const existing = prev.find((i) => i.medicineId === med.id);
      if (existing) {
        if (existing.quantity >= med.stock) return prev;
        return prev.map((i) =>
          i.medicineId === med.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      if (med.stock <= 0) return prev;
      return [
        ...prev,
        {
          medicineId: med.id,
          name: med.name,
          quantity: 1,
          unitPrice: med.unitPrice,
        },
      ];
    });
  };

  const updateQty = (medicineId: string, delta: number) => {
    const med = medicines.find((m) => m.id === medicineId);
    const maxStock = med ? med.stock : 99;
    setBasket((prev) =>
      prev
        .map((item) => {
          if (item.medicineId !== medicineId) return item;
          const next = Math.min(maxStock, item.quantity + delta);
          return { ...item, quantity: next };
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const basketTotal = basket.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0
  );

  const handleCheckout = () => {
    if (basket.length === 0) return;
    onCompleteSale(basket, saleType, paymentMethod);
    setBasket([]);
    setConfirmationMsg('Délivrance enregistrée et stock mis à jour.');
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F1C18]">
          Ventes & Délivrance comptoir
        </h1>
        <p className="text-sm text-[#5C6F67] mt-0.5">
          Sélectionnez les boîtes à délivrer pour mettre à jour l’inventaire en temps réel.
        </p>
      </div>

      {/* Counter Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Medicine Picker */}
        <section className="lg:col-span-7 bg-white border border-[#E2E8E5] rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-[#E2E8E5]">
            <div className="relative">
              <Search className="w-4 h-4 text-[#6B7F77] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Scanner CIP-13 ou saisir un nom..."
                className="w-full h-10 pl-10 pr-4 text-sm bg-[#F8FAF9] border border-[#D4DFDA] rounded-xl focus:outline-none focus:bg-white focus:border-[#0D6E52]"
              />
            </div>
          </div>

          <ul className="divide-y divide-[#EFF3F1] max-h-[380px] overflow-y-auto">
            {availableMedicines.map((med) => (
              <li
                key={med.id}
                className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#F9FBFA]"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0F1C18] truncate">
                    {med.name}
                  </p>
                  <p className="text-xs text-[#5C6F67] truncate">
                    {med.dosage} · Dispo :{' '}
                    <span className="font-mono tabular-nums font-medium">
                      {med.stock}
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-sm font-mono tabular-nums font-semibold text-[#0F1C18]">
                    {formatFCFA(med.unitPrice)}
                  </span>
                  <button
                    type="button"
                    onClick={() => addToBasket(med)}
                    disabled={med.stock <= 0}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#0D6E52] bg-[#EAF4F0] hover:bg-[#DCEEE7] disabled:opacity-40 rounded-lg cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Ajouter</span>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Right: Active Basket */}
        <section className="lg:col-span-5 bg-white border border-[#E2E8E5] rounded-2xl p-5 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#0F1C18]">
              Panier en cours
            </h2>
            <span className="text-xs font-mono tabular-nums text-[#5C6F67]">
              {basket.reduce((sum, i) => sum + i.quantity, 0)} article(s)
            </span>
          </div>

          {/* Dispensing Type & Payment */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-[#F1F5F3] rounded-xl">
            {(['Ordonnance', 'Vente libre'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setSaleType(t)}
                className={`py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                  saleType === t
                    ? 'bg-white text-[#0F1C18] shadow-xs'
                    : 'text-[#5C6F67] hover:text-[#0F1C18]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {basket.length === 0 ? (
            <div className="py-8 text-center border border-dashed border-[#D4DFDA] rounded-xl">
              <p className="text-sm text-[#5C6F67]">
                Ajoutez des références depuis la liste pour démarrer l’encaissement.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#EFF3F1]">
              {basket.map((item) => (
                <li
                  key={item.medicineId}
                  className="py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#0F1C18] truncate">
                      {item.name}
                    </p>
                    <p className="text-xs font-mono tabular-nums text-[#5C6F67]">
                      {formatFCFA(item.unitPrice * item.quantity)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      aria-label={`Diminuer ${item.name}`}
                      onClick={() => updateQty(item.medicineId, -1)}
                      className="w-7 h-7 flex items-center justify-center rounded-lg border border-[#D4DFDA] text-[#4A5D55] cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-6 text-center text-sm font-mono tabular-nums font-semibold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`Augmenter ${item.name}`}
                      onClick={() => updateQty(item.medicineId, 1)}
                      className="w-7 h-7 flex items-center justify-center rounded-lg border border-[#D4DFDA] text-[#4A5D55] cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Supprimer ${item.name}`}
                      onClick={() => updateQty(item.medicineId, -999)}
                      className="w-7 h-7 flex items-center justify-center rounded-lg text-[#6B7F77] hover:text-[#B91C1C] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* Payment Method */}
          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-[#5C6F67]">
              Mode de règlement
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {(['Tiers payant', 'Carte', 'Espèces'] as const).map((pm) => (
                <button
                  key={pm}
                  type="button"
                  onClick={() => setPaymentMethod(pm)}
                  className={`py-2 px-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                    paymentMethod === pm
                      ? 'border-[#0D6E52] bg-[#EAF4F0] text-[#0D6E52]'
                      : 'border-[#E2E8E5] text-[#4A5D55] hover:border-[#C5D5CE]'
                  }`}
                >
                  {pm}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-[#E2E8E5] flex items-center justify-between">
            <span className="text-sm font-medium text-[#4A5D55]">Total TTC</span>
            <span className="text-2xl font-bold font-mono tabular-nums text-[#0F1C18]">
              {formatFCFA(basketTotal)}
            </span>
          </div>

          {confirmationMsg && (
            <p className="flex items-center gap-2 text-xs font-medium text-[#15803D] bg-[#ECFDF3] border border-[#BBF7D0] rounded-xl px-3 py-2">
              <Check className="w-4 h-4 shrink-0" />
              <span>{confirmationMsg}</span>
            </p>
          )}

          <button
            type="button"
            onClick={handleCheckout}
            disabled={basket.length === 0}
            className="w-full h-11 bg-[#0D6E52] hover:bg-[#09553F] disabled:opacity-45 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
          >
            Valider la vente
          </button>
        </section>
      </div>

      {/* Today's Sales Ledger */}
      <section className="bg-white border border-[#E2E8E5] rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E8E5] flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#0F1C18]">
            Historique du jour
          </h2>
          <span className="text-xs font-mono tabular-nums text-[#5C6F67]">
            {sales.length} délivrances
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E2E8E5] bg-[#F9FBFA] text-xs font-semibold text-[#4A5D55]">
                <th className="py-3 px-4">Référence</th>
                <th className="py-3 px-4">Heure</th>
                <th className="py-3 px-4">Détail</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Règlement</th>
                <th className="py-3 px-4 text-right">Montant TTC</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF3F1]">
              {sales.map((sale) => (
                <tr key={sale.id} className="hover:bg-[#F9FBFA]">
                  <td className="py-3 px-4 font-mono text-xs text-[#4A5D55] whitespace-nowrap">
                    {sale.reference}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-[#5C6F67] tabular-nums whitespace-nowrap">
                    {sale.time}
                  </td>
                  <td className="py-3 px-4 text-[#0F1C18]">
                    {sale.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                  </td>
                  <td className="py-3 px-4 text-xs text-[#4A5D55] whitespace-nowrap">
                    {sale.type}
                  </td>
                  <td className="py-3 px-4 text-xs text-[#5C6F67] whitespace-nowrap">
                    {sale.paymentMethod}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[#0F1C18] whitespace-nowrap">
                    {formatFCFA(sale.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
