import React, { useState, useEffect } from 'react';
import {
  X,
  ShieldAlert,
  Users,
  CreditCard,
  DollarSign,
  CheckCircle,
  XCircle,
  PlusCircle,
  Crown,
  Search,
  Server,
  TrendingUp,
  BellRing,
  ChevronDown,
  ChevronUp,
  ArrowDownCircle,
  Calendar,
  Wallet,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowUpRight,
  Gift,
  Award,
  Zap,
  Gem,
  Check,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';
import { Language, UserProfile, Transaction, VIPPackage } from '../types';
import { VIP_PACKAGES } from '../data/vipData';

interface AdminPanelModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  currentUser: UserProfile;
  transactions: Transaction[];
  onUpdateTransactions: (updated: Transaction[]) => void;
  onUpdateUserBalance: (phone: string, newBalance: number) => void;
  onUpdateUserVip?: (phone: string, newVip: string | null) => void;
  onUpdateNotice?: (newNotice: string) => void;
  currentNotice?: string;
}

// Fake demo phone numbers to permanently purge from database and localStorage
const FAKE_DEMO_PHONES = new Set([
  '01734891244',
  '01982736120',
  '01633901284',
  '01827491023',
  '01712345678',
  '01309827163'
]);

export const AdminPanelModal: React.FC<AdminPanelModalProps> = ({
  isOpen,
  onClose,
  lang,
  currentUser,
  transactions,
  onUpdateTransactions,
  onUpdateUserBalance,
  onUpdateUserVip,
  onUpdateNotice,
  currentNotice = ''
}) => {
  // Default to 'users' tab so admin immediately sees real users and their real deposits!
  const [activeTab, setActiveTab] = useState<'users' | 'vip' | 'overview' | 'transactions' | 'winypay' | 'notice'>('users');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'deposited' | 'top' | 'recent' | 'no_deposit'>('all');
  const [expandedUserPhone, setExpandedUserPhone] = useState<string | null>(null);
  const [allAccounts, setAllAccounts] = useState<any[]>([]);
  const [noticeInput, setNoticeInput] = useState(currentNotice);
  const [noticeSaved, setNoticeSaved] = useState(false);
  const [balanceAdjustAmount, setBalanceAdjustAmount] = useState<Record<string, string>>({});
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);

  // VIP Plan assignment interactive state
  const [assignVipModalUser, setAssignVipModalUser] = useState<any | null>(null);
  const [selectedPlanForUser, setSelectedPlanForUser] = useState<VIPPackage | null>(VIP_PACKAGES[0]);
  const [isDeductBalanceMode, setIsDeductBalanceMode] = useState<boolean>(false);
  const [vipTabSelectedPhone, setVipTabSelectedPhone] = useState<string>('');

  // SavexPay Gateway credentials & live balance state
  const [savexMerchantId, setSavexMerchantId] = useState('2131054240518688769');
  const [savexSecretKey, setSavexSecretKey] = useState('c335fc9d65dc84fbacf2d927f93d099d');
  const [savexBkashPayType, setSavexBkashPayType] = useState('102');
  const [savexNagadPayType, setSavexNagadPayType] = useState('101');
  const [savexBalance, setSavexBalance] = useState<any | null>(null);
  const [isCheckingSavexBalance, setIsCheckingSavexBalance] = useState(false);
  const [savexSavedMsg, setSavexSavedMsg] = useState(false);
  const [showSecretKey, setShowSecretKey] = useState(false);

  const isBn = lang === 'bn';

  // Load real registered users from server and localStorage
  useEffect(() => {
    if (isOpen) {
      loadRealAccounts();
      fetchSavexConfig();
    }
  }, [isOpen]);

  const fetchSavexConfig = async () => {
    try {
      const res = await fetch('/api/savexpay/config');
      const data = await res.json();
      if (data.success && data.config) {
        if (data.config.merchantId) setSavexMerchantId(data.config.merchantId);
        if (data.config.hasSecretKey) setSavexSecretKey(data.config.secretKeyPreview || '••••••••');
        if (data.config.bkashPayType) setSavexBkashPayType(String(data.config.bkashPayType));
        if (data.config.nagadPayType) setSavexNagadPayType(String(data.config.nagadPayType));
      }
    } catch (e) {
      console.error('Fetch SavexPay config error:', e);
    }
  };

  const loadRealAccounts = async () => {
    try {
      // 1. Fetch real accounts from server backend
      let serverAccounts: any[] = [];
      try {
        const res = await fetch('/api/accounts');
        if (res.ok) {
          const data = await res.json();
          if (data.success && Array.isArray(data.accounts)) {
            serverAccounts = data.accounts;
          }
        }
      } catch (err) {
        console.error('Fetch server accounts error:', err);
      }

      // 2. Read local storage and purge any fake demo numbers
      const stored = JSON.parse(localStorage.getItem('allads26_accounts_v1') || '[]');
      const cleanStored = stored.filter((a: any) => a.phone && !FAKE_DEMO_PHONES.has(a.phone));

      // 3. Merge server accounts and clean local accounts (real accounts only)
      const mergedMap = new Map<string, any>();
      serverAccounts.forEach((acc) => {
        if (!FAKE_DEMO_PHONES.has(acc.phone)) mergedMap.set(acc.phone, acc);
      });
      cleanStored.forEach((acc: any) => {
        if (!FAKE_DEMO_PHONES.has(acc.phone)) {
          if (!mergedMap.has(acc.phone)) {
            mergedMap.set(acc.phone, acc);
          } else {
            const existing = mergedMap.get(acc.phone);
            mergedMap.set(acc.phone, { ...existing, ...acc });
          }
        }
      });

      // 4. Ensure Super Admin account exists in list
      if (!mergedMap.has('01866906599')) {
        mergedMap.set('01866906599', {
          phone: '01866906599',
          createdAt: '2026-10-21 12:00',
          profile: {
            username: 'Super Admin (মাস্টার এডমিন)',
            phone: '01866906599',
            balance: currentUser.balance || 50000,
            currentVip: 'VIP A10 (ADMIN)',
            todayIncome: 15000,
            yesterdayIncome: 12000,
            monthIncome: 250000,
            totalIncome: 750000,
            referralCode: 'ADMIN-890659',
            teamMembers: 0,
            teamCommission: 0,
            adsCompletedToday: 0,
            isAdmin: true,
            role: 'admin'
          },
          deposits: []
        });
      }

      // Ensure real users without deposits start with 0 balance (no automatic bonus)
      mergedMap.forEach((acc) => {
        if (!acc.profile?.isAdmin && (!acc.deposits || acc.deposits.length === 0)) {
          if (acc.profile && acc.profile.balance === 100) {
            acc.profile.balance = 0;
          }
        }
      });

      const finalAccounts = Array.from(mergedMap.values());
      setAllAccounts(finalAccounts);
      localStorage.setItem('allads26_accounts_v1', JSON.stringify(finalAccounts));

      // 5. Sync back real accounts to server
      try {
        await fetch('/api/accounts/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ accounts: finalAccounts })
        });
      } catch {
        // ignore
      }
    } catch (e) {
      console.error('Error loading real accounts:', e);
    }
  };

  if (!isOpen) return null;

  // Helper: calculate real total deposit for an account
  const getUserDeposits = (acc: any) => {
    const directDeposits = acc.deposits || [];
    // Strict match: ONLY real transactions matching this account's exact phone number
    const txDeposits = transactions.filter(
      (tx) => tx.type === 'deposit' && tx.accountNumber === acc.phone
    );

    // Merge without duplicates by ID or trxId
    const seen = new Set();
    const allDepList: any[] = [];

    [...directDeposits, ...txDeposits].forEach((dep) => {
      const key = dep.trxId || dep.id;
      if (!seen.has(key)) {
        seen.add(key);
        allDepList.push(dep);
      }
    });

    return allDepList;
  };

  const getUserTotalDeposit = (acc: any) => {
    const list = getUserDeposits(acc);
    return list.reduce((sum, d) => sum + (Number(d.amount) || 0), 0);
  };

  // Filter users based on query and filter chip
  const filteredUsers = allAccounts
    .filter((acc) => {
      const q = searchQuery.toLowerCase();
      const phone = acc.phone || '';
      const name = acc.profile?.username || '';
      const matchesSearch = phone.includes(q) || name.toLowerCase().includes(q);
      if (!matchesSearch) return false;

      const totalDep = getUserTotalDeposit(acc);
      if (filterType === 'deposited') return totalDep > 0;
      if (filterType === 'no_deposit') return totalDep === 0;
      return true;
    })
    .sort((a, b) => {
      if (filterType === 'top') {
        return getUserTotalDeposit(b) - getUserTotalDeposit(a);
      }
      if (filterType === 'recent') {
        return (b.createdAt || '').localeCompare(a.createdAt || '');
      }
      return 0;
    });

  // Calculate high-level platform deposit & user statistics
  const totalUsersCount = allAccounts.length;
  const usersWithDepositsCount = allAccounts.filter((a) => getUserTotalDeposit(a) > 0).length;
  const totalPlatformDeposits = allAccounts.reduce((sum, acc) => sum + getUserTotalDeposit(acc), 0);
  const totalPlatformBalance = allAccounts.reduce((sum, acc) => sum + (acc.profile?.balance || 0), 0);

  // Approve / Reject transaction
  const handleUpdateTxStatus = (txId: string, status: 'completed' | 'rejected') => {
    const updated = transactions.map((tx) => {
      if (tx.id === txId) {
        return { ...tx, status };
      }
      return tx;
    });
    onUpdateTransactions(updated);
    setActionSuccessMsg(
      isBn
        ? `লেনদেনটি সফলভাবে ${status === 'completed' ? 'অনুমোদন (Approved)' : 'বাতিল (Rejected)'} করা হয়েছে!`
        : `Transaction was successfully ${status === 'completed' ? 'Approved' : 'Rejected'}!`
    );
    setTimeout(() => setActionSuccessMsg(null), 3000);
  };

  // Adjust User Balance
  const handleAdjustBalance = (targetPhone: string, type: 'add' | 'deduct') => {
    const rawVal = balanceAdjustAmount[targetPhone];
    const amount = parseFloat(rawVal);
    if (!amount || isNaN(amount) || amount <= 0) {
      alert(isBn ? 'সঠিক টাকার পরিমাণ লিখুন।' : 'Please enter a valid amount.');
      return;
    }

    const updated = allAccounts.map((acc) => {
      if (acc.phone === targetPhone) {
        const cur = acc.profile.balance || 0;
        const newBal = type === 'add' ? cur + amount : Math.max(0, cur - amount);
        acc.profile.balance = newBal;
        onUpdateUserBalance(targetPhone, newBal);
      }
      return acc;
    });

    setAllAccounts([...updated]);
    localStorage.setItem('allads26_accounts_v1', JSON.stringify(updated));
    setBalanceAdjustAmount({ ...balanceAdjustAmount, [targetPhone]: '' });

    setActionSuccessMsg(
      isBn
        ? `নম্বর ${targetPhone} এর ব্যালেন্সে ৳${amount} ${type === 'add' ? 'যোগ' : 'কর্তন'} করা হয়েছে!`
        : `Balance for ${targetPhone} updated by ৳${amount}!`
    );
    setTimeout(() => setActionSuccessMsg(null), 3000);
  };

  // Assign or Buy VIP Plan (A1 to A10) for any user
  const handleAssignVipPlan = async (
    targetPhone: string,
    planPkg: VIPPackage | null,
    deductBalance: boolean = false
  ) => {
    const planName = planPkg ? planPkg.name : null;
    const planPrice = planPkg ? planPkg.price : 0;

    const targetAcc = allAccounts.find((a) => a.phone === targetPhone);
    if (!targetAcc) return;

    if (deductBalance && planPkg) {
      const curBal = targetAcc.profile?.balance || 0;
      if (curBal < planPrice) {
        alert(
          isBn
            ? `ইউজারের ব্যালেন্স অপ্রতুল! প্রয়োজন ৳${planPrice.toLocaleString()}, কিন্তু বর্তমান ব্যালেন্স আছে ৳${curBal.toLocaleString()}। দয়া করে এডমিন গিফট অপশন ব্যবহার করুন অথবা ব্যালেন্স রিচার্জ করুন।`
            : `Insufficient balance! Required: ৳${planPrice.toLocaleString()}, Current: ৳${curBal.toLocaleString()}.`
        );
        return;
      }
    }

    let updatedNewBalance: number | undefined;

    const updated = allAccounts.map((acc) => {
      if (acc.phone === targetPhone) {
        acc.profile.currentVip = planName;
        if (deductBalance && planPkg) {
          const curBal = acc.profile.balance || 0;
          const newBal = Math.max(0, curBal - planPrice);
          acc.profile.balance = newBal;
          updatedNewBalance = newBal;
        }
      }
      return acc;
    });

    setAllAccounts([...updated]);
    localStorage.setItem('allads26_accounts_v1', JSON.stringify(updated));

    if (onUpdateUserVip) {
      onUpdateUserVip(targetPhone, planName);
    }

    if (updatedNewBalance !== undefined) {
      onUpdateUserBalance(targetPhone, updatedNewBalance);
    }

    // Call server API for persistence in accounts.json
    try {
      await fetch('/api/accounts/assign-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: targetPhone,
          planName,
          deductBalance: deductBalance && !!planPkg,
          planPrice
        })
      });
    } catch (err) {
      console.error('Failed to sync VIP plan with server:', err);
    }

    const userName = targetAcc.profile?.username || targetPhone;
    setActionSuccessMsg(
      planPkg
        ? (isBn
            ? `🎉 সফল! ${userName} (${targetPhone})-কে VIP ${planName} (দৈনিক ৳${planPkg.daily}) প্ল্যান সফলভাবে দেওয়া হয়েছে!`
            : `🎉 Success! Assigned VIP ${planName} to ${userName}!`)
        : (isBn
            ? `${userName} (${targetPhone})-এর VIP প্ল্যান বাতিল করে ফ্রি একাউন্ট করা হয়েছে।`
            : `Plan for ${userName} reset to Free.`)
    );
    setTimeout(() => setActionSuccessMsg(null), 4000);
    setAssignVipModalUser(null);
  };

  // Backwards compatibility alias
  const handleUpgradeVip = (targetPhone: string, vipLevel: string) => {
    const pkg = VIP_PACKAGES.find(
      (p) => p.name === vipLevel || p.name === vipLevel.replace(/^VIP\s*/i, '').trim()
    );
    handleAssignVipPlan(targetPhone, pkg || null, false);
  };

  // Save notice
  const handleSaveNotice = (e: React.FormEvent) => {
    e.preventDefault();
    if (onUpdateNotice) {
      onUpdateNotice(noticeInput);
      setNoticeSaved(true);
      setTimeout(() => setNoticeSaved(false), 2500);
    }
  };

  // Save SavexPay Gateway Config
  const handleSaveSavexConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/savexpay/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          merchantId: savexMerchantId.trim(),
          secretKey: savexSecretKey.trim().includes('••••') ? undefined : savexSecretKey.trim(),
          bkashPayType: Number(savexBkashPayType) || 102,
          nagadPayType: Number(savexNagadPayType) || 101,
          isLive: true
        })
      });
      const data = await res.json();
      if (data.success) {
        setSavexSavedMsg(true);
        setTimeout(() => setSavexSavedMsg(false), 3000);
        setActionSuccessMsg('SavexPay মার্চেন্ট আইডি ও Secret Key সফলভাবে সংরক্ষণ করা হয়েছে!');
        setTimeout(() => setActionSuccessMsg(null), 3500);
        fetchSavexConfig();
      }
    } catch (err: any) {
      alert('SavexPay কনফিগারেশন সেভ ব্যর্থ: ' + err.message);
    }
  };

  // Check live balance from SavexPay API
  const handleCheckSavexBalance = async () => {
    setIsCheckingSavexBalance(true);
    try {
      const res = await fetch('/api/savexpay/balance');
      const json = await res.json();
      if (json.success && json.data) {
        setSavexBalance(json.data.data || json.data);
      } else {
        alert('ব্যালেন্স চেক ব্যর্থ: ' + (json.error || json.data?.msg || 'Please verify Merchant ID & Secret Key'));
      }
    } catch (e: any) {
      alert('ব্যালেন্স চেক এরর: ' + e.message);
    } finally {
      setIsCheckingSavexBalance(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto animate-fade-in text-white">
      <div
        className="relative w-full max-w-2xl rounded-3xl p-4 sm:p-6 border-2 border-amber-500/40 shadow-2xl overflow-hidden my-auto max-h-[94vh] flex flex-col"
        style={{ background: 'linear-gradient(155deg, #1f073d, #110426, #090214)' }}
      >
        {/* HEADER */}
        <div className="flex items-center justify-between pb-3.5 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-300 text-black flex items-center justify-center font-black shadow-lg shadow-amber-500/30">
              <Crown className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400">
                  {isBn ? 'সুপার এডমিন কন্ট্রোল প্যানেল' : 'Super Admin Control Panel'}
                </h3>
                <span className="bg-red-600/30 text-red-300 border border-red-500/40 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase">
                  CONFIDENTIAL
                </span>
              </div>
              <p className="text-xs text-white/60 font-mono">
                {currentUser.username} • {currentUser.phone}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white/70 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* NOTIFICATION FEEDBACK */}
        {actionSuccessMsg && (
          <div className="mt-3 p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold flex items-center gap-2 shrink-0 animate-fade-in">
            <CheckCircle className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>{actionSuccessMsg}</span>
          </div>
        )}

        {/* TABS NAVIGATION */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 p-1 bg-black/40 rounded-2xl border border-white/10 mt-3 text-xs font-bold shrink-0">
          <button
            onClick={() => setActiveTab('users')}
            className={`py-2 rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'users'
                ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-black shadow-md font-black'
                : 'text-white/70 hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>{isBn ? 'ইউজার' : 'Users'}</span>
          </button>

          <button
            onClick={() => setActiveTab('vip')}
            className={`py-2 rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'vip'
                ? 'bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 text-black shadow-lg shadow-amber-500/25 font-black'
                : 'text-amber-300 hover:text-white bg-amber-500/10 border border-amber-500/30'
            }`}
          >
            <Crown className="w-3.5 h-3.5" />
            <span>{isBn ? '👑 VIP প্ল্যান দিন' : 'Assign VIP'}</span>
          </button>

          <button
            onClick={() => setActiveTab('overview')}
            className={`py-2 rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'overview'
                ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-black shadow-md font-black'
                : 'text-white/70 hover:text-white'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>{isBn ? 'ওভারভিউ' : 'Overview'}</span>
          </button>

          <button
            onClick={() => setActiveTab('transactions')}
            className={`py-2 rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'transactions'
                ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-black shadow-md font-black'
                : 'text-white/70 hover:text-white'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>{isBn ? 'লেনদেন' : 'Txs'}</span>
          </button>

          <button
            onClick={() => setActiveTab('winypay')}
            className={`py-2 rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'winypay'
                ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-black shadow-md font-black'
                : 'text-white/70 hover:text-white'
            }`}
          >
            <Server className="w-3.5 h-3.5 text-emerald-400" />
            <span>SavexPay</span>
          </button>

          <button
            onClick={() => setActiveTab('notice')}
            className={`py-2 rounded-xl transition cursor-pointer items-center justify-center gap-1.5 ${
              activeTab === 'notice'
                ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-black shadow-md font-black'
                : 'text-white/70 hover:text-white'
            }`}
          >
            <BellRing className="w-3.5 h-3.5" />
            <span>{isBn ? 'নোটিশ' : 'Notice'}</span>
          </button>
        </div>

        {/* TAB CONTENTS (SCROLLABLE) */}
        <div className="flex-1 overflow-y-auto mt-3.5 pr-1 space-y-4 text-xs">
          {/* TAB 1: USERS & DEPOSITS (THE USER'S PRIMARY REQUEST) */}
          {activeTab === 'users' && (
            <div className="space-y-3.5">
              {/* TOP SUMMARY STATS */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="p-3 rounded-2xl bg-white/[0.06] border border-white/10">
                  <div className="flex items-center justify-between text-white/60 mb-1 text-[11px]">
                    <span>{isBn ? 'মোট রেজিস্টার্ড ইউজার' : 'Total Accounts'}</span>
                    <Users className="w-3.5 h-3.5 text-purple-400" />
                  </div>
                  <div className="text-lg font-black font-mono text-white">
                    {totalUsersCount} জন
                  </div>
                  <span className="text-[10px] text-emerald-400">একাউন্ট খোলা হয়েছে</span>
                </div>

                <div className="p-3 rounded-2xl bg-white/[0.06] border border-white/10">
                  <div className="flex items-center justify-between text-white/60 mb-1 text-[11px]">
                    <span>{isBn ? 'ডিপোজিটকারী ইউজার' : 'Active Depositors'}</span>
                    <ArrowDownCircle className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                  <div className="text-lg font-black font-mono text-emerald-400">
                    {usersWithDepositsCount} জন
                  </div>
                  <span className="text-[10px] text-white/50">টাকা ডিপোজিট করেছে</span>
                </div>

                <div className="p-3 rounded-2xl bg-white/[0.06] border border-white/10">
                  <div className="flex items-center justify-between text-white/60 mb-1 text-[11px]">
                    <span>{isBn ? 'সর্বমোট ডিপোজিটকৃত ফান্ড' : 'Total Deposits'}</span>
                    <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                  <div className="text-lg font-black font-mono text-amber-300">
                    ৳{totalPlatformDeposits.toLocaleString()}
                  </div>
                  <span className="text-[10px] text-amber-400/80">SavexPay, bKash, Nagad</span>
                </div>

                <div className="p-3 rounded-2xl bg-white/[0.06] border border-white/10">
                  <div className="flex items-center justify-between text-white/60 mb-1 text-[11px]">
                    <span>{isBn ? 'ইউজার মোট ব্যালেন্স' : 'Total User Balances'}</span>
                    <Wallet className="w-3.5 h-3.5 text-sky-400" />
                  </div>
                  <div className="text-lg font-black font-mono text-sky-300">
                    ৳{totalPlatformBalance.toLocaleString()}
                  </div>
                  <span className="text-[10px] text-sky-400/80">ওয়ালেটে জমা আছে</span>
                </div>
              </div>

              {/* SEARCH & FILTERS */}
              <div className="space-y-2">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-white/40" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={isBn ? 'মোবাইল নম্বর বা ব্যবহারকারীর নাম দিয়ে খুঁজুন...' : 'Search by phone number or name...'}
                    className="w-full bg-black/40 border border-white/20 rounded-xl pl-9 pr-3 py-2 text-white text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>

                {/* Filter Pills */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px]">
                  <button
                    onClick={() => setFilterType('all')}
                    className={`px-3 py-1 rounded-lg font-semibold transition whitespace-nowrap cursor-pointer ${
                      filterType === 'all'
                        ? 'bg-amber-400 text-black font-bold'
                        : 'bg-white/10 text-white/70 hover:text-white'
                    }`}
                  >
                    {isBn ? 'সব ইউজার' : 'All Users'} ({allAccounts.length})
                  </button>

                  <button
                    onClick={() => setFilterType('deposited')}
                    className={`px-3 py-1 rounded-lg font-semibold transition whitespace-nowrap cursor-pointer flex items-center gap-1 ${
                      filterType === 'deposited'
                        ? 'bg-emerald-500 text-black font-bold'
                        : 'bg-white/10 text-emerald-300 hover:text-white'
                    }`}
                  >
                    <span>✓ {isBn ? 'ডিপোজিট করেছে যারা' : 'With Deposits'}</span>
                    <span>({usersWithDepositsCount})</span>
                  </button>

                  <button
                    onClick={() => setFilterType('top')}
                    className={`px-3 py-1 rounded-lg font-semibold transition whitespace-nowrap cursor-pointer ${
                      filterType === 'top'
                        ? 'bg-amber-400 text-black font-bold'
                        : 'bg-white/10 text-white/70 hover:text-white'
                    }`}
                  >
                    ⭐ {isBn ? 'সর্বোচ্চ ডিপোজিটর' : 'Top Depositors'}
                  </button>

                  <button
                    onClick={() => setFilterType('no_deposit')}
                    className={`px-3 py-1 rounded-lg font-semibold transition whitespace-nowrap cursor-pointer ${
                      filterType === 'no_deposit'
                        ? 'bg-purple-600 text-white font-bold'
                        : 'bg-white/10 text-white/70 hover:text-white'
                    }`}
                  >
                    {isBn ? 'ডিপোজিট ছাড়া ইউজার' : 'No Deposit'}
                  </button>
                </div>
              </div>

              {/* LIST OF REGISTERED ACCOUNTS AND HOW MUCH EACH DEPOSITED */}
              <div className="space-y-3">
                {filteredUsers.length === 0 ? (
                  <div className="text-center py-10 rounded-2xl bg-white/[0.03] border border-white/10 text-white/50">
                    {isBn ? 'কোনো রেজিস্টার্ড একাউন্ট পাওয়া যায়নি' : 'No registered accounts found'}
                  </div>
                ) : (
                  filteredUsers.map((acc, idx) => {
                    const profile = acc.profile || {};
                    const phone = acc.phone;
                    const val = balanceAdjustAmount[phone] || '';
                    const depositsList = getUserDeposits(acc);
                    const totalDeposit = getUserTotalDeposit(acc);
                    const isExpanded = expandedUserPhone === phone;
                    const isSuperAdmin = profile.isAdmin || phone === '01866906599';

                    return (
                      <div
                        key={phone + idx}
                        className={`p-3.5 rounded-2xl border transition ${
                          isSuperAdmin
                            ? 'bg-gradient-to-r from-amber-950/40 via-black/40 to-amber-950/40 border-amber-500/40 shadow-lg'
                            : 'bg-white/[0.05] border-white/10 hover:border-white/20'
                        }`}
                      >
                        {/* USER MAIN ROW */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                          <div>
                            <div className="font-bold text-white text-sm flex items-center gap-2 flex-wrap">
                              <span>{profile.username || 'User'}</span>
                              {isSuperAdmin && (
                                <span className="bg-amber-500 text-black text-[9px] px-2 py-0.5 rounded font-mono font-black uppercase">
                                  SUPER ADMIN
                                </span>
                              )}
                              {profile.currentVip ? (
                                <span className="bg-purple-600/30 text-purple-200 border border-purple-400/30 text-[10px] px-2 py-0.5 rounded font-bold">
                                  {profile.currentVip}
                                </span>
                              ) : (
                                <span className="bg-white/10 text-white/60 text-[10px] px-1.5 py-0.5 rounded">
                                  Free Plan
                                </span>
                              )}
                            </div>

                            <div className="text-[11px] text-white/60 font-mono mt-1 flex items-center gap-3 flex-wrap">
                              <span className="text-white/80 font-bold">📱 {phone}</span>
                              {acc.createdAt && (
                                <span className="flex items-center gap-1 text-white/50">
                                  <Calendar className="w-3 h-3" />
                                  <span>রেজিস্ট্রেশন: {acc.createdAt}</span>
                                </span>
                              )}
                              {profile.referralCode && (
                                <span className="text-amber-300/80">Ref: {profile.referralCode}</span>
                              )}
                            </div>
                          </div>

                          {/* TOTAL DEPOSIT HIGHLIGHT BADGE */}
                          <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/10">
                            <div className="text-left sm:text-right">
                              <span className="text-[10px] text-white/60 block font-medium">
                                {isBn ? 'মোট ডিপোজিট:' : 'Total Deposited:'}
                              </span>
                              <div className="flex items-center gap-1.5">
                                <span
                                  className={`font-mono font-black text-base ${
                                    totalDeposit > 0 ? 'text-[#2ecc71]' : 'text-white/40'
                                  }`}
                                >
                                  ৳{totalDeposit.toLocaleString()}
                                </span>
                                {depositsList.length > 0 && (
                                  <span className="text-[9px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded font-bold">
                                    {depositsList.length}টি
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="text-right pl-3 border-l border-white/10">
                              <span className="text-[10px] text-white/60 block">বর্তমান ব্যালেন্স:</span>
                              <span className="font-mono font-bold text-sm text-sky-300">
                                ৳{(profile.balance || 0).toLocaleString()}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* TOGGLE EXPANDABLE DEPOSITS BREAKDOWN */}
                        <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => setExpandedUserPhone(isExpanded ? null : phone)}
                            className="text-[11px] font-semibold text-amber-300 hover:text-amber-200 flex items-center gap-1 cursor-pointer"
                          >
                            <DollarSign className="w-3.5 h-3.5 text-amber-400" />
                            <span>
                              {depositsList.length > 0
                                ? (isBn
                                    ? `ডিপোজিট হিস্টোরি দেখুন (${depositsList.length}টি লেনদেন)`
                                    : `View Deposits (${depositsList.length})`)
                                : (isBn ? 'কোনো ডিপোজিট রেকর্ড নেই' : 'No deposit history')}
                            </span>
                            {depositsList.length > 0 && (
                              isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </button>

                          <span className="text-[10px] text-white/40">
                            ID: #{phone.slice(-4)}
                          </span>
                        </div>

                        {/* EXPANDED DEPOSITS BREAKDOWN LIST */}
                        {isExpanded && depositsList.length > 0 && (
                          <div className="mt-2.5 p-2.5 rounded-xl bg-black/40 border border-white/10 space-y-2 animate-fade-in">
                            <div className="text-[10px] uppercase font-bold text-emerald-400 flex items-center justify-between">
                              <span>এই ইউজারের সমস্ত ডিপোজিট ভাউচার:</span>
                              <span>সর্বমোট: ৳{totalDeposit.toLocaleString()}</span>
                            </div>

                            <div className="divide-y divide-white/5 space-y-1.5">
                              {depositsList.map((dep, dIdx) => (
                                <div key={dep.id || dIdx} className="pt-1.5 flex items-center justify-between text-[11px]">
                                  <div className="space-y-0.5">
                                    <div className="flex items-center gap-1.5">
                                      <span className="font-bold text-white">ডিপোজিট #{dIdx + 1}:</span>
                                      <span className="px-1.5 py-0.2 rounded bg-purple-600/30 text-purple-200 font-mono text-[10px]">
                                        {dep.method || 'Gateway'}
                                      </span>
                                      <span className="text-emerald-400 text-[10px] font-bold">
                                        ✓ {dep.status || 'সম্পন্ন'}
                                      </span>
                                    </div>
                                    <div className="text-[10px] text-white/50 font-mono">
                                      {dep.date} {dep.trxId ? `• TrxID: ${dep.trxId}` : ''}
                                    </div>
                                  </div>

                                  <div className="font-mono font-black text-sm text-[#2ecc71]">
                                    +৳{(Number(dep.amount) || 0).toLocaleString()}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* ADMIN BALANCE & VIP CONTROLS */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 mt-2.5 border-t border-white/10">
                          {/* Balance controls */}
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[10px] text-white/50">{isBn ? 'ব্যালেন্স:' : 'Balance:'}</span>
                            <input
                              type="number"
                              value={val}
                              onChange={(e) =>
                                setBalanceAdjustAmount({
                                  ...balanceAdjustAmount,
                                  [phone]: e.target.value
                                })
                              }
                              placeholder="টাকা"
                              className="w-20 bg-black/50 border border-white/20 rounded-lg px-2 py-1 text-white text-xs font-mono focus:border-amber-400"
                            />
                            <button
                              onClick={() => handleAdjustBalance(phone, 'add')}
                              className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] transition cursor-pointer"
                              title="ব্যালেন্স যোগ করুন"
                            >
                              + যোগ
                            </button>
                            <button
                              onClick={() => handleAdjustBalance(phone, 'deduct')}
                              className="px-2 py-1 rounded-lg bg-rose-600/80 hover:bg-rose-500 text-white font-bold text-[11px] transition cursor-pointer"
                              title="ব্যালেন্স কর্তন করুন"
                            >
                              - কর্তন
                            </button>
                          </div>

                          {/* VIP Plan Assignment Buttons */}
                          <div className="flex items-center gap-1.5 ml-auto flex-wrap">
                            <button
                              onClick={() => {
                                setAssignVipModalUser(acc);
                                setSelectedPlanForUser(VIP_PACKAGES[0]);
                                setIsDeductBalanceMode(false);
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:from-amber-400 hover:to-yellow-300 text-black font-extrabold text-[11px] flex items-center gap-1.5 shadow-md shadow-amber-500/20 active:scale-95 transition cursor-pointer"
                              title="ইউজারকে যেকোনো VIP প্ল্যান (A1-A10) কিনে বা উপহার দিন"
                            >
                              <Crown className="w-3.5 h-3.5 fill-black" />
                              <span>{isBn ? '👑 প্ল্যান কিনে দিন' : 'Assign VIP'}</span>
                            </button>

                            {/* Full A1 to A10 Quick Select */}
                            <select
                              onChange={(e) => {
                                const v = e.target.value;
                                if (!v) return;
                                if (v === 'free') {
                                  handleAssignVipPlan(phone, null, false);
                                } else {
                                  const foundPkg = VIP_PACKAGES.find((p) => p.name === v);
                                  if (foundPkg) handleAssignVipPlan(phone, foundPkg, false);
                                }
                              }}
                              value={acc.profile.currentVip ? acc.profile.currentVip.replace(/^VIP\s*/i, '').trim() : ''}
                              className="bg-black/60 border border-purple-400/40 text-purple-200 rounded-lg px-2 py-1 text-[11px] font-semibold focus:outline-none cursor-pointer max-w-[155px]"
                              title="কুইক সিলেক্ট দিয়ে যেকোনো প্ল্যান দিন"
                            >
                              <option value="" disabled>কুইক প্ল্যান সেট</option>
                              {VIP_PACKAGES.map((p) => (
                                <option key={p.id} value={p.name}>
                                  VIP {p.name} (৳{p.price.toLocaleString()} | দৈনিক ৳{p.daily})
                                </option>
                              ))}
                              <option value="free">❌ ফ্রি প্ল্যান (রিমুভ)</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* TAB: DEDICATED VIP PLAN ASSIGNMENT CENTER */}
          {activeTab === 'vip' && (
            <div className="space-y-4 animate-fade-in">
              {/* TOP HERO BANNER */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-950/60 via-purple-950/60 to-black/60 border border-amber-500/40 shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-amber-400 to-yellow-300 text-black flex items-center justify-center font-black shadow-lg shadow-amber-500/30 shrink-0">
                    <Crown className="w-6 h-6 fill-black" />
                  </div>
                  <div>
                    <h4 className="text-base font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400">
                      {isBn ? 'VIP প্ল্যান বিতরণ ও অ্যাক্টিভেশন সেন্টার' : 'VIP Plan Grant & Activation Center'}
                    </h4>
                    <p className="text-xs text-white/70">
                      {isBn
                        ? 'যে কাউকে এডমিন প্যানেল থেকে A1 থেকে A10 পর্যন্ত যেকোনো অফার/প্ল্যান দিয়ে দিতে পারবেন।'
                        : 'Grant or buy any plan from A1 to A10 for any registered user from Admin panel.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* STEP 1: CHOOSE TARGET USER */}
              <div className="p-3.5 rounded-2xl bg-white/[0.05] border border-white/10 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    <span>১. ইউজার নির্বাচন করুন (Select User):</span>
                  </label>
                  <span className="text-[10px] text-white/50">
                    মোট {allAccounts.length} জন রেজিস্টার্ড ইউজার
                  </span>
                </div>

                <select
                  value={vipTabSelectedPhone || (allAccounts[0]?.phone || '')}
                  onChange={(e) => setVipTabSelectedPhone(e.target.value)}
                  className="w-full bg-black/60 border border-white/20 text-white rounded-xl p-2.5 text-xs font-semibold focus:outline-none focus:border-amber-400 cursor-pointer"
                >
                  {allAccounts.map((acc) => (
                    <option key={acc.phone} value={acc.phone}>
                      {acc.profile?.username || 'User'} (📱 {acc.phone}) — বর্তমান: {acc.profile?.currentVip ? `VIP ${acc.profile.currentVip}` : 'Free Plan'} — ব্যালেন্স: ৳{(acc.profile?.balance || 0).toLocaleString()}
                    </option>
                  ))}
                </select>

                {/* CURRENT TARGET CARD PREVIEW */}
                {(() => {
                  const targetPhone = vipTabSelectedPhone || allAccounts[0]?.phone;
                  const targetAcc = allAccounts.find((a) => a.phone === targetPhone);
                  if (!targetAcc) return null;
                  return (
                    <div className="p-3 rounded-xl bg-purple-950/40 border border-purple-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                      <div className="space-y-0.5">
                        <div className="font-bold text-white flex items-center gap-2">
                          <span>{targetAcc.profile?.username || 'User'}</span>
                          <span className="bg-white/10 text-white/70 text-[10px] px-2 py-0.5 rounded font-mono">
                            ID: #{targetAcc.phone.slice(-4)}
                          </span>
                        </div>
                        <div className="text-white/60 font-mono text-[11px]">📱 {targetAcc.phone}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-left sm:text-right">
                          <span className="text-[10px] text-white/50 block">বর্তমান ব্যালেন্স:</span>
                          <span className="font-mono text-emerald-400 font-bold text-sm">
                            ৳{(targetAcc.profile?.balance || 0).toLocaleString()}
                          </span>
                        </div>
                        <div className="text-left sm:text-right pl-3 border-l border-white/10">
                          <span className="text-[10px] text-white/50 block">বর্তমান প্ল্যান:</span>
                          <span className="text-amber-300 font-bold text-xs">
                            {targetAcc.profile?.currentVip ? `VIP ${targetAcc.profile.currentVip}` : 'Free Plan'}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* STEP 2: CHOOSE PACKAGE (A1 to A10) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Crown className="w-3.5 h-3.5" />
                    <span>২. VIP প্ল্যান নির্বাচন করুন (Choose Package A1 - A10):</span>
                  </label>
                  <span className="text-[10px] text-white/50">সকল প্যাকেজ ৬ মাস মেয়াদী</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
                  {VIP_PACKAGES.map((pkg) => {
                    const isSelected = selectedPlanForUser?.name === pkg.name;
                    return (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() => setSelectedPlanForUser(pkg)}
                        className={`p-2.5 rounded-2xl border text-left transition flex flex-col justify-between cursor-pointer relative ${
                          isSelected
                            ? 'bg-gradient-to-br from-amber-500/25 via-purple-900/50 to-pink-900/30 border-amber-400 ring-2 ring-amber-400/40 shadow-lg shadow-amber-500/20'
                            : 'bg-white/[0.04] border-white/10 hover:border-white/20 hover:bg-white/[0.07]'
                        }`}
                      >
                        {isSelected && (
                          <div className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-amber-400 text-black flex items-center justify-center font-bold text-[10px] shadow">
                            ✓
                          </div>
                        )}
                        <div>
                          <div className="flex items-center gap-1 font-black text-white text-sm">
                            <Crown className={`w-3.5 h-3.5 ${isSelected ? 'text-amber-400 fill-amber-400' : 'text-purple-300'}`} />
                            <span>VIP {pkg.name}</span>
                          </div>
                          <div className="text-amber-300 font-mono font-black text-xs mt-0.5">
                            ৳{pkg.price.toLocaleString()}
                          </div>
                        </div>

                        <div className="mt-2 pt-1.5 border-t border-white/10 text-[10px] space-y-0.5">
                          <div className="text-emerald-400 font-bold">দৈনিক: ৳{pkg.daily}</div>
                          <div className="text-white/70">কাজ: {pkg.ads}টি বিজ্ঞাপন</div>
                          <div className="text-white/50">মেয়াদ: ৬ মাস</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* STEP 3: ACTIVATION MODE & ACTION BUTTONS */}
              {(() => {
                const targetPhone = vipTabSelectedPhone || allAccounts[0]?.phone;
                const targetAcc = allAccounts.find((a) => a.phone === targetPhone);
                if (!targetAcc || !selectedPlanForUser) return null;
                const curBal = targetAcc.profile?.balance || 0;
                const canDeduct = curBal >= selectedPlanForUser.price;

                return (
                  <div className="p-3.5 rounded-2xl bg-black/50 border border-white/15 space-y-3">
                    <label className="block text-xs font-bold text-amber-300 uppercase tracking-wider">
                      ৩. দেওয়ার পদ্ধতি (Activation Mode):
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div
                        onClick={() => setIsDeductBalanceMode(false)}
                        className={`p-3 rounded-xl border flex items-start gap-2.5 cursor-pointer transition ${
                          !isDeductBalanceMode
                            ? 'bg-emerald-950/40 border-emerald-400/60 ring-1 ring-emerald-400/30'
                            : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.06]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="vip_mode_tab_page"
                          checked={!isDeductBalanceMode}
                          onChange={() => setIsDeductBalanceMode(false)}
                          className="mt-0.5 cursor-pointer"
                        />
                        <div className="text-xs">
                          <span className="font-bold text-emerald-300 flex items-center gap-1">
                            <Gift className="w-3.5 h-3.5" />
                            এডমিন স্পেশাল গিফট (ফ্রি প্রদান)
                          </span>
                          <p className="text-[10px] text-white/60 mt-0.5">
                            ইউজার ব্যালেন্স থেকে কোনো টাকা কাটা হবে না। সরাসরি VIP {selectedPlanForUser.name} চালু হবে।
                          </p>
                        </div>
                      </div>

                      <div
                        onClick={() => setIsDeductBalanceMode(true)}
                        className={`p-3 rounded-xl border flex items-start gap-2.5 cursor-pointer transition ${
                          isDeductBalanceMode
                            ? 'bg-purple-950/40 border-purple-400/60 ring-1 ring-purple-400/30'
                            : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.06]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="vip_mode_tab_page"
                          checked={isDeductBalanceMode}
                          onChange={() => setIsDeductBalanceMode(true)}
                          className="mt-0.5 cursor-pointer"
                        />
                        <div className="text-xs">
                          <span className="font-bold text-purple-300 flex items-center gap-1">
                            <CreditCard className="w-3.5 h-3.5" />
                            ইউজার ব্যালেন্স কেটে প্ল্যান সক্রিয়
                          </span>
                          <p className="text-[10px] text-white/60 mt-0.5">
                            ইউজারের একাউন্ট থেকে ৳{selectedPlanForUser.price.toLocaleString()} কেটে প্ল্যান সক্রিয় হবে।
                            {!canDeduct && (
                              <span className="text-rose-400 block font-bold mt-0.5">
                                ⚠ ইউজারের ব্যালেন্স অপ্রতুল (আছে ৳{curBal.toLocaleString()})
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* CONFIRM ACTION BUTTONS */}
                    <div className="flex flex-col sm:flex-row items-center gap-2 pt-2 border-t border-white/10">
                      <button
                        type="button"
                        onClick={() => handleAssignVipPlan(targetPhone, selectedPlanForUser, isDeductBalanceMode)}
                        className="w-full sm:flex-1 py-3 px-4 rounded-xl font-black text-sm bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:from-amber-400 hover:to-yellow-300 text-black shadow-lg shadow-amber-500/25 active:scale-95 transition cursor-pointer flex items-center justify-center gap-2"
                      >
                        <Crown className="w-4 h-4 fill-black" />
                        <span>
                          {targetAcc.profile?.username || targetPhone}-কে VIP {selectedPlanForUser.name} প্ল্যান দিয়ে দিন
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleAssignVipPlan(targetPhone, null, false)}
                        className="w-full sm:w-auto py-3 px-4 rounded-xl font-bold text-xs bg-rose-600/30 hover:bg-rose-600/50 border border-rose-500/40 text-rose-200 transition cursor-pointer"
                        title="এই ইউজারের বর্তমান VIP বাতিল করে ফ্রি ইউজার করুন"
                      >
                        প্ল্যান বাতিল (Free)
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* TAB 2: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-2xl bg-white/[0.06] border border-white/10 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-white/60 mb-1">
                    <span>{isBn ? 'মোট রেজিস্টার্ড ইউজার' : 'Total Users'}</span>
                    <Users className="w-4 h-4 text-purple-400" />
                  </div>
                  <div className="text-xl font-black font-mono text-white">
                    {totalUsersCount}
                  </div>
                  <span className="text-[10px] text-emerald-400 mt-1">● Active Users</span>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/[0.06] border border-white/10 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-white/60 mb-1">
                    <span>{isBn ? 'মোট ডিপোজিট' : 'Total Deposits'}</span>
                    <DollarSign className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="text-xl font-black font-mono text-emerald-400">
                    ৳{totalPlatformDeposits.toLocaleString()}
                  </div>
                  <span className="text-[10px] text-white/50 mt-1">SavexPay & Wallet</span>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/[0.06] border border-white/10 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-white/60 mb-1">
                    <span>{isBn ? 'মোট ডিপোজিটকারী' : 'Active Depositors'}</span>
                    <ArrowDownCircle className="w-4 h-4 text-rose-400" />
                  </div>
                  <div className="text-xl font-black font-mono text-rose-400">
                    {usersWithDepositsCount} জন
                  </div>
                  <span className="text-[10px] text-white/50 mt-1">সফল ডিপোজিট সম্পন্ন</span>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/[0.06] border border-white/10 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-white/60 mb-1">
                    <span>{isBn ? 'রিজার্ভ তহবিল' : 'Platform Reserve'}</span>
                    <Crown className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="text-xl font-black font-mono text-amber-300">
                    ৳{totalPlatformBalance.toLocaleString()}
                  </div>
                  <span className="text-[10px] text-amber-400/80 mt-1">Secure Capital</span>
                </div>
              </div>

              {/* Quick Actions Card */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-900/40 to-indigo-900/40 border border-purple-500/30">
                <h4 className="font-bold text-sm text-purple-200 mb-2 flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-amber-300" />
                  <span>{isBn ? 'এডমিন দ্রুত নিয়ন্ত্রণ টুলস' : 'Quick Admin Controls'}</span>
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  <button
                    onClick={() => setActiveTab('users')}
                    className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium flex items-center gap-2 transition cursor-pointer"
                  >
                    <PlusCircle className="w-4 h-4 text-emerald-400" />
                    <span>{isBn ? 'ইউজার ডিপোজিট দেখুন' : 'View Deposits'}</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('transactions')}
                    className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium flex items-center gap-2 transition cursor-pointer"
                  >
                    <CheckCircle className="w-4 h-4 text-amber-400" />
                    <span>{isBn ? 'পেন্ডিং উইথড্র অনুমোদন' : 'Approve Withdraw'}</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('winypay')}
                    className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium flex items-center gap-2 transition col-span-2 sm:col-span-1 cursor-pointer"
                  >
                    <Server className="w-4 h-4 text-sky-400" />
                    <span>{isBn ? 'SavexPay গেটওয়ে সেটিংস' : 'SavexPay Settings'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: TRANSACTIONS APPROVAL */}
          {activeTab === 'transactions' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-white/80">পেন্ডিং ও সাম্প্রতিক রিকুয়েস্ট তালিকা</span>
                <span className="text-[11px] text-white/50 font-mono">মোট {transactions.length} টি লেনদেন</span>
              </div>

              {transactions.length === 0 ? (
                <div className="text-center py-8 text-white/50">কোনো লেনদেন রেকর্ড নেই</div>
              ) : (
                transactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="p-3 rounded-2xl bg-white/[0.05] border border-white/10 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-bold text-white flex items-center gap-1.5">
                        <span className="capitalize">{tx.type}</span>
                        <span className="text-[10px] uppercase font-mono px-1.5 py-0.2 bg-white/10 rounded text-amber-300">
                          {tx.method || 'Gateway'}
                        </span>
                        <span
                          className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${
                            tx.status === 'completed'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : tx.status === 'pending'
                              ? 'bg-amber-500/20 text-amber-300'
                              : 'bg-rose-500/20 text-rose-300'
                          }`}
                        >
                          {tx.status}
                        </span>
                      </div>
                      <div className="text-[10px] text-white/60 font-mono mt-0.5">
                        {tx.title} • {tx.date} {tx.trxId ? `• Trx: ${tx.trxId}` : ''}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="text-right">
                        <span className="font-mono font-bold text-sm text-emerald-400">
                          ৳{tx.amount.toLocaleString()}
                        </span>
                      </div>

                      {tx.status === 'pending' && (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleUpdateTxStatus(tx.id, 'completed')}
                            title="অনুমোদন করুন"
                            className="p-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition cursor-pointer"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleUpdateTxStatus(tx.id, 'rejected')}
                            title="বাতিল করুন"
                            className="p-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white transition cursor-pointer"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 4: SAVEXPAY OFFICIAL GATEWAY MONITOR & CREDENTIALS */}
          {activeTab === 'winypay' && (
            <div className="space-y-3.5 animate-fade-in">
              {/* TOP STATUS CARD */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-950/80 via-purple-950/40 to-black/80 border border-emerald-400/40 shadow-lg">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Server className="w-5 h-5 text-emerald-400" />
                    <div>
                      <span className="font-black text-white text-sm">SavexPay Official Gateway</span>
                      <span className="block text-[10px] text-emerald-300 font-mono">https://api.savexpay.com/</span>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 text-[10px] font-black uppercase flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>PRODUCTION ACTIVE</span>
                  </span>
                </div>
                <div className="text-[11px] text-white/70 space-y-1 font-mono pt-1 border-t border-white/10">
                  <div className="flex items-center justify-between">
                    <span>Merchant ID: <strong className="text-amber-300">{savexMerchantId || 'Not Set'}</strong></span>
                    <span>Sign: <strong className="text-purple-300">MD5 (ASCII Sorted)</strong></span>
                  </div>
                </div>
              </div>

              {/* CREDENTIALS FORM */}
              <form onSubmit={handleSaveSavexConfig} className="p-4 rounded-2xl bg-white/[0.05] border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <h5 className="font-bold text-white text-xs flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>SavexPay এপিআই তথ্য সেট করুন (Credentials):</span>
                  </h5>
                  {savexSavedMsg && (
                    <span className="text-[10px] text-emerald-300 font-bold bg-emerald-500/20 px-2 py-0.5 rounded">
                      ✓ সেভ সম্পন্ন হয়েছে!
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Merchant ID */}
                  <div>
                    <label className="block text-[11px] text-white/70 mb-1 font-semibold">
                      Merchant ID (商户ID):
                    </label>
                    <input
                      type="text"
                      value={savexMerchantId}
                      onChange={(e) => setSavexMerchantId(e.target.value)}
                      placeholder="e.g. 2026040 or 1791311558583586818"
                      className="w-full bg-black/60 border border-white/20 rounded-xl px-3 py-2 text-amber-300 text-xs font-mono focus:outline-none focus:border-amber-400"
                      required
                    />
                  </div>

                  {/* Secret Key */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] text-white/70 font-semibold">
                        Secret Key / API Key (密钥):
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowSecretKey(!showSecretKey)}
                        className="text-[10px] text-amber-300 hover:underline cursor-pointer"
                      >
                        {showSecretKey ? 'হাইড করুন' : 'দেখুন'}
                      </button>
                    </div>
                    <input
                      type={showSecretKey ? 'text' : 'password'}
                      value={savexSecretKey}
                      onChange={(e) => setSavexSecretKey(e.target.value)}
                      placeholder="আপনার গোপন API Key পেস্ট করুন"
                      className="w-full bg-black/60 border border-white/20 rounded-xl px-3 py-2 text-white text-xs font-mono focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  {/* bKash PayType */}
                  <div>
                    <label className="block text-[11px] text-white/70 mb-1 font-semibold">
                      bKash PayType Code:
                    </label>
                    <input
                      type="number"
                      value={savexBkashPayType}
                      onChange={(e) => setSavexBkashPayType(e.target.value)}
                      placeholder="102"
                      className="w-full bg-black/60 border border-white/20 rounded-xl px-3 py-2 text-pink-300 text-xs font-mono focus:outline-none focus:border-pink-400"
                      required
                    />
                  </div>

                  {/* Nagad PayType */}
                  <div>
                    <label className="block text-[11px] text-white/70 mb-1 font-semibold">
                      Nagad PayType Code:
                    </label>
                    <input
                      type="number"
                      value={savexNagadPayType}
                      onChange={(e) => setSavexNagadPayType(e.target.value)}
                      placeholder="101"
                      className="w-full bg-black/60 border border-white/20 rounded-xl px-3 py-2 text-orange-300 text-xs font-mono focus:outline-none focus:border-orange-400"
                      required
                    />
                  </div>
                </div>

                {/* SAVE BUTTON & BALANCE CHECK BUTTON */}
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="submit"
                    className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white font-black text-xs shadow-md transition cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>ক্রেডেনশিয়াল সংরক্ষণ করুন (Save Key)</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCheckSavexBalance}
                    disabled={isCheckingSavexBalance}
                    className="py-2.5 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow transition cursor-pointer flex items-center justify-center gap-1.5 shrink-0"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isCheckingSavexBalance ? 'animate-spin' : ''}`} />
                    <span>{isCheckingSavexBalance ? 'চেক হচ্ছে...' : 'ব্যালেন্স চেক'}</span>
                  </button>
                </div>
              </form>

              {/* LIVE BALANCE DISPLAY CARD IF LOADED */}
              {savexBalance && (
                <div className="p-3.5 rounded-2xl bg-purple-950/40 border border-purple-500/30 space-y-2 animate-fade-in">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-amber-300 flex items-center gap-1">
                      <DollarSign className="w-3.5 h-3.5" />
                      <span>SavexPay মার্চেন্ট লাইভ ফান্ড ব্যালেন্স:</span>
                    </span>
                    <span className="font-mono text-white/50 text-[10px]">Merchant #{savexBalance.merchantId || savexMerchantId}</span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-2 rounded-xl bg-black/40 border border-white/10">
                      <span className="text-[10px] text-white/50 block">মোট ব্যালেন্স (Total):</span>
                      <strong className="text-white font-mono text-xs">৳{Number(savexBalance.totalAmount || 0).toLocaleString()}</strong>
                    </div>
                    <div className="p-2 rounded-xl bg-black/40 border border-emerald-500/30">
                      <span className="text-[10px] text-emerald-400 block">উত্তোলনযোগ্য (Available):</span>
                      <strong className="text-emerald-400 font-mono text-xs">৳{Number(savexBalance.availableAmount || 0).toLocaleString()}</strong>
                    </div>
                    <div className="p-2 rounded-xl bg-black/40 border border-white/10">
                      <span className="text-[10px] text-white/50 block">হোল্ড / লক (Locked):</span>
                      <strong className="text-amber-300 font-mono text-xs">৳{Number(savexBalance.lockAmount || 0).toLocaleString()}</strong>
                    </div>
                  </div>
                </div>
              )}

              {/* SAVE-X-PAY OFFICIAL CALLBACKS & DOCS */}
              <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 space-y-2 text-xs">
                <h6 className="font-bold text-white text-[11px] flex items-center gap-1.5">
                  <ArrowUpRight className="w-3.5 h-3.5 text-sky-400" />
                  <span>SavexPay ব্যাকএন্ডে যে কলব্যাক ইউআরএল দিতে হবে (Callback URLs):</span>
                </h6>
                <div className="space-y-1.5 font-mono text-[11px]">
                  <div className="p-2 rounded-xl bg-black/50 border border-white/10 flex items-center justify-between gap-2">
                    <div className="truncate">
                      <span className="text-emerald-400 block text-[9px] font-sans font-bold">ডিপোজিট কলব্যাক (Payin Callback):</span>
                      <span className="text-white/80">{typeof window !== 'undefined' ? `${window.location.origin}/api/savexpay/payin-callback` : '/api/savexpay/payin-callback'}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigator.clipboard.writeText(`${window.location.origin}/api/savexpay/payin-callback`)}
                      className="px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-white text-[10px] shrink-0 cursor-pointer"
                    >
                      কপি
                    </button>
                  </div>

                  <div className="p-2 rounded-xl bg-black/50 border border-white/10 flex items-center justify-between gap-2">
                    <div className="truncate">
                      <span className="text-purple-400 block text-[9px] font-sans font-bold">উত্তোলন কলব্যাক (Payout Callback):</span>
                      <span className="text-white/80">{typeof window !== 'undefined' ? `${window.location.origin}/api/savexpay/payout-callback` : '/api/savexpay/payout-callback'}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigator.clipboard.writeText(`${window.location.origin}/api/savexpay/payout-callback`)}
                      className="px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-white text-[10px] shrink-0 cursor-pointer"
                    >
                      কপি
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: NOTICE MANAGEMENT */}
          {activeTab === 'notice' && (
            <form onSubmit={handleSaveNotice} className="space-y-3">
              <div>
                <label className="block text-white/70 mb-1 font-semibold">
                  {isBn ? 'স্ক্রলিং নোটিশ পরিবর্তন করুন:' : 'Update Scrolling Notice:'}
                </label>
                <textarea
                  rows={3}
                  value={noticeInput}
                  onChange={(e) => setNoticeInput(e.target.value)}
                  placeholder="বিজ্ঞপ্তি লিখুন..."
                  className="w-full bg-black/40 border border-white/20 rounded-xl p-3 text-white focus:outline-none focus:border-amber-400 text-xs"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black font-extrabold text-xs shadow-lg transition cursor-pointer"
              >
                {noticeSaved ? (isBn ? '✓ নোটিশ সেভ হয়েছে!' : '✓ Notice Saved!') : (isBn ? 'নোটিশ আপডেট করুন' : 'Update Notice')}
              </button>
            </form>
          )}
        </div>

        {/* INTERACTIVE VIP PLAN ASSIGNMENT MODAL POPUP */}
        {assignVipModalUser && (
          <div className="absolute inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-3 animate-fade-in">
            <div
              className="relative w-full max-w-lg rounded-3xl p-5 border-2 border-amber-400/60 shadow-2xl overflow-y-auto max-h-[92vh] flex flex-col space-y-3.5"
              style={{ background: 'linear-gradient(160deg, #240a45, #14042b, #0a0117)' }}
            >
              {/* MODAL HEADER */}
              <div className="flex items-center justify-between pb-2.5 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-400 to-yellow-300 text-black flex items-center justify-center font-black shadow-md">
                    <Crown className="w-5 h-5 fill-black" />
                  </div>
                  <div>
                    <h4 className="font-black text-amber-300 text-sm">
                      {isBn ? 'VIP প্ল্যান কিনে / উপহার দিন' : 'Assign / Buy VIP Plan'}
                    </h4>
                    <p className="text-[11px] text-white/60">
                      ইউজার: <strong className="text-white">{assignVipModalUser.profile?.username || 'User'}</strong> ({assignVipModalUser.phone})
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setAssignVipModalUser(null)}
                  className="p-1 rounded-full bg-white/10 hover:bg-white/20 text-white/70 hover:text-white transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* TARGET USER QUICK STATS */}
              <div className="p-2.5 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-between text-xs">
                <div>
                  <span className="text-[10px] text-white/50 block">বর্তমান একাউন্ট স্ট্যাটাস:</span>
                  <span className="font-bold text-amber-300">
                    {assignVipModalUser.profile?.currentVip ? `VIP ${assignVipModalUser.profile.currentVip}` : 'Free Plan (ফ্রি)'}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-white/50 block">বর্তমান ব্যালেন্স:</span>
                  <span className="font-mono font-bold text-emerald-400 text-sm">
                    ৳{(assignVipModalUser.profile?.balance || 0).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* PLAN SELECTION (A1 TO A10) */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                  প্যাকেজ নির্বাচন করুন (A1 - A10):
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-56 overflow-y-auto pr-1">
                  {VIP_PACKAGES.map((pkg) => {
                    const isSelected = selectedPlanForUser?.name === pkg.name;
                    return (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() => setSelectedPlanForUser(pkg)}
                        className={`p-2 rounded-xl border text-left transition flex flex-col justify-between cursor-pointer relative ${
                          isSelected
                            ? 'bg-amber-500/20 border-amber-400 ring-2 ring-amber-400/50 shadow-md'
                            : 'bg-white/[0.04] border-white/10 hover:bg-white/[0.08]'
                        }`}
                      >
                        {isSelected && (
                          <div className="absolute top-1 right-1 w-3.5 h-3.5 rounded-full bg-amber-400 text-black flex items-center justify-center font-bold text-[9px]">
                            ✓
                          </div>
                        )}
                        <div>
                          <div className="font-bold text-white text-xs flex items-center gap-1">
                            <Crown className="w-3 h-3 text-amber-400" />
                            <span>VIP {pkg.name}</span>
                          </div>
                          <div className="font-mono font-bold text-amber-300 text-[11px]">
                            ৳{pkg.price.toLocaleString()}
                          </div>
                        </div>
                        <div className="mt-1 pt-1 border-t border-white/10 text-[9px] text-white/60 space-y-0.2">
                          <span className="text-emerald-400 block font-semibold">দৈনিক ৳{pkg.daily}</span>
                          <span>কাজ: {pkg.ads}টি • ৬ মাস</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* ACTIVATION MODE SELECTION */}
              {selectedPlanForUser && (
                <div className="space-y-1.5 pt-1">
                  <label className="block text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                    প্ল্যান দেওয়ার মাধ্যম:
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <label
                      onClick={() => setIsDeductBalanceMode(false)}
                      className={`p-2.5 rounded-xl border flex items-start gap-2 cursor-pointer transition ${
                        !isDeductBalanceMode
                          ? 'bg-emerald-950/40 border-emerald-400/60 ring-1 ring-emerald-400/30'
                          : 'bg-white/[0.03] border-white/10'
                      }`}
                    >
                      <input
                        type="radio"
                        name="modal_vip_mode"
                        checked={!isDeductBalanceMode}
                        onChange={() => setIsDeductBalanceMode(false)}
                        className="mt-0.5 cursor-pointer"
                      />
                      <div className="text-[11px]">
                        <strong className="text-emerald-300 block">🎁 এডমিন গিফট (ফ্রি)</strong>
                        <span className="text-white/60 text-[10px]">ব্যালেন্স কাটবে না, সরাসরি সক্রিয় হবে।</span>
                      </div>
                    </label>

                    <label
                      onClick={() => setIsDeductBalanceMode(true)}
                      className={`p-2.5 rounded-xl border flex items-start gap-2 cursor-pointer transition ${
                        isDeductBalanceMode
                          ? 'bg-purple-950/40 border-purple-400/60 ring-1 ring-purple-400/30'
                          : 'bg-white/[0.03] border-white/10'
                      }`}
                    >
                      <input
                        type="radio"
                        name="modal_vip_mode"
                        checked={isDeductBalanceMode}
                        onChange={() => setIsDeductBalanceMode(true)}
                        className="mt-0.5 cursor-pointer"
                      />
                      <div className="text-[11px]">
                        <strong className="text-purple-300 block">💳 ব্যালেন্স থেকে কর্তন</strong>
                        <span className="text-white/60 text-[10px]">৳{selectedPlanForUser.price.toLocaleString()} ব্যালেন্স থেকে কাটা হবে।</span>
                      </div>
                    </label>
                  </div>
                </div>
              )}

              {/* CONFIRMATION BUTTONS */}
              <div className="pt-2 border-t border-white/10 flex flex-col sm:flex-row items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleAssignVipPlan(
                      assignVipModalUser.phone,
                      selectedPlanForUser,
                      isDeductBalanceMode
                    )
                  }
                  className="w-full sm:flex-1 py-2.5 px-3 rounded-xl font-black text-xs bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:from-amber-400 hover:to-yellow-300 text-black shadow-lg shadow-amber-500/30 active:scale-95 transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Crown className="w-4 h-4 fill-black" />
                  <span>
                    VIP {selectedPlanForUser?.name} প্ল্যান এক্টিভ করুন
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleAssignVipPlan(assignVipModalUser.phone, null, false)}
                  className="w-full sm:w-auto py-2.5 px-3 rounded-xl font-bold text-[11px] bg-rose-600/30 hover:bg-rose-600/50 border border-rose-500/40 text-rose-200 transition cursor-pointer"
                >
                  প্ল্যান বাতিল (Free)
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
