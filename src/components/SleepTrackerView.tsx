import React, { useState } from 'react';
import { CheckCircle2, Clock, Moon, Pencil, Trash2 } from 'lucide-react';
import type { SleepEntry } from '../types/health';
import {
  calculateSleepDurationMinutes,
  calculateSleepTargetProgress,
  formatDateIndo,
  formatDuration,
  isSleepOvernight,
  sortSleepEntriesDesc,
  validateSleepInput,
} from '../utils/healthLogic';

interface SleepTrackerViewProps {
  entries: SleepEntry[];
  todayISO: string;
  goalMinutes: number;
  onAddEntry: (entry: Omit<SleepEntry, 'id'>) => void;
  onUpdateEntry: (entry: SleepEntry) => void;
  onDeleteEntry: (id: string) => void;
}

export const SleepTrackerView: React.FC<SleepTrackerViewProps> = ({
  entries,
  todayISO,
  goalMinutes,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
}) => {
  const [dateInput, setDateInput] = useState(todayISO);
  const [bedTimeInput, setBedTimeInput] = useState('22:30');
  const [wakeTimeInput, setWakeTimeInput] = useState('06:00');
  const [noteInput, setNoteInput] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const sortedEntries = sortSleepEntriesDesc(entries);
  const previewMinutes = calculateSleepDurationMinutes(bedTimeInput, wakeTimeInput);
  const previewOvernight = isSleepOvernight(bedTimeInput, wakeTimeInput);
  const previewTargetPercent = calculateSleepTargetProgress(previewMinutes, goalMinutes);

  const recent7 = sortedEntries.slice(0, 7);
  const avgMinutes =
    recent7.length > 0
      ? Math.round(
          recent7.reduce(
            (acc, s) => acc + calculateSleepDurationMinutes(s.bedTime, s.wakeTime),
            0
          ) / recent7.length
        )
      : 0;
  const latestEntry = sortedEntries[0] ?? null;
  const latestDuration = latestEntry
    ? calculateSleepDurationMinutes(latestEntry.bedTime, latestEntry.wakeTime)
    : 0;

  const todaySleepEntry = sortedEntries.find((s) => s.date === todayISO) ?? null;
  const todaySleepMinutes = todaySleepEntry
    ? calculateSleepDurationMinutes(todaySleepEntry.bedTime, todaySleepEntry.wakeTime)
    : 0;
  const targetBasisMinutes = todaySleepEntry ? todaySleepMinutes : latestDuration;
  const targetProgressPercent = calculateSleepTargetProgress(targetBasisMinutes, goalMinutes);

  const getSleepQualityLabel = (mins: number) => {
    if (mins >= 420 && mins <= 540) return 'Ideal (7–9 jam)';
    if (mins > 540) return 'Lebih dari 9 jam';
    if (mins >= 360) return 'Cukup, sedikit kurang';
    return 'Kurang tidur (< 6 jam)';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const error = validateSleepInput(dateInput, bedTimeInput, wakeTimeInput);
    if (error) {
      setFormError(error);
      return;
    }
    setFormError(null);
    const durationMinutes = calculateSleepDurationMinutes(bedTimeInput, wakeTimeInput);

    if (editingId) {
      onUpdateEntry({
        id: editingId,
        date: dateInput,
        bedTime: bedTimeInput,
        wakeTime: wakeTimeInput,
        durationMinutes,
        note: noteInput.trim(),
      });
      setEditingId(null);
    } else {
      onAddEntry({
        date: dateInput,
        bedTime: bedTimeInput,
        wakeTime: wakeTimeInput,
        durationMinutes,
        note: noteInput.trim(),
      });
    }

    setDateInput(todayISO);
    setBedTimeInput('22:30');
    setWakeTimeInput('06:00');
    setNoteInput('');
  };

  const handleStartEdit = (entry: SleepEntry) => {
    setEditingId(entry.id);
    setDateInput(entry.date);
    setBedTimeInput(entry.bedTime);
    setWakeTimeInput(entry.wakeTime);
    setNoteInput(entry.note);
    setFormError(null);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setDateInput(todayISO);
    setBedTimeInput('22:30');
    setWakeTimeInput('06:00');
    setNoteInput('');
    setFormError(null);
  };

  return (
    <div className="space-y-6">
      {/* Summary Strip */}
      <section aria-label="Ringkasan tidur" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#DCE5DD] rounded-2xl p-5">
          <span className="text-xs font-medium text-[#556B5D]">Tidur Terakhir</span>
          <p
            data-testid="sleep-latest-duration"
            className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-[#17281F] mt-1"
          >
            {latestEntry ? formatDuration(latestDuration) : 'Belum ada data'}
          </p>
          <p className="text-xs text-[#617668] mt-1">
            {latestEntry ? `${latestEntry.bedTime} – ${latestEntry.wakeTime}` : 'Catat tidur Anda'}
          </p>
        </div>

        <div className="bg-white border border-[#DCE5DD] rounded-2xl p-5">
          <span className="text-xs font-medium text-[#556B5D]">Rata-rata 7 Catatan Terakhir</span>
          <p className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-[#17281F] mt-1">
            {avgMinutes > 0 ? formatDuration(avgMinutes) : '0 menit'}
          </p>
          <p className="text-xs text-[#617668] mt-1">
            {recent7.length} catatan tersimpan
          </p>
        </div>

        <div className="bg-white border border-[#DCE5DD] rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#556B5D]">Progres Target 8 Jam</span>
            <span
              data-testid="sleep-target-percent"
              className="font-mono tabular-nums text-xs font-semibold text-[#1B3B2B]"
            >
              {targetProgressPercent}%
            </span>
          </div>
          <p className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-[#1B3B2B]">
            {formatDuration(goalMinutes)}
          </p>
          <div className="w-full h-2 bg-[#E8EFE9] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#3A6146] rounded-full transition-all duration-300"
              style={{ width: `${targetProgressPercent}%` }}
            />
          </div>
          <p className="text-xs text-[#617668] tabular-nums">
            {todaySleepMinutes > 0
              ? `Hari ini: ${formatDuration(todaySleepMinutes)} (${targetProgressPercent}% dari target)`
              : 'Rentang ideal dewasa: 7–9 jam'}
          </p>
        </div>
      </section>

      {/* Form */}
      <section aria-labelledby="sleep-form-heading" className="bg-white border border-[#DCE5DD] rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-5">
          <div>
            <h2 id="sleep-form-heading" className="font-display text-lg font-semibold text-[#17281F]">
              {editingId ? 'Edit Catatan Tidur' : 'Catat Waktu Tidur'}
            </h2>
            <p className="text-sm text-[#556B5D] mt-0.5">
              Masukkan jam tidur dan jam bangun, durasi akan dihitung otomatis.
            </p>
          </div>
          <Moon className="w-5 h-5 text-[#46684E] hidden sm:block" aria-hidden="true" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="sleep-date" className="block text-xs font-medium text-[#3E5547] mb-1.5">
                Tanggal Bangun
              </label>
              <input
                id="sleep-date"
                type="date"
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#CEDBCE] rounded-xl bg-[#FBFDFB] text-[#17281F] focus:outline-2 focus:outline-[#1B3B2B]"
                required
              />
            </div>

            <div>
              <label htmlFor="sleep-bedtime" className="block text-xs font-medium text-[#3E5547] mb-1.5">
                Jam Tidur
              </label>
              <input
                id="sleep-bedtime"
                type="time"
                value={bedTimeInput}
                onChange={(e) => setBedTimeInput(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-[#CEDBCE] rounded-xl bg-[#FBFDFB] text-[#17281F] focus:outline-2 focus:outline-[#1B3B2B]"
                required
              />
            </div>

            <div>
              <label htmlFor="sleep-waketime" className="block text-xs font-medium text-[#3E5547] mb-1.5">
                Jam Bangun
              </label>
              <input
                id="sleep-waketime"
                type="time"
                value={wakeTimeInput}
                onChange={(e) => setWakeTimeInput(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-[#CEDBCE] rounded-xl bg-[#FBFDFB] text-[#17281F] focus:outline-2 focus:outline-[#1B3B2B]"
                required
              />
            </div>
          </div>

          {/* Live Duration Preview */}
          <div className="bg-[#F4F7F4] border border-[#D8E3D9] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 text-sm text-[#274232]">
              <Clock className="w-4 h-4 text-[#46684E] shrink-0" aria-hidden="true" />
              <span>Perhitungan Durasi Otomatis:</span>
              <strong data-testid="sleep-live-duration" className="font-mono tabular-nums text-[#17281F]">
                {previewMinutes > 0 ? formatDuration(previewMinutes) : 'Jam tidak boleh sama'}
              </strong>
              {previewMinutes > 0 && previewOvernight && (
                <span className="text-xs text-[#4C6354]">
                  (melewati tengah malam · hari berikutnya)
                </span>
              )}
            </div>
            {previewMinutes > 0 && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3A5A46] tabular-nums">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                {getSleepQualityLabel(previewMinutes)} · {previewTargetPercent}% target
              </span>
            )}
          </div>

          <div>
            <label htmlFor="sleep-note" className="block text-xs font-medium text-[#3E5547] mb-1.5">
              Catatan Tidur (opsional)
            </label>
            <input
              id="sleep-note"
              type="text"
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder="Mis. Tidur nyenyak, atau terbangun sebentar dini hari"
              className="w-full px-3.5 py-2.5 text-sm border border-[#CEDBCE] rounded-xl bg-[#FBFDFB] text-[#17281F] placeholder:text-[#86998D] focus:outline-2 focus:outline-[#1B3B2B]"
            />
          </div>

          {formError && (
            <p role="alert" className="text-xs font-medium text-[#923B32]">
              {formError}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#1B3B2B] text-white hover:bg-[#26503B] transition-colors min-h-[44px]"
            >
              {editingId ? 'Simpan Perubahan' : 'Simpan Catatan Tidur'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="px-4 py-2.5 text-sm font-medium rounded-xl border border-[#CEDBCE] text-[#42594B] hover:bg-[#F1F5F1] min-h-[44px]"
              >
                Batal Edit
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Sleep History */}
      <section aria-labelledby="sleep-history-heading" className="bg-white border border-[#DCE5DD] rounded-2xl p-6">
        <div className="mb-4">
          <h2 id="sleep-history-heading" className="font-display text-lg font-semibold text-[#17281F]">
            Riwayat Catatan Tidur
          </h2>
          <p className="text-xs text-[#556B5D] mt-0.5">
            Total {sortedEntries.length} catatan tidur tersimpan
          </p>
        </div>

        {sortedEntries.length === 0 ? (
          <div className="py-10 text-center space-y-2 border-t border-[#EBF0EB]">
            <p className="text-sm font-medium text-[#3E5547]">Belum ada riwayat tidur.</p>
            <p className="text-xs text-[#64786B]">
              Catat jam tidur dan jam bangun Anda menggunakan formulir di atas.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#EBF0EB]" data-testid="sleep-history-list">
            {sortedEntries.map((entry) => {
              const duration = calculateSleepDurationMinutes(entry.bedTime, entry.wakeTime);
              const entryPercent = calculateSleepTargetProgress(duration, goalMinutes);
              return (
                <li
                  key={entry.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono tabular-nums text-sm font-semibold text-[#17281F]">
                        {formatDuration(duration)}
                      </span>
                      <span aria-hidden="true" className="text-[#8DA194]">·</span>
                      <span className="text-xs font-mono tabular-nums text-[#3E5547]">
                        {entry.bedTime} – {entry.wakeTime}
                      </span>
                      <span aria-hidden="true" className="text-[#8DA194]">·</span>
                      <span className="text-xs text-[#556B5D]">
                        {entry.date === todayISO ? 'Hari Ini' : formatDateIndo(entry.date)}
                      </span>
                      <span aria-hidden="true" className="text-[#8DA194]">·</span>
                      <span className="text-xs text-[#46684E] font-medium tabular-nums">
                        {getSleepQualityLabel(duration)} ({entryPercent}% target)
                      </span>
                    </div>
                    {entry.note && <p className="text-xs text-[#5E7366]">{entry.note}</p>}
                  </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleStartEdit(entry)}
                    aria-label={`Edit catatan tidur tanggal ${entry.date}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#D4E0D5] text-[#334D3D] hover:bg-[#EDF3EE] min-h-[36px]"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteEntry(entry.id)}
                    aria-label={`Hapus catatan tidur tanggal ${entry.date}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E7CBC7] text-[#8E3930] hover:bg-[#FDF3F2] min-h-[36px]"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Hapus</span>
                  </button>
                </div>
              </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
};
