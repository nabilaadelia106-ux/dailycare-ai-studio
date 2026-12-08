import type { DailyCareState } from '../types/health';
import { calculateSleepDurationMinutes, shiftDateISO, toLocalDateISO } from './healthLogic';

export const STORAGE_KEY = 'dailycare_health_state_v1';

export function createSeedData(todayISO: string = toLocalDateISO()): DailyCareState {
  const d1 = shiftDateISO(todayISO, -1);
  const d2 = shiftDateISO(todayISO, -2);
  const d3 = shiftDateISO(todayISO, -3);
  const d4 = shiftDateISO(todayISO, -4);
  const d5 = shiftDateISO(todayISO, -5);
  const d6 = shiftDateISO(todayISO, -6);

  return {
    userName: 'Nabila',
    goals: {
      waterMl: 2000,
      sleepMinutes: 480,
      activityMinutes: 30,
    },
    waterEntries: [
      { id: 'w_seed_1', date: todayISO, time: '07:15', amountMl: 350, note: 'Segelas air hangat bangun tidur' },
      { id: 'w_seed_2', date: todayISO, time: '10:30', amountMl: 500, note: 'Botol minum saat kuliah pagi' },
      { id: 'w_seed_3', date: todayISO, time: '13:45', amountMl: 400, note: 'Setelah makan siang' },
      { id: 'w_seed_4', date: todayISO, time: '16:20', amountMl: 250, note: 'Selingan sore sebelum jalan kaki' },
      { id: 'w_seed_5', date: d1, time: '08:00', amountMl: 500, note: 'Pagi hari' },
      { id: 'w_seed_6', date: d1, time: '13:00', amountMl: 750, note: 'Siang hari' },
      { id: 'w_seed_7', date: d1, time: '19:30', amountMl: 600, note: 'Malam hari' },
      { id: 'w_seed_8', date: d2, time: '09:00', amountMl: 1650, note: 'Total harian' },
      { id: 'w_seed_9', date: d3, time: '12:00', amountMl: 2100, note: 'Terhidrasi penuh' },
      { id: 'w_seed_10', date: d4, time: '14:00', amountMl: 1500, note: 'Sibuk tugas kampus' },
      { id: 'w_seed_11', date: d5, time: '11:30', amountMl: 1900, note: 'Hampir mencapai target' },
      { id: 'w_seed_12', date: d6, time: '10:00', amountMl: 1750, note: 'Minum bertahap' },
    ],
    sleepEntries: [
      {
        id: 's_seed_1',
        date: todayISO,
        bedTime: '22:45',
        wakeTime: '06:15',
        durationMinutes: calculateSleepDurationMinutes('22:45', '06:15'),
        note: 'Tidur nyenyak tanpa terbangun tengah malam.',
      },
      {
        id: 's_seed_2',
        date: d1,
        bedTime: '23:15',
        wakeTime: '06:30',
        durationMinutes: calculateSleepDurationMinutes('23:15', '06:30'),
        note: 'Agak larut karena menyelesaikan catatan kuliah.',
      },
      {
        id: 's_seed_3',
        date: d2,
        bedTime: '22:30',
        wakeTime: '06:00',
        durationMinutes: calculateSleepDurationMinutes('22:30', '06:00'),
        note: 'Bangun terasa segar.',
      },
      {
        id: 's_seed_4',
        date: d3,
        bedTime: '23:45',
        wakeTime: '06:15',
        durationMinutes: calculateSleepDurationMinutes('23:45', '06:15'),
        note: 'Sedikit kurang tidur, perlu tidur lebih awal.',
      },
      {
        id: 's_seed_5',
        date: d4,
        bedTime: '22:15',
        wakeTime: '06:15',
        durationMinutes: calculateSleepDurationMinutes('22:15', '06:15'),
        note: 'Cukup 8 jam penuh.',
      },
      {
        id: 's_seed_6',
        date: d5,
        bedTime: '23:00',
        wakeTime: '06:20',
        durationMinutes: calculateSleepDurationMinutes('23:00', '06:20'),
        note: 'Kualitas tidur stabil.',
      },
      {
        id: 's_seed_7',
        date: d6,
        bedTime: '22:50',
        wakeTime: '06:35',
        durationMinutes: calculateSleepDurationMinutes('22:50', '06:35'),
        note: 'Istirahat akhir pekan yang nyaman.',
      },
    ],
    activityEntries: [
      {
        id: 'a_seed_1',
        date: todayISO,
        type: 'Berjalan Kaki',
        durationMinutes: 25,
        intensity: 'Ringan',
        note: 'Jalan santai keliling taman kampus sore hari.',
      },
      {
        id: 'a_seed_2',
        date: d1,
        type: 'Berlari',
        durationMinutes: 35,
        intensity: 'Sedang',
        note: 'Jogging pagi 4 km dengan ritme stabil.',
      },
      {
        id: 'a_seed_3',
        date: d2,
        type: 'Senam / Yoga',
        durationMinutes: 30,
        intensity: 'Ringan',
        note: 'Peregangan bahu dan punggung setelah duduk lama.',
      },
      {
        id: 'a_seed_4',
        date: d3,
        type: 'Bersepeda',
        durationMinutes: 40,
        intensity: 'Sedang',
        note: 'Bersepeda santai di jalur hijau.',
      },
      {
        id: 'a_seed_5',
        date: d4,
        type: 'Berjalan Kaki',
        durationMinutes: 20,
        intensity: 'Ringan',
        note: 'Jalan kaki pulang dari perpustakaan.',
      },
      {
        id: 'a_seed_6',
        date: d5,
        type: 'Berlari',
        durationMinutes: 30,
        intensity: 'Sedang',
        note: 'Lari pagi ringan.',
      },
      {
        id: 'a_seed_7',
        date: d6,
        type: 'Berenang',
        durationMinutes: 45,
        intensity: 'Berat',
        note: 'Latihan renang gaya bebas di kolam umum.',
      },
    ],
    journalEntries: [
      {
        id: 'j_seed_1',
        date: todayISO,
        time: '08:30',
        condition: 'segar',
        note: 'Bangun tepat waktu, tidur 7,5 jam terasa sangat membantu fokus pagi ini.',
      },
      {
        id: 'j_seed_2',
        date: d1,
        time: '20:15',
        condition: 'cukup_baik',
        note: 'Aktivitas padat seharian, tapi tetap bertenaga setelah jogging pagi.',
      },
      {
        id: 'j_seed_3',
        date: d3,
        time: '16:40',
        condition: 'lelah',
        note: 'Pundak agak tegang karena menatap layar laptop terlalu lama. Perlu peregangan.',
      },
    ],
    savedTipIds: ['tip_water_1', 'tip_sleep_1'],
  };
}

