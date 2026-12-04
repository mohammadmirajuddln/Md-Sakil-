import React from 'react';
import {
  ArrowLeft,
  TrendingUp,
  ShieldCheck,
  Building2,
  Award,
  CheckCircle2,
  Clock,
  Globe2,
  BadgeDollarSign,
  BarChart3,
  Cpu,
  Lock,
  Headset,
  ChevronRight
} from 'lucide-react';
import { Language } from '../types';
import { translations } from '../translations';

interface FixedDepositViewProps {
  lang: Language;
  userBalance?: number;
  onBack: () => void;
  onOpenVip?: () => void;
  onOpenDeposit?: () => void;
}

export const FixedDepositView: React.FC<FixedDepositViewProps> = ({
  lang,
  onBack,
  onOpenVip,
  onOpenDeposit
}) => {
  const t = translations[lang];
  const isBn = lang === 'bn';

  return (
    <div className="pb-24 animate-fade-in text-white">
      {/* HEADER */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/10 sticky top-0 bg-[#2b1154]/90 backdrop-blur-md z-20">
        <button
          onClick={onBack}
          className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 transition flex items-center justify-center text-white"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h2 className="text-base font-bold text-[#ff8dfb] tracking-wide">
          {isBn ? 'আমাদের ট্রেডিং ও বিনিয়োগ' : 'Company Trading & Investment'}
        </h2>
        <div className="w-9" />
      </div>

      <div className="p-4 space-y-4">
        {/* HERO BADGE - ESTABLISHED 2018 */}
        <div className="relative rounded-2xl p-5 bg-gradient-to-br from-[#123824] via-[#1b194f] to-[#0c0524] border border-emerald-500/40 shadow-xl overflow-hidden">
          <div className="absolute -right-4 -bottom-4 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 bg-emerald-500/20 border border-emerald-400/40 px-3 py-1 rounded-full text-xs font-extrabold text-emerald-300 mb-3 shadow">
              <Award className="w-4 h-4 text-emerald-400" />
              <span>{isBn ? '২০১৮ সাল থেকে বিশ্বস্ততার সাথে পরিচালিত' : 'Trusted Global Operations Since 2018'}</span>
            </div>

            <h3 className="text-lg sm:text-xl font-extrabold text-white leading-snug mb-2">
              {isBn
                ? 'আপনাদের সব টাকা আমরা আন্তর্জাতিক ট্রেডিংয়ে নিয়োজিত করি'
                : 'All Your Funds Are Invested in Professional Trading'}
            </h3>

            <p className="text-xs sm:text-sm text-emerald-100/85 leading-relaxed">
              {isBn
                ? 'আমাদের প্রতিষ্ঠান ২০১৮ সাল থেকে আন্তর্জাতিক ফরেক্স মার্কেট, ক্রিপ্টোকারেন্সি আর্বিট্রেজ এবং এআই হাই-ফ্রিকোয়েন্সি ট্রেডিংয়ের মাধ্যমে ঝুঁকিহীন ও নিয়মিত নিশ্চিত মুনাফা অর্জন করে আসছে।'
                : 'Since 2018, our company has been generating risk-managed profits through global Forex arbitrage, cryptocurrency liquidity pools, and institutional AI algorithmic trading.'}
            </p>
          </div>
        </div>

        {/* KEY HIGHLIGHT STATS */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="bg-black/35 p-3.5 rounded-2xl border border-white/10 flex flex-col gap-1">
            <div className="flex items-center gap-1.5 text-xs text-white/60">
              <Building2 className="w-4 h-4 text-amber-400" />
              <span>{isBn ? 'প্রতিষ্ঠার বছর' : 'Founded In'}</span>
            </div>
            <span className="text-2xl font-black text-amber-300 font-mono">
              2018
            </span>
            <span className="text-[11px] text-white/50">
              {isBn ? '৮+ বছরের দীর্ঘ অভিজ্ঞতা' : '8+ Years Industry Track Record'}
            </span>
          </div>

          <div className="bg-black/35 p-3.5 rounded-2xl border border-white/10 flex flex-col gap-1">
            <div className="flex items-center gap-1.5 text-xs text-white/60">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>{isBn ? 'নিরাপত্তা ব্যবস্থা' : 'Security Level'}</span>
            </div>
            <span className="text-2xl font-black text-[#2ecc71] font-mono">
              100%
            </span>
            <span className="text-[11px] text-white/50">
              {isBn ? 'সুরক্ষিত কোল্ড ওয়ালেট ফান্ড' : 'Secured Capital Backing'}
            </span>
          </div>
        </div>

        {/* 90% PROFIT SHARING POLICY SECTION */}
        <div className="relative rounded-2xl p-4 sm:p-5 bg-gradient-to-r from-emerald-950/70 via-purple-950/60 to-emerald-950/70 border-2 border-emerald-400/50 shadow-[0_0_25px_rgba(16,185,129,0.2)] overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-green-600 flex items-center justify-center text-black font-black text-base shadow-lg shadow-emerald-950/50">
                90%
              </div>
              <div>
                <h4 className="font-extrabold text-white text-base leading-tight">
                  {isBn ? 'অর্জিত মোট লাভের ৯০% সরাসরি আপনাদের!' : '90% of Total Profits Distributed to You!'}
                </h4>
                <span className="text-[11px] text-emerald-300 font-semibold">
                  {isBn ? 'স্বচ্ছ মুনাফা বণ্টন মডেল (Profit Sharing Model)' : 'Transparent Daily Profit Distribution'}
                </span>
              </div>
            </div>
          </div>

          <p className="text-xs text-white/85 leading-relaxed my-2.5">
            {isBn
              ? 'আমরা আন্তর্জাতিক আর্থিক বাজার ও এআই ট্রেডিং থেকে যে পরিমাণ মোট মুনাফা অর্জন করি, তার সিংহভাগ অর্থাৎ ৯০% লাভ সরাসরি আমাদের সকল সম্মানিত গ্রাহক ও বিনিয়োগকারীদের মাঝে বণ্টন করে দেওয়া হয়। বাকি মাত্র ১০% অর্থ আমরা আমাদের সার্ভার টেকনোলজি, কোল্ড ওয়ালেট সিকিউরিটি এবং জরুরি ক্যাপিটাল প্রটেকশন রিজার্ভ হিসেবে সংরক্ষণ করি যাতে যেকোনো পরিস্থিতিতে গ্রাহকদের তহবিল ১০০% ঝুঁকিমুক্ত থাকে।'
              : 'Out of all trading profits generated from international financial markets and AI algorithms, 90% is directly distributed to our valued investors and members. The remaining 10% is allocated to platform operations, AI cloud infrastructure, and risk reserve guarantees to keep funds 100% safe.'}
          </p>

          {/* VISUAL SHARE BAR */}
          <div className="space-y-1.5 pt-1 bg-black/35 p-3 rounded-xl border border-white/10">
            <div className="flex justify-between items-center text-[11px] font-bold">
              <span className="text-emerald-300 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                {isBn ? 'গ্রাহকদের প্রাপ্য লাভ: ৯০%' : 'Investors Profit Share: 90%'}
              </span>
              <span className="text-purple-300 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-400" />
                {isBn ? 'কোম্পানি মেইনটেন্যান্স ও রিজার্ভ: ১০%' : 'Reserve & Security: 10%'}
              </span>
            </div>

            <div className="w-full h-3 rounded-full bg-black/60 p-0.5 border border-white/15 overflow-hidden flex gap-1">
              <div className="bg-gradient-to-r from-emerald-500 to-green-400 h-full rounded-full w-[90%] shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
              <div className="bg-gradient-to-r from-purple-500 to-indigo-500 h-full rounded-full w-[10%]" />
            </div>
          </div>
        </div>

        {/* HOW WE TRADE & GENERATE PROFITS */}
        <div className="bg-white/[0.06] rounded-2xl p-4 border border-white/15 backdrop-blur-md space-y-3.5 shadow-lg">
          <div className="flex items-center gap-2 text-sm font-bold text-[#ff8dfb]">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <h4>{isBn ? 'আমরা যেভাবে ট্রেডিং করে লাভ প্রদান করি' : 'How We Generate Your Daily Profits'}</h4>
          </div>

          <div className="space-y-2.5 text-xs">
            {/* Feature 1 */}
            <div className="flex items-start gap-3 bg-black/25 p-3 rounded-xl border border-white/5">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <BarChart3 className="w-4 h-4" />
              </div>
              <div>
                <h5 className="font-bold text-white mb-0.5">
                  {isBn ? '১. ফরেক্স ও কারেন্সি মার্কেট ট্রেডিং' : '1. Forex & Currency Market Trading'}
                </h5>
                <p className="text-white/70 leading-relaxed text-[11px]">
                  {isBn
                    ? 'বিশ্বের সর্ববৃহৎ কারেন্সি এক্সচেঞ্জে ইউএসডি, ইউরো ও জিবিপি কারেন্সির প্রাইস মুভমেন্ট বিশ্লেষণ করে নির্ভুল ট্রেড পরিচালনা করা হয়।'
                    : 'We trade major currency pairs across international markets using algorithmic technical indicators with strict risk controls.'}
                </p>
              </div>
            </div>

            {/* Feature 2 */}
            <div className="flex items-start gap-3 bg-black/25 p-3 rounded-xl border border-white/5">
              <div className="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-300 flex items-center justify-center shrink-0">
                <Cpu className="w-4 h-4" />
              </div>
              <div>
                <h5 className="font-bold text-white mb-0.5">
                  {isBn ? '২. স্বয়ংক্রিয় এআই ট্রেডিং বট (AI Trading Bot)' : '2. Automated AI Algorithmic Bots'}
                </h5>
                <p className="text-white/70 leading-relaxed text-[11px]">
                  {isBn
                    ? 'মাইক্রো-সেকেন্ডে লাভজনক ট্রেড কার্যকর করার জন্য আমাদের এআই সফটওয়্যার ২৪ ঘণ্টা কাজ করে, ফলে মানুষের ভুলের কোনো ঝুঁকি থাকে না।'
                    : 'High-frequency algorithmic bots execute market orders in microseconds, locking in profits while eliminating emotional bias.'}
                </p>
              </div>
            </div>

            {/* Feature 3 */}
            <div className="flex items-start gap-3 bg-black/25 p-3 rounded-xl border border-white/5">
              <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-300 flex items-center justify-center shrink-0">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <h5 className="font-bold text-white mb-0.5">
                  {isBn ? '৩. রিজার্ভ ফান্ড ও ১০০% ক্যাপিটাল গ্যারান্টি' : '3. Reserve Fund & Capital Safety'}
                </h5>
                <p className="text-white/70 leading-relaxed text-[11px]">
                  {isBn
                    ? 'গ্রাহকদের জমাকৃত অর্থের জন্য আলাদা জরুরি লিকুইডিটি রিজার্ভ রাখা থাকে, যার কারণে প্রতিদিনের মুনাফা ও আসল সবসময় সুরক্ষিত থাকে।'
                    : 'A dedicated liquidity reserve guarantees that daily earnings and members principal amounts are fully backed and withdrawable.'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* COMPANY VALUES & PROMISES */}
        <div className="bg-gradient-to-r from-purple-950/40 to-indigo-950/40 rounded-2xl p-4 border border-purple-500/30 backdrop-blur-md space-y-3">
          <h4 className="text-xs font-bold text-purple-200 uppercase tracking-wider flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{isBn ? 'আমাদের গ্রাহক প্রতিশ্রুতি' : 'Our Member Commitments'}</span>
          </h4>

          <div className="grid grid-cols-1 gap-2 text-xs">
            <div className="flex items-center gap-2 text-white/80">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
              <span>{isBn ? '২০১৮ থেকে একটানা সুনামের সাথে লাভ বণ্টন' : 'Continuous profit distribution since 2018'}</span>
            </div>
            <div className="flex items-center gap-2 text-white/80">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
              <span>{isBn ? 'বিকাশ ও নগদে দ্রুত উত্তোলন (Withdrawal) সুবিধা' : 'Instant & reliable withdrawals via bKash & Nagad'}</span>
            </div>
            <div className="flex items-center gap-2 text-white/80">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
              <span>{isBn ? '২৪/৭ অফিসিয়াল টেলিগ্রাম ও কাস্টমার সার্ভিস সাপোর্ট' : '24/7 dedicated support via Telegram & WhatsApp'}</span>
            </div>
          </div>
        </div>

        {/* ACTION BUTTONS */}
        <div className="space-y-2 pt-2">
          {onOpenVip && (
            <button
              onClick={onOpenVip}
              className="w-full py-3.5 px-4 rounded-xl font-extrabold text-sm bg-gradient-to-r from-emerald-500 via-green-500 to-emerald-600 hover:from-emerald-400 hover:to-green-400 text-white flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.4)] border border-emerald-300 active:scale-[0.99] transition cursor-pointer"
            >
              <BadgeDollarSign className="w-5 h-5 text-amber-200" />
              <span>{isBn ? 'ভিআইপি প্যাকেজ দেখুন ও শুরু করুন' : 'View VIP Packages & Start Earning'}</span>
              <ChevronRight className="w-4 h-4 ml-auto" />
            </button>
          )}

          {onOpenDeposit && (
            <button
              onClick={onOpenDeposit}
              className="w-full py-3 px-4 rounded-xl font-bold text-xs bg-white/10 hover:bg-white/15 text-white flex items-center justify-center gap-2 border border-white/15 active:scale-95 transition cursor-pointer"
            >
              <span>{isBn ? 'ডিপোজিট ব্যালেন্স যোগ করুন' : 'Deposit Balance to Wallet'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
