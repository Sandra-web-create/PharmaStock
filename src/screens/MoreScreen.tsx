import React, { useState } from 'react';
import {
  BarChart3,
  Check,
  ChevronRight,
  CloudCheck,
  Headphones,
  LayoutGrid,
  Lock,
  PackageCheck,
  Settings,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { PharmacyUser, ScreenId, TransitionType } from '../types';

interface MoreScreenProps {
  currentUser: PharmacyUser;
  suppliersCount: number;
  pendingRestockCount: number;
  usersCount: number;
  onNavigate: (screen: ScreenId, transition: TransitionType) => void;
}

export const MoreScreen: React.FC<MoreScreenProps> = ({
  currentUser,
  suppliersCount,
  pendingRestockCount,
  usersCount,
  onNavigate,
}) => {
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [supportSubject, setSupportSubject] = useState('Synchronisation terminal');
  const [supportMessage, setSupportMessage] = useState('');
  const [supportSent, setSupportSent] = useState(false);

  const isAdmin = currentUser.role === 'Administrateur';
  const isStockManager = currentUser.role === 'Gestionnaire de stock';

  const modules: Array<{
    href: string;
    target: ScreenId;
    title: string;
    subtitle: string;
    meta: string;
    icon: React.ComponentType<{ className?: string }>;
    locked?: boolean;
    lockLabel?: string;
  }> = [
    {
      href: '#fournisseurs',
      target: 'fournisseurs',
      title: 'Fournisseurs',
      subtitle: 'Commandes groupées, contacts et réapprovisionnements',
      meta: `${suppliersCount} partenaires actifs`,
      icon: Truck,
    },
    {
      href: '#rapports',
      target: 'rapports',
      title: 'Rapports',
      subtitle: "Statistiques de vente, chiffres d'affaires et performances",
      meta: 'Analyses IA à jour',
      icon: BarChart3,
    },
    {
      href: '#gestion-stock',
      target: 'gestion-stock',
      title: 'Gestion du stock',
      subtitle: 'Entrées, sorties, inventaire et alertes de péremption',
      meta: isStockManager
        ? `${pendingRestockCount} commandes à valider`
        : 'Réservé au gestionnaire de stock',
      icon: PackageCheck,
      locked: !isStockManager,
      lockLabel: 'Verrouillé',
    },
    {
      href: '#parametres',
      target: 'parametres',
      title: 'Paramètres',
      subtitle: 'Préférences officine, devises, alertes et sécurité',
      meta: isAdmin ? 'Accès complet administrateur' : `Session ${currentUser.role}`,
      icon: Settings,
    },
  ];

  const handleSendSupport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportMessage.trim()) return;
    setSupportSent(true);
    setSupportMessage('');
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Header Section */}
      <section className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#0D6E52] tracking-wide mb-1">
            Centre d’outils
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F1C18]">
            Plus
          </h1>
          <p className="text-sm text-[#5C6F67] mt-1">
            Accédez aux modules complémentaires et paramètres de votre officine
          </p>
        </div>
        <div
          aria-hidden="true"
          className="w-10 h-10 rounded-2xl bg-[#EAF4F0] text-[#0D6E52] flex items-center justify-center shrink-0"
        >
          <LayoutGrid className="w-5 h-5" />
        </div>
      </section>

      {/* Operational Status Card */}
      <section className="bg-white border border-[#E2E8E5] rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <span className="w-10 h-10 rounded-xl bg-[#EAF4F0] text-[#0D6E52] flex items-center justify-center shrink-0">
            <CloudCheck className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#0F1C18] truncate">
              Synchronisation Officine Active
            </p>
            <p className="text-xs text-[#5C6F67] truncate">
              Douala · Terminal Principal #01
            </p>
          </div>
        </div>
        <span className="text-xs font-semibold text-[#15803D] whitespace-nowrap shrink-0">
          En ligne
        </span>
      </section>

      {/* Main Navigation Cards */}
      <section aria-label="Modules complémentaires" className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {modules.map((mod) => {
          const Icon = mod.icon;
          if (mod.locked) {
            return (
              <div
                key={mod.href}
                className="bg-[#F9FBFA] border border-[#E2E8E5] rounded-2xl p-5 flex items-center justify-between gap-4 opacity-80"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <span className="w-12 h-12 rounded-2xl bg-[#EFF3F1] text-[#6B7F77] flex items-center justify-center shrink-0">
                    <Lock className="w-5 h-5" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-base font-semibold text-[#4A5D55]">
                      {mod.title}
                    </h2>
                    <p className="text-sm text-[#6B7F77] mt-0.5 leading-relaxed">
                      {mod.subtitle}
                    </p>
                    <p className="text-xs font-medium text-[#6B7F77] mt-2">
                      {mod.meta}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-medium text-[#6B7F77] whitespace-nowrap shrink-0">
                  {mod.lockLabel}
                </span>
              </div>
            );
          }

          return (
            <a
              key={mod.href}
              href={mod.href}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(mod.target, 'push');
              }}
              className="bg-white border border-[#E2E8E5] hover:border-[#0D6E52] rounded-2xl p-5 flex items-center justify-between gap-4 transition-colors group"
            >
              <div className="flex items-start gap-4 min-w-0">
                <span className="w-12 h-12 rounded-2xl bg-[#EAF4F0] text-[#0D6E52] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-base font-semibold text-[#0F1C18] group-hover:text-[#0D6E52] transition-colors">
                    {mod.title}
                  </h2>
                  <p className="text-sm text-[#5C6F67] mt-0.5 leading-relaxed">
                    {mod.subtitle}
                  </p>
                  <p className="text-xs font-medium text-[#0D6E52] mt-2">
                    {mod.meta}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-[#6B7F77] group-hover:text-[#0D6E52] shrink-0 transition-colors" />
            </a>
          );
        })}

        {/* Admin-only Utilisateurs Card */}
        {isAdmin ? (
          <a
            href="#utilisateurs"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('utilisateurs', 'push');
            }}
            className="md:col-span-2 bg-white border border-[#E2E8E5] hover:border-[#0D6E52] rounded-2xl p-5 flex items-center justify-between gap-4 transition-colors group"
          >
            <div className="flex items-start gap-4 min-w-0">
              <span className="w-12 h-12 rounded-2xl bg-[#0D6E52] text-white flex items-center justify-center shrink-0">
                <Users className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <h2 className="text-base font-semibold text-[#0F1C18] group-hover:text-[#0D6E52] transition-colors">
                  Utilisateurs
                </h2>
                <p className="text-sm text-[#5C6F67] mt-0.5 leading-relaxed">
                  Gérez les accès, rôles et activations des comptes de l’officine
                </p>
                <p className="text-xs font-medium text-[#0D6E52] mt-2">
                  {usersCount} comptes · Réservé à l’administrateur
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-[#6B7F77] group-hover:text-[#0D6E52] shrink-0 transition-colors" />
          </a>
        ) : (
          <div className="md:col-span-2 bg-[#F9FBFA] border border-[#E2E8E5] rounded-2xl p-5 flex items-center justify-between gap-4 opacity-80">
            <div className="flex items-start gap-4 min-w-0">
              <span className="w-12 h-12 rounded-2xl bg-[#EFF3F1] text-[#6B7F77] flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <h2 className="text-base font-semibold text-[#4A5D55]">
                  Utilisateurs
                </h2>
                <p className="text-sm text-[#6B7F77] mt-0.5">
                  Accès restreint : réservé uniquement au profil Administrateur
                </p>
              </div>
            </div>
            <span className="text-xs font-medium text-[#6B7F77] whitespace-nowrap shrink-0">
              Verrouillé
            </span>
          </div>
        )}
      </section>

      {/* Assistance Rapide */}
      <section className="bg-[#EAF4F0]/75 border border-[#D4DFDA] rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-9 h-9 rounded-xl bg-white text-[#0D6E52] flex items-center justify-center shrink-0 border border-[#D4DFDA]">
            <Headphones className="w-4 h-4" />
          </span>
          <p className="text-sm text-[#0F1C18] truncate">
            Besoin d’aide ou assistance technique ?
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setSupportSent(false);
            setShowSupportModal(true);
          }}
          className="px-3.5 py-2 text-xs font-semibold text-[#0D6E52] bg-white border border-[#C6E2D7] hover:border-[#0D6E52] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Contacter
        </button>
      </section>

      {/* Support Contact Modal */}
      {showSupportModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="support-modal-title"
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-white border border-[#E2E8E5] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 id="support-modal-title" className="text-lg font-bold text-[#0F1C18]">
                Assistance technique officine
              </h2>
              <button
                type="button"
                aria-label="Fermer"
                onClick={() => setShowSupportModal(false)}
                className="w-9 h-9 flex items-center justify-center rounded-lg text-[#5C6F67] hover:bg-[#F1F5F3] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {supportSent ? (
              <div className="space-y-4">
                <div className="flex items-center gap-2.5 text-sm font-medium text-[#15803D] bg-[#ECFDF3] border border-[#BBF7D0] rounded-xl p-3.5">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>
                    Demande transmise au support PharmaStock AI. Réponse sous 2 heures ouvrées.
                  </span>
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setShowSupportModal(false)}
                    className="px-4 py-2 text-sm font-semibold text-white bg-[#0D6E52] hover:bg-[#09553F] rounded-xl cursor-pointer"
                  >
                    Fermer
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSendSupport} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-medium text-[#4A5D55] mb-1">
                    Sujet
                  </label>
                  <select
                    value={supportSubject}
                    onChange={(e) => setSupportSubject(e.target.value)}
                    className="w-full h-10 px-3 text-sm border border-[#D4DFDA] rounded-xl bg-white focus:outline-none focus:border-[#0D6E52]"
                  >
                    <option value="Synchronisation terminal">
                      Synchronisation terminal
                    </option>
                    <option value="Liaison EDI grossiste">
                      Liaison EDI grossiste
                    </option>
                    <option value="Lecteur code-barres CIP-13">
                      Lecteur code-barres CIP-13
                    </option>
                    <option value="Autre demande">Autre demande</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#4A5D55] mb-1">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={supportMessage}
                    onChange={(e) => setSupportMessage(e.target.value)}
                    placeholder="Décrivez votre besoin ou l’incident constaté..."
                    className="w-full p-3 text-sm border border-[#D4DFDA] rounded-xl focus:outline-none focus:border-[#0D6E52]"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowSupportModal(false)}
                    className="px-4 py-2 text-sm font-medium text-[#4A5D55] hover:bg-[#F1F5F3] rounded-xl cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-semibold text-white bg-[#0D6E52] hover:bg-[#09553F] rounded-xl cursor-pointer"
                  >
                    Envoyer
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
