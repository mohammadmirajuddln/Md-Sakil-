import React from 'react';
import { Home, PiggyBank, Trophy, UserPlus, User } from 'lucide-react';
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

      {/* CENTER FLOATING BUTTON: WINNERS & LIVE MEMBERS */}
      <div className="flex-1 flex justify-center -mt-6">
        <button
          onClick={() => onNavigate('tasks')}
          title={t.tasks}
          className={`w-12 h-12 rounded-full bg-gradient-to-tr from-[#193d28] via-[#2d1257] to-[#125435] border-2 border-[#10b981] shadow-[0_0_18px_rgba(16,185,129,0.65)] flex items-center justify-center text-white active:scale-95 transition hover:scale-105 cursor-pointer ${
            currentPage === 'tasks' ? 'ring-2 ring-emerald-300' : ''
          }`}
        >
          <Trophy className="w-6 h-6 text-amber-300 animate-pulse" />
        </button>
      </div>

      {/* 4. REFERRAL (রেফারেল মেনু) */}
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

