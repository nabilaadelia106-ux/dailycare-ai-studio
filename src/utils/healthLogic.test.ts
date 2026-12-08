import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWeeklyChartSeries,
  calculateDailySummary,
  calculateSleepDurationMinutes,
  calculateSleepTargetProgress,
  formatDuration,
  formatSleepDuration,
  getGreetingByHour,
  isSleepOvernight,
  validateActivityInput,
  validateSleepInput,
  validateWaterInput,
} from './healthLogic';
import { createSeedData } from './storage';

test('calculateSleepDurationMinutes handles same-day and midnight crossing examples', () => {
  // User-specified verification cases
  assert.equal(calculateSleepDurationMinutes('23:50', '08:30'), 520);
  assert.equal(formatDuration(520), '8 jam 40 menit');

  assert.equal(calculateSleepDurationMinutes('22:00', '06:00'), 480);
  assert.equal(formatDuration(480), '8 jam');

  assert.equal(calculateSleepDurationMinutes('23:00', '07:30'), 510);
  assert.equal(formatDuration(510), '8 jam 30 menit');

  // Additional cases
  assert.equal(calculateSleepDurationMinutes('22:30', '06:00'), 450);
  assert.equal(calculateSleepDurationMinutes('23:45', '06:15'), 390);
  assert.equal(calculateSleepDurationMinutes('23:59', '00:01'), 2);
  assert.equal(calculateSleepDurationMinutes('01:00', '07:30'), 390);
  assert.equal(calculateSleepDurationMinutes('14:00', '15:30'), 90);
  assert.equal(calculateSleepDurationMinutes('22:00', '22:00'), 0);
  assert.equal(calculateSleepDurationMinutes('invalid', '06:00'), 0);
});

test('isSleepOvernight detects when wakeTime is smaller than bedTime', () => {
  assert.equal(isSleepOvernight('23:50', '08:30'), true);
  assert.equal(isSleepOvernight('22:00', '06:00'), true);
  assert.equal(isSleepOvernight('23:00', '07:30'), true);
  assert.equal(isSleepOvernight('23:55', '00:10'), true);
  assert.equal(isSleepOvernight('01:00', '08:00'), false);
  assert.equal(isSleepOvernight('13:00', '14:30'), false);
});

test('formatDuration and formatSleepDuration produce readable Indonesian jam & menit', () => {
  assert.equal(formatDuration(520), '8 jam 40 menit');
  assert.equal(formatDuration(480), '8 jam');
  assert.equal(formatDuration(510), '8 jam 30 menit');
  assert.equal(formatDuration(35), '35 menit');

  assert.equal(formatSleepDuration(450), '7 jam 30 menit');
  assert.equal(formatSleepDuration(480), '8 jam 0 menit');
  assert.equal(formatSleepDuration(45), '0 jam 45 menit');
});

test('calculateSleepTargetProgress caps progress at 100% for 8-hour target', () => {
  assert.equal(calculateSleepTargetProgress(0, 480), 0);
  assert.equal(calculateSleepTargetProgress(240, 480), 50);
  assert.equal(calculateSleepTargetProgress(450, 480), 94);
  assert.equal(calculateSleepTargetProgress(480, 480), 100);
  assert.equal(calculateSleepTargetProgress(510, 480), 100);
  assert.equal(calculateSleepTargetProgress(520, 480), 100);
});

test('calculateDailySummary uses latest today sleep entry without summing previous entry', () => {
  const today = '2026-12-07';
  const seed = createSeedData(today);
  const updated = {
    ...seed,
    sleepEntries: [
      {
        id: 's_new',
        date: today,
        bedTime: '23:50',
        wakeTime: '08:30',
        durationMinutes: 520,
        note: 'Tidur cukup',
      },
      ...seed.sleepEntries,
    ],
  };
  const summary = calculateDailySummary(updated, today);
  assert.equal(summary.sleepTotalMinutes, 520);
  assert.equal(summary.sleepPercent, 100);
  assert.equal(summary.latestSleepRange, '23:50 – 08:30');
});

test('getGreetingByHour returns appropriate Indonesian greeting', () => {
  assert.equal(getGreetingByHour(7), 'Selamat Pagi');
  assert.equal(getGreetingByHour(12), 'Selamat Siang');
  assert.equal(getGreetingByHour(16), 'Selamat Sore');
  assert.equal(getGreetingByHour(21), 'Selamat Malam');
  assert.equal(getGreetingByHour(2), 'Selamat Malam');
});

test('calculateDailySummary aggregates today seed entries accurately', () => {
  const today = '2026-12-07';
  const seed = createSeedData(today);
  const summary = calculateDailySummary(seed, today);

  assert.equal(summary.waterTotalMl, 1500);
  assert.equal(summary.waterPercent, 75);
  assert.equal(summary.sleepTotalMinutes, 450);
  assert.equal(summary.activityTotalMinutes, 25);
  assert.equal(summary.latestJournal?.condition, 'segar');
  assert.ok(summary.overallProgressPercent > 0 && summary.overallProgressPercent <= 100);
});

test('buildWeeklyChartSeries returns 7 chronological days ending on target date', () => {
  const today = '2026-12-07';
  const seed = createSeedData(today);
  const series = buildWeeklyChartSeries(seed, today, 7);

  assert.equal(series.length, 7);
  assert.equal(series[0].dateISO, '2026-12-01');
  assert.equal(series[6].dateISO, '2026-12-07');
  assert.equal(series[6].waterMl, 1500);
  assert.equal(series[6].sleepHours, 7.5);
  assert.equal(series[6].activityMinutes, 25);
});

test('input validators reject invalid values and accept valid values', () => {
  assert.ok(validateWaterInput(0, '2026-12-07', '09:00') !== null);
  assert.equal(validateWaterInput(250, '2026-12-07', '09:00'), null);

  assert.ok(validateSleepInput('2026-12-07', '22:00', '22:00') !== null);
  assert.equal(validateSleepInput('2026-12-07', '22:30', '06:00'), null);

  assert.ok(
    validateActivityInput({
      date: '2026-12-07',
      type: 'Olahraga Lainnya',
      customName: '',
      durationMinutes: 30,
    }) !== null
  );
  assert.equal(
    validateActivityInput({
      date: '2026-12-07',
      type: 'Berjalan Kaki',
      durationMinutes: 30,
    }),
    null
  );
});
