import React from 'react';
import {
  Crown,
  Award,
  Zap,
  Sparkles,
  Gem,
  Feather,
  Shield,
  Flame,
  Star,
  Trophy,
  Play
} from 'lucide-react';
import { VIPPackage, Language } from '../types';
import { translations } from '../translations';

interface VipCardProps {
  pkg: VIPPackage;
  isCurrentVip: boolean;
  userBalance: number;
  lang: Language;
  onUnlock: (pkg: VIPPackage) => void;
  onWatchAds: () => void;
}

export const VipCard: React.FC<VipCardProps> = ({
  pkg,
  isCurrentVip,
  lang,
  onUnlock,
  onWatchAds
}) => {
  const t = translations[lang];

  // Map icon name to Lucide component
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'crown': return Crown;
      case 'award': return Award;
      case 'zap': return Zap;
      case 'sparkles': return Sparkles;
      case 'gem': return Gem;
      case 'feather': return Feather;
      case 'shield': return Shield;
      case 'flame': return Flame;
      case 'star': return Star;
      case 'trophy': return Trophy;
      default: return Crown;
    }
  };

  const IconComponent = getIcon(pkg.icon);

  return (
    <div
      className={`relative mx-4 mb-4 rounded-2xl p-4 bg-white/[0.06] backdrop-blur-md border transition-all duration-300 hover:border-emerald-400/60 hover:bg-emerald-950/25 shadow-lg ${
        isCurrentVip
          ? 'border-amber-400/60 ring-2 ring-amber-400/20 bg-purple-950/40'
          : 'border-emerald-500/40 bg-emerald-950/15 ring-1 ring-emerald-400/20 shadow-[0_0_20px_rgba(16,185,129,0.1)]'
      }`}
    >
      {/* CARD HEADER */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-lg font-bold text-white">
          <IconComponent className="w-5 h-5 text-emerald-400" />
          <span>{pkg.name}</span>
          {pkg.popular && (
            <span className="text-[10px] font-extrabold uppercase tracking-wider bg-emerald-500/25 text-emerald-300 border border-emerald-400/40 px-2 py-0.5 rounded-full">
              {lang === 'bn' ? 'জনপ্রিয়' : 'POPULAR'}
            </span>
          )}
        </div>
        <span
          className={`px-3 py-0.5 rounded-full text-xs font-semibold ${
            isCurrentVip
              ? 'bg-amber-500/25 text-amber-300 border border-amber-400/40'
              : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
          }`}
        >
          {isCurrentVip ? t.activeNow : t.unlockStatus}
        </span>
      </div>

      {/* CARD CONTENT */}
      <div className="flex gap-4 mb-3.5">
        {/* VIP BADGE BOX */}
        <div className="w-[82px] min-h-[92px] rounded-xl border flex flex-col items-center justify-center font-bold text-lg text-white shadow-inner shrink-0 bg-emerald-500/10 border-emerald-400/30 text-emerald-200">
          <Gem className="w-6 h-6 mb-1 drop-shadow text-emerald-400" />
          <span className="tracking-wide">{pkg.name}</span>
        </div>

        {/* INFO LIST */}
        <div className="flex-1 flex flex-col justify-center gap-1.5 text-xs">
          <div className="flex justify-between items-center text-white/70">
            <span>{t.duration}</span>
            <span className="font-semibold text-white">
              {pkg.durationText || (lang === 'bn' ? '৬ মাস (১৮০ দিন)' : '6 Months (180 Days)')}
            </span>
          </div>
          <div className="flex justify-between items-center text-white/70">
            <span>{t.simpleInterest}</span>
            <span className="font-bold text-[#2ecc71]">
              ৳ {pkg.daily.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
          </div>
          <div className="flex justify-between items-center text-white/70">
            <span>{t.dailyIncome}</span>
            <span className="font-bold text-[#2ecc71]">
              ৳ {pkg.daily.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
          </div>
          <div className="flex justify-between items-center text-white/70">
            <span>{t.totalIncome60}</span>
            <span className="font-bold text-[#2ecc71]">
              ৳ {pkg.total.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </div>

      {/* CARD FOOTER */}
      <div className="flex justify-between items-center pt-3 border-t border-white/10">
        <span className="text-xs text-white/50 font-mono">
          {t.effectiveTime}: {isCurrentVip ? (lang === 'bn' ? '৬ মাস সক্রিয়' : '6 Months Active') : (lang === 'bn' ? '৬ মাস' : '6 Months')}
        </span>

        {isCurrentVip ? (
          <div className="flex items-center gap-1.5 px-5 py-2 rounded-full font-bold text-xs bg-emerald-500/25 border border-emerald-400/50 text-emerald-300 shadow-md">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>{lang === 'bn' ? 'সক্রিয় প্ল্যান' : 'Active Plan'}</span>
          </div>
        ) : (
          /* BIGGER, PROMINENT GREEN UNLOCK BUTTON FOR ALL A1 TO A10 */
          <button
            onClick={() => onUnlock(pkg)}
            className="flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-full font-extrabold text-sm sm:text-base bg-gradient-to-r from-emerald-500 via-green-500 to-emerald-600 hover:from-emerald-400 hover:to-green-400 text-white shadow-[0_0_22px_rgba(16,185,129,0.55)] border-2 border-emerald-300 ring-2 ring-emerald-400/40 hover:scale-105 active:scale-95 transition cursor-pointer"
          >
            <span className="text-white text-base sm:text-lg font-black tracking-wide drop-shadow">
              ৳ {pkg.price.toLocaleString('en-US')}
            </span>
            <span className="text-emerald-100 font-bold border-l border-emerald-300/40 pl-2">
              {t.unlockNow}
            </span>
          </button>
        )}
      </div>
    </div>
  );
};
