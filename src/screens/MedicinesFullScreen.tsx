import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpDown,
  Minus,
  Plus,
  Search,
} from 'lucide-react';
import { formatFCFA, Medicine, ScreenId, TransitionType } from '../types';

interface MedicinesFullScreenProps {
  medicines: Medicine[];
  onAdjustStock: (medicineId: string, delta: number, reason: string) => void;
  onNavigate: (screen: ScreenId, transition: TransitionType) => void;
}

type SortField = 'name' | 'stock' | 'unitPrice' | 'expiryDate';

export const MedicinesFullScreen: React.FC<MedicinesFullScreenProps> = ({
  medicines,
  onAdjustStock,
  onNavigate,
}) => {
  const [query, setQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortAsc, setSortAsc] = useState(true);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const rows = useMemo(() => {
    const filtered = medicines.filter(
      (m) =>
        m.name.toLowerCase().includes(query.toLowerCase()) ||
        m.cip13.includes(query) ||
        m.lotNumber.toLowerCase().includes(query.toLowerCase())
    );
    return [...filtered].sort((a, b) => {
      const dir = sortAsc ? 1 : -1;
      if (sortField === 'stock') return (a.stock - b.stock) * dir;
      if (sortField === 'unitPrice') return (a.unitPrice - b.unitPrice) * dir;
      return a[sortField].localeCompare(b[sortField]) * dir;
    });
  }, [medicines, query, sortField, sortAsc]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => onNavigate('medicaments-simplifie', 'push_back')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0D6E52] hover:underline mb-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Retour à la vue simplifiée</span>
          </button>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F1C18]">
            Catalogue détaillé des médicaments
          </h1>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#6B7F77] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrer par nom, lot ou CIP-13..."
            className="w-full h-10 pl-10 pr-4 text-sm bg-white border border-[#E2E8E5] rounded-xl focus:outline-none focus:border-[#0D6E52]"
          />
        </div>
      </div>

      {/* High-Density Data Table */}
      <div className="bg-white border border-[#E2E8E5] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8E5] bg-[#F9FBFA] text-xs font-semibold text-[#4A5D55]">
                <th className="py-3 px-4">
                  <button
                    type="button"
                    onClick={() => toggleSort('name')}
                    className="inline-flex items-center gap-1 hover:text-[#0F1C18] cursor-pointer whitespace-nowrap"
                  >
                    <span>Spécialité</span>
                    <ArrowUpDown className="w-3.5 h-3.5" />
                  </button>
                </th>
                <th className="py-3 px-4 whitespace-nowrap">CIP-13 / Lot</th>
                <th className="py-3 px-4 whitespace-nowrap">Catégorie</th>
                <th className="py-3 px-4">
                  <button
                    type="button"
                    onClick={() => toggleSort('expiryDate')}
                    className="inline-flex items-center gap-1 hover:text-[#0F1C18] cursor-pointer whitespace-nowrap"
                  >
                    <span>Péremption</span>
                    <ArrowUpDown className="w-3.5 h-3.5" />
                  </button>
                </th>
                <th className="py-3 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('unitPrice')}
                    className="inline-flex items-center gap-1 hover:text-[#0F1C18] cursor-pointer whitespace-nowrap"
                  >
                    <span>Prix TTC</span>
                    <ArrowUpDown className="w-3.5 h-3.5" />
                  </button>
                </th>
                <th className="py-3 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('stock')}
                    className="inline-flex items-center gap-1 hover:text-[#0F1C18] cursor-pointer whitespace-nowrap"
                  >
                    <span>Stock</span>
                    <ArrowUpDown className="w-3.5 h-3.5" />
                  </button>
                </th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Ajustement</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF3F1] text-sm">
              {rows.map((med) => {
                const isLow = med.stock <= med.minThreshold;
                return (
                  <tr key={med.id} className="hover:bg-[#F9FBFA] transition-colors">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#0F1C18]">{med.name}</p>
                      <p className="text-xs text-[#5C6F67]">{med.dosage}</p>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-[#4A5D55] tabular-nums">
                      <div>{med.cip13}</div>
                      <div className="text-[#6B7F77]">{med.lotNumber}</div>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#4A5D55] whitespace-nowrap">
                      {med.category}
                      <span className="block text-[#6B7F77]">
                        {med.prescriptionRequired ? 'Ordonnance' : 'Conseil'}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-[#4A5D55] tabular-nums whitespace-nowrap">
                      {med.expiryDate}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#0F1C18] whitespace-nowrap">
                      {formatFCFA(med.unitPrice)}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <span
                        className={`font-mono font-semibold tabular-nums ${
                          isLow ? 'text-[#B45309]' : 'text-[#0F1C18]'
                        }`}
                      >
                        {med.stock}
                      </span>
                      <span className="text-xs text-[#6B7F77] ml-1">
                        / min {med.minThreshold}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          aria-label={`Retirer une boîte de ${med.name}`}
                          onClick={() =>
                            onAdjustStock(med.id, -1, 'Ajustement manuel catalogue')
                          }
                          disabled={med.stock <= 0}
                          className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-[#D4DFDA] text-[#4A5D55] hover:border-[#0D6E52] disabled:opacity-40 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Ajouter une boîte de ${med.name}`}
                          onClick={() =>
                            onAdjustStock(med.id, 1, 'Ajustement manuel catalogue')
                          }
                          className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-[#D4DFDA] text-[#4A5D55] hover:border-[#0D6E52] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
