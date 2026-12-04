import React from 'react';

// Official bKash Brand Logo (Genuine Vector SVG inside Crisp White Badge)
export const BkashLogo: React.FC<{ className?: string }> = ({
  className = 'w-24 h-11 px-2.5 py-1.5',
}) => (
  <div
    className={`bg-white rounded-xl border border-pink-100 shadow-md flex items-center justify-center overflow-hidden shrink-0 ${className}`}
  >
    <img
      src="/assets/bkash-logo.svg"
      alt="bKash"
      className="w-full h-full object-contain select-none"
      draggable={false}
    />
  </div>
);

// Official Nagad Brand Logo (Genuine Vector SVG inside Crisp White Badge)
export const NagadLogo: React.FC<{ className?: string }> = ({
  className = 'w-24 h-11 px-2.5 py-1.5',
}) => (
  <div
    className={`bg-white rounded-xl border border-orange-100 shadow-md flex items-center justify-center overflow-hidden shrink-0 ${className}`}
  >
    <img
      src="/assets/nagad-logo.svg"
      alt="Nagad"
      className="w-full h-full object-contain select-none"
      draggable={false}
    />
  </div>
);
