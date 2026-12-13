import React, { useState } from 'react';
import {
  X,
  Lock,
  Phone,
  User,
  Eye,
  EyeOff,
  UserPlus,
  LogIn,
  Gift,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Language, UserProfile } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: 'signin' | 'signup';
  lang: Language;
  onClose: () => void;
  onAuthSuccess: (user: UserProfile) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialMode = 'signin',
  lang,
  onClose,
  onAuthSuccess
}) => {
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Form states
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [referralCode, setReferralCode] = useState('ALL26-890659');
  const [rememberMe, setRememberMe] = useState(true);

  const isBn = lang === 'bn';

  if (!isOpen) return null;

  // Handle Admin Login (Phone: 01866906599, Password: DF550F28OB)
  const handleAdminDirectLogin = () => {
    const adminUser: UserProfile = {
      username: 'Super Admin (মাস্টার এডমিন)',
      phone: '01866906599',
      balance: 50000.0,
      currentVip: 'VIP A10 (ADMIN)',
      todayIncome: 15000.0,
      yesterdayIncome: 12000.0,
      monthIncome: 250000.0,
      totalIncome: 750000.0,
      referralCode: 'ADMIN-890659',
      teamMembers: 420,
      teamCommission: 85000.0,
      adsCompletedToday: 10,
      isAdmin: true,
      role: 'admin'
    };

    // Save admin to accounts list
    const storedAccounts = JSON.parse(localStorage.getItem('allads26_accounts_v1') || '[]');
    const idx = storedAccounts.findIndex((a: any) => a.phone === '01866906599');
    if (idx >= 0) {
      storedAccounts[idx] = { phone: '01866906599', password: 'DF550F28OB', profile: adminUser };
    } else {
      storedAccounts.unshift({ phone: '01866906599', password: 'DF550F28OB', profile: adminUser });
    }
    localStorage.setItem('allads26_accounts_v1', JSON.stringify(storedAccounts));

    try {
      confetti({ particleCount: 120, spread: 90, origin: { y: 0.5 } });
    } catch {
      // ignore
    }

    onAuthSuccess(adminUser);
    onClose();
  };

  // Sign In Handler
  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanPhone = phone.trim();
    if (cleanPhone.length < 11) {
      setErrorMsg(isBn ? 'অনুগ্রহ করে সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন।' : 'Please enter a valid 11-digit mobile number.');
      return;
    }

    if (!password || password.length < 6) {
      setErrorMsg(isBn ? 'পাসওয়ার্ড ন্যূনতম ৬ অক্ষরের হতে হবে।' : 'Password must be at least 6 characters.');
      return;
    }

    // CHECK ADMIN CREDENTIALS (01866906599 & DF550F28OB)
    if (cleanPhone === '01866906599') {
      if (password === 'DF550F28OB') {
        handleAdminDirectLogin();
        return;
      } else {
        setErrorMsg(isBn ? 'ভুল পাসওয়ার্ড! অনুগ্রহ করে আবার চেষ্টা করুন।' : 'Incorrect password! Please try again.');
        return;
      }
    }

    // Check stored accounts
    const storedAccounts = JSON.parse(localStorage.getItem('allads26_accounts_v1') || '[]');
    const existing = storedAccounts.find((acc: any) => acc.phone === cleanPhone);

    if (existing) {
      if (existing.password !== password) {
        setErrorMsg(isBn ? 'ভুল পাসওয়ার্ড! অনুগ্রহ করে আবার চেষ্টা করুন।' : 'Incorrect password! Please try again.');
        return;
      }

      onAuthSuccess(existing.profile);
      try {
        confetti({ particleCount: 70, spread: 60, origin: { y: 0.5 } });
      } catch {
        // ignore
      }
      onClose();
    } else {
      // Allow seamless sign in with new session
      const userProfile: UserProfile = {
        username: cleanPhone.substring(0, 5) + '***',
        phone: cleanPhone,
        balance: 0.0,
        currentVip: null,
        todayIncome: 0,
        yesterdayIncome: 0,
        monthIncome: 0,
        totalIncome: 0,
        referralCode: `ALL26-${cleanPhone.slice(-6)}`,
        teamMembers: 0,
        teamCommission: 0,
        adsCompletedToday: 0
      };

      storedAccounts.push({ phone: cleanPhone, password, profile: userProfile });
      localStorage.setItem('allads26_accounts_v1', JSON.stringify(storedAccounts));

      onAuthSuccess(userProfile);
      try {
        confetti({ particleCount: 70, spread: 60, origin: { y: 0.5 } });
      } catch {
        // ignore
      }
      onClose();
    }
  };

  // Sign Up Handler
  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanPhone = phone.trim();
    const cleanName = fullName.trim();

    if (!cleanName || cleanName.length < 2) {
      setErrorMsg(isBn ? 'আপনার পুরো নাম লিখুন।' : 'Please enter your full name.');
      return;
    }

    if (cleanPhone.length < 11) {
      setErrorMsg(isBn ? 'সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (যেমন: 018xxxxxxxx)' : 'Please enter a valid 11-digit mobile number.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg(isBn ? 'পাসওয়ার্ড ন্যূনতম ৬ ডিজিট বা অক্ষরের হতে হবে।' : 'Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg(isBn ? 'পাসওয়ার্ড দুটি মিলছে না! পুনরায় চেক করুন।' : 'Passwords do not match! Please check again.');
      return;
    }

    // Store account
    const storedAccounts = JSON.parse(localStorage.getItem('allads26_accounts_v1') || '[]');
    const existing = storedAccounts.find((acc: any) => acc.phone === cleanPhone);

    if (existing) {
      setErrorMsg(isBn ? 'এই মোবাইল নম্বরে ইতিমধ্যে একাউন্ট রয়েছে! দয়া করে লগইন করুন।' : 'An account already exists with this phone number! Please sign in.');
      return;
    }

    const newUserProfile: UserProfile = {
      username: cleanName,
      phone: cleanPhone,
      balance: 0.0,
      currentVip: null,
      todayIncome: 0,
      yesterdayIncome: 0,
      monthIncome: 0,
      totalIncome: 0,
      referralCode: `ALL26-${cleanPhone.slice(-6)}`,
      teamMembers: 0,
      teamCommission: 0,
      adsCompletedToday: 0
    };

    storedAccounts.push({
      phone: cleanPhone,
      password,
      profile: newUserProfile,
      createdAt: new Date().toISOString()
    });
    localStorage.setItem('allads26_accounts_v1', JSON.stringify(storedAccounts));

    // Persist real registration to server database
    try {
      fetch('/api/accounts/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: cleanPhone,
          password,
          fullName: cleanName,
          referralCode
        })
      }).catch(() => {});
    } catch {
      // ignore
    }

    try {
      confetti({ particleCount: 100, spread: 80, origin: { y: 0.5 } });
    } catch {
      // ignore
    }

    onAuthSuccess(newUserProfile);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-fade-in overflow-y-auto">
      <div
        className="relative w-full max-w-sm rounded-3xl p-5 border-2 border-white/20 shadow-2xl overflow-hidden my-auto text-white"
        style={{ background: 'linear-gradient(155deg, #2b0c54, #15062e, #0a0217)' }}
      >
        {/* CLOSE BUTTON */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white/50 hover:text-white p-1 rounded-full transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* HEADER BRANDING */}
        <div className="text-center mb-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/40 text-purple-200 text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>ad Bank • Earning Platform</span>
          </div>

          <h3 className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-purple-300 to-indigo-300 tracking-wide">
            {mode === 'signin' ? (isBn ? 'একাউন্টে লগইন করুন' : 'Sign In to Account') : (isBn ? 'নতুন একাউন্ট তৈরি করুন' : 'Create an Account')}
          </h3>
          <p className="text-xs text-white/60 mt-1">
            {mode === 'signin'
              ? (isBn ? 'প্রতিদিন বিজ্ঞাপন দেখে ও রেফার করে নিশ্চিত ইনকাম' : 'Earn daily guaranteed income with VIP & ads')
              : (isBn ? 'নিরাপদ ও নির্ভরযোগ্য অনলাইন ইনকাম প্ল্যাটফর্ম' : 'Trusted online earning and investment platform')}
          </p>
        </div>

        {/* TAB SELECTOR: SIGN IN / SIGN UP */}
        <div className="grid grid-cols-2 p-1 bg-black/40 rounded-2xl border border-white/10 mb-4 text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setErrorMsg(null);
            }}
            className={`py-2.5 rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 ${
              mode === 'signin'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-900/50'
                : 'text-white/60 hover:text-white'
            }`}
          >
            <LogIn className="w-4 h-4" />
            <span>{isBn ? 'লগইন (Sign In)' : 'Sign In'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setErrorMsg(null);
            }}
            className={`py-2.5 rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 ${
              mode === 'signup'
                ? 'bg-gradient-to-r from-emerald-600 to-green-600 text-white shadow-lg shadow-green-900/50'
                : 'text-white/60 hover:text-white'
            }`}
          >
            <UserPlus className="w-4 h-4" />
            <span>{isBn ? 'রেজিস্ট্রেশন (Sign Up)' : 'Sign Up'}</span>
          </button>
        </div>

        {/* ERROR MESSAGE IF ANY */}
        {errorMsg && (
          <div className="mb-3.5 p-2.5 bg-rose-500/20 border border-rose-500/40 rounded-xl flex items-center gap-2 text-rose-200 text-xs">
            <span className="shrink-0 text-rose-400">⚠️</span>
            <span>{errorMsg}</span>
          </div>
        )}

        {/* MODE 1: SIGN IN (LOGIN) */}
        {mode === 'signin' && (
          <form onSubmit={handleSignIn} className="space-y-3.5 text-xs">
            {/* Phone */}
            <div>
              <label className="block text-white/70 mb-1 font-semibold">
                {isBn ? 'মোবাইল নম্বর:' : 'Mobile Number:'}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-white/40">
                  <Phone className="w-4 h-4" />
                </div>
                <input
                  type="tel"
                  autoComplete="off"
                  inputMode="numeric"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={isBn ? 'আপনার ১১ ডিজিটের মোবাইল নম্বর লিখুন' : 'Enter 11-digit mobile number'}
                  className="w-full bg-black/40 border border-white/20 rounded-xl pl-9 pr-3 py-2.5 text-white font-mono focus:outline-none focus:border-purple-400 transition"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-white/70 font-semibold">
                  {isBn ? 'পাসওয়ার্ড:' : 'Password:'}
                </label>
                <button
                  type="button"
                  onClick={() => setErrorMsg(isBn ? 'পাসওয়ার্ড ভুলে গেলে হেল্পলাইনে যোগাযোগ করুন।' : 'Contact support to recover password.')}
                  className="text-[10px] text-purple-300 hover:text-purple-200 underline"
                >
                  {isBn ? 'পাসওয়ার্ড ভুলে গেছেন?' : 'Forgot password?'}
                </button>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-white/40">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-black/40 border border-white/20 rounded-xl pl-9 pr-10 py-2.5 text-white font-mono focus:outline-none focus:border-purple-400 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-white/40 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between pt-1 text-[11px] text-white/70">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded text-purple-600 focus:ring-0 cursor-pointer"
                />
                <span>{isBn ? 'লগইন তথ্য মনে রাখুন' : 'Remember me'}</span>
              </label>
            </div>

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              className="w-full mt-2 py-3.5 rounded-xl font-extrabold text-sm bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 hover:from-purple-500 hover:to-indigo-500 active:scale-[0.99] text-white shadow-lg shadow-purple-950/60 border border-purple-400/30 transition cursor-pointer flex items-center justify-center gap-2"
            >
              <span>{isBn ? 'লগইন করুন (Sign In)' : 'Sign In Now'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* MODE 2: SIGN UP (REGISTRATION) */}
        {mode === 'signup' && (
          <form onSubmit={handleSignUp} className="space-y-3 text-xs">
            {/* Full Name */}
            <div>
              <label className="block text-white/70 mb-1 font-semibold">
                {isBn ? 'আপনার পুরো নাম:' : 'Full Name:'}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-white/40">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={isBn ? 'মোঃ তানভীর হাসান' : 'John Doe'}
                  className="w-full bg-black/40 border border-white/20 rounded-xl pl-9 pr-3 py-2 text-white focus:outline-none focus:border-emerald-400 transition"
                />
              </div>
            </div>

            {/* Mobile Number */}
            <div>
              <label className="block text-white/70 mb-1 font-semibold">
                {isBn ? 'মোবাইল নম্বর:' : 'Mobile Number:'}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-white/40">
                  <Phone className="w-4 h-4" />
                </div>
                <input
                  type="tel"
                  autoComplete="off"
                  inputMode="numeric"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={isBn ? 'আপনার ১১ ডিজিটের মোবাইল নম্বর লিখুন' : 'Enter 11-digit mobile number'}
                  className="w-full bg-black/40 border border-white/20 rounded-xl pl-9 pr-3 py-2 text-white font-mono focus:outline-none focus:border-emerald-400 transition"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-white/70 mb-1 font-semibold">
                {isBn ? 'পাসওয়ার্ড (ন্যূনতম ৬ অক্ষর):' : 'Password (min 6 chars):'}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-white/40">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-black/40 border border-white/20 rounded-xl pl-9 pr-10 py-2 text-white font-mono focus:outline-none focus:border-emerald-400 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-white/40 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-white/70 mb-1 font-semibold">
                {isBn ? 'পাসওয়ার্ড নিশ্চিত করুন:' : 'Confirm Password:'}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-white/40">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-black/40 border border-white/20 rounded-xl pl-9 pr-10 py-2 text-white font-mono focus:outline-none focus:border-emerald-400 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-white/40 hover:text-white"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Referral Code (Pre-filled) */}
            <div>
              <label className="block text-white/70 mb-1 font-semibold">
                {isBn ? 'রেফারেল / ইনভাইটেশন কোড:' : 'Referral / Invite Code:'}
              </label>
              <input
                type="text"
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value)}
                placeholder="ALL26-890659"
                className="w-full bg-black/40 border border-white/20 rounded-xl px-3 py-2 text-white font-mono uppercase font-bold text-amber-300 focus:outline-none focus:border-amber-400"
              />
            </div>

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              className="w-full mt-2 py-3.5 rounded-xl font-extrabold text-sm bg-gradient-to-r from-emerald-500 via-green-500 to-emerald-600 hover:from-emerald-400 hover:to-green-400 active:scale-[0.99] text-white shadow-lg shadow-emerald-950/60 border border-emerald-300 transition cursor-pointer flex items-center justify-center gap-2"
            >
              <span>{isBn ? 'রেজিস্টার করুন (Sign Up)' : 'Complete Sign Up'}</span>
              <CheckCircle2 className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* SECURITY FOOTER */}
        <div className="mt-4 pt-2.5 border-t border-white/10 flex items-center justify-center gap-1.5 text-[10px] text-white/50">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>{isBn ? 'আপনার ব্যক্তিগত তথ্য ও তহবিল ২৫৬-বিট এনক্রিপশনে সুরক্ষিত' : '256-Bit Encrypted Secure Login'}</span>
        </div>
      </div>
    </div>
  );
};
