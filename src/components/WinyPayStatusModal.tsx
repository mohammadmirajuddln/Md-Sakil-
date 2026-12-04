import React, { useState, useEffect } from 'react';
import { X, RefreshCw, Server, ShieldCheck, AlertCircle, DollarSign } from 'lucide-react';
import { Language } from '../types';

interface WinyPayStatusModalProps {
  isOpen: boolean;
  lang: Language;
  onClose: () => void;
}

export const WinyPayStatusModal: React.FC<WinyPayStatusModalProps> = ({
  isOpen,
  lang,
  onClose
}) => {
  const [config, setConfig] = useState<{ merchantId: string; gatewayUrl: string; hasSecretKey: boolean } | null>(null);
  const [balanceData, setBalanceData] = useState<any>(null);
  const [checking, setChecking] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isBn = lang === 'bn';

  useEffect(() => {
    if (isOpen) {
      setErrorMsg(null);
      fetch('/api/savexpay/config')
        .then((r) => r.json())
        .then((json) => {
          if (json.success && json.config) {
            setConfig(json.config);
          }
        })
        .catch(() => {});
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCheckBalance = async () => {
    setChecking(true);
    setErrorMsg(null);
    setBalanceData(null);
    try {
      const res = await fetch('/api/savexpay/balance');
      const json = await res.json();
      if (json.success && json.data?.code === 200) {
        setBalanceData(json.data.data || json.data);
      } else {
        setErrorMsg(json.data?.msg || json.error || 'SavexPay ব্যালেন্স চেক ব্যর্থ হয়েছে।');
      }
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-fade-in overflow-y-auto">
      <div
        className="relative w-full max-w-md rounded-3xl p-5 border-2 border-emerald-400/50 shadow-2xl overflow-hidden my-auto text-white"
        style={{ background: 'linear-gradient(150deg, #1b0a38, #0e1e24, #080f1d)' }}
      >
        {/* CLOSE BUTTON */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white/50 hover:text-white p-1 rounded-full transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* HEADER */}
        <div className="text-center mb-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[11px] font-bold font-mono mb-2">
            <Server className="w-3.5 h-3.5" />
            <span>PRODUCTION GATEWAY</span>
          </div>
          <h3 className="text-base sm:text-lg font-black tracking-wide text-white">
            SavexPay Official Gateway
          </h3>
          <p className="text-[11px] text-emerald-300 font-medium mt-1">
            {isBn ? 'বিকাশ ও নগদ লাইভ পেমেন্ট গেটওয়ে সংযোগ' : 'Live bKash & Nagad Payment Gateway'}
          </p>
        </div>

        {/* CREDENTIALS STATUS */}
        <div className="bg-black/50 rounded-2xl p-3 border border-white/10 text-xs font-mono space-y-1.5 mb-3.5">
          <div className="flex justify-between text-white/70">
            <span>Gateway URL:</span>
            <span className="font-bold text-emerald-300">{config?.gatewayUrl || 'https://api.savexpay.com'}</span>
          </div>
          <div className="flex justify-between text-white/70">
            <span>Merchant ID:</span>
            <span className="font-bold text-amber-300">{config?.merchantId || '2113922839195131905'}</span>
          </div>
          <div className="flex justify-between text-white/70">
            <span>API Key Status:</span>
            <span className="font-bold text-emerald-400">
              {config?.hasSecretKey ? '✓ Active & Signed (MD5)' : 'Pending'}
            </span>
          </div>
        </div>

        {/* LIVE BALANCE CHECK BUTTON */}
        <button
          type="button"
          onClick={handleCheckBalance}
          disabled={checking}
          className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 active:scale-95 text-xs font-black flex items-center justify-center gap-2 shadow transition cursor-pointer mb-3"
        >
          <RefreshCw className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`} />
          <span>{checking ? (isBn ? 'সংযোগ যাচাই হচ্ছে...' : 'Checking...') : (isBn ? 'SavexPay লাইভ ব্যালেন্স ও সংযোগ চেক করুন' : 'Check Live SavexPay Balance')}</span>
        </button>

        {errorMsg && (
          <div className="p-2.5 bg-rose-500/20 border border-rose-500/40 rounded-xl text-rose-200 text-xs flex items-center gap-2 mb-3">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        {balanceData && (
          <div className="bg-black/60 rounded-2xl p-3 border border-emerald-400/40 text-xs font-mono space-y-2 mb-3">
            <div className="flex items-center gap-1.5 text-emerald-300 font-bold">
              <DollarSign className="w-4 h-4" />
              <span>{isBn ? 'SavexPay লাইভ সংযোগ সফল!' : 'SavexPay Live Connection Active!'}</span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2 rounded-xl bg-white/5">
                <span className="text-[10px] text-white/50 block">Total</span>
                <strong className="text-white">৳{Number(balanceData.totalAmount || 0).toLocaleString()}</strong>
              </div>
              <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                <span className="text-[10px] text-emerald-300 block">Available</span>
                <strong className="text-emerald-400">৳{Number(balanceData.availableAmount || 0).toLocaleString()}</strong>
              </div>
              <div className="p-2 rounded-xl bg-white/5">
                <span className="text-[10px] text-white/50 block">Locked</span>
                <strong className="text-amber-300">৳{Number(balanceData.lockAmount || 0).toLocaleString()}</strong>
              </div>
            </div>
          </div>
        )}

        <div className="pt-2 border-t border-white/10 flex items-center justify-center gap-1.5 text-[10px] text-white/50">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>{isBn ? 'SavexPay API v1 • MD5 সিগনেচার সুরক্ষিত' : 'SavexPay API • Secured with MD5 Signature'}</span>
        </div>
      </div>
    </div>
  );
};
