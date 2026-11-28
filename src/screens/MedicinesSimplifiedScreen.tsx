import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { formatFCFA, Medicine, ScreenId, TransitionType } from '../types';

interface MedicinesSimplifiedScreenProps {
  medicines: Medicine[];
  onAddMedicine: (med: Omit<Medicine, 'id'>) => void;
  onNavigate: (screen: ScreenId, transition: TransitionType) => void;
}

const CATEGORIES = [
  'Tous',
  'Alerte stock',
  'Antalgiques',
  'Antibiotiques',
  'Cardiologie',
  'Digestif',
  'Respiratoire',
] as const;

export const MedicinesSimplifiedScreen: React.FC<MedicinesSimplifiedScreenProps> = ({
  medicines,
  onAddMedicine,
  onNavigate,
}) => {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Tous');
  const [showAddModal, setShowAddModal] = useState(false);

  const [newName, setNewName] = useState('');
  const [newDosage, setNewDosage] = useState('');
  const [newCip, setNewCip] = useState('3400939001234');
  const [newCategory, setNewCategory] = useState<Medicine['category']>('Antalgiques');
  const [newStock, setNewStock] = useState('30');
  const [newPrice, setNewPrice] = useState('2500');

  const filtered = useMemo(() => {
    return medicines.filter((med) => {
      const matchesQuery =
        med.name.toLowerCase().includes(query.toLowerCase()) ||
        med.cip13.includes(query) ||
        med.laboratory.toLowerCase().includes(query.toLowerCase());

      if (!matchesQuery) return false;
      if (selectedCategory === 'Tous') return true;
      if (selectedCategory === 'Alerte stock') return med.stock <= med.minThreshold;
      return med.category === selectedCategory;
    });
  }, [medicines, query, selectedCategory]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddMedicine({
      cip13: newCip.trim() || '3400939001234',
      name: newName.trim(),
      dosage: newDosage.trim() || 'Comprimés · Boîte de 16',
      category: newCategory,
      laboratory: 'Générique Officinal',
      stock: Math.max(0, Number(newStock) || 0),
      minThreshold: 15,
      unitPrice: Math.max(50, Math.round(Number(newPrice) || 2500)),
      expiryDate: '2028-09',
      lotNumber: `LOT-${Math.floor(1000 + Math.random() * 9000)}`,
      prescriptionRequired: false,
      aisle: 'Rayon A3',
    });
    setNewName('');
    setNewDosage('');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F1C18]">
            Médicaments
          </h1>
          <p className="text-sm text-[#5C6F67] mt-0.5">
            {medicines.length} références actives · Recherche rapide par nom, laboratoire ou CIP-13
          </p>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={() => onNavigate('medicaments-complet', 'push')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[#0F1C18] bg-white border border-[#D4DFDA] hover:border-[#0D6E52] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Vue tableau complet</span>
            <ArrowUpRight className="w-4 h-4 text-[#5C6F67]" />
          </button>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#0D6E52] hover:bg-[#09553F] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Ajouter</span>
          </button>
        </div>
      </div>

      {/* Search & Category Filter Bar */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#6B7F77] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un médicament, code CIP-13 ou laboratoire..."
            className="w-full h-11 pl-10 pr-4 text-sm bg-white border border-[#E2E8E5] rounded-xl focus:outline-none focus:border-[#0D6E52] transition-colors"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#0D6E52] text-white'
                    : 'bg-white border border-[#E2E8E5] text-[#4A5D55] hover:text-[#0F1C18]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Medicine Grid / List */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E2E8E5] rounded-2xl p-8 text-center">
          <p className="text-sm font-medium text-[#0F1C18]">
            Aucun médicament ne correspond à votre recherche.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedCategory('Tous');
            }}
            className="mt-3 px-4 py-2 text-xs font-medium text-[#0D6E52] bg-[#EAF4F0] rounded-lg cursor-pointer"
          >
            Réinitialiser les filtres
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filtered.map((med) => {
            const isCritical = med.stock <= Math.floor(med.minThreshold * 0.45);
            const isLow = !isCritical && med.stock <= med.minThreshold;
            return (
              <div
                key={med.id}
                className="bg-white border border-[#E2E8E5] rounded-2xl p-4 flex items-center justify-between gap-4 hover:border-[#C5D5CE] transition-colors"
              >
                <div className="min-w-0 space-y-1">
                  <p className="text-[15px] font-semibold text-[#0F1C18] truncate">
                    {med.name}
                  </p>
                  <p className="text-xs text-[#5C6F67] truncate">
                    {med.dosage} · {med.laboratory}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-[#6B7F77] pt-0.5">
                    <span className="font-mono tabular-nums">{med.cip13}</span>
                    <span aria-hidden="true">·</span>
                    <span>{med.aisle}</span>
                    <span aria-hidden="true">·</span>
                    <span>Exp. {med.expiryDate}</span>
                  </div>
                </div>

                <div className="text-right shrink-0 space-y-1">
                  <p className="text-base font-bold font-mono tabular-nums text-[#0F1C18]">
                    {med.stock} <span className="text-xs font-normal text-[#5C6F67]">btes</span>
                  </p>
                  <p className="text-xs font-mono tabular-nums text-[#5C6F67]">
                    {formatFCFA(med.unitPrice)}
                  </p>
                  <p
                    className={`inline-flex items-center gap-1 text-xs font-medium ${
                      isCritical
                        ? 'text-[#B91C1C]'
                        : isLow
                        ? 'text-[#B45309]'
                        : 'text-[#15803D]'
                    }`}
                  >
                    {isCritical || isLow ? (
                      <AlertTriangle className="w-3.5 h-3.5" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {isCritical ? 'Critique' : isLow ? 'Stock faible' : 'En stock'}
                    </span>
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Medicine Modal */}
      {showAddModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-med-title"
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-white border border-[#E2E8E5] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 id="add-med-title" className="text-lg font-bold text-[#0F1C18]">
                Nouvelle référence médicament
              </h2>
              <button
                type="button"
                aria-label="Fermer"
                onClick={() => setShowAddModal(false)}
                className="w-9 h-9 flex items-center justify-center rounded-lg text-[#5C6F67] hover:bg-[#F1F5F3] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-[#4A5D55] mb-1">
                  Dénomination et dosage
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="ex. Paracétamol Zentiva 500 mg"
                  className="w-full h-10 px-3 text-sm border border-[#D4DFDA] rounded-xl focus:outline-none focus:border-[#0D6E52]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#4A5D55] mb-1">
                    Code CIP-13
                  </label>
                  <input
                    type="text"
                    value={newCip}
                    onChange={(e) => setNewCip(e.target.value)}
                    className="w-full h-10 px-3 text-sm font-mono border border-[#D4DFDA] rounded-xl focus:outline-none focus:border-[#0D6E52]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A5D55] mb-1">
                    Catégorie
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as Medicine['category'])}
                    className="w-full h-10 px-3 text-sm border border-[#D4DFDA] rounded-xl bg-white focus:outline-none focus:border-[#0D6E52]"
                  >
                    <option value="Antalgiques">Antalgiques</option>
                    <option value="Antibiotiques">Antibiotiques</option>
                    <option value="Cardiologie">Cardiologie</option>
                    <option value="Digestif">Digestif</option>
                    <option value="Respiratoire">Respiratoire</option>
                    <option value="Endocrinologie">Endocrinologie</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4A5D55] mb-1">
                  Présentation
                </label>
                <input
                  type="text"
                  value={newDosage}
                  onChange={(e) => setNewDosage(e.target.value)}
                  placeholder="ex. Gélules · Boîte de 16"
                  className="w-full h-10 px-3 text-sm border border-[#D4DFDA] rounded-xl focus:outline-none focus:border-[#0D6E52]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#4A5D55] mb-1">
                    Stock initial
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={newStock}
                    onChange={(e) => setNewStock(e.target.value)}
                    className="w-full h-10 px-3 text-sm font-mono border border-[#D4DFDA] rounded-xl focus:outline-none focus:border-[#0D6E52]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A5D55] mb-1">
                    Prix unitaire (FCFA)
                  </label>
                  <input
                    type="number"
                    step="50"
                    min="50"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="w-full h-10 px-3 text-sm font-mono border border-[#D4DFDA] rounded-xl focus:outline-none focus:border-[#0D6E52]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-sm font-medium text-[#4A5D55] hover:bg-[#F1F5F3] rounded-xl cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold text-white bg-[#0D6E52] hover:bg-[#09553F] rounded-xl cursor-pointer"
                >
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
