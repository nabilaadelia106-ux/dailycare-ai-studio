import React, { useState } from 'react';
import {
  Activity,
  ArrowRight,
  BookOpen,
  Check,
  Droplets,
  HeartPulse,
  Moon,
  Pencil,
  Plus,
} from 'lucide-react';
import type { DailyCareState, NavTab } from '../types/health';
import {
  CONDITION_META,
  buildWeeklyChartSeries,
  calculateDailySummary,
  formatDateIndo,
  formatDuration,
  getGreetingByHour,
} from '../utils/healthLogic';
import { HEALTH_TIPS } from '../data/healthTips';
import { WeeklyHabitChart } from './WeeklyHabitChart';

interface DashboardViewProps {
  state: DailyCareState;
  todayISO: string;
  onNavigate: (tab: NavTab) => void;
  onQuickAddWater: (amountMl: number) => void;
  onUpdateUserName: (newName: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  state,
  todayISO,
  onNavigate,
  onQuickAddWater,
  onUpdateUserName,
}) => {
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(state.userName);

  const summary = calculateDailySummary(state, todayISO);
  const weeklyData = buildWeeklyChartSeries(state, todayISO, 7);
  const greeting = getGreetingByHour(new Date().getHours());
  const todayIndo = formatDateIndo(todayISO);

  // Pick a rotating featured tip based on day of month
  const dayNum = Number(todayISO.split('-')[2] || 1);
  const featuredTip = HEALTH_TIPS[dayNum % HEALTH_TIPS.length];

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameDraft.trim();
    if (cleaned) {
      onUpdateUserName(cleaned);
    }
    setEditingName(false);
  };

  // Ring math
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (summary.overallProgressPercent / 100) * circumference;

  const conditionInfo = summary.latestJournal
    ? CONDITION_META[summary.latestJournal.condition]
    : null;

  return (
    <div className="space-y-6">
      {/* Greeting & Overall Habit Progress Hero Row */}
      <section
        aria-label="Ringkasan sapaan dan progres harian"
        className="bg-white border border-[#DCE5DD] rounded-2xl p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6"
      >
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-[#556B5D] tracking-wide">
            {todayIndo}
          </p>

          {editingName ? (
            <form onSubmit={handleSaveName} className="flex flex-wrap items-center gap-2 pt-1">
              <label htmlFor="dashboard-name-input" className="sr-only">
                Nama panggilan
              </label>
              <input
                id="dashboard-name-input"
                type="text"
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                maxLength={32}
                autoFocus
                className="px-3 py-2 text-base font-medium border border-[#B8CBB9] rounded-xl bg-[#F8FAF8] text-[#17281F] focus:outline-2 focus:outline-[#1B3B2B]"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#1B3B2B] text-white hover:bg-[#274F3B] min-h-[38px]"
              >
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                Simpan
              </button>
              <button
                type="button"
                onClick={() => {
                  setNameDraft(state.userName);
                  setEditingName(false);
                }}
                className="px-3 py-2 text-xs font-medium rounded-xl text-[#4C6354] hover:bg-[#EEF3EE] min-h-[38px]"
              >
                Batal
              </button>
            </form>
          ) : (
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#17281F] tracking-tight text-balance">
                {greeting}, {state.userName}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setNameDraft(state.userName);
                  setEditingName(true);
                }}
                aria-label="Ubah nama sapaan"
                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-[#4A6453] hover:text-[#17281F] hover:bg-[#EDF3EE] rounded-lg transition-colors min-h-[32px]"
              >
                <Pencil className="w-3 h-3" aria-hidden="true" />
                <span>Ubah Nama</span>
              </button>
            </div>
          )}

          <p className="text-sm sm:text-base text-[#4D6455] leading-relaxed">
            Pantau konsumsi air putih, durasi tidur, aktivitas fisik, dan kondisi tubuh Anda hari
            ini untuk menjaga kebugaran secara konsisten.
          </p>
        </div>

        {/* Overall Habit Ring */}
        <div className="flex items-center gap-5 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 lg:border-l border-[#E6EEE7] lg:pl-7">
          <div className="relative w-22 h-22 shrink-0 flex items-center justify-center">
            <svg className="w-22 h-22 -rotate-90" viewBox="0 0 88 88" aria-hidden="true">
              <circle
                cx="44"
                cy="44"
                r={radius}
                fill="none"
                stroke="#E5EDE6"
                strokeWidth="8"
              />
              <circle
                cx="44"
                cy="44"
                r={radius}
                fill="none"
                stroke="#1B3B2B"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-300"
              />
            </svg>
            <span className="absolute font-mono tabular-nums text-base font-bold text-[#17281F]">
              {summary.overallProgressPercent}%
            </span>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#1B3B2B]">
              Progres Kebiasaan Sehat
            </p>
            <p className="text-xs text-[#556B5D] leading-snug max-w-[180px]">
              Air {summary.waterPercent}% · Tidur {summary.sleepPercent}% · Aktivitas{' '}
              {summary.activityPercent}%
            </p>
            <p className="text-xs text-[#556B5D]">
              Jurnal hari ini: {summary.latestJournal ? 'Sudah diisi' : 'Belum diisi'}
            </p>
          </div>
        </div>
      </section>

      {/* 4 Primary Summary Cards */}
      <section aria-label="Ringkasan kesehatan hari ini" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Water Card */}
        <article className="bg-white border border-[#DCE5DD] rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-sm font-medium text-[#4A6253]">Konsumsi Air</span>
              <Droplets className="w-4 h-4 text-[#46684E]" aria-hidden="true" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span
                data-testid="dashboard-water-total"
                className="font-mono tabular-nums text-2xl font-bold text-[#17281F]"
              >
                {summary.waterTotalMl.toLocaleString('id-ID')}
              </span>
              <span className="text-xs text-[#5C7365] font-mono tabular-nums">
                / {summary.waterGoalMl.toLocaleString('id-ID')} ml
              </span>
            </div>
            <div className="mt-3 w-full h-2 bg-[#E8EFE9] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#4B7557] rounded-full transition-all duration-300"
                style={{ width: `${summary.waterPercent}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-[#556B5D] tabular-nums">
              Tercapai {summary.waterPercent}% dari target harian
            </p>
          </div>

          <div className="pt-3 border-t border-[#EDF2EE] flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onQuickAddWater(250)}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#E9F1EA] text-[#1B3B2B] hover:bg-[#DAE7DC] transition-colors min-h-[36px] whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              250 ml
            </button>
            <button
              type="button"
              onClick={() => onNavigate('water')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#37533E] hover:text-[#17281F] min-h-[36px] whitespace-nowrap"
            >
              <span>Kelola</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </article>

        {/* Sleep Card */}
        <article className="bg-white border border-[#DCE5DD] rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-sm font-medium text-[#4A6253]">Durasi Tidur</span>
              <Moon className="w-4 h-4 text-[#46684E]" aria-hidden="true" />
            </div>
            <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
              <span
                data-testid="dashboard-sleep-total"
                className="font-mono tabular-nums text-xl font-bold text-[#17281F] whitespace-nowrap"
              >
                {summary.sleepTotalMinutes > 0
                  ? formatDuration(summary.sleepTotalMinutes)
                  : '0 menit'}
              </span>
              <span className="text-xs text-[#5C7365] font-mono tabular-nums whitespace-nowrap">
                / 8 jam
              </span>
            </div>
            <div className="mt-3 w-full h-2 bg-[#E8EFE9] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#3A6146] rounded-full transition-all duration-300"
                style={{ width: `${summary.sleepPercent}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-[#556B5D] tabular-nums">
              {summary.latestSleepRange
                ? `Jadwal: ${summary.latestSleepRange}`
                : 'Belum ada catatan tidur hari ini'}
            </p>
          </div>

          <div className="pt-3 border-t border-[#EDF2EE] flex items-center justify-between">
            <span className="text-xs text-[#5E7366] tabular-nums">{summary.sleepPercent}% target</span>
            <button
              type="button"
              onClick={() => onNavigate('sleep')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#37533E] hover:text-[#17281F] min-h-[36px] whitespace-nowrap"
            >
              <span>Catat Tidur</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </article>

        {/* Activity Card */}
        <article className="bg-white border border-[#DCE5DD] rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-sm font-medium text-[#4A6253]">Aktivitas Fisik</span>
              <Activity className="w-4 h-4 text-[#46684E]" aria-hidden="true" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span
                data-testid="dashboard-activity-total"
                className="font-mono tabular-nums text-2xl font-bold text-[#17281F]"
              >
                {summary.activityTotalMinutes}
              </span>
              <span className="text-xs text-[#5C7365] font-mono tabular-nums">
                / {summary.activityGoalMinutes} menit
              </span>
            </div>
            <div className="mt-3 w-full h-2 bg-[#E8EFE9] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#5C8364] rounded-full transition-all duration-300"
                style={{ width: `${summary.activityPercent}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-[#556B5D] tabular-nums">
              {summary.activitySessionCount} sesi tercatat hari ini
            </p>
          </div>

          <div className="pt-3 border-t border-[#EDF2EE] flex items-center justify-between">
            <span className="text-xs text-[#5E7366] tabular-nums">
              {summary.activityPercent}% target
            </span>
            <button
              type="button"
              onClick={() => onNavigate('activity')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#37533E] hover:text-[#17281F] min-h-[36px] whitespace-nowrap"
            >
              <span>Catat Aktivitas</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </article>

        {/* Body Condition Card */}
        <article className="bg-white border border-[#DCE5DD] rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-sm font-medium text-[#4A6253]">Kondisi Tubuh</span>
              <HeartPulse className="w-4 h-4 text-[#46684E]" aria-hidden="true" />
            </div>
            <p
              data-testid="dashboard-journal-status"
              className={`font-display text-2xl font-bold ${
                conditionInfo ? conditionInfo.badgeTextClass : 'text-[#556B5D]'
              }`}
            >
              {conditionInfo ? conditionInfo.label : 'Belum Diisi'}
            </p>
            <p className="mt-2 text-xs text-[#556B5D] leading-relaxed line-clamp-2">
              {summary.latestJournal
                ? summary.latestJournal.note || conditionInfo?.description
                : 'Catat bagaimana tubuh Anda terasa hari ini di Jurnal Tubuh.'}
            </p>
          </div>

          <div className="pt-3 border-t border-[#EDF2EE] flex items-center justify-between">
            <span className="text-xs text-[#5E7366] font-mono tabular-nums">
              {summary.latestJournal ? `Pukul ${summary.latestJournal.time}` : 'Jurnal harian'}
            </span>
            <button
              type="button"
              onClick={() => onNavigate('journal')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#37533E] hover:text-[#17281F] min-h-[36px] whitespace-nowrap"
            >
              <span>Isi Jurnal</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </article>
      </section>

      {/* Weekly Chart + Featured Health Tip */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        <div className="lg:col-span-2">
          <WeeklyHabitChart
            data={weeklyData}
            waterGoalMl={state.goals.waterMl}
            sleepGoalHours={Number((state.goals.sleepMinutes / 60).toFixed(1))}
            activityGoalMinutes={state.goals.activityMinutes}
          />
        </div>

        <aside
          aria-labelledby="daily-tip-heading"
          className="bg-white border border-[#DCE5DD] rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-[#556B5D]">
              <span>Tips Hari Ini · {featuredTip.category}</span>
              <BookOpen className="w-4 h-4 text-[#46684E]" aria-hidden="true" />
            </div>
            <h3 id="daily-tip-heading" className="font-display text-lg font-semibold text-[#17281F] leading-snug">
              {featuredTip.title}
            </h3>
            <p className="text-sm text-[#4D6455] leading-relaxed">{featuredTip.summary}</p>
            <p className="text-xs font-medium text-[#2A4C38] pt-1">
              {featuredTip.highlightMetric}
            </p>
          </div>

          <div className="pt-4 border-t border-[#EBF0EB] flex items-center justify-between">
            <span className="text-xs text-[#617668]">{featuredTip.readTime}</span>
            <button
              type="button"
              onClick={() => onNavigate('tips')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#EDF3EE] text-[#1B3B2B] hover:bg-[#DFEAE0] transition-colors min-h-[38px]"
            >
              <span>Baca Semua Tips</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
