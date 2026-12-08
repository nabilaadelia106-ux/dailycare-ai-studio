import React, { useState } from 'react';
import type { WeeklyDayPoint } from '../utils/healthLogic';

type ChartMetric = 'water' | 'sleep' | 'activity';

interface WeeklyHabitChartProps {
  data: WeeklyDayPoint[];
  waterGoalMl: number;
  sleepGoalHours: number;
  activityGoalMinutes: number;
}

export const WeeklyHabitChart: React.FC<WeeklyHabitChartProps> = ({
  data,
  waterGoalMl,
  sleepGoalHours,
  activityGoalMinutes,
}) => {
  const [metric, setMetric] = useState<ChartMetric>('water');
  const [activeIndex, setActiveIndex] = useState<number>(data.length - 1);

  const metricConfig: Record<
    ChartMetric,
    {
      label: string;
      unit: string;
      target: number;
      getValue: (d: WeeklyDayPoint) => number;
      formatValue: (v: number) => string;
      barColor: string;
      barHighlight: string;
    }
  > = {
    water: {
      label: 'Air Minum',
      unit: 'ml',
      target: waterGoalMl,
      getValue: (d) => d.waterMl,
      formatValue: (v) => `${v.toLocaleString('id-ID')} ml`,
      barColor: '#8FB096',
      barHighlight: '#1B3B2B',
    },
    sleep: {
      label: 'Durasi Tidur',
      unit: 'jam',
      target: sleepGoalHours,
      getValue: (d) => d.sleepHours,
      formatValue: (v) => `${v.toFixed(1).replace('.', ',')} jam`,
      barColor: '#7FA286',
      barHighlight: '#1B3B2B',
    },
    activity: {
      label: 'Aktivitas Fisik',
      unit: 'menit',
      target: activityGoalMinutes,
      getValue: (d) => d.activityMinutes,
      formatValue: (v) => `${v} mnt`,
      barColor: '#6D9376',
      barHighlight: '#1B3B2B',
    },
  };

  const cfg = metricConfig[metric];
  const values = data.map(cfg.getValue);
  const maxVal = Math.max(cfg.target * 1.15, ...values, 1);
  const selectedDay = data[activeIndex] ?? data[data.length - 1];
  const selectedValue = selectedDay ? cfg.getValue(selectedDay) : 0;

  return (
    <section
      aria-labelledby="weekly-chart-heading"
      className="bg-white border border-[#DCE5DD] rounded-2xl p-5 sm:p-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h2 id="weekly-chart-heading" className="font-display text-lg font-semibold text-[#17281F]">
            Grafik Kebiasaan 7 Hari Terakhir
          </h2>
          <p className="text-sm text-[#556B5D] mt-0.5">
            {selectedDay ? (
              <>
                {selectedDay.label} ·{' '}
                <span className="font-mono tabular-nums font-medium text-[#1B3B2B]">
                  {cfg.formatValue(selectedValue)}
                </span>{' '}
                <span className="text-[#6E8275]">
                  (Target: {cfg.formatValue(cfg.target)})
                </span>
              </>
            ) : (
              'Ringkasan tren mingguan'
            )}
          </p>
        </div>

        <div
          className="inline-flex items-center p-1 bg-[#F1F5F1] border border-[#DCE5DD] rounded-xl self-start sm:self-auto"
          role="tablist"
          aria-label="Pilih metrik grafik mingguan"
        >
          {(['water', 'sleep', 'activity'] as ChartMetric[]).map((key) => {
            const isActive = metric === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setMetric(key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[36px] ${
                  isActive
                    ? 'bg-[#1B3B2B] text-white shadow-xs'
                    : 'text-[#4C6354] hover:text-[#17281F]'
                }`}
              >
                {metricConfig[key].label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Simple clean responsive bar chart */}
      <div className="relative pt-2">
        <div className="flex items-center justify-end gap-2 text-[11px] text-[#4D6C57] mb-2">
          <span className="inline-block w-4 border-t border-dashed border-[#6E9177]" aria-hidden="true" />
          <span className="font-mono tabular-nums">Target: {cfg.formatValue(cfg.target)}</span>
        </div>

        <div className="relative h-48 flex items-end gap-2 sm:gap-4 border-b border-[#E3EBE4] pb-2">
          {/* Target reference line */}
          <div
            className="absolute left-0 right-0 border-t border-dashed border-[#9BB5A1] pointer-events-none z-0"
            style={{
              bottom: `${Math.min(92, (cfg.target / maxVal) * 100)}%`,
            }}
          />

          {data.map((point, idx) => {
            const val = cfg.getValue(point);
            const heightPct = Math.max(4, Math.min(92, (val / maxVal) * 100));
            const isSelected = idx === activeIndex;
            const metTarget = val >= cfg.target;

            return (
              <button
                key={point.dateISO}
                type="button"
                onClick={() => setActiveIndex(idx)}
                onMouseEnter={() => setActiveIndex(idx)}
                aria-label={`${point.label}: ${cfg.formatValue(val)}`}
                className="relative z-10 flex-1 h-full flex flex-col justify-end items-center group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B2B] rounded-lg"
              >
                <span className="relative z-20 text-[11px] font-mono tabular-nums text-[#41594A] bg-white/90 px-1 rounded mb-1 opacity-95 group-hover:opacity-100">
                  {metric === 'sleep' ? val.toFixed(1).replace('.', ',') : val}
                </span>
                <div
                  className="w-full max-w-[44px] rounded-t-lg transition-all duration-200"
                  style={{
                    height: `${heightPct}%`,
                    backgroundColor: isSelected
                      ? cfg.barHighlight
                      : metTarget
                        ? '#4B7457'
                        : cfg.barColor,
                  }}
                />
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 sm:gap-4 mt-2.5">
          {data.map((point, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <div key={point.dateISO} className="flex-1 text-center">
                <span
                  className={`text-xs whitespace-nowrap ${
                    isSelected ? 'font-semibold text-[#17281F]' : 'text-[#617668]'
                  }`}
                >
                  {point.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
