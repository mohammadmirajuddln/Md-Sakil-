import React from 'react';
import { Bell } from 'lucide-react';

interface NoticeBarProps {
  notice: string;
}

export const NoticeBar: React.FC<NoticeBarProps> = ({ notice }) => {
  return (
    <div className="mx-4 mb-4 bg-black/35 backdrop-blur-md px-3.5 py-2.5 rounded-full flex items-center gap-2.5 border border-white/10 shadow-sm overflow-hidden">
      <div className="w-6 h-6 rounded-full bg-amber-500/20 flex items-center justify-center shrink-0">
        <Bell className="w-3.5 h-3.5 text-[#f1c40f] animate-pulse" />
      </div>
      <div className="relative overflow-hidden w-full h-5 flex items-center">
        <div className="animate-marquee text-xs font-medium text-white/90 cursor-default">
          {notice} &nbsp;&nbsp;&bull;&nbsp;&nbsp; {notice}
        </div>
      </div>
    </div>
  );
};
