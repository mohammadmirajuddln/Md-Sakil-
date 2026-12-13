import React from 'react';
import { Home, PiggyBank, UserPlus, User } from 'lucide-react';
import { PageType, Language } from '../types';
import { translations } from '../translations';

interface BottomNavProps {
  currentPage: PageType;
  lang: Language;
  onNavigate: (page: PageType) => void;
  onScrollToVip: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  currentPage,
  lang,
  onNavigate
}) => {
  const t = translations[lang];

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] bg-[#1a0b36]/95 backdrop-blur-lg border-t border-white/10 z-40 flex justify-around items-center py-2 px-2 shadow-2xl">
      {/* 1. HOME */}
      <button
        onClick={() => onNavigate('home')}
        className={`flex flex-col items-center gap-1 text-[11px] font-medium transition cursor-pointer flex-1 ${
          currentPage === 'home' ? 'text-[#b19ffb] font-bold' : 'text-white/50 hover:text-white/80'
        }`}
      >
        <Home className={`w-5 h-5 ${currentPage === 'home' ? 'text-[#b19ffb]' : 'text-white/50'}`} />
        <span>{t.home}</span>
      </button>

      {/* 2. INVEST */}
      <button
        onClick={() => onNavigate('invest')}
        className={`flex flex-col items-center gap-1 text-[11px] font-medium transition cursor-pointer flex-1 ${
          currentPage === 'invest' ? 'text-[#b19ffb] font-bold' : 'text-white/50 hover:text-white/80'
        }`}
      >
        <PiggyBank className={`w-5 h-5 ${currentPage === 'invest' ? 'text-[#b19ffb]' : 'text-white/50'}`} />
        <span>{t.invest}</span>
      </button>

      {/* 3. REFERRAL (রেফারেল মেনু) */}
      <button
        onClick={() => onNavigate('team')}
        className={`flex flex-col items-center gap-1 text-[11px] font-medium transition cursor-pointer flex-1 ${
          currentPage === 'team' ? 'text-[#b19ffb] font-bold' : 'text-white/50 hover:text-white/80'
        }`}
      >
        <UserPlus className={`w-5 h-5 ${currentPage === 'team' ? 'text-[#b19ffb]' : 'text-white/50'}`} />
        <span>{lang === 'bn' ? 'রেফারেল' : 'Referral'}</span>
      </button>

      {/* 5. ACCOUNT / ME */}
      <button
        onClick={() => onNavigate('account')}
        className={`flex flex-col items-center gap-1 text-[11px] font-medium transition cursor-pointer flex-1 ${
          currentPage === 'account' ? 'text-[#b19ffb] font-bold' : 'text-white/50 hover:text-white/80'
        }`}
      >
        <User className={`w-5 h-5 ${currentPage === 'account' ? 'text-[#b19ffb]' : 'text-white/50'}`} />
        <span>{t.me}</span>
      </button>
    </nav>
  );
};

