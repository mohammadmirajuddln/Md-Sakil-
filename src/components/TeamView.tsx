import React, { useState } from 'react';
import {
  ArrowLeft,
  Users,
  Copy,
  Check,
  Share2,
  Award,
  Gift,
  Sparkles,
  Smartphone,
  Bike,
  Crown,
  UserCheck,
  Zap,
  HelpCircle,
  MessageCircle
} from 'lucide-react';
import { Language, UserProfile } from '../types';
import { translations } from '../translations';

interface TeamViewProps {
  user: UserProfile;
  lang: Language;
  onBack: () => void;
  onCopy: (text: string, label: string) => void;
}

interface ReferralMember {
  id: string;
  name: string;
  phone: string;
  level: 'Level 1' | 'Level 2' | 'Level 3';
  vip: string;
  commission: string;
  date: string;
  status: 'Active' | 'Pending';
}

export const TeamView: React.FC<TeamViewProps> = ({
  user,
  lang,
  onBack,
  onCopy
}) => {
  const t = translations[lang];
  const isBn = lang === 'bn';

  const [activeTab, setActiveTab] = useState<'all' | 'level1' | 'level2' | 'level3'>('all');
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const inviteUrl = `${window.location.origin}/register?ref=${user.referralCode}`;

  const handleCopyCode = () => {
    onCopy(user.referralCode, isBn ? 'রেফারেল কোড' : 'Referral Code');
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleCopyLink = () => {
    onCopy(inviteUrl, isBn ? 'রেফারেল লিংক' : 'Referral Link');
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // WhatsApp Share
  const handleShareWhatsApp = () => {
    const text = isBn
      ? `🔥 Allads26 প্ল্যাটফর্মে যুক্ত হয়ে প্রতিদিন নিশ্চিত ইনকাম করুন! আমার রেফারেল কোড: ${user.referralCode}\nজয়েন লিংক: ${inviteUrl}`
      : `🔥 Join Allads26 and earn daily guaranteed profits! My referral code: ${user.referralCode}\nJoin Link: ${inviteUrl}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
  };

  // Telegram Share
  const handleShareTelegram = () => {
    const text = isBn
      ? `Allads26 ইনভেস্টমেন্ট ও ট্রেডিং প্ল্যাটফর্মে যোগ দিয়ে প্রতিদিন লাভ অর্জন করুন! রেফারেল কোড: ${user.referralCode}`
      : `Join Allads26 Investment & Trading Platform! Referral Code: ${user.referralCode}`;
    window.open(`https://t.me/share/url?url=${encodeURIComponent(inviteUrl)}&text=${encodeURIComponent(text)}`, '_blank');
  };

  // Team Members List - STRICTLY IN ENGLISH NAMES
  const teamMembers: ReferralMember[] = [
    { id: '1', name: 'Md. Tanvir Hasan', phone: '017******12', level: 'Level 1', vip: 'VIP A2', commission: '৳ 900.00', date: 'Today 12:30 PM', status: 'Active' },
    { id: '2', name: 'Shakib Al Hasan', phone: '018******31', level: 'Level 1', vip: 'VIP A1', commission: '৳ 300.00', date: 'Today 09:15 AM', status: 'Active' },
    { id: '3', name: 'Mehedi Hasan Riad', phone: '019******00', level: 'Level 2', vip: 'VIP A3', commission: '৳ 705.00', date: 'Yesterday', status: 'Active' },
    { id: '4', name: 'Ariful Islam Raju', phone: '016******23', level: 'Level 2', vip: 'VIP A1', commission: '৳ 90.00', date: 'Yesterday', status: 'Active' },
    { id: '5', name: 'Farhana Akter', phone: '013******66', level: 'Level 3', vip: 'VIP A2', commission: '৳ 90.00', date: '2 days ago', status: 'Active' },
    { id: '6', name: 'Rakibul Islam', phone: '015******78', level: 'Level 1', vip: 'VIP A4', commission: '৳ 1,800.00', date: '3 days ago', status: 'Active' },
    { id: '7', name: 'Nasrin Sultana', phone: '017******94', level: 'Level 2', vip: 'VIP A2', commission: '৳ 350.00', date: '3 days ago', status: 'Active' },
    { id: '8', name: 'Shamim Ahmed', phone: '018******45', level: 'Level 3', vip: 'VIP A1', commission: '৳ 50.00', date: '4 days ago', status: 'Active' },
    { id: '9', name: 'Touhidur Rahman', phone: '014******88', level: 'Level 1', vip: 'VIP A3', commission: '৳ 1,200.00', date: '5 days ago', status: 'Active' },
    { id: '10', name: 'Imran Hossain Emon', phone: '016******55', level: 'Level 2', vip: 'VIP A2', commission: '৳ 450.00', date: '6 days ago', status: 'Active' }
  ];

  const filteredMembers = teamMembers.filter((m) => {
    if (activeTab === 'level1') return m.level === 'Level 1';
    if (activeTab === 'level2') return m.level === 'Level 2';
    if (activeTab === 'level3') return m.level === 'Level 3';
    return true;
  });

  const level1Count = teamMembers.filter(m => m.level === 'Level 1').length;
  const level2Count = teamMembers.filter(m => m.level === 'Level 2').length;
  const level3Count = teamMembers.filter(m => m.level === 'Level 3').length;

  return (
    <div className="pb-28 animate-fade-in text-white">
      {/* HEADER */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/10 sticky top-0 bg-[#2b1154]/95 backdrop-blur-md z-20">
        <button
          onClick={onBack}
          className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 transition flex items-center justify-center text-white"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="text-center">
          <h2 className="text-base font-bold text-[#ff8dfb] tracking-wide">
            {isBn ? 'রেফারেল ও টিম নেটওয়ার্ক' : 'Referral & Team Network'}
          </h2>
          <span className="text-[10px] text-emerald-300 font-mono">
            {isBn ? '৩ স্তরের আনলিমিটেড কমিশন ও বাম্পার প্রাইজ' : '3-Tier Multi-Level Commission'}
          </span>
        </div>
        <div className="w-9" />
      </div>

      <div className="p-4 space-y-4">
        {/* HERO CARD: REFERRAL STATS DASHBOARD */}
        <div className="relative rounded-3xl p-5 bg-gradient-to-br from-[#123824] via-[#21124e] to-[#0c0525] border-2 border-emerald-400/40 shadow-[0_0_30px_rgba(16,185,129,0.25)] overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300 shadow">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs text-emerald-300 font-semibold block">
                  {isBn ? 'আমার মোট রেফারেল সংখ্যা' : 'My Total Referrals'}
                </span>
                <h3 className="text-2xl font-black font-mono text-white leading-tight">
                  {user.teamMembers} <span className="text-xs font-normal text-white/60">{isBn ? 'জন মেম্বার' : 'members'}</span>
                </h3>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[11px] text-purple-200 block">
                {isBn ? 'মোট রেফার কমিশন' : 'Total Referral Income'}
              </span>
              <span className="text-xl font-extrabold text-[#2ecc71] font-mono">
                ৳ {user.teamCommission.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          {/* 3 LEVELS BREAKDOWN CHIPS */}
          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/10 text-center text-xs">
            <div className="bg-black/35 p-2 rounded-xl border border-white/10">
              <span className="text-[10px] text-white/60 block">{isBn ? 'লেভেল ১ (১০%)' : 'Level 1 (10%)'}</span>
              <span className="font-mono font-bold text-emerald-300 text-sm">{level1Count} জন</span>
            </div>
            <div className="bg-black/35 p-2 rounded-xl border border-white/10">
              <span className="text-[10px] text-white/60 block">{isBn ? 'লেভেল ২ (৩%)' : 'Level 2 (3%)'}</span>
              <span className="font-mono font-bold text-blue-300 text-sm">{level2Count} জন</span>
            </div>
            <div className="bg-black/35 p-2 rounded-xl border border-white/10">
              <span className="text-[10px] text-white/60 block">{isBn ? 'লেভেল ৩ (১%)' : 'Level 3 (1%)'}</span>
              <span className="font-mono font-bold text-purple-300 text-sm">{level3Count} জন</span>
            </div>
          </div>
        </div>

        {/* SHARE & INVITATION TOOLS */}
        <div className="bg-white/[0.07] rounded-3xl p-4 sm:p-5 border border-white/15 backdrop-blur-md shadow-xl space-y-3.5">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-300 uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>{isBn ? 'আপনার রেফারেল লিংক ও কোড' : 'Your Referral Link & Code'}</span>
          </div>

          {/* Referral Code Box */}
          <div>
            <label className="text-[11px] text-white/70 block mb-1 font-semibold">
              {isBn ? 'রেফারেল কোড:' : 'Referral Code:'}
            </label>
            <div className="flex items-center justify-between bg-black/45 border border-white/15 rounded-2xl px-4 py-3">
              <span className="font-mono font-black text-amber-300 tracking-widest text-base">
                {user.referralCode}
              </span>
              <button
                onClick={handleCopyCode}
                className="flex items-center gap-1.5 text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 active:scale-95 px-3.5 py-1.5 rounded-xl shadow transition cursor-pointer"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCode ? (isBn ? 'কপি হয়েছে' : 'Copied') : (isBn ? 'কপি কোড' : 'Copy')}</span>
              </button>
            </div>
          </div>

          {/* Referral Link Box */}
          <div>
            <label className="text-[11px] text-white/70 block mb-1 font-semibold">
              {isBn ? 'ইনভাইটেশন লিংক:' : 'Invitation Link:'}
            </label>
            <div className="flex items-center justify-between bg-black/45 border border-white/15 rounded-2xl px-4 py-3">
              <span className="font-mono text-xs text-white/80 truncate max-w-[210px] sm:max-w-[260px]">
                {inviteUrl}
              </span>
              <button
                onClick={handleCopyLink}
                className="flex items-center gap-1.5 text-xs font-bold text-white bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 active:scale-95 px-3.5 py-1.5 rounded-xl shadow transition cursor-pointer shrink-0 ml-2"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-white" /> : <Share2 className="w-3.5 h-3.5" />}
                <span>{copiedLink ? (isBn ? 'কপি হয়েছে' : 'Copied') : (isBn ? 'কপি লিংক' : 'Copy Link')}</span>
              </button>
            </div>
          </div>

          {/* QUICK SOCIAL SHARE BUTTONS */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              onClick={handleShareWhatsApp}
              className="py-2.5 px-3 rounded-xl bg-[#25D366]/20 border border-[#25D366]/40 hover:bg-[#25D366]/30 text-white font-bold text-xs flex items-center justify-center gap-2 active:scale-95 transition cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 text-[#25D366]" />
              <span>{isBn ? 'WhatsApp-এ শেয়ার' : 'Share WhatsApp'}</span>
            </button>

            <button
              onClick={handleShareTelegram}
              className="py-2.5 px-3 rounded-xl bg-[#0088cc]/20 border border-[#0088cc]/40 hover:bg-[#0088cc]/30 text-white font-bold text-xs flex items-center justify-center gap-2 active:scale-95 transition cursor-pointer"
            >
              <SendIcon className="w-4 h-4 text-[#0088cc]" />
              <span>{isBn ? 'Telegram-এ শেয়ার' : 'Share Telegram'}</span>
            </button>
          </div>
        </div>

        {/* 🌟 REFERRAL LEADERSHIP BONUS - 100 iPhone 14, 500 iPhone 18, 1000 R15 BIKE 🌟 */}
        <div className="relative rounded-3xl p-4 sm:p-5 bg-gradient-to-br from-[#240b47] via-[#112d1e] to-[#1c0836] border-2 border-amber-400/50 shadow-[0_0_30px_rgba(245,158,11,0.25)] space-y-3.5 overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-amber-500/25 border border-amber-400/40 flex items-center justify-center text-amber-300">
                <Crown className="w-5 h-5 text-amber-300 animate-pulse" />
              </div>
              <div>
                <h4 className="text-sm font-black text-white tracking-wide">
                  {isBn ? 'রেফারেল লিডারশিপ বোনাস (মেগা প্রাইজ)' : 'Referral Leadership Bonus'}
                </h4>
                <span className="text-[10px] text-amber-300 font-semibold block">
                  {isBn ? 'নির্ধারিত মেম্বার রেফার করলেই নিশ্চিত মেগা রিওয়ার্ড!' : 'Guaranteed Mega Prizes on Targets!'}
                </span>
              </div>
            </div>
            <span className="text-[10px] font-bold text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded-full border border-emerald-400/30">
              {user.teamMembers} জন রেফার্ড
            </span>
          </div>

          <div className="space-y-3 text-xs">
            {/* 1. 100 REFERRALS -> iPhone 14 */}
            <div className="relative rounded-2xl p-3.5 bg-gradient-to-r from-purple-950/80 via-black/50 to-indigo-950/80 border-2 border-purple-400/40 shadow-lg flex items-center justify-between hover:border-purple-400 transition">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-purple-500 to-indigo-500 flex items-center justify-center text-white shadow-md shrink-0">
                  <Smartphone className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-purple-200">
                      {isBn ? '১০০ জনকে রেফার করলে পাবেন:' : 'Refer 100 Members:'}
                    </span>
                  </div>
                  <h5 className="text-sm sm:text-base font-black text-amber-300 mt-0.5">
                    iPhone 14 (১টি আইফোন ১৪)
                  </h5>
                  <span className="text-[10px] text-white/50 block font-mono">
                    Apple iPhone 14 (128GB Official)
                  </span>
                </div>
              </div>

              <div className="text-right shrink-0">
                <span className="px-2.5 py-1 rounded-xl bg-purple-500/25 border border-purple-400/40 text-purple-200 font-extrabold text-[11px] block">
                  ১০০ রেফার
                </span>
              </div>
            </div>

            {/* 2. 500 REFERRALS -> iPhone 18 */}
            <div className="relative rounded-2xl p-3.5 bg-gradient-to-r from-emerald-950/80 via-black/50 to-emerald-900/80 border-2 border-emerald-400/50 shadow-lg flex items-center justify-between hover:border-emerald-400 transition">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-500 to-green-600 flex items-center justify-center text-white shadow-md shrink-0">
                  <Smartphone className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-emerald-200">
                      {isBn ? '৫০০ জনকে রেফার করলে পাবেন:' : 'Refer 500 Members:'}
                    </span>
                  </div>
                  <h5 className="text-sm sm:text-base font-black text-emerald-300 mt-0.5">
                    iPhone 18 (১টি আইফোন ১৮)
                  </h5>
                  <span className="text-[10px] text-white/50 block font-mono">
                    Next-Gen Apple iPhone 18 Pro
                  </span>
                </div>
              </div>

              <div className="text-right shrink-0">
                <span className="px-2.5 py-1 rounded-xl bg-emerald-500/25 border border-emerald-400/40 text-emerald-200 font-extrabold text-[11px] block">
                  ৫০০ রেফার
                </span>
              </div>
            </div>

            {/* 3. 1000 REFERRALS -> Yamaha R15 BIKE */}
            <div className="relative rounded-2xl p-3.5 bg-gradient-to-r from-amber-950/90 via-black/60 to-red-950/80 border-2 border-amber-400/60 shadow-[0_0_20px_rgba(245,158,11,0.3)] flex items-center justify-between hover:border-amber-300 transition">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-amber-500 to-red-500 flex items-center justify-center text-black shadow-md shrink-0">
                  <Bike className="w-6 h-6 text-black" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-amber-200">
                      {isBn ? '১,০০০ জনকে রেফার করলে পাবেন:' : 'Refer 1,000 Members:'}
                    </span>
                  </div>
                  <h5 className="text-sm sm:text-base font-black text-amber-300 mt-0.5">
                    Yamaha R15 বাইক (১টি R15 Bike)
                  </h5>
                  <span className="text-[10px] text-amber-200/70 block font-mono">
                    Brand New Yamaha R15 V4 Sports Bike
                  </span>
                </div>
              </div>

              <div className="text-right shrink-0">
                <span className="px-2.5 py-1 rounded-xl bg-amber-500/25 border border-amber-400/50 text-amber-300 font-extrabold text-[11px] block">
                  ১০০০ রেফার
                </span>
              </div>
            </div>

            {/* Stepping Stones (10, 25, 50 Referrals) */}
            <div className="grid grid-cols-3 gap-2 pt-1 text-[11px]">
              <div className="bg-black/40 p-2.5 rounded-xl border border-white/10 text-center">
                <span className="text-white/60 block text-[10px]">{isBn ? '১০ জন রেফার' : '10 Referrals'}</span>
                <span className="font-bold text-amber-300 font-mono text-xs">৳ ১,০০০</span>
              </div>
              <div className="bg-black/40 p-2.5 rounded-xl border border-white/10 text-center">
                <span className="text-white/60 block text-[10px]">{isBn ? '২৫ জন রেফার' : '25 Referrals'}</span>
                <span className="font-bold text-purple-300 font-mono text-xs">৳ ৩,৫০০</span>
              </div>
              <div className="bg-black/40 p-2.5 rounded-xl border border-white/10 text-center">
                <span className="text-white/60 block text-[10px]">{isBn ? '৫০ জন রেফার' : '50 Referrals'}</span>
                <span className="font-bold text-[#2ecc71] font-mono text-xs">৳ ১০,০০০</span>
              </div>
            </div>
          </div>
        </div>

        {/* 3-LEVEL COMMISSION SYSTEM */}
        <div className="bg-gradient-to-br from-white/[0.07] via-purple-950/30 to-white/[0.04] rounded-3xl p-4 sm:p-5 border border-white/15 backdrop-blur-md space-y-3 shadow-lg">
          <div className="flex items-center gap-2 text-xs font-extrabold text-white uppercase tracking-wider">
            <Gift className="w-4 h-4 text-emerald-400" />
            <span>{isBn ? '৩ স্তরের রেফারেল কমিশন কাঠামো' : '3-Tier Referral Rebates'}</span>
          </div>

          <div className="space-y-2 text-xs">
            {/* Level 1 */}
            <div className="flex items-center justify-between bg-black/35 p-3 rounded-2xl border border-emerald-500/30">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 font-extrabold flex items-center justify-center text-xs shrink-0">
                  L1
                </span>
                <div>
                  <h4 className="font-bold text-white text-xs">
                    {isBn ? 'লেভেল ১ (সরাসরি রেফারেল)' : 'Level 1 (Direct Referrals)'}
                  </h4>
                  <p className="text-[10px] text-white/60">
                    {isBn ? 'সরাসরি আপনার লিংকে যোগ দেওয়া মেম্বারদের থেকে' : 'From your direct invitations'}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-base font-black text-[#2ecc71] font-mono">১০%</span>
                <span className="block text-[9px] text-emerald-300 font-semibold">{isBn ? 'ক্যাশব্যাক' : 'Rebate'}</span>
              </div>
            </div>

            {/* Level 2 */}
            <div className="flex items-center justify-between bg-black/35 p-3 rounded-2xl border border-blue-500/30">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-400 font-extrabold flex items-center justify-center text-xs shrink-0">
                  L2
                </span>
                <div>
                  <h4 className="font-bold text-white text-xs">
                    {isBn ? 'লেভেল ২ (সেকেন্ডারি রেফারেল)' : 'Level 2 (Sub-Referrals)'}
                  </h4>
                  <p className="text-[10px] text-white/60">
                    {isBn ? 'লেভেল ১ এর মেম্বাররা কাউকে রেফার করলে' : 'Referred by your Level 1 members'}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-base font-black text-[#3498db] font-mono">৩%</span>
                <span className="block text-[9px] text-blue-300 font-semibold">{isBn ? 'বোনাস' : 'Bonus'}</span>
              </div>
            </div>

            {/* Level 3 */}
            <div className="flex items-center justify-between bg-black/35 p-3 rounded-2xl border border-purple-500/30">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-300 font-extrabold flex items-center justify-center text-xs shrink-0">
                  L3
                </span>
                <div>
                  <h4 className="font-bold text-white text-xs">
                    {isBn ? 'লেভেল ৩ (টিম নেটওয়ার্ক)' : 'Level 3 (Team Network)'}
                  </h4>
                  <p className="text-[10px] text-white/60">
                    {isBn ? 'লেভেল ২ এর মেম্বারদের টিম কমিশন' : 'From whole extended community'}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-base font-black text-purple-300 font-mono">১%</span>
                <span className="block text-[9px] text-purple-300 font-semibold">{isBn ? 'বোনাস' : 'Bonus'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* REFERRED TEAM MEMBERS LIST - STRICTLY WITH ENGLISH NAMES */}
        <div className="bg-white/[0.06] rounded-3xl p-4 border border-white/15 backdrop-blur-md shadow-xl space-y-3">
          <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-emerald-400" />
              <span>{isBn ? 'আমার রেফারেল সদস্যগণ' : 'My Referred Members'}</span>
            </h4>
            <span className="text-[11px] text-white/50 font-mono">
              Total: {filteredMembers.length}
            </span>
          </div>

          {/* FILTER TABS */}
          <div className="flex gap-1.5 p-1 bg-black/40 rounded-xl border border-white/10 text-[11px]">
            <button
              onClick={() => setActiveTab('all')}
              className={`flex-1 py-1 rounded-lg font-bold transition cursor-pointer ${
                activeTab === 'all' ? 'bg-purple-600 text-white' : 'text-white/60 hover:text-white'
              }`}
            >
              {isBn ? 'সকল' : 'All'}
            </button>
            <button
              onClick={() => setActiveTab('level1')}
              className={`flex-1 py-1 rounded-lg font-bold transition cursor-pointer ${
                activeTab === 'level1' ? 'bg-emerald-600 text-white' : 'text-white/60 hover:text-white'
              }`}
            >
              {isBn ? 'লেভেল ১' : 'Level 1'}
            </button>
            <button
              onClick={() => setActiveTab('level2')}
              className={`flex-1 py-1 rounded-lg font-bold transition cursor-pointer ${
                activeTab === 'level2' ? 'bg-blue-600 text-white' : 'text-white/60 hover:text-white'
              }`}
            >
              {isBn ? 'লেভেল ২' : 'Level 2'}
            </button>
            <button
              onClick={() => setActiveTab('level3')}
              className={`flex-1 py-1 rounded-lg font-bold transition cursor-pointer ${
                activeTab === 'level3' ? 'bg-purple-600 text-white' : 'text-white/60 hover:text-white'
              }`}
            >
              {isBn ? 'লেভেল ৩' : 'Level 3'}
            </button>
          </div>

          {/* MEMBERS LIST WITH ENGLISH NAMES */}
          <div className="divide-y divide-white/5 space-y-2 max-h-[320px] overflow-y-auto pr-1">
            {filteredMembers.map((member) => (
              <div key={member.id} className="pt-2 flex justify-between items-center text-xs">
                <div>
                  <div className="font-extrabold text-white flex items-center gap-2">
                    <span className="font-mono text-emerald-300 font-bold">{member.phone}</span>
                    <span className="text-white/40">•</span>
                    {/* ENGLISH NAME */}
                    <span className="text-white font-semibold text-xs">{member.name}</span>
                  </div>

                  <div className="flex items-center gap-2 text-[10px] text-white/50 mt-0.5 font-mono">
                    <span className="px-1.5 py-0.2 rounded bg-purple-500/20 text-purple-200 border border-purple-400/30">
                      {member.level}
                    </span>
                    <span>• {member.date}</span>
                    <span className="text-emerald-400">🟢 {member.status}</span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] px-2 py-0.5 bg-amber-500/20 text-amber-300 rounded-full font-mono font-bold border border-amber-400/30 block mb-0.5">
                    {member.vip}
                  </span>
                  <span className="text-emerald-400 font-bold font-mono text-xs">
                    +{member.commission}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* HOW REFERRALS WORK ACCORDION */}
        <div className="bg-white/[0.05] rounded-3xl p-4 border border-white/10 text-xs space-y-2">
          <div className="flex items-center gap-2 font-bold text-white mb-1">
            <HelpCircle className="w-4 h-4 text-purple-300" />
            <span>{isBn ? 'রেফারেল নিয়মাবলী ও প্রায়শই জিজ্ঞাসিত প্রশ্ন' : 'Referral Rules & FAQ'}</span>
          </div>

          <div className="space-y-1.5 text-white/70 leading-relaxed text-[11px]">
            <p>
              • <strong>{isBn ? 'কমিশন কীভাবে যোগ হয়?' : 'How is commission added?'}</strong> {isBn ? 'আপনার রেফারেল কোড বা লিংক দিয়ে কেউ রেজিস্ট্রেশন করে যেকোনো প্যাকেজ আনলক বা ডিপোজিট করলেই তাৎক্ষণিকভাবে আপনার মূল ব্যালেন্সে কমিশন যোগ হয়ে যায়।' : 'Instant commission is credited to your balance as soon as someone signs up using your link and unlocks a VIP package.'}
            </p>
            <p>
              • <strong>{isBn ? 'উইথড্র করার নিয়ম:' : 'Withdrawal rules:'}</strong> {isBn ? 'রেফারেলের মাধ্যমে অর্জিত সকল টাকা যেকোনো সময় সরাসরি বিকাশ বা নগদে উত্তোলন করা যায়।' : 'All referral earnings can be withdrawn anytime directly via bKash or Nagad.'}
            </p>
            <p>
              • <strong>{isBn ? 'লিডারশিপ বোনাস ডেলিভারি:' : 'Leadership Prize Delivery:'}</strong> {isBn ? '১০০ জন রেফারে iPhone 14, ৫০০ জনে iPhone 18 এবং ১,০০০ জনে Yamaha R15 বাইক সরাসরি কুরিয়ার বা কোম্পানির অফিস থেকে হস্তান্তর করা হবে।' : 'Prizes (iPhone 14, iPhone 18, Yamaha R15) will be officially awarded upon reaching referral targets.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Send icon helper
function SendIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  );
}
