import React from 'react';
import { ArrowUp } from 'lucide-react';

interface ScrollToTopButtonProps {
  bottomClassName?: string;
}

export const ScrollToTopButton: React.FC<ScrollToTopButtonProps> = ({
  bottomClassName = 'bottom-20',
}) => {
  return (
    <button
      type="button"
      aria-label="Haut de page"
      title="Haut de page"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className={`fixed ${bottomClassName} right-4 sm:right-6 z-40 w-11 h-11 rounded-full bg-white text-[#0D6E52] border border-[#D4DFDA] shadow-[0_6px_18px_rgba(15,28,24,0.12)] hover:bg-[#EAF4F0] hover:border-[#0D6E52] active:scale-95 flex items-center justify-center transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0D6E52]`}
    >
      <ArrowUp className="w-5 h-5" />
    </button>
  );
};
