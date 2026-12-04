import React, { useState } from 'react';
import { X, ClipboardList } from 'lucide-react';
import { Transaction, Language } from '../types';
import { translations } from '../translations';

interface TransactionsModalProps {
  isOpen: boolean;
  transactions: Transaction[];
  lang: Language;
  onClose: () => void;
}

export const TransactionsModal: React.FC<TransactionsModalProps> = ({
  isOpen,
  transactions,
  lang,
  onClose
}) => {
  const [filter, setFilter] = useState<'all' | 'deposit' | 'withdraw' | 'ad_earning'>('all');
  const t = translations[lang];

  if (!isOpen) return null;

  const filtered = transactions.filter((tx) => {
    if (filter === 'all') return true;
    return tx.type === filter;
  });

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div
        className="relative w-full max-w-sm rounded-3xl p-5 border border-white/20 shadow-2xl max-h-[85vh] flex flex-col"
        style={{ background: 'linear-gradient(145deg, #260d4b, #190933)' }}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white/50 hover:text-white p-1 rounded-full transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-3">
          <ClipboardList className="w-5 h-5 text-purple-300" />
          <h3 className="text-base font-bold text-white tracking-wide">
            {t.transactionHistory}
          </h3>
        </div>

        {/* Filter chips */}
        <div className="flex gap-1.5 mb-3 text-xs overflow-x-auto pb-1">
          {(['all', 'deposit', 'withdraw', 'ad_earning'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setFilter(mode)}
              className={`px-3 py-1 rounded-full whitespace-nowrap transition font-medium ${
                filter === mode
                  ? 'bg-purple-600 text-white font-bold'
                  : 'bg-white/5 text-white/60 hover:text-white border border-white/10'
              }`}
            >
              {mode === 'all'
                ? t.all
                : mode === 'deposit'
                ? t.depositTab
                : mode === 'withdraw'
                ? t.withdrawTab
                : t.tasksTab}
            </button>
          ))}
        </div>

        {/* TRANSACTIONS LIST */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1 divide-y divide-white/5">
          {filtered.length === 0 ? (
            <div className="text-center py-8 text-xs text-white/40">
              কোনো রেকর্ড পাওয়া যায়নি
            </div>
          ) : (
            filtered.map((tx) => (
              <div key={tx.id} className="pt-2 flex justify-between items-center text-xs">
                <div>
                  <div className="font-semibold text-white flex items-center gap-1.5">
                    <span>{tx.title}</span>
                    {tx.method && (
                      <span className="text-[10px] px-1 py-0.5 rounded bg-white/10 text-purple-300 font-mono uppercase">
                        {tx.method}
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-white/50 font-mono mt-0.5">
                    {tx.date} {tx.trxId ? `• ID: ${tx.trxId}` : ''}
                  </div>
                </div>

                <div className="text-right">
                  <div
                    className={`font-mono font-bold text-sm ${
                      tx.type === 'deposit' || tx.type === 'ad_earning' || tx.type === 'referral_bonus'
                        ? 'text-[#2ecc71]'
                        : 'text-rose-400'
                    }`}
                  >
                    {tx.type === 'deposit' || tx.type === 'ad_earning' || tx.type === 'referral_bonus' ? '+' : '-'}
                    ৳{tx.amount.toLocaleString()}
                  </div>
                  <span className="text-[10px] text-emerald-400/80 uppercase">
                    {tx.status}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
