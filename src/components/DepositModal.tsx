import React, { useState, useEffect, useRef } from 'react';
import { X, ArrowRight, RefreshCw, AlertCircle, ShieldCheck, CheckCircle2, ExternalLink, Clock, Phone } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Language } from '../types';
import { translations } from '../translations';
import { BkashLogo, NagadLogo } from './PaymentLogos';
import { initiateSavexPayDeposit, querySavexPayOrder } from '../services/winypayService';

interface DepositModalProps {
  isOpen: boolean;
  initialAmount?: string;
  userPhone?: string;
  userName?: string;
  lang: Language;
  onClose: () => void;
  onSubmitDeposit?: (
    amount: number,
    method: 'bkash' | 'nagad',
    senderPhone: string,
    trxId: string,
    serverBalance?: number
  ) => void;
  onCopyNumber?: (num: string) => void;
}

export const DepositModal: React.FC<DepositModalProps> = ({
  isOpen,
  initialAmount = '',
  userPhone = '',
  userName = 'Member',
  lang,
  onClose,
  onSubmitDeposit
}) => {
  const [method, setMethod] = useState<'bkash' | 'nagad'>('bkash');
  const [amount, setAmount] = useState<string>(initialAmount || '100');
  const [payerPhone, setPayerPhone] = useState<string>(userPhone || '');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  // Pending SavexPay Order (before actual payment confirmation)
  const [pendingOrder, setPendingOrder] = useState<{
    orderId: string;
    payUrl: string;
    amount: number;
    method: 'bkash' | 'nagad';
    phone: string;
  } | null>(null);

  // Confirmed paid state (ONLY after SavexPay confirms payment)
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderId: string;
    amount: number;
    method: 'bkash' | 'nagad';
  } | null>(null);

  const creditedOrderRef = useRef<string | null>(null);

  const t = translations[lang];
  const isBn = lang === 'bn';

  useEffect(() => {
    if (initialAmount) {
      setAmount(initialAmount);
    }
  }, [initialAmount]);

  useEffect(() => {
    if (userPhone && userPhone !== '01700000000') {
      setPayerPhone(userPhone);
    }
  }, [userPhone]);

  useEffect(() => {
    if (isOpen) {
      setIsLoading(false);
      setIsVerifying(false);
      setErrorMsg(null);
      setPendingOrder(null);
      setConfirmedOrder(null);
      creditedOrderRef.current = null;
      if (userPhone && userPhone !== '01700000000') {
        setPayerPhone(userPhone);
      }
    }
  }, [isOpen, userPhone]);

  // Automatic polling while waiting for SavexPay checkout completion
  useEffect(() => {
    if (!isOpen || !pendingOrder || confirmedOrder) return;

    const timer = setInterval(async () => {
      try {
        const statusRes = await querySavexPayOrder(pendingOrder.orderId);
        if (statusRes.paid) {
          handlePaymentConfirmed(pendingOrder, statusRes.balance);
        }
      } catch {
        // Silent retry during polling
      }
    }, 4500);

    return () => clearInterval(timer);
  }, [isOpen, pendingOrder, confirmedOrder]);

  if (!isOpen) return null;

  const quickAmounts = ['100', '300', '900', '2350', '5900', '14750', '36800'];

  const handlePaymentConfirmed = (
    order: { orderId: string; amount: number; method: 'bkash' | 'nagad'; phone: string },
    serverBalance?: number
  ) => {
    if (creditedOrderRef.current === order.orderId) return;
    creditedOrderRef.current = order.orderId;

    if (onSubmitDeposit) {
      onSubmitDeposit(order.amount, order.method, order.phone, order.orderId, serverBalance);
    }

    try {
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.5 } });
    } catch {
      // ignore
    }

    setConfirmedOrder({
      orderId: order.orderId,
      amount: order.amount,
      method: order.method
    });
    setPendingOrder(null);
  };

  // Step 1: Create real SavexPay Payin order (NO premature balance credit)
  const handleCreateSavexOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(amount);
    const cleanPhone = payerPhone.trim();

    if (!val || val < 100) {
      setErrorMsg(isBn ? 'সর্বনিম্ন ১০০ টাকা ডিপোজিট করতে হবে।' : 'Minimum deposit amount is 100 BDT.');
      return;
    }

    if (!cleanPhone || cleanPhone.length < 11) {
      setErrorMsg(isBn ? 'আপনার সঠিক ১১ ডিজিটের মোবাইল নম্বর লিখুন।' : 'Please enter your valid 11-digit mobile number.');
      return;
    }

    setErrorMsg(null);
    setIsLoading(true);

    try {
      const res = await initiateSavexPayDeposit(val, method, cleanPhone, userName);
      if (!res.payUrl) {
        throw new Error(isBn ? 'SavexPay পেমেন্ট লিংক পাওয়া যায়নি।' : 'SavexPay payment URL not received.');
      }

      setPendingOrder({
        orderId: res.orderId,
        payUrl: res.payUrl,
        amount: val,
        method,
        phone: cleanPhone
      });
    } catch (err: any) {
      console.error('SavexPay Deposit Error:', err);
      setErrorMsg(
        err.message ||
          (isBn
            ? 'SavexPay সার্ভারের সাথে সংযোগে সমস্যা হয়েছে। আবার চেষ্টা করুন।'
            : 'Failed to connect to SavexPay gateway.')
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Manual check button while user is on Step 2
  const handleManualVerify = async () => {
    if (!pendingOrder) return;
    setIsVerifying(true);
    setErrorMsg(null);
    try {
      const res = await querySavexPayOrder(pendingOrder.orderId);
      if (res.paid) {
        handlePaymentConfirmed(pendingOrder, res.balance);
      } else {
        setErrorMsg(
          isBn
            ? 'পেমেন্ট এখনো সম্পন্ন হয়নি। অনুগ্রহ করে SavexPay পেজে পেমেন্ট শেষ করে আবার যাচাই করুন।'
            : 'Payment is still pending. Please complete payment on SavexPay first.'
        );
      }
    } catch (err: any) {
      setErrorMsg(err.message || (isBn ? 'যাচাই করতে সমস্যা হয়েছে।' : 'Verification failed.'));
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-fade-in overflow-y-auto">
      <div
        className="relative w-full max-w-sm rounded-3xl p-5 border-2 border-white/20 shadow-2xl overflow-hidden my-auto"
        style={{ background: 'linear-gradient(150deg, #240a45, #14052b, #0c021b)' }}
      >
        {/* CLOSE BUTTON */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white/50 hover:text-white p-1 rounded-full transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* STEP 3: PAYMENT CONFIRMED BY SAVEXPAY */}
        {confirmedOrder ? (
          <div className="py-2 text-center space-y-3.5 animate-scale-up">
            <div className="rounded-2xl bg-white text-gray-800 p-5 shadow-2xl space-y-3 border border-gray-100">
              <div className="inline-block px-3 py-1 rounded-full bg-[#E9F9EF] text-[#137333] font-bold text-xs tracking-wide">
                SavexPay Verified
              </div>

              <h3 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
                {isBn ? 'পেমেন্ট সফল হয়েছে' : 'Payment Successful'}
              </h3>

              <p className="text-xs text-gray-600 leading-relaxed">
                {isBn
                  ? 'SavexPay গেটওয়ে থেকে আপনার পেমেন্ট নিশ্চিত করা হয়েছে।'
                  : 'Your payment has been verified by SavexPay gateway.'}
              </p>

              <div className="bg-[#F1F3F4] rounded-xl p-3 text-xs font-mono font-bold text-gray-900 break-all border border-gray-200">
                Order ID: {confirmedOrder.orderId}
              </div>

              <div className="flex items-center justify-between text-xs font-mono pt-1 text-gray-500 border-t border-gray-100">
                <span>Amount:</span>
                <span className="font-extrabold text-[#137333]">৳ {confirmedOrder.amount}.00 BDT</span>
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-semibold flex items-center justify-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                {isBn
                  ? `৳ ${confirmedOrder.amount} আপনার ব্যালেন্সে সফলভাবে যোগ হয়েছে!`
                  : `৳${confirmedOrder.amount} credited to balance!`}
              </span>
            </div>

            <button
              onClick={onClose}
              className="w-full py-3.5 rounded-xl font-black text-sm bg-gradient-to-r from-emerald-500 via-green-500 to-emerald-600 hover:from-emerald-400 hover:to-green-400 text-white shadow-lg active:scale-95 transition cursor-pointer"
            >
              {isBn ? 'ঠিক আছে (ব্যালেন্স দেখুন)' : 'Done (View Balance)'}
            </button>
          </div>
        ) : pendingOrder ? (
          /* STEP 2: PENDING ORDER — OPEN SAVEXPAY CHECKOUT & VERIFY */
          <div className="py-2 text-center space-y-3.5 animate-fade-in">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-400/40 text-amber-300 flex items-center justify-center mx-auto">
              <Clock className="w-6 h-6 animate-pulse" />
            </div>

            <div>
              <h3 className="text-lg font-extrabold text-white">
                {isBn ? 'পেমেন্ট সম্পন্ন করুন' : 'Complete Your Payment'}
              </h3>
              <p className="text-xs text-white/70 mt-1 leading-relaxed">
                {isBn
                  ? 'নিচের বাটনে ক্লিক করে SavexPay পেমেন্ট পেজে গিয়ে পেমেন্ট সম্পন্ন করুন। পেমেন্ট শেষ হলে ব্যালেন্স অটোমেটিক যোগ হবে।'
                  : 'Tap the button below to complete payment on SavexPay. Balance updates automatically once paid.'}
              </p>
            </div>

            <div className="bg-black/40 rounded-2xl p-3 border border-white/10 text-xs font-mono space-y-1.5 text-left">
              <div className="flex justify-between text-white/70">
                <span>Order ID:</span>
                <span className="text-white font-bold truncate max-w-[175px]">{pendingOrder.orderId}</span>
              </div>
              <div className="flex justify-between text-white/70">
                <span>Channel:</span>
                <span className="text-amber-300 font-bold uppercase">{pendingOrder.method}</span>
              </div>
              <div className="flex justify-between text-white/70">
                <span>Account:</span>
                <span className="text-white">{pendingOrder.phone}</span>
              </div>
              <div className="flex justify-between text-white/70 pt-1 border-t border-white/10">
                <span>Amount:</span>
                <span className="text-emerald-400 font-black text-sm">৳ {pendingOrder.amount.toLocaleString()}</span>
              </div>
            </div>

            {errorMsg && (
              <div className="p-2.5 bg-amber-500/15 border border-amber-400/40 rounded-xl flex items-center gap-2 text-amber-200 text-xs text-left">
                <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
                <span>{errorMsg}</span>
              </div>
            )}

            <a
              href={pendingOrder.payUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3.5 rounded-xl font-black text-sm bg-gradient-to-r from-[#E2136E] via-pink-600 to-[#F97316] hover:opacity-95 text-white shadow-lg flex items-center justify-center gap-2 transition active:scale-95"
            >
              <span>{isBn ? 'SavexPay পেমেন্ট পেজে যান' : 'Open SavexPay Checkout'}</span>
              <ExternalLink className="w-4 h-4" />
            </a>

            <button
              type="button"
              onClick={handleManualVerify}
              disabled={isVerifying}
              className="w-full py-3 rounded-xl font-bold text-xs bg-emerald-600/30 hover:bg-emerald-600/50 border border-emerald-400/50 text-emerald-200 flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isVerifying ? 'animate-spin' : ''}`} />
              <span>
                {isVerifying
                  ? isBn
                    ? 'পেমেন্ট যাচাই হচ্ছে...'
                    : 'Verifying Payment...'
                  : isBn
                  ? 'পেমেন্ট সম্পন্ন করেছি — যাচাই করুন'
                  : 'I Have Paid — Verify Now'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPendingOrder(null);
                setErrorMsg(null);
              }}
              className="text-[11px] text-white/50 hover:text-white underline cursor-pointer"
            >
              {isBn ? '← পরিমাণ বা চ্যানেল পরিবর্তন করুন' : '← Change amount or channel'}
            </button>
          </div>
        ) : (
          /* STEP 1: STANDARD DEPOSIT FORM */
          <div>
            <div className="text-center mb-4">
              <h3 className="text-lg font-extrabold text-[#b19ffb] tracking-wide">
                {t.depositModalTitle}
              </h3>
              <p className="text-xs text-emerald-300 font-medium mt-0.5">
                {isBn ? 'SavexPay পেমেন্ট গেটওয়ে (অটোমেটিক)' : 'SavexPay Payment Gateway (Automatic)'}
              </p>
            </div>

            {/* 1. PAYMENT CHANNEL */}
            <div className="mb-4">
              <label className="block text-white/70 text-xs mb-1.5 font-semibold">
                {isBn ? 'পেমেন্ট চ্যানেল বেছে নিন:' : 'Select Channel:'}
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {/* bKash */}
                <div
                  onClick={() => setMethod('bkash')}
                  className={`relative p-3 rounded-2xl flex flex-col items-center justify-center cursor-pointer border-2 transition duration-200 select-none ${
                    method === 'bkash'
                      ? 'border-[#E2136E] bg-gradient-to-br from-[#E2136E]/25 via-black/50 to-[#E2136E]/10 shadow-[0_0_18px_rgba(226,19,110,0.35)] scale-[1.02]'
                      : 'border-white/10 bg-white/[0.04] hover:border-white/30 text-white/70'
                  }`}
                >
                  {method === 'bkash' && (
                    <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#E2136E] text-white flex items-center justify-center text-[10px] font-bold shadow">
                      ✓
                    </span>
                  )}
                  <BkashLogo className="w-28 h-12 px-2.5 py-1.5 mb-1.5" />
                  <span className={`text-xs font-bold tracking-wide ${method === 'bkash' ? 'text-white' : 'text-white/80'}`}>
                    বিকাশ (bKash)
                  </span>
                </div>

                {/* Nagad */}
                <div
                  onClick={() => setMethod('nagad')}
                  className={`relative p-3 rounded-2xl flex flex-col items-center justify-center cursor-pointer border-2 transition duration-200 select-none ${
                    method === 'nagad'
                      ? 'border-[#F97316] bg-gradient-to-br from-[#F97316]/25 via-black/50 to-[#F97316]/10 shadow-[0_0_18px_rgba(249,115,22,0.35)] scale-[1.02]'
                      : 'border-white/10 bg-white/[0.04] hover:border-white/30 text-white/70'
                  }`}
                >
                  {method === 'nagad' && (
                    <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#F97316] text-white flex items-center justify-center text-[10px] font-bold shadow">
                      ✓
                    </span>
                  )}
                  <NagadLogo className="w-28 h-12 px-2.5 py-1.5 mb-1.5" />
                  <span className={`text-xs font-bold tracking-wide ${method === 'nagad' ? 'text-white' : 'text-white/80'}`}>
                    নগদ (Nagad)
                  </span>
                </div>
              </div>
            </div>

            {/* 2. AMOUNT SELECTION */}
            <div className="mb-3.5">
              <label className="text-xs text-white/70 block mb-1.5 font-semibold flex items-center justify-between">
                <span>{isBn ? 'ডিপোজিটের পরিমাণ নির্বাচন করুন:' : 'Select Amount:'}</span>
                <span className="text-emerald-400 font-mono font-bold">৳ {Number(amount || 0).toLocaleString()}</span>
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {quickAmounts.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => {
                      setAmount(q);
                      setErrorMsg(null);
                    }}
                    className={`text-xs py-2 px-1 rounded-xl border font-mono transition cursor-pointer ${
                      amount === q
                        ? 'bg-gradient-to-tr from-emerald-600 to-green-600 border-emerald-400 text-white font-black shadow-[0_0_12px_rgba(16,185,129,0.5)] scale-[1.03]'
                        : 'bg-black/30 border-white/10 text-white/80 hover:bg-white/10'
                    }`}
                  >
                    ৳{Number(q).toLocaleString()}
                  </button>
                ))}
              </div>
            </div>

            {/* ERROR MESSAGE IF ANY */}
            {errorMsg && (
              <div className="mb-3 p-2.5 bg-rose-500/20 border border-rose-500/40 rounded-xl flex items-center gap-2 text-rose-200 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* 3. FORM -> SUBMIT TO SAVEXPAY GATEWAY */}
            <form onSubmit={handleCreateSavexOrder} className="space-y-3 text-xs">
              <div>
                <label className="block text-white/70 mb-1 font-medium">
                  {isBn ? 'আপনার একাউন্ট/পেমেন্ট মোবাইল নম্বর:' : 'Your Mobile Number:'}
                </label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-white/40 absolute left-3 top-3" />
                  <input
                    type="tel"
                    required
                    value={payerPhone}
                    onChange={(e) => setPayerPhone(e.target.value)}
                    placeholder="017xxxxxxxx"
                    className="w-full bg-black/40 border border-white/20 rounded-xl pl-8 pr-3.5 py-2 text-white font-mono font-bold text-sm focus:outline-none focus:border-emerald-400 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-white/70 mb-1 font-medium">
                  {isBn ? 'অন্য পরিমাণ লিখুন (টাকা):' : 'Custom Amount (BDT):'}
                </label>
                <input
                  type="number"
                  required
                  min="100"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="100"
                  className="w-full bg-black/40 border border-white/20 rounded-xl px-3.5 py-2 text-white font-mono font-bold text-base focus:outline-none focus:border-emerald-400 transition"
                />
              </div>

              {/* SUBMIT BUTTON -> CREATES REAL SAVEXPAY ORDER */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-2 py-3.5 rounded-xl font-extrabold text-sm bg-gradient-to-r from-emerald-500 via-green-500 to-emerald-600 hover:from-emerald-400 hover:to-green-400 active:scale-[0.99] text-white shadow-lg shadow-emerald-950/40 border border-emerald-300 transition cursor-pointer flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>{isBn ? 'SavexPay গেটওয়েতে সংযোগ হচ্ছে...' : 'Connecting to SavexPay...'}</span>
                  </>
                ) : (
                  <>
                    <span>
                      {isBn
                        ? `SavexPay-তে ৳ ${Number(amount || 0).toLocaleString()} ডিপোজিট করুন`
                        : `Deposit ৳${amount} via SavexPay`}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-4 pt-2.5 border-t border-white/10 flex items-center justify-center gap-1.5 text-[11px] text-emerald-300 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>{isBn ? 'সরাসরি SavexPay সার্ভারের সাথে সুরক্ষিত' : 'Directly secured with SavexPay'}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
