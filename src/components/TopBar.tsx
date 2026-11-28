import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { PHARMACIST_AVATAR_URL } from '../data/pharmacyData';
import { PharmacyUser, ScreenId, TransitionType } from '../types';

interface TopBarProps {
  currentScreen: ScreenId;
  pharmacyName: string;
  currentUser: PharmacyUser;
  onBack: () => void;
  onNavigate: (screen: ScreenId, transition: TransitionType) => void;
}

const SCREEN_SHORT_LABELS: Record<ScreenId, string> = {
  'connexion': 'Connexion',
  'accueil': 'Tableau de bord',
  'medicaments-simplifie': 'Catalogue simplifié',
  'medicaments-complet': 'Catalogue complet',
  'ventes': 'Comptoir & Ventes',
  'ia-predictions': 'Prévisions IA',
  'plus': 'Modules & Outils',
  'fournisseurs': 'Fournisseurs',
  'rapports': 'Rapports & Statistiques',
  'gestion-stock': 'Gestion du stock',
  'parametres': 'Paramètres',
  'utilisateurs': 'Utilisateurs',
};

export const TopBar: React.FC<TopBarProps> = ({
  currentScreen,
  pharmacyName,
  currentUser,
  onBack,
  onNavigate,
}) => {
  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-[#E2E8E5]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Back Arrow + Brand wordmark */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            aria-label="Page précédente"
            onClick={onBack}
            className="w-9 h-9 rounded-xl bg-[#F1F5F3] hover:bg-[#EAF4F0] text-[#0F1C18] hover:text-[#0D6E52] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('accueil', 'none')}
            className="text-[17px] font-bold tracking-tight text-[#0F1C18] whitespace-nowrap shrink-0 cursor-pointer hover:text-[#0D6E52] transition-colors"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            PharmaStock AI
          </button>
        </div>

        {/* Zone 2: Clean single-line context */}
        <span className="hidden sm:inline-block text-sm font-medium text-[#5C6F67] truncate">
          {SCREEN_SHORT_LABELS[currentScreen]} · {pharmacyName}
        </span>

        {/* Zone 3: Single profile action */}
        <button
          type="button"
          onClick={() => onNavigate('parametres', 'push')}
          className="flex items-center gap-2.5 min-h-[40px] px-2 py-1 rounded-lg hover:bg-[#F1F5F3] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <img
            src={PHARMACIST_AVATAR_URL}
            alt={currentUser.fullName}
            referrerPolicy="no-referrer"
            className="w-7 h-7 rounded-full object-cover border border-[#D4DFDA] shrink-0"
          />
          <span className="text-sm font-medium text-[#0F1C18] hidden md:inline">
            {currentUser.fullName}
          </span>
        </button>
      </div>
    </header>
  );
};
