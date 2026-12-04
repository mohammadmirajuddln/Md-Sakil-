import React from 'react';
import {
  CircleDollarSign,
  PiggyBank,
  ArrowLeftRight,
  Building2,
  Smartphone,
  Users,
  Crown,
  Headphones
} from 'lucide-react';
import { Language } from '../types';

interface MenuGridProps {
  lang: Language;
  onOpenDeposit: () => void;
  onOpenWithdraw: () => void;
  onOpenInvest: () => void;
  onOpenAccount: () => void;
  onOpenApp: () => void;
  onOpenTeam: () => void;
  onScrollToVip: () => void;
  onOpenHelp: () => void;
}

export const MenuGrid: React.FC<MenuGridProps> = ({
  lang,
  onOpenDeposit,
  onOpenWithdraw,
  onOpenInvest,
  onOpenAccount,
  onOpenApp,
  onOpenTeam,
  onScrollToVip,
  onOpenHelp
}) => {
  const isBn = lang === 'bn';

  const menuItems = [
    {
      id: 'deposit',
      titleBn: 'ডিপোজিট',
      titleEn: 'Deposit',
      icon: CircleDollarSign,
      color: 'text-[#f1c40f]',
      bgGlow: 'hover:shadow-[0_0_20px_rgba(241,196,15,0.3)]',
      onClick: onOpenDeposit
    },
    {
      id: 'invest',
      titleBn: 'বিনিয়োগ',
      titleEn: 'Invest',
      icon: PiggyBank,
      color: 'text-[#2ecc71]',
      bgGlow: 'hover:shadow-[0_0_20px_rgba(46,204,113,0.3)]',
      onClick: onOpenInvest
    },
    {
      id: 'withdraw',
      titleBn: 'উইথড্র',
      titleEn: 'Withdraw',
      icon: ArrowLeftRight,
      color: 'text-[#3498db]',
      bgGlow: 'hover:shadow-[0_0_20px_rgba(52,152,219,0.3)]',
      onClick: onOpenWithdraw
    },
    {
      id: 'company',
      titleBn: 'অ্যাকাউন্ট',
      titleEn: 'Company',
      icon: Building2,
      color: 'text-[#e74c3c]',
      bgGlow: 'hover:shadow-[0_0_20px_rgba(231,76,60,0.3)]',
      onClick: onOpenAccount
    },
    {
      id: 'app',
      titleBn: 'অ্যাপ',
      titleEn: 'App',
      icon: Smartphone,
      color: 'text-[#9b59b6]',
      bgGlow: 'hover:shadow-[0_0_20px_rgba(155,89,182,0.3)]',
      onClick: onOpenApp
    },
    {
      id: 'team',
      titleBn: 'টিম',
      titleEn: 'Team',
      icon: Users,
      color: 'text-[#3498db]',
      bgGlow: 'hover:shadow-[0_0_20px_rgba(52,152,219,0.3)]',
      onClick: onOpenTeam
    },
    {
      id: 'vip',
      titleBn: 'ভিআইপি',
      titleEn: 'VIP',
      icon: Crown,
      color: 'text-[#f39c12]',
      bgGlow: 'hover:shadow-[0_0_20px_rgba(243,156,18,0.3)]',
      onClick: onScrollToVip
    },
    {
      id: 'help',
      titleBn: 'হেল্প',
      titleEn: 'Help Center',
      icon: Headphones,
      color: 'text-[#a855f7]',
      bgGlow: 'hover:shadow-[0_0_20px_rgba(168,85,247,0.3)]',
      onClick: onOpenHelp
    }
  ];

  return (
    <div className="grid grid-cols-4 gap-3 px-4 mb-5">
      {menuItems.map((item) => {
        const IconComponent = item.icon;
        return (
          <button
            key={item.id}
            onClick={item.onClick}
            className="flex flex-col items-center text-center group cursor-pointer transition focus:outline-none"
          >
            <div
              className={`w-[60px] h-[60px] rounded-[20px] bg-white/10 group-hover:bg-white/15 flex items-center justify-center text-2xl mb-1.5 border border-white/15 shadow-[0_4px_15px_rgba(0,0,0,0.25)] transition duration-200 group-active:scale-95 ${item.bgGlow}`}
            >
              <IconComponent className={`w-7 h-7 ${item.color} transition-transform group-hover:scale-110`} />
            </div>
            <span className="text-xs font-semibold text-white/95 leading-tight">
              {isBn ? item.titleBn : item.titleEn}
            </span>
            <span className="text-[10px] text-white/60 font-mono scale-90 -mt-0.5">
              {isBn ? item.titleEn : item.titleBn}
            </span>
          </button>
        );
      })}
    </div>
  );
};
