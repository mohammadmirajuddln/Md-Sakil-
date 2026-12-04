import React, { useState } from 'react';
import { User, ClipboardList, Headset, Globe, ChevronDown, Check, LogIn, Crown } from 'lucide-react';
import { Language, UserProfile } from '../types';
import { translations } from '../translations';

interface HeaderProps {
  user: UserProfile;
  lang: Language;
  onLanguageChange: (lang: Language) => void;
  onOpenRecords: () => void;
  onOpenSupport: () => void;
  onOpenAuth?: (mode: 'signin' | 'signup') => void;
  onOpenAdminPanel?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  user,
  lang,
  onLanguageChange,
  onOpenRecords,
  onOpenSupport,
  onOpenAuth,
  onOpenAdminPanel
}) => {
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const t = translations[lang];
  const isAdmin = user.isAdmin === true && user.phone === '01866906599';

  return (
    <header className="relative flex justify-between items-center px-4 py-3.5 z-20">
      <div
        onClick={() => onOpenAuth?.('signin')}
        className="flex items-center gap-3 cursor-pointer group"
        title={lang === 'bn' ? 'লগইন বা একাউন্ট পরিবর্তন করুন' : 'Click to Sign In or Switch Account'}
      >
        <div className={`relative w-12 h-12 rounded-full flex items-center justify-center text-white/70 border-2 shadow-inner group-hover:scale-105 transition ${
          isAdmin ? 'bg-amber-500/20 border-amber-400 text-amber-300' : 'bg-white/10 border-white/15'
        }`}>
          {isAdmin ? <Crown className="w-6 h-6 text-amber-400" /> : <User className="w-6 h-6 text-purple-300" />}
          {user.currentVip && (
            <span className="absolute -bottom-1 -right-1 bg-gradient-to-r from-amber-500 to-yellow-400 text-black text-[10px] font-extrabold px-1.5 py-0.5 rounded-full border border-black/40">
              {isAdmin ? 'ADMIN' : user.currentVip}
            </span>
          )}
        </div>
        <div>
          <div className="flex items-center gap-1.5">
            <h2 className="text-xl font-bold text-[#ff8dfb] tracking-wide leading-tight">
              {t.appName}
            </h2>
            {isAdmin && (
              <span className="bg-amber-500 text-black text-[9px] font-black px-1.5 py-0.2 rounded font-mono uppercase tracking-wide">
                ADMIN
              </span>
            )}
          </div>
          <p className="text-xs text-white/75 font-mono group-hover:text-purple-300 transition flex items-center gap-1">
            <span>{user.username}</span>
            <span className="text-[10px] text-purple-400 font-sans">▾</span>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Admin Dashboard Quick Button */}
        {isAdmin && onOpenAdminPanel && (
          <button
            onClick={onOpenAdminPanel}
            className="h-8 sm:h-9 px-2.5 sm:px-3 rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black text-xs font-black flex items-center gap-1 shadow-md shadow-amber-950/40 border border-amber-300 active:scale-95 transition cursor-pointer"
            title={lang === 'bn' ? 'এডমিন প্যানেল' : 'Admin Panel'}
          >
            <Crown className="w-3.5 h-3.5" />
            <span className="text-[11px] sm:text-xs">{lang === 'bn' ? 'এডমিন' : 'Admin'}</span>
          </button>
        )}

        {/* Quick Sign In / Sign Up trigger */}
        <button
          onClick={() => onOpenAuth?.('signin')}
          className="h-8 sm:h-9 px-2.5 sm:px-3 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold flex items-center gap-1 shadow-md shadow-purple-950/40 border border-purple-400/40 active:scale-95 transition cursor-pointer"
          title={lang === 'bn' ? 'সাইন ইন / সাইন আপ' : 'Sign In / Sign Up'}
        >
          <LogIn className="w-3.5 h-3.5 text-amber-300" />
          <span className="text-[11px] sm:text-xs">{lang === 'bn' ? 'লগইন' : 'Login'}</span>
        </button>
        <button
          onClick={onOpenRecords}
          title={t.transactionHistory}
          className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 transition flex items-center justify-center text-white border border-white/10 shadow"
        >
          <ClipboardList className="w-4 h-4" />
        </button>

        <button
          onClick={onOpenSupport}
          title={t.helpCenter}
          className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 transition flex items-center justify-center text-white border border-white/10 shadow"
        >
          <Headset className="w-4 h-4" />
        </button>

        <div className="relative">
          <button
            onClick={() => setLangMenuOpen(!langMenuOpen)}
            className="h-9 px-3 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 transition flex items-center gap-1.5 text-xs font-semibold text-white border border-white/15 shadow"
          >
            <Globe className="w-3.5 h-3.5 text-purple-300" />
            <span>{lang === 'bn' ? 'বাংলা' : 'English'}</span>
            <ChevronDown className="w-3.5 h-3.5 opacity-70" />
          </button>

          {langMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setLangMenuOpen(false)}
              />
              <div className="absolute right-0 mt-2 w-32 rounded-xl bg-[#230d45] border border-white/20 shadow-2xl p-1.5 z-40 text-xs">
                <button
                  onClick={() => {
                    onLanguageChange('bn');
                    setLangMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition ${
                    lang === 'bn' ? 'bg-purple-600/40 text-purple-200 font-bold' : 'hover:bg-white/10 text-white/80'
                  }`}
                >
                  <span>বাংলা (BN)</span>
                  {lang === 'bn' && <Check className="w-3.5 h-3.5 text-purple-300" />}
                </button>
                <button
                  onClick={() => {
                    onLanguageChange('en');
                    setLangMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition ${
                    lang === 'en' ? 'bg-purple-600/40 text-purple-200 font-bold' : 'hover:bg-white/10 text-white/80'
                  }`}
                >
                  <span>English (EN)</span>
                  {lang === 'en' && <Check className="w-3.5 h-3.5 text-purple-300" />}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
