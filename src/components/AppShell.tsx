import React from 'react';
import {
  LayoutDashboard,
  Droplets,
  Moon,
  Activity,
  HeartPulse,
  BookOpen,
} from 'lucide-react';
import type { NavTab } from '../types/health';
import { BrandLogo } from './BrandLogo';

interface AppShellProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  overallProgress: number;
  todayFormatted: string;
  children: React.ReactNode;
}

export const NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  mobileLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'Dashboard', mobileLabel: 'Beranda', icon: LayoutDashboard },
  { id: 'water', label: 'Air Minum', mobileLabel: 'Air', icon: Droplets },
  { id: 'sleep', label: 'Tidur', mobileLabel: 'Tidur', icon: Moon },
  { id: 'activity', label: 'Aktivitas', mobileLabel: 'Aktivitas', icon: Activity },
  { id: 'journal', label: 'Jurnal Tubuh', mobileLabel: 'Jurnal', icon: HeartPulse },
  { id: 'tips', label: 'Tips Kesehatan', mobileLabel: 'Tips', icon: BookOpen },
];

export const AppShell: React.FC<AppShellProps> = ({
  activeTab,
  onSelectTab,
  overallProgress,
  todayFormatted,
  children,
}) => {
  const currentNav = NAV_ITEMS.find((n) => n.id === activeTab) ?? NAV_ITEMS[0];

  return (
    <div className="min-h-screen bg-[#F6F8F6] text-[#17281F] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-[#DCE5DD] z-30">
        <div className="px-5 py-5 border-b border-[#EBF0EB]">
          <BrandLogo />
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Menu utama">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap min-h-[44px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B2B] ${
                  isActive
                    ? 'bg-[#1B3B2B] text-white'
                    : 'text-[#42594B] hover:bg-[#EDF3EE] hover:text-[#17281F]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#EBF0EB] space-y-3">
          <div className="bg-[#F4F7F4] border border-[#DCE5DD] rounded-xl p-3.5">
            <div className="flex items-center justify-between text-xs text-[#4C6354] mb-1.5">
              <span>Progres Harian</span>
              <span className="font-mono tabular-nums font-semibold text-[#1B3B2B]">
                {overallProgress}%
              </span>
            </div>
            <div className="w-full h-2 bg-[#DCE5DD] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#46684E] rounded-full transition-all duration-300"
                style={{ width: `${overallProgress}%` }}
              />
            </div>
          </div>
          <p className="text-[11px] leading-relaxed text-[#64786B]">
            DailyCare adalah pencatat kebiasaan harian, bukan alat diagnosis medis.
          </p>
        </div>
      </aside>

      {/* Mobile Compact Header (<= 52px to respect 15% mobile sticky cap) */}
      <header className="lg:hidden sticky top-0 z-30 h-[52px] bg-white/95 backdrop-blur-md border-b border-[#DCE5DD] px-4 flex items-center justify-between">
        <BrandLogo compact />
        <span className="text-xs font-medium text-[#4A6253] truncate max-w-[160px]">
          {currentNav.label}
        </span>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Desktop Context Top Bar */}
        <header className="hidden lg:flex items-center justify-between gap-8 bg-white/80 backdrop-blur-sm border-b border-[#DCE5DD] px-8 py-4 sticky top-0 z-20">
          <div className="min-w-0">
            <h1 className="font-display text-xl font-semibold text-[#17281F] truncate">
              {currentNav.label}
            </h1>
          </div>
          <div className="flex items-center gap-6 shrink-0">
            <span className="text-sm text-[#556B5D] whitespace-nowrap">{todayFormatted}</span>
            <button
              type="button"
              onClick={() => onSelectTab('water')}
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#1B3B2B] text-white hover:bg-[#26503B] transition-colors whitespace-nowrap shrink-0 min-h-[38px]"
            >
              Catat Minum
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10">
          {children}

          {/* Persistent Medical Boundary Footer */}
          <footer className="mt-10 pt-5 border-t border-[#DCE5DD] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-[#5E7366]">
            <p>
              DailyCare merupakan aplikasi pemantauan kebiasaan kesehatan harian, bukan aplikasi
              diagnosis penyakit dan bukan pengganti konsultasi tenaga medis.
            </p>
            <span className="whitespace-nowrap shrink-0 font-medium text-[#445C4D]">
              DailyCare · Your Daily Health Companion
            </span>
          </footer>
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar (60px height, 52+60 = 112px / 844px = 13.2% <= 15% cap) */}
      <nav
        aria-label="Navigasi bawah"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-[60px] bg-white/95 backdrop-blur-md border-t border-[#DCE5DD] grid grid-cols-6 items-center px-1"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center min-h-[46px] rounded-lg transition-colors px-1 ${
                isActive ? 'text-[#1B3B2B] font-semibold' : 'text-[#5C7264] hover:text-[#17281F]'
              }`}
            >
              <Icon className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
              <span className="text-[10px] leading-tight mt-1 truncate max-w-full">
                {item.mobileLabel}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
