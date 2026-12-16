/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { Download, X as CloseIcon } from 'lucide-react';
import { Language, PageType, VIPPackage, UserProfile, Transaction, InvestmentRecord } from './types';
import { VIP_PACKAGES, INITIAL_TRANSACTIONS } from './data/vipData';
import { translations } from './translations';
import { querySavexPayOrder } from './services/winypayService';
import { usePWAInstall, useOnlineStatus } from './hooks/usePWAInstall';

import { Header } from './components/Header';
import { NoticeBar } from './components/NoticeBar';
import { MenuGrid } from './components/MenuGrid';
import { BannerSlider } from './components/BannerSlider';
import { VipCard } from './components/VipCard';
import { FixedDepositView } from './components/FixedDepositView';
import { AccountView } from './components/AccountView';
import { TeamView } from './components/TeamView';
import { TaskCenterView } from './components/TaskCenterView';
import { DepositModal } from './components/DepositModal';
import { WithdrawModal } from './components/WithdrawModal';
import { HelpModal } from './components/HelpModal';
import { AppDownloadModal } from './components/AppDownloadModal';
import { TransactionsModal } from './components/TransactionsModal';
import { WinyPayStatusModal } from './components/WinyPayStatusModal';
import { AuthModal } from './components/AuthModal';
import { AdminPanelModal } from './components/AdminPanelModal';
import { BottomNav } from './components/BottomNav';
import { ToastContainer, ToastMessage } from './components/Toast';

const STORAGE_KEYS = {
  USER: 'allads26_user_profile_v1',
  TRANSACTIONS: 'allads26_transactions_v1',
  INVESTMENTS: 'allads26_investments_v1',
  LANG: 'allads26_language_v1'
};

