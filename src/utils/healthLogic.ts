import type {
  ActivityEntry,
  BodyCondition,
  DailyCareState,
  JournalEntry,
  SleepEntry,
  WaterEntry,
} from '../types/health';

export function pad2(num: number): string {
  return String(num).padStart(2, '0');
}

export function toLocalDateISO(date: Date = new Date()): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function getCurrentTimeHHMM(date: Date = new Date()): string {
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

export function shiftDateISO(baseISO: string, deltaDays: number): string {
  const [y, m, d] = baseISO.split('-').map(Number);
  const dt = new Date(y, m - 1, d + deltaDays);
  return toLocalDateISO(dt);
}

export function formatDateIndo(dateISO: string): string {
  const [y, m, d] = dateISO.split('-').map(Number);
  if (!y || !m || !d) return dateISO;
  const dt = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(dt);
}

export function formatShortDayIndo(dateISO: string): string {
  const [y, m, d] = dateISO.split('-').map(Number);
  if (!y || !m || !d) return dateISO;
  const dt = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'short',
    day: 'numeric',
  }).format(dt);
}

export function getGreetingByHour(hour: number): string {
  if (hour >= 4 && hour < 11) return 'Selamat Pagi';
  if (hour >= 11 && hour < 15) return 'Selamat Siang';
  if (hour >= 15 && hour < 18) return 'Selamat Sore';
  return 'Selamat Malam';
}

/**
 * Calculates sleep duration in minutes between bedTime ("HH:mm") and wakeTime ("HH:mm").
 * Automatically handles crossing midnight (e.g. 22:30 -> 06:00 = 450 minutes).
 * Returns 0 if format is invalid or times are identical.
 */
export function calculateSleepDurationMinutes(bedTime: string, wakeTime: string): number {
  const bedMatch = /^(\d{1,2}):(\d{2})$/.exec(bedTime.trim());
  const wakeMatch = /^(\d{1,2}):(\d{2})$/.exec(wakeTime.trim());
  if (!bedMatch || !wakeMatch) return 0;

  const bedH = Number(bedMatch[1]);
  const bedM = Number(bedMatch[2]);
  const wakeH = Number(wakeMatch[1]);
  const wakeM = Number(wakeMatch[2]);

  if (bedH > 23 || bedM > 59 || wakeH > 23 || wakeM > 59) return 0;

  const bedTotal = bedH * 60 + bedM;
  const wakeTotal = wakeH * 60 + wakeM;

  if (bedTotal === wakeTotal) return 0;
  if (wakeTotal > bedTotal) {
    return wakeTotal - bedTotal;
  }
  return 24 * 60 - bedTotal + wakeTotal;
}

export function isSleepOvernight(bedTime: string, wakeTime: string): boolean {
  const bedMatch = /^(\d{1,2}):(\d{2})$/.exec(bedTime.trim());
  const wakeMatch = /^(\d{1,2}):(\d{2})$/.exec(wakeTime.trim());
  if (!bedMatch || !wakeMatch) return false;

  const bedH = Number(bedMatch[1]);
  const bedM = Number(bedMatch[2]);
  const wakeH = Number(wakeMatch[1]);
  const wakeM = Number(wakeMatch[2]);
  if (bedH > 23 || bedM > 59 || wakeH > 23 || wakeM > 59) return false;

  const bedTotal = bedH * 60 + bedM;
  const wakeTotal = wakeH * 60 + wakeM;
  return wakeTotal < bedTotal;
}

export function formatDuration(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes));
  const hours = Math.floor(safe / 60);
  const mins = safe % 60;
  if (hours === 0) return `${mins} menit`;
  if (mins === 0) return `${hours} jam`;
  return `${hours} jam ${mins} menit`;
}

export function formatSleepDuration(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes));
  const hours = Math.floor(safe / 60);
  const mins = safe % 60;
  return `${hours} jam ${mins} menit`;
}

export function calculateSleepTargetProgress(
  durationMinutes: number,
  targetMinutes: number = 480
): number {
  const safeTarget = Math.max(60, targetMinutes);
  const safeDuration = Math.max(0, durationMinutes);
  return Math.min(100, Math.round((safeDuration / safeTarget) * 100));
}

