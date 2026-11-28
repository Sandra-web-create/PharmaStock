import React, { useState } from 'react';
import {
  ArrowLeft,
  Ban,
  CheckCircle2,
  Lock,
  MoreVertical,
  Package,
  Pencil,
  Plus,
  ShieldCheck,
  ShoppingBag,
  UserPlus,
  X,
} from 'lucide-react';
import { PasswordStrengthMeter } from '../components/PasswordStrengthMeter';
import {
  PharmacyUser,
  ScreenId,
  TransitionType,
  UserRole,
} from '../types';

interface UsersScreenProps {
  currentUser: PharmacyUser;
  users: PharmacyUser[];
  onToggleUserActive: (userId: string) => void;
  onAddUser: (user: Omit<PharmacyUser, 'id' | 'lastSeen'>) => void;
  onUpdateUser: (
    userId: string,
    updates: Pick<PharmacyUser, 'fullName' | 'phone' | 'role'>
  ) => void;
  onNavigate: (screen: ScreenId, transition: TransitionType) => void;
}

const ROLE_OPTIONS: Array<{
  value: UserRole;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { value: 'Administrateur', label: 'Administrateur', icon: ShieldCheck },
  {
    value: 'Gestionnaire de stock',
    label: 'Gestionnaire de stock',
    icon: Package,
  },
  { value: 'Vendeur', label: 'Vendeur', icon: ShoppingBag },
];

