import React, { useState } from 'react';
import { X, Download, Smartphone, CheckCircle, ShieldCheck } from 'lucide-react';
import { Language } from '../types';
import { translations } from '../translations';

interface AppDownloadModalProps {
  isOpen: boolean;
  lang: Language;
  onClose: () => void;
}

export const AppDownloadModal: React.FC<AppDownloadModalProps> = ({
  isOpen,
  lang,
  onClose
}) => {
  const [downloading, setDownloading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [downloaded, setDownloaded] = useState(false);

  const t = translations[lang];

  if (!isOpen) return null;

  const handleDownload = () => {
    setDownloading(true);
    setProgress(0);
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setDownloading(false);
          setDownloaded(true);
          return 100;
        }
        return prev + 15;
      });
    }, 200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div
        className="relative w-full max-w-sm rounded-3xl p-5 border border-white/20 shadow-2xl text-center"
        style={{ background: 'linear-gradient(145deg, #260d4b, #190933)' }}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white/50 hover:text-white p-1 rounded-full transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="w-16 h-16 rounded-2xl bg-purple-600/30 border border-purple-400/40 flex items-center justify-center mx-auto mb-3 text-purple-300">
          <Smartphone className="w-8 h-8" />
        </div>

        <h3 className="text-lg font-bold text-white mb-1">
          {t.appName} Official App
        </h3>
        <p className="text-xs text-white/60 mb-4 font-mono">
          Version 2.6.4 • Android APK (7.8 MB)
        </p>

        <div className="bg-black/35 rounded-2xl p-4 border border-white/10 mb-4 text-xs text-left space-y-2">
          <div className="flex items-center gap-2 text-white/80">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>100% Virus-Free & Verified Official APK</span>
          </div>
          <div className="flex items-center gap-2 text-white/80">
            <CheckCircle className="w-4 h-4 text-purple-300" />
            <span>Instant task notifications & faster deposit</span>
          </div>
        </div>

        {downloading ? (
          <div className="mb-4">
            <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden mb-2">
              <div
                className="bg-emerald-400 h-full rounded-full transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-xs text-white/80 font-mono">
              Downloading... {progress}%
            </span>
          </div>
        ) : downloaded ? (
          <div className="mb-4 p-3 bg-emerald-500/20 border border-emerald-500/40 rounded-xl text-emerald-300 text-xs font-semibold flex items-center justify-center gap-2">
            <CheckCircle className="w-4 h-4" />
            <span>APK Downloaded successfully! Check Downloads.</span>
          </div>
        ) : (
          <button
            onClick={handleDownload}
            className="w-full py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 active:scale-95 text-white flex items-center justify-center gap-2 shadow-lg shadow-purple-950/40 transition mb-3 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{t.downloadApp}</span>
          </button>
        )}

        <p className="text-[11px] text-white/50 leading-relaxed">
          {t.pwaTip}
        </p>
      </div>
    </div>
  );
};
