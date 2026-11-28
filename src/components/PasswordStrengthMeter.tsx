import React from 'react';

interface PasswordStrengthMeterProps {
  password: string;
}

export interface PasswordStrengthInfo {
  level: 0 | 1 | 2 | 3;
  label: string;
  textColor: string;
  barColor: string;
  checks: {
    length: boolean;
    upper: boolean;
    digit: boolean;
    special: boolean;
  };
}

export function evaluatePasswordStrength(password: string): PasswordStrengthInfo {
  const checks = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password) && /[a-z]/.test(password),
    digit: /\d/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };

  if (!password) {
    return {
      level: 0,
      label: 'Non saisi',
      textColor: 'text-[#6B7F77]',
      barColor: 'bg-[#E2E8E5]',
      checks,
    };
  }

  const score =
    (checks.length ? 1 : 0) +
    (checks.upper ? 1 : 0) +
    (checks.digit ? 1 : 0) +
    (checks.special ? 1 : 0);

  if (password.length < 6 || score <= 1) {
    return {
      level: 1,
      label: 'Faible',
      textColor: 'text-[#B91C1C]',
      barColor: 'bg-[#DC2626]',
      checks,
    };
  }

  if (score <= 3) {
    return {
      level: 2,
      label: 'Moyen',
      textColor: 'text-[#B45309]',
      barColor: 'bg-[#D97706]',
      checks,
    };
  }

  return {
    level: 3,
    label: 'Fort',
    textColor: 'text-[#15803D]',
    barColor: 'bg-[#0D6E52]',
    checks,
  };
}

export const PasswordStrengthMeter: React.FC<PasswordStrengthMeterProps> = ({
  password,
}) => {
  const info = evaluatePasswordStrength(password);

  return (
    <div className="space-y-1.5 pt-1" aria-live="polite">
      <div className="flex items-center justify-between text-xs">
        <span className="text-[#5C6F67]">Niveau de sécurité</span>
        <span className={`font-semibold ${info.textColor}`}>{info.label}</span>
      </div>

      <div className="grid grid-cols-3 gap-1.5" aria-hidden="true">
        {[1, 2, 3].map((step) => (
          <div
            key={step}
            className={`h-1.5 rounded-full transition-colors ${
              info.level >= step ? info.barColor : 'bg-[#E2E8E5]'
            }`}
          />
        ))}
      </div>

      <p className="text-[11px] text-[#5C6F67] leading-snug">
        <span className={info.checks.length ? 'text-[#0D6E52] font-medium' : ''}>
          8+ caractères
        </span>
        {' · '}
        <span className={info.checks.upper ? 'text-[#0D6E52] font-medium' : ''}>
          Majuscule/minuscule
        </span>
        {' · '}
        <span className={info.checks.digit ? 'text-[#0D6E52] font-medium' : ''}>
          Chiffre
        </span>
        {' · '}
        <span className={info.checks.special ? 'text-[#0D6E52] font-medium' : ''}>
          Symbole
        </span>
      </p>
    </div>
  );
};
