import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false }) => {
  return (
    <div className="flex items-center gap-3 shrink-0">
      <div
        className="w-10 h-10 rounded-xl bg-[#1B3B2B] flex items-center justify-center shadow-xs shrink-0"
        aria-hidden="true"
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Heart silhouette */}
          <path
            d="M12 20.4C12 20.4 4.2 15.2 4.2 9.4C4.2 6.8 6.2 4.8 8.7 4.8C10.2 4.8 11.4 5.6 12 6.7C12.6 5.6 13.8 4.8 15.3 4.8C17.8 4.8 19.8 6.8 19.8 9.4C19.8 15.2 12 20.4 12 20.4Z"
            fill="#8FB397"
            fillOpacity="0.28"
            stroke="#EAF2EC"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          {/* Health cross inside heart */}
          <path
            d="M12 8.7V14.1M9.3 11.4H14.7"
            stroke="#FFFFFF"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="min-w-0">
        <span className="block font-display text-lg font-bold tracking-tight text-[#17281F] leading-tight whitespace-nowrap">
          DailyCare
        </span>
        {!compact && (
          <span className="block text-xs text-[#556B5D] leading-tight whitespace-nowrap mt-0.5">
            Your Daily Health Companion
          </span>
        )}
      </div>
    </div>
  );
};