export const UsersScreen: React.FC<UsersScreenProps> = ({
  currentUser,
  users,
  onToggleUserActive,
  onAddUser,
  onUpdateUser,
  onNavigate,
}) => {
  const isAdmin = currentUser.role === 'Administrateur';

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingUser, setEditingUser] = useState<PharmacyUser | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [initialPassword, setInitialPassword] = useState('');
  const [role, setRole] = useState<UserRole>('Gestionnaire de stock');

  const openCreateModal = () => {
    setEditingUser(null);
    setFullName('');
    setPhone('');
    setInitialPassword('');
    setRole('Gestionnaire de stock');
    setShowAddModal(true);
    setOpenMenuId(null);
  };

  const openEditModal = (user: PharmacyUser) => {
    setEditingUser(user);
    setFullName(user.fullName);
    setPhone(user.phone);
    setInitialPassword('');
    setRole(user.role);
    setShowAddModal(true);
    setOpenMenuId(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;

    if (editingUser) {
      onUpdateUser(editingUser.id, {
        fullName: fullName.trim(),
        phone: phone.trim() || editingUser.phone,
        role,
      });
    } else {
      const slug = fullName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '.');
      onAddUser({
        fullName: fullName.trim(),
        email: `${slug}@pharmacie-des-immeubles.cm`,
        phone: phone.trim() || '+237 6 90 00 00 00',
        role,
        rppsOrCode: `USR-${Math.floor(1000 + Math.random() * 9000)}`,
        active: true,
      });
    }
    setShowAddModal(false);
  };

  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto space-y-6 py-8">
        <a
          href="#parametres"
          aria-label="Retour"
          data-path="parametres"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('parametres', 'push_back');
          }}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0D6E52] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Retour aux paramètres</span>
        </a>

        <div className="bg-white border border-[#E2E8E5] rounded-2xl p-6 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#FEF2F2] text-[#B91C1C] flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold text-[#0F1C18]">
            Accès réservé à l’administrateur
          </h1>
          <p className="text-sm text-[#5C6F67]">
            Votre profil actuel ({currentUser.role}) ne permet pas de consulter ou modifier les comptes utilisateurs.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div className="space-y-3">
        <div>
          <a
            href="#parametres"
            aria-label="Retour"
            data-path="parametres"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('parametres', 'push_back');
            }}
            className="w-10 h-10 rounded-xl bg-[#EAF4F0] text-[#0D6E52] hover:bg-[#DCEEE7] inline-flex items-center justify-center transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </a>
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F1C18]">
            Utilisateurs
          </h1>
          <p className="text-sm text-[#5C6F67] mt-1">
            Gérez les accès à l’application · Accès administrateur
          </p>
        </div>
      </div>

      {/* Primary Add User CTA */}
      <button
        id="toggle-add-btn"
        type="button"
        onClick={openCreateModal}
        className="w-full h-12 bg-[#0D6E52] hover:bg-[#09553F] text-white rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
      >
        <Plus className="w-4 h-4" />
        <span>Ajouter un utilisateur</span>
      </button>

      {/* Users List */}
      <div className="space-y-3">
        {users.map((user) => {
          const roleMeta = ROLE_OPTIONS.find((r) => r.value === user.role);
          const RoleIcon = roleMeta?.icon ?? ShieldCheck;
          const menuOpen = openMenuId === user.id;

          return (
            <div
              key={user.id}
              className={`bg-white border border-[#E2E8E5] rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4 transition-opacity ${
                user.active ? '' : 'opacity-75'
              }`}
            >
              <div className="min-w-0 space-y-1">
                <h2
                  className={`text-base font-semibold text-[#0F1C18] truncate ${
                    user.active ? '' : 'line-through text-[#5C6F67]'
                  }`}
                >
                  {user.fullName}
                </h2>
                <div className="flex items-center gap-2 flex-wrap text-xs">
                  {user.active ? (
                    <span
                      className={`inline-flex items-center gap-1.5 font-semibold ${
                        user.role === 'Administrateur'
                          ? 'text-[#0D6E52]'
                          : user.role === 'Gestionnaire de stock'
                          ? 'text-[#006C4B]'
                          : 'text-[#4A5D55]'
                      }`}
                    >
                      <RoleIcon className="w-3.5 h-3.5 shrink-0" />
                      <span>{user.role}</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#B91C1C]">
                      <Ban className="w-3.5 h-3.5 shrink-0" />
                      <span>Compte désactivé</span>
                    </span>
                  )}
                  <span aria-hidden="true" className="text-[#CBD7D1]">
                    ·
                  </span>
                  <span className="font-mono tabular-nums text-[#5C6F67]">
                    {user.phone}
                  </span>
                </div>
              </div>

              {/* Action Menu */}
              <div className="relative shrink-0">
                <button
                  type="button"
                  aria-label={`Actions pour ${user.fullName}`}
                  onClick={() =>
                    setOpenMenuId((prev) => (prev === user.id ? null : user.id))
                  }
                  className="w-10 h-10 rounded-xl bg-[#F4F7F6] hover:bg-[#EAF4F0] text-[#4A5D55] hover:text-[#0D6E52] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <MoreVertical className="w-4 h-4" />
                </button>

                {menuOpen && (
                  <div className="absolute right-0 top-11 z-30 w-40 bg-white border border-[#E2E8E5] rounded-xl shadow-lg py-1 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => openEditModal(user)}
                      className="w-full px-3.5 py-2.5 flex items-center gap-2 text-left text-xs font-medium text-[#0F1C18] hover:bg-[#F4F7F6] cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5 text-[#5C6F67]" />
                      <span>Modifier</span>
                    </button>
                    <button
                      type="button"
                      disabled={user.id === currentUser.id}
                      onClick={() => {
                        onToggleUserActive(user.id);
                        setOpenMenuId(null);
                      }}
                      className={`w-full px-3.5 py-2.5 flex items-center gap-2 text-left text-xs font-medium hover:bg-[#F4F7F6] disabled:opacity-40 cursor-pointer ${
                        user.active ? 'text-[#B91C1C]' : 'text-[#0D6E52]'
                      }`}
                    >
                      {user.active ? (
                        <>
                          <Ban className="w-3.5 h-3.5" />
                          <span>Désactiver</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Réactiver</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit User Modal */}
      {showAddModal && (
        <div
          id="add-user-modal"
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <section
            id="add-user-card"
            className="w-full max-w-sm bg-white border border-[#E2E8E5] rounded-2xl overflow-hidden shadow-xl max-h-[90vh] overflow-y-auto"
          >
            <div className="px-5 py-4 bg-[#F4F8F6] border-b border-[#E2E8E5] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-[#0D6E52] text-white flex items-center justify-center">
                  <UserPlus className="w-4 h-4" />
                </span>
                <h2 className="text-base font-semibold text-[#0F1C18]">
                  {editingUser ? 'Modifier l’utilisateur' : 'Nouvel utilisateur'}
                </h2>
              </div>
              <button
                id="close-add-btn"
                type="button"
                aria-label="Fermer"
                onClick={() => setShowAddModal(false)}
                className="w-8 h-8 rounded-full bg-white border border-[#E2E8E5] text-[#4A5D55] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#0F1C18]">
                  Nom complet
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ex: Dr. Marcelle Ngo"
                  className="w-full h-11 px-3.5 text-sm bg-[#F8FAF9] border border-[#D4DFDA] rounded-xl focus:outline-none focus:bg-white focus:border-[#0D6E52]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#0F1C18]">
                  Numéro de téléphone
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+237 6 90 12 34 56"
                  className="w-full h-11 px-3.5 text-sm font-mono bg-[#F8FAF9] border border-[#D4DFDA] rounded-xl focus:outline-none focus:bg-white focus:border-[#0D6E52]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#0F1C18]">
                  {editingUser
                    ? 'Nouveau mot de passe (optionnel)'
                    : 'Mot de passe initial'}
                </label>
                <input
                  type="password"
                  value={initialPassword}
                  onChange={(e) => setInitialPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-11 px-3.5 text-sm bg-[#F8FAF9] border border-[#D4DFDA] rounded-xl focus:outline-none focus:bg-white focus:border-[#0D6E52]"
                />
                {(initialPassword.length > 0 || !editingUser) && (
                  <PasswordStrengthMeter password={initialPassword} />
                )}
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-semibold text-[#0F1C18]">
                  Rôle à attribuer
                </span>
                <div className="grid grid-cols-1 gap-2">
                  {ROLE_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    const checked = role === opt.value;
                    return (
                      <label
                        key={opt.value}
                        className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-colors ${
                          checked
                            ? 'bg-[#0D6E52] border-[#0D6E52] text-white'
                            : 'bg-[#F8FAF9] border-[#E2E8E5] text-[#0F1C18] hover:border-[#C5D5CE]'
                        }`}
                      >
                        <span className="text-sm font-semibold">{opt.label}</span>
                        <input
                          type="radio"
                          name="role"
                          value={opt.value}
                          checked={checked}
                          onChange={() => setRole(opt.value)}
                          className="sr-only"
                        />
                        <Icon className="w-4 h-4 shrink-0" />
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  id="cancel-add-btn"
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 h-11 rounded-xl bg-[#F4F7F6] text-[#0F1C18] text-xs font-semibold hover:bg-[#E7EEEC] cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  id="submit-add-btn"
                  type="submit"
                  className="flex-1 h-11 rounded-xl bg-[#0D6E52] hover:bg-[#09553F] text-white text-xs font-semibold cursor-pointer"
                >
                  Enregistrer
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
};