export function formatDurationCompact(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes));
  const hours = Math.floor(safe / 60);
  const mins = safe % 60;
  if (hours === 0) return `${mins} mnt`;
  if (mins === 0) return `${hours}j`;
  return `${hours}j ${mins}m`;
}

export const CONDITION_META: Record<
  BodyCondition,
  {
    label: string;
    description: string;
    badgeTextClass: string;
    surfaceClass: string;
    score: number;
  }
> = {
  segar: {
    label: 'Segar',
    description: 'Energi optimal, fokus terjaga, tubuh terasa bugar.',
    badgeTextClass: 'text-[#1E5236]',
    surfaceClass: 'bg-[#E5F0E8] border-[#BBD4C1]',
    score: 100,
  },
  cukup_baik: {
    label: 'Cukup Baik',
    description: 'Kondisi stabil dan nyaman untuk beraktivitas.',
    badgeTextClass: 'text-[#355A44]',
    surfaceClass: 'bg-[#EEF4EE] border-[#CEDDCE]',
    score: 80,
  },
  lelah: {
    label: 'Lelah',
    description: 'Energi menurun, butuh hidrasi dan jeda istirahat.',
    badgeTextClass: 'text-[#8A5A1B]',
    surfaceClass: 'bg-[#FAF3E6] border-[#E7D4B1]',
    score: 50,
  },
  kurang_fit: {
    label: 'Kurang Fit',
    description: 'Tubuh kurang nyaman, perbanyak istirahat dan air putih.',
    badgeTextClass: 'text-[#923B32]',
    surfaceClass: 'bg-[#FAECEA] border-[#E5C1BC]',
    score: 30,
  },
};

export interface DailySummary {
  dateISO: string;
  waterTotalMl: number;
  waterGoalMl: number;
  waterPercent: number;
  sleepTotalMinutes: number;
  sleepGoalMinutes: number;
  sleepPercent: number;
  latestSleepRange: string | null;
  activityTotalMinutes: number;
  activityGoalMinutes: number;
  activityPercent: number;
  activitySessionCount: number;
  latestJournal: JournalEntry | null;
  overallProgressPercent: number;
}

export function calculateDailySummary(state: DailyCareState, dateISO: string): DailySummary {
  const waterToday = state.waterEntries.filter((w) => w.date === dateISO);
  const waterTotalMl = waterToday.reduce((sum, item) => sum + item.amountMl, 0);
  const waterGoalMl = Math.max(250, state.goals.waterMl || 2000);
  const waterPercent = Math.min(100, Math.round((waterTotalMl / waterGoalMl) * 100));

  const sleepToday = state.sleepEntries.filter((s) => s.date === dateISO);
  const latestSleep = sleepToday[0] ?? null;
  const sleepTotalMinutes = latestSleep
    ? calculateSleepDurationMinutes(latestSleep.bedTime, latestSleep.wakeTime)
    : 0;
  const sleepGoalMinutes = Math.max(60, state.goals.sleepMinutes || 480);
  const sleepPercent = calculateSleepTargetProgress(sleepTotalMinutes, sleepGoalMinutes);
  const latestSleepRange = latestSleep ? `${latestSleep.bedTime} – ${latestSleep.wakeTime}` : null;

  const activityToday = state.activityEntries.filter((a) => a.date === dateISO);
  const activityTotalMinutes = activityToday.reduce((sum, item) => sum + item.durationMinutes, 0);
  const activityGoalMinutes = Math.max(10, state.goals.activityMinutes || 30);
  const activityPercent = Math.min(100, Math.round((activityTotalMinutes / activityGoalMinutes) * 100));

  const journalsToday = state.journalEntries
    .filter((j) => j.date === dateISO)
    .sort((a, b) => b.time.localeCompare(a.time));
  const latestJournal = journalsToday[0] ?? null;

  // Overall habit progress combines water (30%), sleep (30%), activity (30%), and journal logged (10%)
  const journalComponent = latestJournal ? 100 : 0;
  const overallProgressPercent = Math.round(
    waterPercent * 0.3 + sleepPercent * 0.3 + activityPercent * 0.3 + journalComponent * 0.1
  );

  return {
    dateISO,
    waterTotalMl,
    waterGoalMl,
    waterPercent,
    sleepTotalMinutes,
    sleepGoalMinutes,
    sleepPercent,
    latestSleepRange,
    activityTotalMinutes,
    activityGoalMinutes,
    activityPercent,
    activitySessionCount: activityToday.length,
    latestJournal,
    overallProgressPercent,
  };
}

