import React, { useState } from 'react';
import { X, CheckCircle2, ArrowRight, RefreshCw, AlertCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { BkashLogo, NagadLogo } from './PaymentLogos';
import { initiateSavexPayDeposit, initiateSavexPayWithdraw, SAVEXPAY_CONFIG } from '../services/winypayService';
import { Language } from '../types';

interface WinyPayModalProps {
  isOpen: boolean;
  type: 'payin' | 'payout';
  amount?: number;
  userPhone: string;
  lang: Language;
  onClose: () => void;
  onSuccess: (amount: number, method: 'bkash' | 'nagad', txnId: string) => void;
}

export const WinyPayModal: React.FC<WinyPayModalProps> = ({
  isOpen,
  type,
  amount = 100,
  userPhone,
  lang,
  onClose,
  onSuccess
}) => {
  const [method, setMethod] = useState<'bkash' | 'nagad'>('bkash');
  const [phone, setPhone] = useState(userPhone || '');
  const [step, setStep] = useState<'input' | 'processing' | 'success'>('input');
  const [txnDetails, setTxnDetails] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isBn = lang === 'bn';
  const isDeposit = type === 'payin';

  if (!isOpen) return null;

  const handleProcessSavexPay = async () => {
    if (!phone || phone.length < 11) {
      setError(isBn ? 'সঠিক ১১ ডিজিটের মোবাইল নম্বর লিখুন।' : 'Enter a valid 11-digit mobile number.');
      return;
    }

    setError(null);
    setLoading(true);
    setStep('processing');

    try {
      let res;
      if (isDeposit) {
        res = await initiateSavexPayDeposit(amount, method, phone);
      } else {
        res = await initiateSavexPayWithdraw(amount, method, phone);
      }

      setTxnDetails(res);
      setLoading(false);
      setStep('success');

      try {
        confetti({ particleCount: 80, spread: 70, origin: { y: 0.5 } });
      } catch {
        // ignore
      }

      setTimeout(() => {
        onSuccess(amount, method, res.internalTxnId || res.orderId);
      }, 1800);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'SavexPay API Error');
      setLoading(false);
      setStep('input');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-fade-in overflow-y-auto">
      <div
        className="relative w-full max-w-sm rounded-3xl p-5 border-2 border-emerald-400/50 shadow-2xl overflow-hidden my-auto"
        style={{ background: 'linear-gradient(150deg, #1b0a38, #0e1e24, #080f1d)' }}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white/50 hover:text-white p-1 rounded-full transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[11px] font-bold font-mono mb-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>SavexPay Bangladesh • Live</span>
          </div>

          <h3 className="text-lg font-extrabold text-white tracking-wide">
            {isDeposit ? (isBn ? 'SavexPay ডিপোজিট' : 'SavexPay Deposit') : (isBn ? 'SavexPay উত্তোলন' : 'SavexPay Payout')}
          </h3>
        </div>

        <div className="bg-black/40 rounded-2xl p-2.5 mb-3.5 border border-white/10 text-[11px] font-mono space-y-1">
          <div className="flex justify-between text-white/70">
            <span>Gateway:</span>
            <span className="font-bold text-amber-300">{SAVEXPAY_CONFIG.gatewayUrl}</span>
          </div>
          <div className="flex justify-between text-white/70">
            <span>API Endpoint:</span>
            <span className="text-emerald-300 truncate max-w-[170px]">
              {isDeposit ? SAVEXPAY_CONFIG.payinEndpoint : SAVEXPAY_CONFIG.payoutEndpoint}
            </span>
          </div>
          <div className="flex justify-between text-white/70">
            <span>Amount:</span>
            <span className="font-bold text-[#2ecc71] text-xs">৳ {amount}.00 BDT</span>
          </div>
        </div>

        {step === 'input' && (
          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-white/70 mb-1 font-medium">
                {isBn ? 'পেমেন্ট চ্যানেল বেছে নিন:' : 'Select Channel:'}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setMethod('bkash')}
                  className={`p-2.5 rounded-xl border flex items-center justify-center gap-2 transition cursor-pointer ${
                    method === 'bkash'
                      ? 'border-[#E2136E] bg-[#E2136E]/20 text-white font-bold shadow-[0_0_12px_rgba(226,19,110,0.4)]'
                      : 'border-white/10 bg-white/5 text-white/70'
                  }`}
                >
                  <BkashLogo className="w-14 h-7 px-1.5 py-0.5 rounded-lg" />
                  <span>bKash</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMethod('nagad')}
                  className={`p-2.5 rounded-xl border flex items-center justify-center gap-2 transition cursor-pointer ${
                    method === 'nagad'
                      ? 'border-[#F97316] bg-[#F97316]/20 text-white font-bold shadow-[0_0_12px_rgba(249,115,22,0.4)]'
                      : 'border-white/10 bg-white/5 text-white/70'
                  }`}
                >
                  <NagadLogo className="w-14 h-7 px-1.5 py-0.5 rounded-lg" />
                  <span>Nagad</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-white/70 mb-1 font-medium">
                {isDeposit ? (isBn ? 'আপনার প্রেরক নম্বর:' : 'Sender Mobile Number:') : (isBn ? 'আপনার রিসিভার নম্বর:' : 'Recipient Number:')}
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="018xxxxxxxx"
                className="w-full bg-black/40 border border-white/20 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-emerald-400"
              />
            </div>

            {error && (
              <div className="p-2 bg-rose-500/20 border border-rose-500/40 rounded-xl text-rose-300 text-[11px] flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleProcessSavexPay}
              disabled={loading}
              className="w-full py-3 rounded-xl font-black text-sm bg-gradient-to-r from-emerald-500 via-green-500 to-emerald-600 hover:from-emerald-400 hover:to-green-400 text-white shadow-lg shadow-emerald-950/40 border border-emerald-300 active:scale-95 transition cursor-pointer flex items-center justify-center gap-2"
            >
              <span>{isDeposit ? (isBn ? 'SavexPay ডিপোজিট কনফার্ম' : 'Confirm SavexPay Deposit') : (isBn ? 'SavexPay উত্তোলন কনফার্ম' : 'Confirm SavexPay Payout')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {step === 'processing' && (
          <div className="py-8 text-center space-y-3">
            <RefreshCw className="w-10 h-10 text-emerald-400 animate-spin mx-auto" />
            <h4 className="text-sm font-bold text-white">
              {isBn ? 'SavexPay গেটওয়েতে রিকোয়েস্ট পাঠানো হচ্ছে...' : 'Communicating with SavexPay Gateway...'}
            </h4>
            <p className="text-[11px] text-white/60 font-mono">
              POST {SAVEXPAY_CONFIG.gatewayUrl}{isDeposit ? SAVEXPAY_CONFIG.payinEndpoint : SAVEXPAY_CONFIG.payoutEndpoint}
            </p>
          </div>
        )}

        {step === 'success' && (
          <div className="py-5 text-center space-y-2.5 animate-scale-up">
            <div className="w-14 h-14 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center text-emerald-400 mx-auto shadow-[0_0_20px_rgba(16,185,129,0.5)]">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <h4 className="text-base font-extrabold text-[#2ecc71]">
              {isDeposit ? (isBn ? 'SavexPay অর্ডার সফল!' : 'SavexPay Payin Created!') : (isBn ? 'SavexPay উত্তোলন সফল!' : 'SavexPay Payout Successful!')}
            </h4>

            <div className="bg-black/40 rounded-xl p-2.5 text-[11px] font-mono text-left space-y-1 border border-emerald-500/30">
              <div className="flex justify-between text-white/70">
                <span>Order ID:</span>
                <span className="text-white truncate max-w-[160px]">{txnDetails?.orderId}</span>
              </div>
              <div className="flex justify-between text-white/70">
                <span>Amount:</span>
                <span className="text-[#2ecc71] font-bold">৳ {amount}.00 BDT</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
