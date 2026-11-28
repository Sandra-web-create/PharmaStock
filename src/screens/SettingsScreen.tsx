import React, { useState } from 'react';
import {
  Check,
  Lock,
  LogOut,
  Pencil,
} from 'lucide-react';
import { PHARMACIST_AVATAR_URL } from '../data/pharmacyData';
import {
  PharmacySettings,
  PharmacyUser,
  ScreenId,
  TransitionType,
} from '../types';

interface SettingsScreenProps {
  settings: PharmacySettings;
  currentUser: PharmacyUser;
  usersCount: number;
  onUpdateSettings: (next: PharmacySettings) => void;
  onNavigate: (screen: ScreenId, transition: TransitionType) => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  settings,
  currentUser,
  usersCount,
  onUpdateSettings,
  onNavigate,
}) => {
  const [savedNotice, setSavedNotice] = useState(false);
  const isAdmin = currentUser.role === 'Administrateur';

  const toggleFlag = (
    key: 'lowStockAlerts' | 'aiAutoRestock' | 'autoPrintReceipt'
  ) => {
    onUpdateSettings({
      ...settings,
      [key]: !settings[key],
    });
    setSavedNotice(true);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F1C18]">
          Paramètres de l’officine
        </h1>
        <p className="text-sm text-[#5C6F67] mt-0.5">
          Gérez les préférences comptoir, les seuils d’alerte et les accès de votre équipe.
        </p>
      </div>

      {/* Team & Profile Card: Utilisateurs access restricted to Administrateur */}
      <section className="bg-white border border-[#E2E8E5] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <img
            src={PHARMACIST_AVATAR_URL}
            alt={currentUser.fullName}
            referrerPolicy="no-referrer"
            className="w-14 h-14 rounded-full object-cover border border-[#D4DFDA] shrink-0"
          />
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-[#0F1C18] truncate">
              {currentUser.fullName} · {currentUser.role}
            </h2>
            <p className="text-sm text-[#5C6F67] truncate">
              {isAdmin
                ? `Gestion des utilisateurs (${usersCount} comptes)`
                : 'Gestion des utilisateurs réservée à l’administrateur'}
            </p>
          </div>
        </div>

        {isAdmin ? (
          <button
            type="button"
            aria-label="Modifier"
            onClick={() => onNavigate('utilisateurs', 'push')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#0D6E52] bg-[#EAF4F0] hover:bg-[#DCEEE7] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>Modifier</span>
          </button>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#6B7F77] bg-[#F4F6F5] border border-[#E2E8E5] rounded-xl whitespace-nowrap shrink-0">
            <Lock className="w-3.5 h-3.5" />
            <span>Accès administrateur requis</span>
          </span>
        )}
      </section>

      {/* Pharmacy Info & Toggles */}
      <section className="bg-white border border-[#E2E8E5] rounded-2xl divide-y divide-[#EFF3F1]">
        <div className="p-5 space-y-3">
          <label
            htmlFor="pharmacy-name"
            className="block text-sm font-semibold text-[#0F1C18]"
          >
            Nom de l’officine
          </label>
          <input
            id="pharmacy-name"
            type="text"
            value={settings.pharmacyName}
            onChange={(e) => {
              onUpdateSettings({ ...settings, pharmacyName: e.target.value });
              setSavedNotice(true);
            }}
            className="w-full h-10 px-3.5 text-sm bg-[#F8FAF9] border border-[#D4DFDA] rounded-xl focus:outline-none focus:bg-white focus:border-[#0D6E52]"
          />
        </div>

        <div className="p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[#0F1C18]">
              Alertes automatiques de stock bas
            </p>
            <p className="text-xs text-[#5C6F67] mt-0.5">
              Signaler immédiatement les spécialités passant sous le seuil minimal
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.lowStockAlerts}
            onClick={() => toggleFlag('lowStockAlerts')}
            className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 cursor-pointer ${
              settings.lowStockAlerts ? 'bg-[#0D6E52]' : 'bg-[#CBD7D1]'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                settings.lowStockAlerts ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[#0F1C18]">
              Pré-remplissage IA du réassort
            </p>
            <p className="text-xs text-[#5C6F67] mt-0.5">
              Générer des suggestions de commande selon la saisonnalité locale
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.aiAutoRestock}
            onClick={() => toggleFlag('aiAutoRestock')}
            className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 cursor-pointer ${
              settings.aiAutoRestock ? 'bg-[#0D6E52]' : 'bg-[#CBD7D1]'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                settings.aiAutoRestock ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[#0F1C18]">
              Impression automatique du ticket comptoir
            </p>
            <p className="text-xs text-[#5C6F67] mt-0.5">
              Éditer un justificatif papier après chaque délivrance validée
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.autoPrintReceipt}
            onClick={() => toggleFlag('autoPrintReceipt')}
            className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 cursor-pointer ${
              settings.autoPrintReceipt ? 'bg-[#0D6E52]' : 'bg-[#CBD7D1]'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                settings.autoPrintReceipt ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </section>

      {savedNotice && (
        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#15803D]">
          <Check className="w-3.5 h-3.5" />
          Préférences enregistrées automatiquement
        </p>
      )}

      {/* Logout Button (Exact match for //button[contains(., 'Se déconnecter')]) */}
      <div className="pt-2">
        <button
          type="button"
          onClick={() => onNavigate('connexion', 'push_back')}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#B91C1C] bg-white border border-[#FECACA] hover:bg-[#FEF2F2] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Se déconnecter</span>
        </button>
      </div>
    </div>
  );
};
