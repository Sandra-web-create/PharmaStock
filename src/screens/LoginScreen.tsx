import React, { useState } from 'react';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { PasswordStrengthMeter } from '../components/PasswordStrengthMeter';
import { ScrollToTopButton } from '../components/ScrollToTopButton';
import { PHARMACY_HERO_URL } from '../data/pharmacyData';
import { PharmacyUser, ScreenId, TransitionType } from '../types';

interface LoginScreenProps {
  pharmacyName: string;
  users: PharmacyUser[];
  selectedUserId: string;
  onSelectUser: (userId: string) => void;
  onNavigate: (screen: ScreenId, transition: TransitionType) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  pharmacyName,
  users,
  selectedUserId,
  onSelectUser,
  onNavigate,
}) => {
  const activeUsers = users.filter((u) => u.active);
  const selectedUser =
    activeUsers.find((u) => u.id === selectedUserId) ?? activeUsers[0];

  const [email, setEmail] = useState(
    selectedUser?.email ?? 'a.kamga@pharmacie-des-immeubles.cm'
  );
  const [password, setPassword] = useState('Pharma@2026');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [imageError, setImageError] = useState(false);

  const handlePickProfile = (user: PharmacyUser) => {
    onSelectUser(user.id);
    setEmail(user.email);
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError(
        'Veuillez saisir votre identifiant professionnel et votre mot de passe.'
      );
      return;
    }
    const matched = users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (matched) {
      if (!matched.active) {
        setError('Ce compte a été désactivé par l’administrateur.');
        return;
      }
      onSelectUser(matched.id);
    }
    setError('');
    onNavigate('accueil', 'push');
  };

  return (
    <main className="min-h-screen bg-[#F6F8F7] pharmacy-bg-pattern grid lg:grid-cols-2 items-stretch">
      {/* Left column: Minimalist Login Form */}
      <div className="flex flex-col justify-between px-6 py-8 sm:px-12 lg:px-16 xl:px-24">
        <div className="flex items-center justify-between">
          <span
            className="text-lg font-bold tracking-tight text-[#0F1C18] whitespace-nowrap"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            PharmaStock AI
          </span>
          <span className="text-xs font-medium text-[#5C6F67] whitespace-nowrap">
            {pharmacyName}
          </span>
        </div>

        <div className="w-full max-w-md mx-auto my-8 bg-white/95 border border-[#E2E8E5] rounded-2xl p-6 sm:p-8 shadow-xs">
          <p className="text-sm font-medium text-[#0D6E52] mb-2">
            Espace officinal sécurisé
          </p>
          <h1
            className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F1C18] mb-3"
            style={{ textWrap: 'balance' }}
          >
            Connexion à votre pharmacie
          </h1>
          <p className="text-[15px] leading-relaxed text-[#5C6F67] mb-6">
            Accédez au suivi des stocks en temps réel, aux ventes comptoir et aux prévisions de réassort.
          </p>

          {/* Active profile switcher for testing role permissions */}
          <div className="mb-5">
            <p className="text-xs font-medium text-[#4A5D55] mb-2">
              Profil de session
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
              {activeUsers.slice(0, 3).map((u) => {
                const isSelected = selectedUser?.id === u.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => handlePickProfile(u)}
                    className={`px-2.5 py-2 text-left rounded-xl border transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#0D6E52] bg-[#EAF4F0] text-[#0D6E52]'
                        : 'border-[#E2E8E5] bg-[#F8FAF9] text-[#4A5D55] hover:border-[#C5D5CE]'
                    }`}
                  >
                    <span className="block text-xs font-semibold truncate">
                      {u.fullName}
                    </span>
                    <span className="block text-[11px] opacity-85 truncate">
                      {u.role}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div>
              <label
                htmlFor="login-email"
                className="block text-sm font-medium text-[#0F1C18] mb-1.5"
              >
                Identifiant professionnel
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#6B7F77] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nom@pharmacie-des-immeubles.cm"
                  autoComplete="email"
                  className="w-full h-11 pl-10 pr-4 text-sm text-[#0F1C18] bg-[#F8FAF9] border border-[#D4DFDA] rounded-xl focus:outline-none focus:bg-white focus:border-[#0D6E52] transition-colors"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-sm font-medium text-[#0F1C18]"
                >
                  Mot de passe
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setError(
                      'Un lien de réinitialisation a été envoyé à l’administrateur.'
                    )
                  }
                  className="text-xs font-medium text-[#0D6E52] hover:underline cursor-pointer"
                >
                  Mot de passe oublié ?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#6B7F77] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Votre mot de passe"
                  autoComplete="current-password"
                  className="w-full h-11 pl-10 pr-11 text-sm text-[#0F1C18] bg-[#F8FAF9] border border-[#D4DFDA] rounded-xl focus:outline-none focus:bg-white focus:border-[#0D6E52] transition-colors"
                />
                <button
                  type="button"
                  aria-label={
                    showPassword
                      ? 'Masquer le mot de passe'
                      : 'Afficher le mot de passe'
                  }
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-[#5C6F67] hover:text-[#0F1C18] rounded-lg cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              <PasswordStrengthMeter password={password} />
            </div>

            <label className="flex items-center gap-2.5 text-sm text-[#4A5D55] cursor-pointer select-none min-h-[40px]">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-[#CBD7D1] accent-[#0D6E52]"
              />
              <span>Maintenir cette session sur le poste comptoir</span>
            </label>

            {error && (
              <p
                role="alert"
                className="text-sm text-[#0D6E52] bg-[#EAF4F0] border border-[#C6E2D7] rounded-xl px-3.5 py-2.5"
              >
                {error}
              </p>
            )}

            <button
              id="submitBtn"
              type="submit"
              className="w-full h-12 px-5 bg-[#0D6E52] hover:bg-[#09553F] active:scale-[0.99] text-white text-sm font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap"
            >
              Se connecter
            </button>
          </form>
        </div>

        <p className="text-xs text-[#6B7F77]">
          © 2026 PharmaStock AI · Conforme HDS & traçabilité CIP-13
        </p>
      </div>

      {/* Right column: Editorial pharmacy visual */}
      <div className="hidden lg:block relative overflow-hidden bg-[#0F2C22]">
        {!imageError ? (
          <img
            src={PHARMACY_HERO_URL}
            alt={`Intérieur lumineux de la ${pharmacyName}`}
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#0D6E52] to-[#08241C]" />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#081C15]/85 via-[#081C15]/25 to-transparent"
        />
        <div className="absolute bottom-10 left-10 right-10 text-white max-w-lg">
          <p className="text-xs font-medium tracking-wide text-[#A7DFC9] mb-2">
            {pharmacyName} · Douala
          </p>
          <p
            className="text-2xl font-semibold leading-snug"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Maîtrisez vos ruptures, simplifiez la délivrance comptoir et anticipez la demande saisonnière.
          </p>
        </div>
      </div>
      <ScrollToTopButton bottomClassName="bottom-5" />
    </main>
  );
};
