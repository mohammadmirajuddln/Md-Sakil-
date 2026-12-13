import React, { useState } from 'react';
import { X, Send, MessageCircle, ChevronDown, ChevronUp, ShieldCheck, Clock, HelpCircle } from 'lucide-react';
import { Language } from '../types';
import { translations } from '../translations';

interface HelpModalProps {
  isOpen: boolean;
  lang: Language;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({
  isOpen,
  lang,
  onClose
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const t = translations[lang];

  if (!isOpen) return null;

  const faqs = lang === 'bn' ? [
    {
      q: 'টাস্ক রিসেট কখন হয়?',
      a: 'প্রতিদিন বাংলাদেশ সময় রাত ১২:০০ টায় (০০:০০) টাস্ক ও দৈনিক বিজ্ঞাপন রিসেট হয়। তখন আপনি নতুন দিনের বিজ্ঞাপন দেখে আয় করতে পারবেন।'
    },
    {
      q: 'ডিপোজিট কতক্ষণে জমা হয়?',
      a: 'বিকাশ বা নগদ সিলেক্ট করে পেমেন্ট পেজে গিয়ে পেমেন্ট সম্পন্ন করার সাথে সাথেই স্বয়ংক্রিয়ভাবে আপনার একাউন্ট ব্যালেন্সে টাকা যোগ হয়ে যায়।'
    },
    {
      q: 'উইথড্র করার নিয়ম ও চার্জ কী?',
      a: 'নিয়মিত ৩৫০ থেকে ১,১০,০০০ টাকার স্ল্যাবসমূহ প্রতি মঙ্গলবার সম্পূর্ণ অটোমেটিক পদ্ধতিতে পাঠানো হয়। টাকা উত্তোলনের ক্ষেত্রে কোনো রকম ভ্যাট বা চার্জ নেওয়া হয় না।'
    },
    {
      q: 'রেফারাল কমিশন কীভাবে পাওয়া যায়?',
      a: 'আপনার রেফার লিংকে কেউ অ্যাকাউন্ট খুলে ভিআইপি প্যাকেজ কিনলে অথবা ইনভেস্ট করলে আপনি ১ম লেভেলে ১০%, ২য় লেভেলে ৩% এবং ৩য় লেভেলে ১% নগদ কমিশন পাবেন।'
    }
  ] : [
    {
      q: 'When do daily tasks reset?',
      a: 'Daily tasks and video ads reset every night at 12:00 AM Bangladesh Standard Time (UTC+6). You can complete fresh tasks daily.'
    },
    {
      q: 'How fast is deposit approved?',
      a: 'After selecting bKash or Nagad and completing checkout on the payment page, funds are credited automatically to your balance.'
    },
    {
      q: 'What are the withdrawal rules and fees?',
      a: 'Approved tiers (৳350–৳110,000) are processed automatically every Tuesday with zero VAT or extra fees.'
    },
    {
      q: 'How does team referral commission work?',
      a: 'Earn multi-tier bonuses when your invited team members join and invest: 10% on Level 1, 3% on Level 2, and 1% on Level 3.'
    }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div
        className="relative w-full max-w-sm rounded-3xl p-5 border border-white/20 shadow-2xl max-h-[90vh] overflow-y-auto"
        style={{ background: 'linear-gradient(145deg, #260d4b, #190933)' }}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white/50 hover:text-white p-1 rounded-full transition"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-center text-lg font-bold text-[#b19ffb] tracking-wide mb-1">
          {t.helpCenter}
        </h3>
        <p className="text-center text-xs text-white/60 mb-4">
          ad Bank 24/7 Official Support Channels
        </p>

        {/* SUPPORT BUTTONS */}
        <div className="space-y-2 mb-5">
          <a
            href="https://t.me"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between p-3 rounded-2xl bg-[#0088cc]/20 border border-[#0088cc]/40 hover:bg-[#0088cc]/30 transition group text-xs"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#0088cc] flex items-center justify-center text-white">
                <Send className="w-4 h-4 ml-0.5" />
              </div>
              <div className="text-left">
                <div className="font-bold text-white">{t.customerSupportTelegram}</div>
                <span className="text-[10px] text-[#0088cc] font-mono">@adBank_Official</span>
              </div>
            </div>
            <span className="text-[11px] text-white/70 font-semibold group-hover:translate-x-0.5 transition">
              Join &rarr;
            </span>
          </a>

          <a
            href="https://wa.me/8801866906599"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between p-3 rounded-2xl bg-[#25D366]/20 border border-[#25D366]/40 hover:bg-[#25D366]/30 transition group text-xs"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#25D366] flex items-center justify-center text-white">
                <MessageCircle className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="font-bold text-white">{t.customerSupportWhatsapp}</div>
                <span className="text-[10px] text-[#25D366] font-mono">+880 1866-906599</span>
              </div>
            </div>
            <span className="text-[11px] text-white/70 font-semibold group-hover:translate-x-0.5 transition">
              Chat &rarr;
            </span>
          </a>
        </div>

        {/* FAQS */}
        <div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-white mb-2.5 uppercase tracking-wider">
            <HelpCircle className="w-4 h-4 text-purple-300" />
            <span>{t.faqTitle}</span>
          </div>

          <div className="space-y-2">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="rounded-xl border border-white/10 bg-black/25 overflow-hidden text-xs"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full p-3 text-left font-semibold text-white/90 flex items-center justify-between hover:bg-white/5 transition"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-purple-300 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-white/40 shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-3 pb-3 text-white/70 leading-relaxed text-[11px] border-t border-white/5 pt-2">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
