import React, { useState } from 'react';
import { Activity, Pencil, Search, Target, Trash2 } from 'lucide-react';
import type { ActivityEntry, ActivityIntensity, ActivityType } from '../types/health';
import {
  formatDateIndo,
  sortActivityEntriesDesc,
  validateActivityInput,
} from '../utils/healthLogic';

interface ActivityTrackerViewProps {
  entries: ActivityEntry[];
  todayISO: string;
  goalMinutes: number;
  onAddEntry: (entry: Omit<ActivityEntry, 'id'>) => void;
  onUpdateEntry: (entry: ActivityEntry) => void;
  onDeleteEntry: (id: string) => void;
  onUpdateGoal: (goalMinutes: number) => void;
}

const ACTIVITY_TYPES: ActivityType[] = [
  'Berjalan Kaki',
  'Berlari',
  'Bersepeda',
  'Senam / Yoga',
  'Berenang',
  'Olahraga Lainnya',
];

const INTENSITIES: ActivityIntensity[] = ['Ringan', 'Sedang', 'Berat'];

export const ActivityTrackerView: React.FC<ActivityTrackerViewProps> = ({
  entries,
  todayISO,
  goalMinutes,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
  onUpdateGoal,
}) => {
  const [dateInput, setDateInput] = useState(todayISO);
  const [typeInput, setTypeInput] = useState<ActivityType>('Berjalan Kaki');
  const [customNameInput, setCustomNameInput] = useState('');
  const [durationInput, setDurationInput] = useState('30');
  const [intensityInput, setIntensityInput] = useState<ActivityIntensity>('Sedang');
  const [noteInput, setNoteInput] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [typeFilter, setTypeFilter] = useState<'Semua' | ActivityType>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalDraft, setGoalDraft] = useState(String(goalMinutes));

  const sortedEntries = sortActivityEntriesDesc(entries);
  const todayMinutes = entries
    .filter((e) => e.date === todayISO)
    .reduce((sum, item) => sum + item.durationMinutes, 0);
  const totalSessions = entries.length;
  const totalMinutesAll = entries.reduce((sum, item) => sum + item.durationMinutes, 0);
  const todayPercent = Math.min(100, Math.round((todayMinutes / Math.max(10, goalMinutes)) * 100));

  const filteredEntries = sortedEntries.filter((entry) => {
    if (typeFilter !== 'Semua' && entry.type !== typeFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const label = entry.type === 'Olahraga Lainnya' ? entry.customName || entry.type : entry.type;
      return (
        label.toLowerCase().includes(q) ||
        entry.note.toLowerCase().includes(q) ||
        entry.intensity.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericDuration = Number(durationInput);
    const candidate = {
      date: dateInput,
      type: typeInput,
      customName: typeInput === 'Olahraga Lainnya' ? customNameInput.trim() : undefined,
      durationMinutes: Math.round(numericDuration),
      intensity: intensityInput,
      note: noteInput.trim(),
    };

    const error = validateActivityInput(candidate);
    if (error) {
      setFormError(error);
      return;
    }
    setFormError(null);

    if (editingId) {
      onUpdateEntry({ id: editingId, ...candidate });
      setEditingId(null);
    } else {
      onAddEntry(candidate);
    }

    setDateInput(todayISO);
    setTypeInput('Berjalan Kaki');
    setCustomNameInput('');
    setDurationInput('30');
    setIntensityInput('Sedang');
    setNoteInput('');
  };

  const handleStartEdit = (entry: ActivityEntry) => {
    setEditingId(entry.id);
    setDateInput(entry.date);
    setTypeInput(entry.type);
    setCustomNameInput(entry.customName || '');
    setDurationInput(String(entry.durationMinutes));
    setIntensityInput(entry.intensity);
    setNoteInput(entry.note);
    setFormError(null);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setDateInput(todayISO);
    setTypeInput('Berjalan Kaki');
    setCustomNameInput('');
    setDurationInput('30');
    setIntensityInput('Sedang');
    setNoteInput('');
    setFormError(null);
  };

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(goalDraft);
    if (!Number.isFinite(val) || val < 10 || val > 240) return;
    onUpdateGoal(Math.round(val));
    setEditingGoal(false);
  };

  return (
    <div className="space-y-6">
      {/* Summary Strip */}
      <section aria-label="Ringkasan aktivitas fisik" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#DCE5DD] rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#556B5D]">Durasi Hari Ini</span>
            <span className="text-xs font-mono tabular-nums font-semibold text-[#1B3B2B]">
              {todayPercent}%
            </span>
          </div>
          <p data-testid="activity-today-total" className="font-mono tabular-nums text-2xl font-bold text-[#17281F]">
            {todayMinutes} menit
          </p>
          <div className="w-full h-2 bg-[#E8EFE9] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#1B3B2B] rounded-full transition-all duration-300"
              style={{ width: `${todayPercent}%` }}
            />
          </div>
        </div>

        <div className="bg-white border border-[#DCE5DD] rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <span className="text-xs font-medium text-[#556B5D]">Target Harian</span>
            <p className="font-mono tabular-nums text-2xl font-bold text-[#17281F] mt-1">
              {goalMinutes} menit
            </p>
          </div>
          {editingGoal ? (
            <form onSubmit={handleSaveGoal} className="flex items-center gap-2 mt-2">
              <label htmlFor="activity-goal-input" className="sr-only">
                Target aktivitas harian (menit)
              </label>
              <input
                id="activity-goal-input"
                type="number"
                min={10}
                max={240}
                value={goalDraft}
                onChange={(e) => setGoalDraft(e.target.value)}
                className="w-20 px-2.5 py-1 text-sm font-mono tabular-nums border border-[#B8CBB9] rounded-lg bg-[#F8FAF8]"
              />
              <button
                type="submit"
                className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-[#1B3B2B] text-white"
              >
                Simpan
              </button>
              <button
                type="button"
                onClick={() => {
                  setGoalDraft(String(goalMinutes));
                  setEditingGoal(false);
                }}
                className="text-xs text-[#556B5D]"
              >
                Batal
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => {
                setGoalDraft(String(goalMinutes));
                setEditingGoal(true);
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#37533E] hover:text-[#17281F] underline underline-offset-2 mt-2 self-start"
            >
              <Target className="w-3.5 h-3.5" aria-hidden="true" />
              Ubah Target
            </button>
          )}
        </div>

        <div className="bg-white border border-[#DCE5DD] rounded-2xl p-5">
          <span className="text-xs font-medium text-[#556B5D]">Akumulasi Tercatat</span>
          <p className="font-mono tabular-nums text-2xl font-bold text-[#17281F] mt-1">
            {totalMinutesAll} menit
          </p>
          <p className="text-xs text-[#617668] mt-1 tabular-nums">
            Dari {totalSessions} sesi olahraga tercatat
          </p>
        </div>
      </section>

      {/* Form */}
      <section aria-labelledby="activity-form-heading" className="bg-white border border-[#DCE5DD] rounded-2xl p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 id="activity-form-heading" className="font-display text-lg font-semibold text-[#17281F]">
              {editingId ? 'Edit Aktivitas Fisik' : 'Catat Aktivitas Fisik'}
            </h2>
            <p className="text-sm text-[#556B5D] mt-0.5">
              Pilih jenis olahraga, durasi, dan intensitas latihan Anda.
            </p>
          </div>
          <Activity className="w-5 h-5 text-[#46684E] hidden sm:block" aria-hidden="true" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label htmlFor="activity-type" className="block text-xs font-medium text-[#3E5547] mb-1.5">
                Jenis Aktivitas
              </label>
              <select
                id="activity-type"
                value={typeInput}
                onChange={(e) => setTypeInput(e.target.value as ActivityType)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#CEDBCE] rounded-xl bg-[#FBFDFB] text-[#17281F] focus:outline-2 focus:outline-[#1B3B2B]"
              >
                {ACTIVITY_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="activity-duration" className="block text-xs font-medium text-[#3E5547] mb-1.5">
                Durasi (menit)
              </label>
              <input
                id="activity-duration"
                type="number"
                min={1}
                max={600}
                value={durationInput}
                onChange={(e) => setDurationInput(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-[#CEDBCE] rounded-xl bg-[#FBFDFB] text-[#17281F] focus:outline-2 focus:outline-[#1B3B2B]"
                required
              />
            </div>

            <div>
              <label htmlFor="activity-intensity" className="block text-xs font-medium text-[#3E5547] mb-1.5">
                Intensitas
              </label>
              <select
                id="activity-intensity"
                value={intensityInput}
                onChange={(e) => setIntensityInput(e.target.value as ActivityIntensity)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#CEDBCE] rounded-xl bg-[#FBFDFB] text-[#17281F] focus:outline-2 focus:outline-[#1B3B2B]"
              >
                {INTENSITIES.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="activity-date" className="block text-xs font-medium text-[#3E5547] mb-1.5">
                Tanggal
              </label>
              <input
                id="activity-date"
                type="date"
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#CEDBCE] rounded-xl bg-[#FBFDFB] text-[#17281F] focus:outline-2 focus:outline-[#1B3B2B]"
                required
              />
            </div>
          </div>

          {typeInput === 'Olahraga Lainnya' && (
            <div>
              <label htmlFor="activity-custom-name" className="block text-xs font-medium text-[#3E5547] mb-1.5">
                Nama Olahraga Lainnya
              </label>
              <input
                id="activity-custom-name"
                type="text"
                value={customNameInput}
                onChange={(e) => setCustomNameInput(e.target.value)}
                placeholder="Mis. Bulu tangkis, Lompat tali, Futsal"
                className="w-full px-3.5 py-2.5 text-sm border border-[#CEDBCE] rounded-xl bg-[#FBFDFB] text-[#17281F] focus:outline-2 focus:outline-[#1B3B2B]"
                required
              />
            </div>
          )}

          <div>
            <label htmlFor="activity-note" className="block text-xs font-medium text-[#3E5547] mb-1.5">
              Catatan Aktivitas (opsional)
            </label>
            <input
              id="activity-note"
              type="text"
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder="Mis. Jarak tempuh, lokasi, atau perasaan setelah berolahraga"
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
              {editingId ? 'Simpan Perubahan' : 'Simpan Aktivitas'}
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

      {/* Activity History */}
      <section aria-labelledby="activity-history-heading" className="bg-white border border-[#DCE5DD] rounded-2xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 id="activity-history-heading" className="font-display text-lg font-semibold text-[#17281F]">
              Riwayat Aktivitas Fisik
            </h2>
            <p className="text-xs text-[#556B5D] mt-0.5">
              Menampilkan {filteredEntries.length} aktivitas
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-[#6C8074] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <label htmlFor="activity-search" className="sr-only">
                Cari riwayat aktivitas
              </label>
              <input
                id="activity-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari aktivitas..."
                className="pl-9 pr-3 py-2 text-xs border border-[#CEDBCE] rounded-xl bg-[#FBFDFB] text-[#17281F] w-full sm:w-48 focus:outline-2 focus:outline-[#1B3B2B]"
              />
            </div>

            <label htmlFor="activity-filter" className="sr-only">
              Filter jenis aktivitas
            </label>
            <select
              id="activity-filter"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'Semua' | ActivityType)}
              className="px-3 py-2 text-xs border border-[#CEDBCE] rounded-xl bg-[#FBFDFB] text-[#17281F] focus:outline-2 focus:outline-[#1B3B2B]"
            >
              <option value="Semua">Semua Jenis</option>
              {ACTIVITY_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredEntries.length === 0 ? (
          <div className="py-10 text-center space-y-2 border-t border-[#EBF0EB]">
            <p className="text-sm font-medium text-[#3E5547]">
              Tidak ada catatan aktivitas yang sesuai.
            </p>
            <p className="text-xs text-[#64786B]">
              Catat aktivitas fisik baru atau ubah kata kunci pencarian Anda.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#EBF0EB]" data-testid="activity-history-list">
            {filteredEntries.map((entry) => {
              const displayName =
                entry.type === 'Olahraga Lainnya' && entry.customName
                  ? entry.customName
                  : entry.type;
              return (
                <li
                  key={entry.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-[#17281F]">{displayName}</span>
                      <span aria-hidden="true" className="text-[#8DA194]">·</span>
                      <span className="font-mono tabular-nums text-xs font-semibold text-[#1B3B2B]">
                        {entry.durationMinutes} menit
                      </span>
                      <span aria-hidden="true" className="text-[#8DA194]">·</span>
                      <span className="text-xs text-[#4C6354]">Intensitas {entry.intensity}</span>
                      <span aria-hidden="true" className="text-[#8DA194]">·</span>
                      <span className="text-xs text-[#556B5D]">
                        {entry.date === todayISO ? 'Hari Ini' : formatDateIndo(entry.date)}
                      </span>
                    </div>
                    {entry.note && <p className="text-xs text-[#5E7366]">{entry.note}</p>}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleStartEdit(entry)}
                      aria-label={`Edit aktivitas ${displayName} tanggal ${entry.date}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#D4E0D5] text-[#334D3D] hover:bg-[#EDF3EE] min-h-[36px]"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteEntry(entry.id)}
                      aria-label={`Hapus aktivitas ${displayName} tanggal ${entry.date}`}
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