const DEFAULT_USER: UserProfile = {
  username: 'Tanvir Hossain',
  phone: '01712345678',
  balance: 0.00,
  currentVip: null,
  todayIncome: 0.00,
  yesterdayIncome: 0.00,
  monthIncome: 0.00,
  totalIncome: 0.00,
  referralCode: 'ALL26-123456',
  teamMembers: 0,
  teamCommission: 0.00,
  adsCompletedToday: 0,
  isAdmin: false,
  role: 'user'
};

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.LANG);
    return saved === 'en' ? 'en' : 'bn';
  });

  const [currentPage, setCurrentPage] = useState<PageType>('home');

  const [user, setUser] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.USER);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return DEFAULT_USER;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return INITIAL_TRANSACTIONS;
  });

  const [investments, setInvestments] = useState<InvestmentRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.INVESTMENTS);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [
      {
        id: 'inv-1',
        amount: 250,
        dailyProfit: 100,
        totalProfit: 9000,
        days: 90,
        createdAt: '2026-09-25',
        collectedAmount: 800
      }
    ];
  });

  // Modals state
  const [depositOpen, setDepositOpen] = useState(false);
  const [depositInitialAmount, setDepositInitialAmount] = useState('');
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [appModalOpen, setAppModalOpen] = useState(false);
  const [appModalPostLogin, setAppModalPostLogin] = useState(false);
  const [installBannerDismissed, setInstallBannerDismissed] = useState(false);
  const [recordsOpen, setRecordsOpen] = useState(false);
  const [winypayStatusOpen, setWinypayStatusOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [adminPanelOpen, setAdminPanelOpen] = useState(false);
  const [customNotice, setCustomNotice] = useState<string | null>(null);

  const { isInstallable, isInstalled, install } = usePWAInstall();
  const isOnline = useOnlineStatus();

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const vipSectionRef = useRef<HTMLHeadingElement>(null);
  const t = translations[lang];

  // Save state on change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.INVESTMENTS, JSON.stringify(investments));
  }, [investments]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LANG, lang);
  }, [lang]);

  // Keep user balance and VIP synced with authoritative server accounts.json
  // (e.g. when SavexPay webhook credits a deposit while user is on checkout)
  useEffect(() => {
    if (!user.phone || user.phone === '01700000000') return;
    let cancelled = false;
    fetch(`/api/accounts/me?phone=${encodeURIComponent(user.phone)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!cancelled && json?.success && json.account?.profile) {
          const srvProfile = json.account.profile;
          setUser((prev) => {
            if (prev.phone !== srvProfile.phone) return prev;
            if (
              prev.balance === srvProfile.balance &&
              prev.currentVip === srvProfile.currentVip
            ) {
              return prev;
            }
            return {
              ...prev,
              balance: Number(srvProfile.balance ?? prev.balance),
              currentVip: srvProfile.currentVip !== undefined ? srvProfile.currentVip : prev.currentVip
            };
          });
        }
      })
      .catch(() => {});
    // Check if returning from a direct SavexPay checkout redirect
    try {
      const rawPending = localStorage.getItem('savexpay_pending_order');
      if (rawPending) {
        const pending = JSON.parse(rawPending);
        if (pending?.orderId && Date.now() - (pending.createdAt || 0) < 2 * 60 * 60 * 1000) {
          querySavexPayOrder(pending.orderId)
            .then((res) => {
              if (!cancelled && res.paid) {
                localStorage.removeItem('savexpay_pending_order');
                handleDepositSubmit(
                  Number(res.amount || pending.amount || 0),
                  (pending.method || 'bkash') as 'bkash' | 'nagad',
                  pending.phone || user.phone,
                  pending.orderId,
                  res.balance
                );
              }
            })
            .catch(() => {});
        } else {
          localStorage.removeItem('savexpay_pending_order');
        }
      }
    } catch {
      // ignore
    }

    return () => {
      cancelled = true;
    };
  }, [user.phone, depositOpen, withdrawOpen]);

  const addToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now().toString() + Math.random().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const scrollToVip = () => {
    if (vipSectionRef.current) {
      vipSectionRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    addToast(`${label} ${t.copied}: ${text}`, 'info');
  };

  // Deposit handler (called ONLY after SavexPay confirms payment)
  const handleDepositSubmit = (
    amount: number,
    method: 'bkash' | 'nagad',
    senderPhone: string,
    trxId: string,
    serverBalance?: number
  ) => {
    setUser((prev) => ({
      ...prev,
      balance: typeof serverBalance === 'number' ? serverBalance : prev.balance + amount
    }));

    const now = new Date();
    const dateStr = now.toISOString().replace('T', ' ').substring(0, 16);

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      type: 'deposit',
      title: `${method === 'bkash' ? 'bKash' : 'Nagad'} Deposit`,
      amount,
      date: dateStr,
      status: 'completed',
      method,
      trxId,
      accountNumber: senderPhone
    };

    setTransactions((prev) => {
      if (trxId && prev.some((t) => t.trxId === trxId)) return prev;
      return [newTx, ...prev];
    });

    // Update local cache for Admin visibility without double-crediting server
    try {
      const stored = JSON.parse(localStorage.getItem('allads26_accounts_v1') || '[]');
      const targetPhone = user.phone && user.phone !== '01700000000' ? user.phone : senderPhone;
      const acc = stored.find((a: any) => a.phone === targetPhone);
      if (acc) {
        if (!acc.deposits) acc.deposits = [];
        const exists = acc.deposits.some((d: any) => d.trxId === trxId);
        if (!exists) {
          acc.deposits.unshift({
            id: `dep-${Date.now()}`,
            amount,
            method: method === 'bkash' ? 'bKash' : 'Nagad',
            trxId,
            date: dateStr,
            status: 'completed'
          });
          acc.profile.balance =
            typeof serverBalance === 'number' ? serverBalance : (acc.profile.balance || 0) + amount;
          localStorage.setItem('allads26_accounts_v1', JSON.stringify(stored));
        }
      }

      // Only persist to /api/accounts/deposit if serverBalance wasn't already returned by SavexPay verification
      if (typeof serverBalance !== 'number') {
        fetch('/api/accounts/deposit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            phone: targetPhone,
            amount,
            method: method === 'bkash' ? 'bKash' : 'Nagad',
            trxId
          })
        }).catch(() => {});
      }
    } catch {
      // ignore
    }

    try {
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
    } catch {
      // ignore
    }

    addToast(t.depositSuccessMsg, 'success');
  };

  // Withdraw handler
  const handleWithdrawSubmit = (amount: number, method: 'bkash' | 'nagad', recipientPhone: string, isInstant?: boolean) => {
    setUser((prev) => ({
      ...prev,
      balance: Math.max(0, prev.balance - amount)
    }));

    const now = new Date();
    const dateStr = now.toISOString().replace('T', ' ').substring(0, 16);

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      type: 'withdraw',
      title: isInstant
        ? `${method === 'bkash' ? 'bKash' : 'Nagad'} Instant Withdraw`
        : `${method === 'bkash' ? 'bKash' : 'Nagad'} Withdraw`,
      amount,
      date: dateStr,
      status: 'completed',
      method,
      accountNumber: recipientPhone
    };

    setTransactions((prev) => [newTx, ...prev]);

    try {
      confetti({ particleCount: 60, spread: 70, origin: { y: 0.5 } });
    } catch {
      // ignore
    }

    addToast(
      isInstant
        ? (lang === 'bn' ? '৳ ১০০ তাৎক্ষণিক উত্তোলন সফল হয়েছে! দ্রুত আপনার নম্বরে পৌঁছে যাবে।' : '৳100 Instant Payout Successful!')
        : t.withdrawSuccessMsg,
      'success'
    );
  };

  // VIP Package Unlock
  const handleUnlockVip = (pkg: VIPPackage) => {
    if (user.balance >= pkg.price) {
      setUser((prev) => ({
        ...prev,
        balance: prev.balance - pkg.price,
        currentVip: pkg.name
      }));

      const now = new Date();
      const dateStr = now.toISOString().replace('T', ' ').substring(0, 16);

      const newTx: Transaction = {
        id: `tx-${Date.now()}`,
        type: 'vip_unlock',
        title: `VIP ${pkg.name} Package Activated`,
        amount: pkg.price,
        date: dateStr,
        status: 'completed',
        method: 'balance'
      };

      setTransactions((prev) => [newTx, ...prev]);

      try {
        confetti({ particleCount: 90, spread: 80, origin: { y: 0.5 } });
      } catch {
        // ignore
      }

      addToast(`${t.vipUnlockSuccess} (${pkg.name})`, 'success');
    } else {
      // Insufficient balance, auto-fill deposit modal with package price
      const diff = pkg.price - user.balance;
      addToast(
        lang === 'bn'
          ? `ভিআইপি ${pkg.name} সক্রিয় করতে আরও ৳${diff.toLocaleString()} প্রয়োজন। দয়া করে ডিপোজিট করুন।`
          : `Need ৳${diff.toLocaleString()} more to unlock VIP ${pkg.name}. Opening deposit...`,
        'info'
      );
      setDepositInitialAmount(String(pkg.price));
      setDepositOpen(true);
    }
  };

  // Fixed Deposit Investment
  const handleInvestPlan = (amount: number) => {
    if (user.balance < amount) {
      addToast(t.insufficientBalance, 'error');
      setDepositInitialAmount(String(amount));
      setDepositOpen(true);
      return;
    }

    const daily = (amount / 100) * 40;
    const totalProfit = daily * 90;

    setUser((prev) => ({
      ...prev,
      balance: prev.balance - amount
    }));

    const now = new Date();
    const dateStr = now.toISOString().replace('T', ' ').substring(0, 16);

    const newRecord: InvestmentRecord = {
      id: `inv-${Date.now()}`,
      amount,
      dailyProfit: daily,
      totalProfit,
      days: 90,
      createdAt: dateStr.split(' ')[0],
      collectedAmount: 0
    };

    setInvestments((prev) => [newRecord, ...prev]);

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      type: 'fd_invest',
      title: 'Fixed Deposit 90-Day Plan',
      amount,
      date: dateStr,
      status: 'completed',
      method: 'balance'
    };

    setTransactions((prev) => [newTx, ...prev]);

    try {
      confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
    } catch {
      // ignore
    }

    addToast(
      lang === 'bn'
        ? `৳${amount.toLocaleString()} সফলভাবে ৩ মাসের জন্য ইনভেস্ট করা হয়েছে!`
        : `Successfully invested ৳${amount.toLocaleString()} in 90-Day Plan!`,
      'success'
    );
  };

  // Claim Investment Profit
  const handleClaimProfit = (invId: string) => {
    const inv = investments.find((i) => i.id === invId);
    if (!inv) return;

    setUser((prev) => ({
      ...prev,
      balance: prev.balance + inv.dailyProfit,
      todayIncome: prev.todayIncome + inv.dailyProfit,
      totalIncome: prev.totalIncome + inv.dailyProfit
    }));

    setInvestments((prev) =>
      prev.map((i) => (i.id === invId ? { ...i, collectedAmount: i.collectedAmount + inv.dailyProfit } : i))
    );

    const now = new Date();
    const dateStr = now.toISOString().replace('T', ' ').substring(0, 16);

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      type: 'ad_earning',
      title: 'Investment Daily Profit Claim',
      amount: inv.dailyProfit,
      date: dateStr,
      status: 'completed',
      method: 'balance'
    };

    setTransactions((prev) => [newTx, ...prev]);

    try {
      confetti({ particleCount: 40, spread: 50 });
    } catch {
      // ignore
    }

    addToast(
      lang === 'bn'
        ? `৳${inv.dailyProfit.toFixed(2)} ইনভেস্টমেন্ট লাভ গ্রহণ করা হয়েছে!`
        : `Claimed ৳${inv.dailyProfit.toFixed(2)} daily profit!`,
      'success'
    );
  };

  // Ad completed handler
  const handleCompleteAd = (reward: number, adTitle: string) => {
    setUser((prev) => ({
      ...prev,
      balance: prev.balance + reward,
      todayIncome: prev.todayIncome + reward,
      totalIncome: prev.totalIncome + reward,
      adsCompletedToday: prev.adsCompletedToday + 1
    }));

    const now = new Date();
    const dateStr = now.toISOString().replace('T', ' ').substring(0, 16);

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      type: 'ad_earning',
      title: `Ad Reward: ${adTitle.substring(0, 20)}...`,
      amount: reward,
      date: dateStr,
      status: 'completed',
      method: 'balance'
    };

    setTransactions((prev) => [newTx, ...prev]);
    addToast(t.adCompleted, 'success');
  };

  // Auth Handlers
  const handleAuthSuccess = (newUser: UserProfile) => {
    setUser(newUser);
    addToast(
      lang === 'bn'
        ? `স্বাগতম ${newUser.username}! সফলভাবে লগইন হয়েছে।`
        : `Welcome back ${newUser.username}! Logged in successfully.`,
      'success'
    );
    if (!isInstalled) {
      setTimeout(() => {
        setAppModalPostLogin(true);
        setAppModalOpen(true);
      }, 450);
    }
  };

  const handleLogout = () => {
    const guestUser: UserProfile = {
      username: 'Guest User',
      phone: '01700000000',
      balance: 0.0,
      currentVip: null,
      todayIncome: 0,
      yesterdayIncome: 0,
      monthIncome: 0,
      totalIncome: 0,
      referralCode: 'ALL26-000000',
      teamMembers: 0,
      teamCommission: 0,
      adsCompletedToday: 0
    };
    setUser(guestUser);
    addToast(
      lang === 'bn' ? 'একাউন্ট থেকে লগআউট সম্পন্ন হয়েছে।' : 'Successfully logged out.',
      'info'
    );
    setAuthMode('signin');
    setAuthOpen(true);
  };

  // Admin handlers
  const handleUpdateUserBalance = (phone: string, newBalance: number) => {
    if (user.phone === phone) {
      setUser((prev) => ({ ...prev, balance: newBalance }));
    }
  };

  const handleUpdateUserVip = (phone: string, vipLevel: string | null) => {
    if (user.phone === phone) {
      setUser((prev) => ({ ...prev, currentVip: vipLevel }));
    }
  };

  const handleUpdateTransactions = (updated: Transaction[]) => {
    setTransactions(updated);
  };

  // Reset demo data
  const handleResetData = () => {
    if (confirm(lang === 'bn' ? 'আপনি কি ডেমো ডাটা রিসেট করতে চান?' : 'Reset demo wallet data?')) {
      setUser(DEFAULT_USER);
      setTransactions(INITIAL_TRANSACTIONS);
      setInvestments([]);
      localStorage.removeItem(STORAGE_KEYS.USER);
      localStorage.removeItem(STORAGE_KEYS.TRANSACTIONS);
      localStorage.removeItem(STORAGE_KEYS.INVESTMENTS);
      addToast('Data reset to default', 'info');
    }
  };

  const currentVipPkg = VIP_PACKAGES.find((p) => p.name === user.currentVip);

  return (
    <div className="min-h-screen bg-[#2b1154] text-white flex justify-center overflow-x-hidden relative pattern-dots selection:bg-purple-500 selection:text-white">
      {/* Toast Notification Container */}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />

      {/* Main Container constrained to mobile max-width 480px exactly like the user's prompt */}
      <main className="w-full max-w-[480px] min-h-screen relative z-10 flex flex-col pb-20">
        {/* VIEW 1: HOME */}
        {currentPage === 'home' && (
          <div className="animate-fade-in">
            {/* HEADER */}
            <Header
              user={user}
              lang={lang}
              onLanguageChange={setLang}
              onOpenRecords={() => setRecordsOpen(true)}
              onOpenSupport={() => setHelpOpen(true)}
              onOpenAuth={(mode) => {
                setAuthMode(mode);
                setAuthOpen(true);
              }}
              onOpenAdminPanel={() => setAdminPanelOpen(true)}
            />

            {/* NOTICE BAR */}
            <NoticeBar notice={customNotice || t.specialOfferNotice} />

            {/* IN-APP PWA INSTALL PROMPT BAR (hidden when already installed) */}
            {!isInstalled && !installBannerDismissed && (
              <div className="mx-4 mb-3 px-3 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-950/80 via-[#231048] to-purple-950/80 border border-emerald-400/35 shadow-md flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src="/pwa-192x192.png"
                    alt="ad Bank App"
                    className="w-9 h-9 rounded-xl border border-white/15 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">
                      {lang === 'bn' ? 'ad Bank অ্যাপ ডাউনলোড করুন' : 'Install ad Bank App'}
                    </p>
                    <p className="text-[10px] text-emerald-300/90 truncate">
                      {lang === 'bn' ? 'হোমস্ক্রিন থেকে এক ক্লিকে ব্যবহার করুন' : 'Fast access directly from home screen'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={async () => {
                      if (isInstallable) {
                        const ok = await install();
                        if (ok) return;
                      }
                      setAppModalPostLogin(false);
                      setAppModalOpen(true);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white text-[11px] font-extrabold flex items-center gap-1 shadow active:scale-95 transition cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{lang === 'bn' ? 'ইনস্টল' : 'Install'}</span>
                  </button>
                  <button
                    onClick={() => setInstallBannerDismissed(true)}
                    className="p-1 rounded-lg text-white/40 hover:text-white transition cursor-pointer"
                    aria-label="Dismiss install banner"
                  >
                    <CloseIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* 8-ITEM MENU GRID */}
            <MenuGrid
              lang={lang}
              onOpenDeposit={() => {
                setDepositInitialAmount('');
                setDepositOpen(true);
              }}
              onOpenWithdraw={() => setWithdrawOpen(true)}
              onOpenInvest={() => setCurrentPage('invest')}
              onOpenAccount={() => setCurrentPage('account')}
              onOpenApp={() => {
                setAppModalPostLogin(false);
                setAppModalOpen(true);
              }}
              onOpenTeam={() => setCurrentPage('team')}
              onScrollToVip={scrollToVip}
              onOpenHelp={() => setHelpOpen(true)}
            />

            {/* BANNER CAROUSEL */}
            <BannerSlider
              lang={lang}
              onExploreVip={scrollToVip}
              onExploreInvest={() => setCurrentPage('invest')}
            />

            {/* VIP PACKAGES LIST (A1 to A10) */}
            <div className="pt-2">
              <h2
                ref={vipSectionRef}
                className="px-5 text-lg font-bold text-[#ff8dfb] mb-3 flex items-center justify-between"
              >
                <span>{t.vipPackagesTitle}</span>
                <span className="text-xs font-normal text-white/50">
                  {user.currentVip ? `Active: ${user.currentVip}` : 'A1 - A10'}
                </span>
              </h2>

              <div id="vip-container" className="space-y-1">
                {VIP_PACKAGES.map((pkg) => {
                  const isActive =
                    user.currentVip === pkg.name ||
                    user.currentVip === `VIP ${pkg.name}` ||
                    (user.currentVip && user.currentVip.replace(/^VIP\s*/i, '').trim() === pkg.name);
                  return (
                    <VipCard
                      key={pkg.id}
                      pkg={pkg}
                      isCurrentVip={!!isActive}
                      userBalance={user.balance}
                      lang={lang}
                      onUnlock={handleUnlockVip}
                      onWatchAds={() => setCurrentPage('tasks')}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: FIXED DEPOSIT / INVEST */}
        {currentPage === 'invest' && (
          <FixedDepositView
            lang={lang}
            userBalance={user.balance}
            onBack={() => setCurrentPage('home')}
            onOpenVip={() => {
              setCurrentPage('home');
              setTimeout(scrollToVip, 100);
            }}
            onOpenDeposit={() => {
              setDepositInitialAmount('');
              setDepositOpen(true);
            }}
          />
        )}

        {/* VIEW 3: ACCOUNT / COMPANY */}
        {currentPage === 'account' && (
          <AccountView
            user={user}
            transactions={transactions}
            lang={lang}
            onOpenDeposit={() => {
              setDepositInitialAmount('');
              setDepositOpen(true);
            }}
            onOpenWithdraw={() => setWithdrawOpen(true)}
            onOpenVip={() => {
              setCurrentPage('home');
              setTimeout(scrollToVip, 100);
            }}
            onResetData={handleResetData}
            onOpenWinyPayStatus={() => setWinypayStatusOpen(true)}
            onOpenAuth={(mode) => {
              setAuthMode(mode);
              setAuthOpen(true);
            }}
            onLogout={handleLogout}
            onOpenAdminPanel={() => setAdminPanelOpen(true)}
          />
        )}

        {/* VIEW 4: TEAM / REFERRAL */}
        {currentPage === 'team' && (
          <TeamView
            user={user}
            lang={lang}
            onBack={() => setCurrentPage('home')}
            onCopy={handleCopy}
          />
        )}

        {/* VIEW 5: TODAY'S WINNERS & LIVE REGISTERED USERS */}
        {currentPage === 'tasks' && (
          <TaskCenterView
            user={user}
            currentVipPackage={currentVipPkg}
            lang={lang}
            onBack={() => setCurrentPage('home')}
            onOpenVip={() => {
              setCurrentPage('home');
              setTimeout(scrollToVip, 100);
            }}
          />
        )}

        {/* BOTTOM NAVIGATION */}
        <BottomNav
          currentPage={currentPage}
          lang={lang}
          onNavigate={(page) => {
            setCurrentPage(page);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onScrollToVip={scrollToVip}
        />
      </main>

      {/* MODALS */}
      {/* 1. Deposit Modal */}
      <DepositModal
        isOpen={depositOpen}
        initialAmount={depositInitialAmount}
        userPhone={user.phone}
        userName={user.username}
        lang={lang}
        onClose={() => setDepositOpen(false)}
        onSubmitDeposit={handleDepositSubmit}
        onCopyNumber={(num) => handleCopy(num, 'Agent Number')}
      />

      {/* 2. Withdraw Modal */}
      <WithdrawModal
        isOpen={withdrawOpen}
        currentBalance={user.balance}
        userPhone={user.phone}
        userName={user.username}
        lang={lang}
        onClose={() => setWithdrawOpen(false)}
        onSubmitWithdraw={handleWithdrawSubmit}
      />

      {/* 3. Help & FAQs Modal */}
      <HelpModal
        isOpen={helpOpen}
        lang={lang}
        onClose={() => setHelpOpen(false)}
      />

      {/* 4. App Download / PWA Install Modal */}
      <AppDownloadModal
        isOpen={appModalOpen}
        isPostLogin={appModalPostLogin}
        lang={lang}
        onClose={() => {
          setAppModalOpen(false);
          setAppModalPostLogin(false);
        }}
      />

      {/* Offline Connectivity Indicator */}
      {!isOnline && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-full bg-amber-500 px-3.5 py-1.5 text-xs font-bold text-black shadow-lg">
          <span className="h-2 w-2 rounded-full bg-black animate-pulse" />
          <span>{lang === 'bn' ? 'অফলাইন মোড — ইন্টারনেট সংযোগ নেই' : 'Offline Mode — Cached view'}</span>
        </div>
      )}

      {/* 5. Transactions History Modal */}
      <TransactionsModal
        isOpen={recordsOpen}
        transactions={transactions}
        lang={lang}
        onClose={() => setRecordsOpen(false)}
      />

      {/* 6. WinyPay Live Status & Connection Inspector Modal */}
      <WinyPayStatusModal
        isOpen={winypayStatusOpen}
        lang={lang}
        onClose={() => setWinypayStatusOpen(false)}
      />

      {/* 7. Sign In & Sign Up Modal / Page */}
      <AuthModal
        isOpen={authOpen}
        initialMode={authMode}
        lang={lang}
        onClose={() => setAuthOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />

      {/* 8. Super Admin Control Panel Modal */}
      <AdminPanelModal
        isOpen={adminPanelOpen}
        onClose={() => setAdminPanelOpen(false)}
        lang={lang}
        currentUser={user}
        transactions={transactions}
        onUpdateTransactions={handleUpdateTransactions}
        onUpdateUserBalance={handleUpdateUserBalance}
        onUpdateUserVip={handleUpdateUserVip}
        onUpdateNotice={(n) => {
          setCustomNotice(n);
          addToast(lang === 'bn' ? 'সিস্টেম নোটিশ আপডেট হয়েছে!' : 'System notice updated!', 'success');
        }}
        currentNotice={customNotice || t.specialOfferNotice}
      />
    </div>
  );
}
