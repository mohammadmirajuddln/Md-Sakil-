import React, { useState } from 'react';
import {
  User,
  Sun,
  Moon,
  Calendar,
  TrendingUp,
  CircleDollarSign,
  ArrowLeftRight,
  ShieldCheck,
  Crown,
  ChevronRight,
  RotateCcw,
  Server,
  LogIn,
  UserPlus,
  LogOut
} from 'lucide-react';
import { UserProfile, Transaction, Language } from '../types';
import { translations } from '../translations';

interface AccountViewProps {
  user: UserProfile;
  transactions: Transaction[];
  lang: Language;
  onOpenDeposit: () => void;
  onOpenWithdraw: () => void;
  onOpenVip: () => void;
  onResetData: () => void;
  onOpenWinyPayStatus?: () => void;
  onOpenAuth?: (mode: 'signin' | 'signup') => void;
  onLogout?: () => void;
  onOpenAdminPanel?: () => void;
}

export const AccountView: React.FC<AccountViewProps> = ({
  user,
  transactions,
  lang,
  onOpenDeposit,
  onOpenWithdraw,
  onOpenVip,
  onResetData,
  onOpenWinyPayStatus,
  onOpenAuth,
  onLogout,
  onOpenAdminPanel
}) => {
  const [filter, setFilter] = useState<'all' | 'deposit' | 'withdraw' | 'ad_earning'>('all');
  const t = translations[lang];
  const isAdmin = user.isAdmin === true && user.phone === '01866906599';

  const filteredTransactions = transactions.filter((tx) => {
    if (filter === 'all') return true;
    return tx.type === filter;
  });

  return (
    <div className="pb-24 animate-fade-in">
      {/* ACCOUNT HEADER */}
      <div className="bg-white/[0.05] pt-6 pb-5 px-4 rounded-b-3xl text-center border-b border-white/10 relative">
        <div className={`relative w-16 h-16 rounded-full mx-auto flex items-center justify-center border-2 shadow-lg mb-2 ${
          isAdmin ? 'bg-amber-500/20 border-amber-400 text-amber-300' : 'bg-white/10 border-white/20 text-white/80'
        }`}>
          {isAdmin ? <Crown className="w-8 h-8 text-amber-400" /> : <User className="w-8 h-8 text-purple-300" />}
          <div className="absolute -bottom-1 -right-1 bg-gradient-to-r from-amber-400 to-yellow-500 text-black text-[10px] font-black px-2 py-0.5 rounded-full border border-black/40 shadow">
            {isAdmin ? 'ADMIN' : (user.currentVip || 'VIP Free')}
          </div>
        </div>

        <h2 className="text-xl font-bold text-white tracking-wide">{user.username}</h2>
        <p className="text-xs text-white/70 font-mono mt-0.5">
          {user.phone && user.phone !== '01700000000'
            ? user.phone
            : (lang === 'bn' ? 'অ্যাকাউন্টে লগইন করুন' : 'Sign in to your account')}
        </p>

        {/* BALANCE CARD */}
        <div className="mt-4 bg-black/40 backdrop-blur-md p-4 rounded-2xl border border-white/10 shadow-lg">
          <div className="text-xs text-white/70 font-medium">
            {t.currentBalance}
          </div>
          <div className="text-3xl font-extrabold text-[#2ecc71] font-mono my-1 tracking-tight drop-shadow">
            ৳ {user.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </div>

          {/* Action buttons */}
          <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-white/10">
            <button
              onClick={onOpenDeposit}
              className="py-2.5 px-3 rounded-xl font-bold text-xs bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black flex items-center justify-center gap-1.5 shadow active:scale-95 transition"
            >
              <CircleDollarSign className="w-4 h-4" />
              <span>{t.rechargeNow}</span>
            </button>
            <button
              onClick={onOpenWithdraw}
              className="py-2.5 px-3 rounded-xl font-bold text-xs bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white flex items-center justify-center gap-1.5 shadow active:scale-95 transition"
            >
              <ArrowLeftRight className="w-4 h-4" />
              <span>{t.withdrawNow}</span>
            </button>
          </div>

          {/* WITHDRAWAL RULE NOTICE */}
          <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between text-[10px] text-emerald-300">
            <span className="flex items-center gap-1">
              <span>📅</span>
              <span className="font-semibold">{lang === 'bn' ? 'উইথড্র: প্রতি মঙ্গলবার' : 'Withdraw: Every Tuesday'}</span>
            </span>
            <span className="font-mono text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded-md border border-emerald-400/30">
              {lang === 'bn' ? 'কোনো ভ্যাট/চার্জ নেই (০% ফি)' : '0% VAT / No Fee'}
            </span>
          </div>
        </div>
      </div>

      <div className="px-4 mt-5 space-y-5">
        {/* SUPER ADMIN DASHBOARD CARD */}
        {isAdmin && onOpenAdminPanel && (
          <div
            onClick={onOpenAdminPanel}
            className="cursor-pointer p-4 rounded-2xl bg-gradient-to-r from-amber-950/70 via-black/50 to-amber-900/60 border-2 border-amber-400/60 shadow-xl flex items-center justify-between hover:border-amber-300 transition group"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-amber-400 group-hover:scale-110 transition shadow">
                <Crown className="w-7 h-7" />
              </div>
              <div>
                <div className="text-sm font-black text-white flex items-center gap-2">
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-yellow-200">
                    {lang === 'bn' ? 'সুপার এডমিন কন্ট্রোল প্যানেল' : 'Super Admin Dashboard'}
                  </span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-amber-400 text-black font-black uppercase">
                    ADMIN
                  </span>
                </div>
                <p className="text-[11px] text-amber-300/80 font-mono mt-0.5">
                  {lang === 'bn' ? 'ইউজার ব্যালেন্স, পেন্ডিং উইথড্র ও নোটিশ ম্যানেজ করুন' : 'Manage balances, approve requests & notices'}
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-amber-300 group-hover:translate-x-1 transition" />
          </div>
        )}

        {/* INCOME HISTORY GRID */}
        <div>
          <h3 className="text-sm font-bold text-[#ff8dfb] mb-3 px-1">
            {t.incomeHistory}
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white/[0.05] p-3.5 rounded-2xl border border-white/10 flex flex-col gap-1">
              <Sun className="w-5 h-5 text-[#f1c40f] mb-1" />
              <span className="text-xs text-white/60">{t.todayIncome}</span>
              <span className="text-base font-bold text-white font-mono">
                ৳ {user.todayIncome.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
            </div>

            <div className="bg-white/[0.05] p-3.5 rounded-2xl border border-white/10 flex flex-col gap-1">
              <Moon className="w-5 h-5 text-[#3498db] mb-1" />
              <span className="text-xs text-white/60">{t.yesterdayIncome}</span>
              <span className="text-base font-bold text-white font-mono">
                ৳ {user.yesterdayIncome.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
            </div>

            <div className="bg-white/[0.05] p-3.5 rounded-2xl border border-white/10 flex flex-col gap-1">
              <Calendar className="w-5 h-5 text-[#9b59b6] mb-1" />
              <span className="text-xs text-white/60">{t.thisMonthIncome}</span>
              <span className="text-base font-bold text-white font-mono">
                ৳ {user.monthIncome.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
            </div>

            <div className="bg-white/[0.05] p-3.5 rounded-2xl border border-white/10 flex flex-col gap-1">
              <TrendingUp className="w-5 h-5 text-[#2ecc71] mb-1" />
              <span className="text-xs text-white/60">{t.totalEarned}</span>
              <span className="text-base font-bold text-white font-mono">
                ৳ {user.totalIncome.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </div>

        {/* VIP STATUS BANNER */}
        <div
          onClick={onOpenVip}
          className="cursor-pointer p-3.5 rounded-2xl bg-gradient-to-r from-purple-900/60 to-indigo-900/60 border border-purple-500/30 flex items-center justify-between hover:border-purple-400 transition"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-400">
              <Crown className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                <span>{user.currentVip ? `Active VIP: ${user.currentVip}` : 'Upgrade to VIP (A1-A10)'}</span>
              </div>
              <p className="text-[11px] text-white/60">
                {user.currentVip ? (lang === 'bn' ? 'মেয়াদ: ৬ মাস' : 'Validity: 6 Months') : 'Earn high daily ad rewards'}
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-white/40" />
        </div>

        {/* GATEWAY STATUS CHECKER CARD (ADMIN ONLY) */}
        {isAdmin && onOpenWinyPayStatus && (
          <div
            onClick={onOpenWinyPayStatus}
            className="cursor-pointer p-3.5 rounded-2xl bg-gradient-to-r from-emerald-950/70 via-black/40 to-purple-950/70 border border-emerald-400/40 flex items-center justify-between hover:border-emerald-300 transition shadow-lg"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
                <Server className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-bold text-white flex items-center gap-2">
                  <span>{lang === 'bn' ? 'পেমেন্ট গেটওয়ে স্ট্যাটাস' : 'Payment Gateway Status'}</span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-emerald-400 text-black font-extrabold uppercase">
                    LIVE
                  </span>
                </div>
                <p className="text-[11px] text-emerald-300/80 font-mono">
                  Admin Only • Live bKash & Nagad Gateway
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-white/40" />
          </div>
        )}

        {/* TRANSACTION HISTORY */}
        <div className="bg-white/[0.05] p-4 rounded-2xl border border-white/10">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              {t.transactionHistory}
            </h4>
            <div className="flex gap-1 text-[11px]">
              {(['all', 'deposit', 'withdraw', 'ad_earning'] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setFilter(mode)}
                  className={`px-2 py-0.5 rounded-md capitalize font-medium transition ${
                    filter === mode
                      ? 'bg-purple-600 text-white font-bold'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  {mode === 'all'
                    ? t.all
                    : mode === 'deposit'
                    ? t.depositTab
                    : mode === 'withdraw'
                    ? t.withdrawTab
                    : t.tasksTab}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-white/5 space-y-2">
            {filteredTransactions.length === 0 ? (
              <div className="text-center py-6 text-xs text-white/40">
                কোনো লেনদেন পাওয়া যায়নি
              </div>
            ) : (
              filteredTransactions.map((tx) => (
                <div key={tx.id} className="pt-2 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-semibold text-white flex items-center gap-1.5">
                      <span>{tx.title}</span>
                      {tx.method && (
                        <span className="text-[10px] uppercase font-mono px-1 py-0.2 bg-white/10 rounded text-purple-300">
                          {tx.method}
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-white/50 font-mono mt-0.5">
                      {tx.date} {tx.trxId ? `• Trx: ${tx.trxId}` : ''}
                    </div>
                  </div>

                  <div className="text-right">
                    <div
                      className={`font-bold font-mono text-sm ${
                        tx.type === 'deposit' || tx.type === 'ad_earning' || tx.type === 'referral_bonus'
                          ? 'text-[#2ecc71]'
                          : 'text-rose-400'
                      }`}
                    >
                      {tx.type === 'deposit' || tx.type === 'ad_earning' || tx.type === 'referral_bonus'
                        ? '+'
                        : '-'}
                      ৳{tx.amount.toLocaleString('en-US')}
                    </div>
                    <span className="text-[10px] text-emerald-400/80 font-medium">
                      {tx.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* AUTH & ACCOUNT ACTIONS */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-950/60 via-black/40 to-indigo-950/60 border border-white/10 shadow-lg space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-purple-400" />
              <span>{lang === 'bn' ? 'একাউন্ট ব্যবস্থাপনা ও লগইন' : 'Account & Access'}</span>
            </h4>
            <span className="text-[10px] text-white/50 font-mono">
              {user.phone && user.phone !== '01700000000' ? user.phone : ''}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs font-bold">
            <button
              onClick={() => onOpenAuth?.('signin')}
              className="py-2.5 px-3 rounded-xl bg-purple-600/30 hover:bg-purple-600/50 active:scale-95 border border-purple-400/40 text-purple-200 flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5 text-purple-300" />
              <span>{lang === 'bn' ? 'লগইন করুন' : 'Sign In'}</span>
            </button>

            <button
              onClick={() => onOpenAuth?.('signup')}
              className="py-2.5 px-3 rounded-xl bg-emerald-600/30 hover:bg-emerald-600/50 active:scale-95 border border-emerald-400/40 text-emerald-300 flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5 text-emerald-400" />
              <span>{lang === 'bn' ? 'নতুন সাইন আপ' : 'Sign Up'}</span>
            </button>
          </div>

          {onLogout && (
            <button
              onClick={onLogout}
              className="w-full py-2 px-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 active:scale-95 border border-rose-500/30 text-rose-300 text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-400" />
              <span>{lang === 'bn' ? 'লগআউট / একাউন্ট পরিবর্তন' : 'Logout / Switch Account'}</span>
            </button>
          )}
        </div>

        {/* ADMIN RESET */}
        {isAdmin && (
          <div className="pt-2 flex justify-center">
            <button
              onClick={onResetData}
              className="flex items-center gap-1.5 text-xs text-white/40 hover:text-white/80 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{lang === 'bn' ? 'অ্যাডমিন ক্যাশ রিসেট' : 'Reset Cache'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