export function loadDailyCareState(): DailyCareState {
  if (typeof window === 'undefined') {
    return createSeedData();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedData();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as Partial<DailyCareState>;
    const fallback = createSeedData();
    return {
      userName: typeof parsed.userName === 'string' && parsed.userName.trim() ? parsed.userName : fallback.userName,
      goals: {
        waterMl: parsed.goals?.waterMl ?? fallback.goals.waterMl,
        sleepMinutes: parsed.goals?.sleepMinutes ?? fallback.goals.sleepMinutes,
        activityMinutes: parsed.goals?.activityMinutes ?? fallback.goals.activityMinutes,
      },
      waterEntries: Array.isArray(parsed.waterEntries) ? parsed.waterEntries : fallback.waterEntries,
      sleepEntries: Array.isArray(parsed.sleepEntries) ? parsed.sleepEntries : fallback.sleepEntries,
      activityEntries: Array.isArray(parsed.activityEntries) ? parsed.activityEntries : fallback.activityEntries,
      journalEntries: Array.isArray(parsed.journalEntries) ? parsed.journalEntries : fallback.journalEntries,
      savedTipIds: Array.isArray(parsed.savedTipIds) ? parsed.savedTipIds : fallback.savedTipIds,
    };
  } catch {
    return createSeedData();
  }
}

export function saveDailyCareState(state: DailyCareState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues gracefully
  }
}
