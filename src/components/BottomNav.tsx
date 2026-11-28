import React from 'react';
import {
  Activity,
  Home,
  LayoutGrid,
  Pill,
  ShoppingBag,
} from 'lucide-react';
import { ScreenId, TransitionType } from '../types';

interface BottomNavProps {
  currentScreen: ScreenId;
  onNavigate: (screen: ScreenId, transition: TransitionType) => void;
}

type NavKey = 'accueil' | 'medicaments' | 'ventes' | 'ia-predictions' | 'plus';

function getActiveNavKey(screen: ScreenId): NavKey {
  if (screen === 'accueil') return 'accueil';
  if (screen === 'medicaments-simplifie' || screen === 'medicaments-complet') return 'medicaments';
  if (screen === 'ventes') return 'ventes';
  if (screen === 'ia-predictions') return 'ia-predictions';
  return 'plus';
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentScreen, onNavigate }) => {
  const activeKey = getActiveNavKey(currentScreen);

  const items: Array<{
    key: NavKey;
    target: ScreenId;
    label: string;
    fullScreenLabel: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      key: 'accueil',
      target: 'accueil',
      label: 'Accueil',
      fullScreenLabel: 'Accueil',
      icon: Home,
    },
    {
      key: 'medicaments',
      target: 'medicaments-simplifie',
      label: 'Médocs',
      fullScreenLabel: 'Médicaments',
      icon: Pill,
    },
    {
      key: 'ventes',
      target: 'ventes',
      label: 'Ventes',
      fullScreenLabel: 'Ventes',
      icon: ShoppingBag,
    },
    {
      key: 'ia-predictions',
      target: 'ia-predictions',
      label: 'IA',
      fullScreenLabel: 'IA',
      icon: Activity,
    },
    {
      key: 'plus',
      target: 'plus',
      label: 'Plus',
      fullScreenLabel: 'Plus',
      icon: LayoutGrid,
    },
  ];

  // Screen #7 ("Médicaments - PharmaStock AI") uses button elements with exact <span> labels
  if (currentScreen === 'medicaments-complet') {
    return (
      <nav
        aria-label="Navigation principale"
        className="fixed bottom-0 inset-x-0 z-40 pb-2 pt-1 px-4 pointer-events-none"
      >
        <div className="pointer-events-auto max-w-md mx-auto bg-[#123C36] text-[#CDE8E2] rounded-full px-2 py-1.5 shadow-[0_10px_25px_-5px_rgba(18,60,54,0.3)] grid grid-cols-5 gap-1">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = activeKey === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onNavigate(item.target, 'none')}
                className={`flex flex-col items-center justify-center rounded-full min-h-[44px] px-2 py-1 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#88F4C3] ${
                  isActive
                    ? 'bg-[#88F4C3] text-[#005137] font-semibold'
                    : 'text-[#CDE8E2]/80 hover:text-white'
                }`}
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span className="text-[10px] leading-tight mt-0.5 whitespace-nowrap shrink-0">
                  {item.fullScreenLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    );
  }

  // Standard simplified & utility screens use <a data-path="..."> elements
  return (
    <nav
      aria-label="Navigation principale"
      className="fixed bottom-0 inset-x-0 z-40 pb-2 pt-1 px-4 pointer-events-none"
    >
      <div className="pointer-events-auto max-w-md mx-auto bg-[#123C36] text-[#CDE8E2] rounded-full px-2 py-1.5 shadow-[0_10px_25px_-5px_rgba(18,60,54,0.3)] grid grid-cols-5 gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeKey === item.key;
          return (
            <a
              key={item.key}
              href={`#${item.key}`}
              data-path={item.key}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(item.target, 'none');
              }}
              className={`flex flex-col items-center justify-center rounded-full min-h-[44px] px-2 py-1 transition-colors focus-visible:outline-2 focus-visible:outline-[#88F4C3] ${
                isActive
                  ? 'bg-[#88F4C3] text-[#005137] font-semibold'
                  : 'text-[#CDE8E2]/80 hover:text-white'
              }`}
            >
              <Icon className="w-[18px] h-[18px] shrink-0" />
              <span className="text-[10px] leading-tight mt-0.5 whitespace-nowrap shrink-0">
                {item.label}
              </span>
            </a>
          );
        })}
      </div>
    </nav>
  );
};
