import React, { useState, useEffect } from 'react';
import { ArrowRight, Sparkles, TrendingUp, Gift } from 'lucide-react';
import { Language } from '../types';
import { translations } from '../translations';

interface BannerSliderProps {
  lang: Language;
  onExploreVip: () => void;
  onExploreInvest: () => void;
}

export const BannerSlider: React.FC<BannerSliderProps> = ({
  lang,
  onExploreVip,
  onExploreInvest
}) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const t = translations[lang];

  const slides = [
    {
      badge: t.bannerTitle,
      badgeColor: 'text-[#f1c40f]',
      heading: isBengali(lang)
        ? 'A1 থেকে A10 পর্যন্ত আকর্ষণীয় VIP প্যাকেজ! মেয়াদ ৬ মাস।'
        : 'Attractive VIP Packages A1 to A10! 6 Months Validity.',
      cta: isBengali(lang) ? 'প্যাকেজগুলো দেখুন →' : 'Explore Packages →',
      bgGradient: 'from-[#0d3b66] via-[#1a1147] to-[#0a0520]',
      icon: Sparkles,
      action: onExploreVip
    },
    {
      badge: isBengali(lang) ? 'আমাদের ট্রেডিং কার্যক্রম' : 'GLOBAL TRADING OPERATIONS',
      badgeColor: 'text-[#2ecc71]',
      heading: isBengali(lang)
        ? 'আপনাদের সব টাকা আন্তর্জাতিক ট্রেডিংয়ে নিয়োজিত! ২০১৮ সাল থেকে বিশ্বস্ত।'
        : 'Professional Trading Operations Since 2018! Trusted Global Platform.',
      cta: isBengali(lang) ? 'বিস্তারিত জানুন →' : 'Learn More →',
      bgGradient: 'from-[#14422e] via-[#1e134b] to-[#0c0824]',
      icon: TrendingUp,
      action: onExploreInvest
    },
    {
      badge: isBengali(lang) ? 'টিম রেফারাল বোনাস' : 'TEAM REFERRAL REBATE',
      badgeColor: 'text-[#ff78e3]',
      heading: isBengali(lang)
        ? 'বন্ধুদের ইনভাইট করুন এবং ৩ ধাপে ১৪% পর্যন্ত কমিশন উপভোগ করুন!'
        : 'Invite friends and enjoy up to 14% commission across 3 tiers!',
      cta: isBengali(lang) ? 'টিম লিংক শেয়ার করুন →' : 'Share Referral Link →',
      bgGradient: 'from-[#3b1266] via-[#220e4e] to-[#0b0520]',
      icon: Gift,
      action: onExploreVip
    }
  ];

  function isBengali(l: Language) {
    return l === 'bn';
  }

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const slide = slides[currentSlide];
  const IconComponent = slide.icon;

  return (
    <div className="relative mx-4 mb-5 rounded-2xl overflow-hidden border border-white/15 shadow-xl bg-gradient-to-br transition-all duration-700">
      <div className={`p-5 min-h-[155px] flex flex-col justify-between bg-gradient-to-r ${slide.bgGradient} relative`}>
        {/* Subtle decorative glow */}
        <div className="absolute right-0 top-0 w-36 h-36 bg-purple-500/20 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute right-4 bottom-4 opacity-20 pointer-events-none">
          <IconComponent className="w-20 h-20 text-white" />
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-1.5 mb-1.5">
            <span className={`text-[11px] font-bold tracking-wider uppercase ${slide.badgeColor}`}>
              {slide.badge}
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-white leading-snug drop-shadow-sm max-w-[85%]">
            {slide.heading}
          </h3>
        </div>

        <div className="relative z-10 pt-2 flex items-center justify-between">
          <button
            onClick={slide.action}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2ecc71] hover:text-emerald-300 transition group cursor-pointer"
          >
            <span>{slide.cta}</span>
          </button>

          {/* Dots Indicator */}
          <div className="flex gap-1.5 items-center">
            {slides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentSlide(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  currentSlide === idx ? 'w-5 bg-white' : 'w-1.5 bg-white/30'
                }`}
                aria-label={`Slide ${idx + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