export interface WeeklyDayPoint {
  dateISO: string;
  label: string;
  waterMl: number;
  sleepHours: number;
  activityMinutes: number;
}

export function buildWeeklyChartSeries(
  state: DailyCareState,
  endDateISO: string,
  days = 7
): WeeklyDayPoint[] {
  const result: WeeklyDayPoint[] = [];
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const dateISO = shiftDateISO(endDateISO, -offset);
    const waterMl = state.waterEntries
      .filter((w) => w.date === dateISO)
      .reduce((acc, w) => acc + w.amountMl, 0);
    const daySleep = state.sleepEntries.find((s) => s.date === dateISO);
    const sleepMins = daySleep
      ? calculateSleepDurationMinutes(daySleep.bedTime, daySleep.wakeTime)
      : 0;
    const activityMinutes = state.activityEntries
      .filter((a) => a.date === dateISO)
      .reduce((acc, a) => acc + a.durationMinutes, 0);

    result.push({
      dateISO,
      label: formatShortDayIndo(dateISO),
      waterMl,
      sleepHours: Number((sleepMins / 60).toFixed(1)),
      activityMinutes,
    });
  }
  return result;
}

export function validateWaterInput(amountMl: number, date: string, time: string): string | null {
  if (!Number.isFinite(amountMl) || amountMl <= 0) {
    return 'Jumlah air putih harus lebih dari 0 ml.';
  }
  if (amountMl > 5000) {
    return 'Masukkan jumlah yang wajar untuk satu kali minum (maks. 5.000 ml).';
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return 'Tanggal tidak valid.';
  }
  if (!/^\d{2}:\d{2}$/.test(time)) {
    return 'Format waktu tidak valid.';
  }
  return null;
}

export function validateSleepInput(
  date: string,
  bedTime: string,
  wakeTime: string
): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return 'Tanggal bangun tidak valid.';
  }
  const duration = calculateSleepDurationMinutes(bedTime, wakeTime);
  if (duration <= 0) {
    return 'Jam tidur dan jam bangun tidak boleh sama.';
  }
  if (duration > 20 * 60) {
    return 'Durasi tidur melebihi 20 jam. Periksa kembali jam tidur dan bangun Anda.';
  }
  return null;
}

export function validateActivityInput(
  entry: Pick<ActivityEntry, 'date' | 'type' | 'customName' | 'durationMinutes'>
): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(entry.date)) {
    return 'Tanggal aktivitas tidak valid.';
  }
  if (entry.type === 'Olahraga Lainnya' && !entry.customName?.trim()) {
    return 'Tuliskan nama olahraga lainnya yang Anda lakukan.';
  }
  if (!Number.isFinite(entry.durationMinutes) || entry.durationMinutes <= 0) {
    return 'Durasi aktivitas harus lebih dari 0 menit.';
  }
  if (entry.durationMinutes > 600) {
    return 'Durasi aktivitas maksimal 600 menit per sesi.';
  }
  return null;
}

export function validateJournalInput(entry: Pick<JournalEntry, 'date' | 'time' | 'condition'>): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(entry.date)) {
    return 'Tanggal jurnal tidak valid.';
  }
  if (!/^\d{2}:\d{2}$/.test(entry.time)) {
    return 'Waktu jurnal tidak valid.';
  }
  if (!CONDITION_META[entry.condition]) {
    return 'Pilih kondisi tubuh terlebih dahulu.';
  }
  return null;
}

export function generateEntryId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function sortWaterEntriesDesc(entries: WaterEntry[]): WaterEntry[] {
  return [...entries].sort((a, b) => `${b.date}T${b.time}`.localeCompare(`${a.date}T${a.time}`));
}

export function sortSleepEntriesDesc(entries: SleepEntry[]): SleepEntry[] {
  return [...entries].sort((a, b) => b.date.localeCompare(a.date));
}

export function sortActivityEntriesDesc(entries: ActivityEntry[]): ActivityEntry[] {
  return [...entries].sort((a, b) => b.date.localeCompare(a.date));
}

export function sortJournalEntriesDesc(entries: JournalEntry[]): JournalEntry[] {
  return [...entries].sort((a, b) => `${b.date}T${b.time}`.localeCompare(`${a.date}T${a.time}`));
}
