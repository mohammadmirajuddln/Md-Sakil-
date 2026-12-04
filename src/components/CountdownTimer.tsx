import React, { useState, useEffect } from 'react';
import { Timer, Clock } from 'lucide-react';
import { Language } from '../types';
import { translations } from '../translations';

interface CountdownTimerProps {
  lang: Language;
}

export const CountdownTimer: React.FC<CountdownTimerProps> = ({ lang }) => {
  const [timeLeft, setTimeLeft] = useState('23:59:59');
  const t = translations[lang];

  useEffect(() => {
    function calculateTime() {
      // Calculate remaining time until next midnight in Bangladesh (UTC+6)
      const now = new Date();
      // Bangladesh is UTC + 6 hours
      const utc = now.getTime() + now.getTimezoneOffset() * 60000;
      const bdtTime = new Date(utc + 3600000 * 6);

      const midnightBdt = new Date(bdtTime);
      midnightBdt.setHours(24, 0, 0, 0);

      const diffMs = midnightBdt.getTime() - bdtTime.getTime();
      const totalSecs = Math.max(0, Math.floor(diffMs / 1000));

      const hours = Math.floor(totalSecs / 3600);
      const minutes = Math.floor((totalSecs % 3600) / 60);
      const seconds = totalSecs % 60;

      const pad = (n: number) => String(n).padStart(2, '0');
      setTimeLeft(`${pad(hours)}:${pad(minutes)}:${pad(seconds)}`);
    }

    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="mx-4 mb-5 bg-white/5 backdrop-blur-md p-4 rounded-2xl text-center border border-white/10 shadow-lg relative overflow-hidden group">
      <div className="absolute top-2 right-3 text-purple-400/20 group-hover:text-purple-400/30 transition">
        <Clock className="w-8 h-8" />
      </div>

      <div className="flex items-center justify-center gap-2 mb-1 text-purple-300/80 text-xs font-semibold uppercase tracking-wider">
        <Timer className="w-3.5 h-3.5 text-amber-400 animate-spin-slow" />
        <span>Bangladesh Time (UTC+6)</span>
      </div>

      <div className="text-3xl sm:text-4xl font-extrabold tracking-widest font-mono text-white drop-shadow-[0_2px_10px_rgba(255,255,255,0.2)]">
        {timeLeft}
      </div>

      <div className="text-xs text-white/60 mt-1 font-medium">
        {t.taskCountdownTitle}
      </div>
    </div>
  );
};
