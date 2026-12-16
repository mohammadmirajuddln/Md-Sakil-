import React, { useState } from 'react';
import { X, Download, CheckCircle, ShieldCheck, Share, MoreVertical, Smartphone, Sparkles } from 'lucide-react';
import { Language } from '../types';
import { translations } from '../translations';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface AppDownloadModalProps {
  isOpen: boolean;
  isPostLogin?: boolean;
  lang: Language;
  onClose: () => void;
}

export const AppDownloadModal: React.FC<AppDownloadModalProps> = ({
  isOpen,
  isPostLogin = false,
  lang,
  onClose
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [installing, setInstalling] = useState(false);
  const [justInstalled, setJustInstalled] = useState(false);
  const [showBrowserGuide, setShowBrowserGuide] = useState(false);

  const t = translations[lang];
  const isBn = lang === 'bn';

  if (!isOpen) return null;

  const handleInstallClick = async () => {
    if (isInstallable) {
      setInstalling(true);
      const accepted = await install();
      setInstalling(false);
      if (accepted) {
        setJustInstalled(true);
      }
      return;
    }
    setShowBrowserGuide(true);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div
        className="relative w-full max-w-sm rounded-3xl p-5 border border-white/20 shadow-2xl text-center text-white"
        style={{ background: 'linear-gradient(145deg, #260d4b, #190933)' }}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white/50 hover:text-white p-1 rounded-full transition cursor-pointer"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {isPostLogin && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[11px] font-bold mb-3">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>{isBn ? 'লগইন সম্পন্ন! অফিসিয়াল অ্যাপ নিন' : 'Login Successful! Get Official App'}</span>
          </div>
        )}

        <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-purple-400/50 shadow-lg shadow-purple-950/60 mx-auto mb-3 bg-[#1e0b3b] flex items-center justify-center">
          <img
            src="/pwa-192x192.png"
            alt="ad Bank App"
            className="w-full h-full object-cover"
          />
        </div>

        <h3 className="text-lg font-extrabold text-white mb-1">
          {t.appName} {isBn ? 'অফিসিয়াল অ্যাপ' : 'Official App'}
        </h3>
        <p className="text-xs text-white/65 mb-4">
          {isBn
            ? 'সরাসরি আপনার ফোনের হোম স্ক্রিনে অ্যাপ ভার্সন ইনস্টল করুন'
            : 'Install the lightweight app version directly on your home screen'}
        </p>

        <div className="bg-black/35 rounded-2xl p-3.5 border border-white/10 mb-4 text-xs text-left space-y-2">
          <div className="flex items-center gap-2 text-white/85">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              {isBn ? '১০০% নিরাপদ ও দ্রুত ডিপোজিট/উইথড্র সুবিধা' : '100% Secure & Instant App Experience'}
            </span>
          </div>
          <div className="flex items-center gap-2 text-white/85">
            <Smartphone className="w-4 h-4 text-purple-300 shrink-0" />
            <span>
              {isBn ? 'অ্যাপের মতো ফুল-স্ক্রিন ব্যবহার ও সহজ অ্যাক্সেস' : 'Full-screen app mode & instant home-screen launch'}
            </span>
          </div>
        </div>

        {isInstalled || justInstalled ? (
          <div className="mb-3 p-3.5 bg-emerald-500/20 border border-emerald-500/40 rounded-2xl text-emerald-300 text-xs font-bold flex items-center justify-center gap-2">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>
              {isBn
                ? 'অভিনন্দন! ad Bank অ্যাপটি সফলভাবে ইনস্টল হয়েছে।'
                : 'ad Bank App is installed on your device!'}
            </span>
          </div>
        ) : isIOS ? (
          <div className="mb-3 p-3.5 bg-white/10 border border-white/15 rounded-2xl text-left text-xs space-y-2">
            <div className="font-bold text-amber-300 flex items-center gap-1.5">
              <Share className="w-4 h-4" />
              <span>{isBn ? 'iPhone / Safari-তে ইনস্টল করার নিয়ম:' : 'How to Install on iPhone / iPad:'}</span>
            </div>
            <p className="text-white/80 leading-relaxed text-[11px]">
              {isBn ? (
                <>
                  ১. নিচে Safari-এর <strong>Share (শেয়ার)</strong> আইকনে চাপুন।<br />
                  ২. নিচে স্ক্রল করে <strong>"Add to Home Screen"</strong> সিলেক্ট করুন এবং <strong>Add</strong> চাপুন।
                </>
              ) : (
                <>
                  1. Tap the <strong>Share</strong> button in Safari toolbar.<br />
                  2. Scroll down and tap <strong>Add to Home Screen</strong>.
                </>
              )}
            </p>
          </div>
        ) : showBrowserGuide && !isInstallable ? (
          <div className="mb-3 p-3.5 bg-white/10 border border-white/15 rounded-2xl text-left text-xs space-y-2">
            <div className="font-bold text-emerald-300 flex items-center gap-1.5">
              <MoreVertical className="w-4 h-4" />
              <span>{isBn ? 'ব্রাউজার থেকে অ্যাপ ইনস্টল করুন:' : 'Install via Browser Menu:'}</span>
            </div>
            <p className="text-white/80 leading-relaxed text-[11px]">
              {isBn ? (
                <>
                  ১. আপনার ব্রাউজারের উপরে ডানপাশে <strong>(⋮) মেনু</strong> বাটনে চাপুন।<br />
                  ২. <strong>"Install app"</strong> অথবা <strong>"Add to Home screen"</strong> অপশনে ক্লিক করলেই অ্যাপটি ডাউনলোড/ইনস্টল হয়ে যাবে।
                </>
              ) : (
                <>
                  1. Tap the browser <strong>Menu (⋮)</strong> at the top-right.<br />
                  2. Select <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                </>
              )}
            </p>
          </div>
        ) : (
          <button
            onClick={handleInstallClick}
            disabled={installing}
            className="w-full py-3.5 rounded-xl font-extrabold text-sm bg-gradient-to-r from-emerald-500 via-green-500 to-emerald-600 hover:from-emerald-400 hover:to-green-500 active:scale-[0.98] text-white flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/50 border border-emerald-300/40 transition mb-3 cursor-pointer disabled:opacity-60"
          >
            <Download className="w-4 h-4" />
            <span>
              {installing
                ? (isBn ? 'ইনস্টল হচ্ছে...' : 'Installing...')
                : t.downloadApp}
            </span>
          </button>
        )}

        <div className="flex items-center justify-between gap-2 pt-1">
          <p className="text-[11px] text-white/50 text-left leading-snug flex-1">
            {t.pwaTip}
          </p>
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white/80 text-xs font-semibold shrink-0 transition cursor-pointer"
          >
            {isBn ? (isPostLogin ? 'পরে করব' : 'বন্ধ করুন') : (isPostLogin ? 'Later' : 'Close')}
          </button>
        </div>
      </div>
    </div>
  );
};
