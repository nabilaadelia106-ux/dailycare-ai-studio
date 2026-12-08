export type NavTab =
  | 'dashboard'
  | 'water'
  | 'sleep'
  | 'activity'
  | 'journal'
  | 'tips';

export type BodyCondition = 'segar' | 'cukup_baik' | 'lelah' | 'kurang_fit';

export type ActivityType =
  | 'Berjalan Kaki'
  | 'Berlari'
  | 'Bersepeda'
  | 'Senam / Yoga'
  | 'Berenang'
  | 'Olahraga Lainnya';

export type ActivityIntensity = 'Ringan' | 'Sedang' | 'Berat';

export interface WaterEntry {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  amountMl: number;
  note: string;
}

export interface SleepEntry {
  id: string;
  date: string; // YYYY-MM-DD (wake-up date)
  bedTime: string; // HH:mm
  wakeTime: string; // HH:mm
  durationMinutes: number;
  note: string;
}

export interface ActivityEntry {
  id: string;
  date: string; // YYYY-MM-DD
  type: ActivityType;
  customName?: string;
  durationMinutes: number;
  intensity: ActivityIntensity;
  note: string;
}

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  condition: BodyCondition;
  note: string;
}

export interface DailyGoals {
  waterMl: number;
  sleepMinutes: number;
  activityMinutes: number;
}

export interface DailyCareState {
  userName: string;
  goals: DailyGoals;
  waterEntries: WaterEntry[];
  sleepEntries: SleepEntry[];
  activityEntries: ActivityEntry[];
  journalEntries: JournalEntry[];
  savedTipIds: string[];
}

export interface ToastMessage {
  id: string;
  text: string;
  variant: 'success' | 'info' | 'error';
}
