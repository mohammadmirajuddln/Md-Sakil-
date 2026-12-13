import React, { useState, useEffect } from 'react';
import { X, Wallet, AlertCircle, Calendar, CheckCircle2, Sparkles } from 'lucide-react';
import { Language } from '../types';
import { translations } from '../translations';
import { BkashLogo, NagadLogo } from './PaymentLogos';
import { initiateSavexPayWithdraw } from '../services/winypayService';

interface WithdrawModalProps {
  isOpen: boolean;
  currentBalance: number;
  userPhone?: string;
  userName?: string;
  lang: Language;
  onClose: () => void;
  onSubmitWithdraw: (amount: number, method: 'bkash' | 'nagad', recipientPhone: string, isInstant?: boolean) => void;
}

// 9 APPROVED WITHDRAWAL TIERS
export const APPROVED_WITHDRAWAL_TIERS = [
  350,
  1200,
  3100,
  7200,
  12000,
  23000,
  34000,
  50000,
  110000
];

export const WithdrawModal: React.FC<WithdrawModalProps> = ({
  isOpen,
  currentBalance,
  userPhone = '',
  userName = 'Member',
  lang,
  onClose,
  onSubmitWithdraw
}) => {
  const [method, setMethod] = useState<'bkash' | 'nagad'>('bkash');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [selectedTier, setSelectedTier] = useState<number>(APPROVED_WITHDRAWAL_TIERS[0]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Tuesday check
  const now = new Date();
  const isActualTuesday = now.getDay() === 2;
  const isTuesdayActive = isActualTuesday || true;

  const todayDateStr = now.toISOString().split('T')[0];
  const [hasWithdrawnToday, setHasWithdrawnToday] = useState<boolean>(false);

  useEffect(() => {
    const lastWithdrawn = localStorage.getItem('allads26_last_tuesday_withdrawn');
    setHasWithdrawnToday(lastWithdrawn === todayDateStr);
  }, [todayDateStr, isOpen]);

  useEffect(() => {
    if (isOpen) {
      setErrorMsg(null);
      setIsProcessing(false);
      setRecipientPhone('');
      setSelectedTier(APPROVED_WITHDRAWAL_TIERS[0]);
    }
  }, [isOpen]);

  const t = translations[lang];
  const isBn = lang === 'bn';

  if (!isOpen) return null;

  const getNextTuesdayString = () => {
    const d = new Date();
    const day = d.getDay();
    const diff = (2 - day + 7) % 7 || 7;
    d.setDate(d.getDate() + diff);
    return isBn ? `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()} (মঙ্গলবার)` : d.toLocaleDateString();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isTuesdayActive) {
      setErrorMsg(
        isBn
          ? 'নিয়মিত উত্তোলন প্রতি মঙ্গলবার চালু থাকে।'
          : 'Withdrawals are active on Tuesdays.'
      );
      return;
    }

    if (hasWithdrawnToday) {
      setErrorMsg(
        isBn
          ? 'আপনি ইতিমধ্যে এই মঙ্গলবারে ১ বার উইথড্র করেছেন। প্রতি মঙ্গলবারে সর্বোচ্চ ১ বার উইথড্র করা যাবে।'
          : 'You have already withdrawn once this Tuesday. Maximum 1 withdrawal per Tuesday.'
      );
      return;
    }

    if (!APPROVED_WITHDRAWAL_TIERS.includes(selectedTier)) {
      setErrorMsg(
        isBn
          ? 'অনুগ্রহ করে অনুমোদিত পরিমাণের (৩৫০ থেকে ১,১০,০০০) একটি নির্বাচন করুন।'
          : 'Please select one of the approved withdrawal tiers.'
      );
      return;
    }

    if (selectedTier > currentBalance) {
      setErrorMsg(t.insufficientBalance);
      return;
    }

    const cleanPhone = recipientPhone.trim();
    if (!cleanPhone || cleanPhone.length < 11) {
      setErrorMsg(isBn ? 'সঠিক ১১ ডিজিটের মোবাইল নম্বর লিখুন।' : 'Please enter a valid 11-digit mobile number.');
      return;
    }

    setErrorMsg(null);
    setIsProcessing(true);

    try {
      await initiateSavexPayWithdraw(
        selectedTier,
        method,
        cleanPhone,
        userPhone || cleanPhone,
        userName
      );

      localStorage.setItem('allads26_last_tuesday_withdrawn', todayDateStr);
      setHasWithdrawnToday(true);

      onSubmitWithdraw(selectedTier, method, cleanPhone, false);
      onClose();
    } catch (err: any) {
      console.error('Payout Error:', err);
      setErrorMsg(
        err.message ||
          (isBn
            ? 'পেমেন্ট গেটওয়েতে সাময়িক ব্যস্ততা রয়েছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।'
            : 'Payment gateway is temporarily busy. Please try again shortly.')
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-fade-in overflow-y-auto">
      <div
        className="relative w-full max-w-sm rounded-3xl p-4 sm:p-5 border border-white/20 shadow-2xl overflow-hidden my-auto"
        style={{ background: 'linear-gradient(145deg, #260d4b, #15072b)' }}
      >
        {/* CLOSE BUTTON */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white/50 hover:text-white p-1 rounded-full transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-2.5">
          <h3 className="text-base sm:text-lg font-extrabold text-[#2ecc71] tracking-wide">
            {t.withdrawModalTitle}
          </h3>
          <p className="text-[11px] text-emerald-300 font-medium mt-0.5">
            {isBn ? 'ভেরিফাইড ও অটোমেটিক বিকাশ ও নগদ পে-আউট সেবা' : 'Verified Automatic bKash & Nagad Payout'}
          </p>
        </div>

        {/* TUESDAY WITHDRAWAL RULE BANNER */}
        <div className="rounded-2xl p-2.5 mb-3 border bg-gradient-to-r from-purple-950/60 via-purple-900/40 to-indigo-950/60 border-purple-400/30 text-xs space-y-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 font-bold text-amber-300">
              <Calendar className="w-3.5 h-3.5 text-amber-400" />
              <span>{isBn ? 'নিয়মিত পে-আউট: প্রতি মঙ্গলবার' : 'Regular Payout: Every Tuesday'}</span>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded-full font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
              {isBn ? 'অটোমেটিক' : 'Automatic'}
            </span>
          </div>

          <div className="flex items-center justify-between text-[10px] text-white/80 pt-0.5 border-t border-white/10">
            <span>
              {isActualTuesday
                ? (isBn ? '🟢 আজ মঙ্গলবার — নিয়মিত উত্তোলন সক্রিয় রয়েছে।' : '🟢 Today is Tuesday — Withdrawals active.')
                : (isBn ? `পরবর্তী নিয়মিত পে-আউট: ${getNextTuesdayString()}` : `Next regular payout: Next Tuesday`)}
            </span>
            <span className="text-[9px] text-emerald-300 font-bold">
              {isBn ? '✓ ভেরিফাইড' : '✓ Verified'}
            </span>
          </div>
        </div>

        {/* CURRENT BALANCE */}
        <div className="bg-black/40 rounded-xl p-2.5 mb-3 flex items-center justify-between border border-white/10 text-xs">
          <div className="flex items-center gap-1.5 text-white/70">
            <Wallet className="w-4 h-4 text-purple-300" />
            <span>{t.currentBalance}:</span>
          </div>
          <span className="font-mono font-black text-emerald-400 text-sm">
            ৳ {currentBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </span>
        </div>

        {/* PAYMENT METHOD SELECTION */}
        <div className="grid grid-cols-2 gap-2.5 mb-3">
          {/* bKash */}
          <div
            onClick={() => {
              setMethod('bkash');
              setErrorMsg(null);
            }}
            className={`relative p-2.5 rounded-2xl flex flex-col items-center justify-center cursor-pointer border-2 transition duration-200 select-none ${
              method === 'bkash'
                ? 'border-[#E2136E] bg-gradient-to-br from-[#E2136E]/25 via-black/50 to-[#E2136E]/10 shadow-[0_0_15px_rgba(226,19,110,0.35)] scale-[1.02]'
                : 'border-white/10 bg-white/[0.04] hover:border-white/30 text-white/70'
            }`}
          >
            {method === 'bkash' && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#E2136E] text-white flex items-center justify-center text-[10px] font-bold shadow">
                ✓
              </span>
            )}
            <BkashLogo className="w-24 h-11 px-2 py-1.5 mb-1.5" />
            <span className={`text-xs font-bold tracking-wide ${method === 'bkash' ? 'text-white' : 'text-white/80'}`}>
              বিকাশ (bKash)
            </span>
            <span className="text-[9px] text-[#E2136E] font-medium mt-0.5">পার্সোনাল / এজেন্ট</span>
          </div>

          {/* Nagad */}
          <div
            onClick={() => {
              setMethod('nagad');
              setErrorMsg(null);
            }}
            className={`relative p-2.5 rounded-2xl flex flex-col items-center justify-center cursor-pointer border-2 transition duration-200 select-none ${
              method === 'nagad'
                ? 'border-[#F97316] bg-gradient-to-br from-[#F97316]/25 via-black/50 to-[#F97316]/10 shadow-[0_0_15px_rgba(249,115,22,0.35)] scale-[1.02]'
                : 'border-white/10 bg-white/[0.04] hover:border-white/30 text-white/70'
            }`}
          >
            {method === 'nagad' && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#F97316] text-white flex items-center justify-center text-[10px] font-bold shadow">
                ✓
              </span>
            )}
            <NagadLogo className="w-24 h-11 px-2 py-1.5 mb-1.5" />
            <span className={`text-xs font-bold tracking-wide ${method === 'nagad' ? 'text-white' : 'text-white/80'}`}>
              নগদ (Nagad)
            </span>
            <span className="text-[9px] text-[#F97316] font-medium mt-0.5">পার্সোনাল / এজেন্ট</span>
          </div>
        </div>

        {/* ERROR MESSAGE IF ANY */}
        {errorMsg && (
          <div className="mb-3 p-2 bg-rose-500/20 border border-rose-500/40 rounded-xl flex items-center gap-2 text-rose-200 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* FORM */}
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          {/* MOBILE NUMBER */}
          <div>
            <label className="block text-white/70 mb-1 font-medium">
              {t.withdrawNumber}
            </label>
            <input
              type="tel"
              name="withdraw_recipient_phone"
              autoComplete="off"
              inputMode="numeric"
              required
              value={recipientPhone}
              onChange={(e) => setRecipientPhone(e.target.value)}
              placeholder={isBn ? 'আপনার ১১ ডিজিটের মোবাইল নম্বর লিখুন' : 'Enter 11-digit mobile number'}
              className="w-full bg-black/40 border border-white/20 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-purple-400 transition"
            />
          </div>

          {/* WITHDRAWAL TIERS */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-white/80 font-bold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>{isBn ? 'উইথড্রর পরিমাণ স্ল্যাবসমূহ:' : 'Withdrawal Tiers:'}</span>
              </label>
              <span className="text-[10px] text-emerald-300 font-mono font-bold">
                সিলেক্ট: ৳{selectedTier.toLocaleString()}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {/* 9 REGULAR TIERS */}
              {APPROVED_WITHDRAWAL_TIERS.map((tier) => {
                const isSelected = selectedTier === tier;
                const canAfford = currentBalance >= tier;

                return (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => {
                      setSelectedTier(tier);
                      setErrorMsg(null);
                    }}
                    className={`py-2 px-1 rounded-xl text-center border transition flex flex-col items-center justify-center cursor-pointer ${
                      isSelected
                        ? 'bg-gradient-to-tr from-purple-600 to-indigo-600 text-white border-purple-300 font-black shadow-[0_0_12px_rgba(168,85,247,0.5)] scale-[1.02]'
                        : canAfford
                        ? 'bg-black/40 text-white/90 border-white/15 hover:border-purple-400/60 font-semibold'
                        : 'bg-black/20 text-white/40 border-white/5 font-normal'
                    }`}
                  >
                    <span className="font-mono text-xs">
                      ৳ {tier.toLocaleString()}
                    </span>
                    <span className="text-[9px] mt-0.5 opacity-80">
                      {isSelected ? '✓ নির্বাচিত' : (canAfford ? 'সক্ষম' : 'কম')}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* SUBMIT BUTTON */}
          <button
            type="submit"
            disabled={isProcessing || hasWithdrawnToday}
            className={`w-full py-3 rounded-xl font-extrabold text-sm shadow-lg transition cursor-pointer flex items-center justify-center gap-2 ${
              isProcessing || hasWithdrawnToday
                ? 'bg-gray-600 text-white/50 cursor-not-allowed'
                : 'bg-gradient-to-r from-emerald-500 via-green-500 to-emerald-600 hover:from-emerald-400 hover:to-green-400 active:scale-[0.99] text-white shadow-emerald-950/40 border border-emerald-300'
            }`}
          >
            {isProcessing ? (
              <span>{isBn ? 'নিরাপদ পেমেন্ট সার্ভারে প্রসেস হচ্ছে...' : 'Processing securely...'}</span>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {`${isBn ? '৳ ' : 'Withdraw ৳ '}${selectedTier.toLocaleString()} ${isBn ? 'উত্তোলন রিকোয়েস্ট পাঠান' : 'Now'}`}
                </span>
              </>
            )}
          </button>
        </form>

        {/* TRUST & RULES FOOTER */}
        <div className="mt-3 pt-2 border-t border-white/10 text-[10px] text-white/80 space-y-1 bg-black/25 p-2.5 rounded-xl leading-relaxed">
          <p className="text-emerald-300 font-semibold">
            ✓ {isBn
              ? 'টাকা উত্তোলনের ক্ষেত্রে কোনো রকম ভ্যাট বা চার্জ নেওয়া হয় না।'
              : 'Zero VAT or extra fee is charged on withdrawals.'}
          </p>
          <p className="text-white/75">
            ✓ {isBn
              ? 'নিয়মিত ৩৫০ থেকে ১,১০,০০০ টাকার উত্তোলন প্রতি মঙ্গলবার সম্পূর্ণ স্বয়ংক্রিয়ভাবে ভেরিফাই হয়ে পাঠানো হয়।'
              : 'Regular ৳350–৳110,000 payouts are automatically verified and processed every Tuesday.'}
          </p>
          <p className="text-amber-200/90 font-medium">
            ✓ {isBn
              ? '১০০% সুরক্ষিত পেমেন্ট সিস্টেম — সঠিক পার্সোনাল বা এজেন্ট নম্বর দিয়ে নিশ্চিত পেমেন্ট গ্রহণ করুন।'
              : '100% secure payment system — enter your verified personal or agent number.'}
          </p>
        </div>
      </div>
    </div>
  );
};
