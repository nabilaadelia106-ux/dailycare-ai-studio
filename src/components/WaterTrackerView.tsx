import React, { useState } from 'react';
import { Droplets, Pencil, Plus, Target, Trash2 } from 'lucide-react';
import type { WaterEntry } from '../types/health';
import {
  formatDateIndo,
  getCurrentTimeHHMM,
  sortWaterEntriesDesc,
  validateWaterInput,
} from '../utils/healthLogic';

interface WaterTrackerViewProps {
  entries: WaterEntry[];
  todayISO: string;
  goalMl: number;
  onAddEntry: (entry: Omit<WaterEntry, 'id'>) => void;
  onUpdateEntry: (entry: WaterEntry) => void;
  onDeleteEntry: (id: string) => void;
  onUpdateGoal: (goalMl: number) => void;
}

const QUICK_PRESETS = [
  { label: 'Gelas Kecil', amount: 200 },
  { label: 'Gelas Standar', amount: 250 },
  { label: 'Botol Sedang', amount: 500 },
  { label: 'Tumbler Besar', amount: 750 },
];

export const WaterTrackerView: React.FC<WaterTrackerViewProps> = ({
  entries,
  todayISO,
  goalMl,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
  onUpdateGoal,
}) => {
  const [amountInput, setAmountInput] = useState('250');
  const [dateInput, setDateInput] = useState(todayISO);
  const [timeInput, setTimeInput] = useState(() => getCurrentTimeHHMM());
  const [noteInput, setNoteInput] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [historyFilter, setHistoryFilter] = useState<'today' | 'all'>('today');
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalDraft, setGoalDraft] = useState(String(goalMl));

  const todayEntries = sortWaterEntriesDesc(entries.filter((e) => e.date === todayISO));
  const todayTotalMl = todayEntries.reduce((sum, item) => sum + item.amountMl, 0);
  const remainingMl = Math.max(0, goalMl - todayTotalMl);
  const percent = Math.min(100, Math.round((todayTotalMl / Math.max(250, goalMl)) * 100));

  const visibleEntries =
    historyFilter === 'today' ? todayEntries : sortWaterEntriesDesc(entries);

  const handleQuickAdd = (amount: number) => {
    onAddEntry({
      date: todayISO,
      time: getCurrentTimeHHMM(),
      amountMl: amount,
      note: 'Catat cepat',
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amountInput);
    const error = validateWaterInput(numericAmount, dateInput, timeInput);
    if (error) {
      setFormError(error);
      return;
    }
    setFormError(null);

    if (editingId) {
      onUpdateEntry({
        id: editingId,
        date: dateInput,
        time: timeInput,
        amountMl: Math.round(numericAmount),
        note: noteInput.trim(),
      });
      setEditingId(null);
    } else {
      onAddEntry({
        date: dateInput,
        time: timeInput,
        amountMl: Math.round(numericAmount),
        note: noteInput.trim(),
      });
    }

    setAmountInput('250');
    setDateInput(todayISO);
    setTimeInput(getCurrentTimeHHMM());
    setNoteInput('');
  };

  const handleStartEdit = (entry: WaterEntry) => {
    setEditingId(entry.id);
    setAmountInput(String(entry.amountMl));
    setDateInput(entry.date);
    setTimeInput(entry.time);
    setNoteInput(entry.note);
    setFormError(null);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setAmountInput('250');
    setDateInput(todayISO);
    setTimeInput(getCurrentTimeHHMM());
    setNoteInput('');
    setFormError(null);
  };

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(goalDraft);
    if (!Number.isFinite(val) || val < 500 || val > 6000) {
      return;
    }
    onUpdateGoal(Math.round(val));
    setEditingGoal(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Progress + Quick Add */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section
          aria-labelledby="water-progress-heading"
          className="bg-white border border-[#DCE5DD] rounded-2xl p-6 flex flex-col justify-between gap-5"
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 id="water-progress-heading" className="font-display text-lg font-semibold text-[#17281F]">
                Hidrasi Hari Ini
              </h2>
              <Droplets className="w-5 h-5 text-[#46684E]" aria-hidden="true" />
            </div>

            <div className="flex items-baseline gap-2">
              <span
                data-testid="water-today-total"
                className="font-mono tabular-nums text-3xl font-bold text-[#17281F]"
              >
                {todayTotalMl.toLocaleString('id-ID')} ml
              </span>
              <span className="text-sm text-[#556B5D] font-mono tabular-nums">
                / {goalMl.toLocaleString('id-ID')} ml
              </span>
            </div>

            <div className="mt-4 w-full h-3 bg-[#E8EFE9] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#1B3B2B] rounded-full transition-all duration-300"
                style={{ width: `${percent}%` }}
              />
            </div>

            <div className="mt-3 flex items-center justify-between text-xs text-[#556B5D]">
              <span className="tabular-nums font-medium text-[#1B3B2B]">{percent}% tercapai</span>
              <span className="tabular-nums">
                {remainingMl > 0
                  ? `Kurang ${remainingMl.toLocaleString('id-ID')} ml lagi`
                  : 'Target harian tercapai'}
              </span>
            </div>
          </div>

          <div className="pt-4 border-t border-[#EBF0EB]">
            {editingGoal ? (
              <form onSubmit={handleSaveGoal} className="flex items-center gap-2">
                <label htmlFor="water-goal-input" className="sr-only">
                  Target air harian (ml)
                </label>
                <input
                  id="water-goal-input"
                  type="number"
                  min={500}
                  max={6000}
                  step={100}
                  value={goalDraft}
                  onChange={(e) => setGoalDraft(e.target.value)}
                  className="w-28 px-3 py-1.5 text-sm font-mono tabular-nums border border-[#B8CBB9] rounded-lg bg-[#F8FAF8]"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#1B3B2B] text-white min-h-[34px]"
                >
                  Simpan
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setGoalDraft(String(goalMl));
                    setEditingGoal(false);
                  }}
                  className="px-2.5 py-1.5 text-xs text-[#556B5D] hover:text-[#17281F] min-h-[34px]"
                >
                  Batal
                </button>
              </form>
            ) : (
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs text-[#556B5D]">
                  <Target className="w-3.5 h-3.5" aria-hidden="true" />
                  Target harian: {goalMl.toLocaleString('id-ID')} ml
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setGoalDraft(String(goalMl));
                    setEditingGoal(true);
                  }}
                  className="text-xs font-medium text-[#37533E] hover:text-[#17281F] underline underline-offset-2"
                >
                  Ubah Target
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Quick Add & Manual Form */}
        <section
          aria-labelledby="water-form-heading"
          className="lg:col-span-2 bg-white border border-[#DCE5DD] rounded-2xl p-6 space-y-5"
        >
          <div>
            <h2 id="water-form-heading" className="font-display text-lg font-semibold text-[#17281F]">
              {editingId ? 'Edit Catatan Air Minum' : 'Catat Konsumsi Air Putih'}
            </h2>
            <p className="text-sm text-[#556B5D] mt-0.5">
              Pilih takaran cepat atau masukkan jumlah air secara manual.
            </p>
          </div>

          {!editingId && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {QUICK_PRESETS.map((preset) => (
                <button
                  key={preset.amount}
                  type="button"
                  onClick={() => handleQuickAdd(preset.amount)}
                  className="flex flex-col items-start p-3 rounded-xl border border-[#D4E0D5] bg-[#F6F9F6] hover:bg-[#EAF2EB] hover:border-[#A8C2AD] transition-colors text-left min-h-[44px]"
                >
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums text-sm font-bold text-[#1B3B2B]">
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    {preset.amount} ml
                  </span>
                  <span className="text-xs text-[#556B5D] mt-0.5">{preset.label}</span>
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 pt-2 border-t border-[#EBF0EB]" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="water-amount" className="block text-xs font-medium text-[#3E5547] mb-1.5">
                  Jumlah (ml)
                </label>
                <input
                  id="water-amount"
                  type="number"
                  min={1}
                  max={5000}
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-[#CEDBCE] rounded-xl bg-[#FBFDFB] text-[#17281F] focus:outline-2 focus:outline-[#1B3B2B]"
                  required
                />
              </div>

              <div>
                <label htmlFor="water-date" className="block text-xs font-medium text-[#3E5547] mb-1.5">
                  Tanggal
                </label>
                <input
                  id="water-date"
                  type="date"
                  value={dateInput}
                  onChange={(e) => setDateInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#CEDBCE] rounded-xl bg-[#FBFDFB] text-[#17281F] focus:outline-2 focus:outline-[#1B3B2B]"
                  required
                />
              </div>

              <div>
                <label htmlFor="water-time" className="block text-xs font-medium text-[#3E5547] mb-1.5">
                  Waktu
                </label>
                <input
                  id="water-time"
                  type="time"
                  value={timeInput}
                  onChange={(e) => setTimeInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-[#CEDBCE] rounded-xl bg-[#FBFDFB] text-[#17281F] focus:outline-2 focus:outline-[#1B3B2B]"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="water-note" className="block text-xs font-medium text-[#3E5547] mb-1.5">
                Catatan (opsional)
              </label>
              <input
                id="water-note"
                type="text"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="Mis. Setelah olahraga atau sebelum kuliah"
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
                {editingId ? 'Simpan Perubahan' : 'Simpan Catatan Air'}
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
      </div>

      {/* History List */}
      <section aria-labelledby="water-history-heading" className="bg-white border border-[#DCE5DD] rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
          <div>
            <h2 id="water-history-heading" className="font-display text-lg font-semibold text-[#17281F]">
              Riwayat Konsumsi Air
            </h2>
            <p className="text-xs text-[#556B5D] mt-0.5">
              Menampilkan {visibleEntries.length} catatan
            </p>
          </div>

          <div className="inline-flex items-center p-1 bg-[#F1F5F1] border border-[#DCE5DD] rounded-xl self-start">
            <button
              type="button"
              onClick={() => setHistoryFilter('today')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors min-h-[34px] ${
                historyFilter === 'today'
                  ? 'bg-[#1B3B2B] text-white'
                  : 'text-[#4C6354] hover:text-[#17281F]'
              }`}
            >
              Hari Ini
            </button>
            <button
              type="button"
              onClick={() => setHistoryFilter('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors min-h-[34px] ${
                historyFilter === 'all'
                  ? 'bg-[#1B3B2B] text-white'
                  : 'text-[#4C6354] hover:text-[#17281F]'
              }`}
            >
              Semua Riwayat
            </button>
          </div>
        </div>

        {visibleEntries.length === 0 ? (
          <div className="py-10 text-center space-y-2 border-t border-[#EBF0EB]">
            <p className="text-sm font-medium text-[#3E5547]">
              Belum ada catatan konsumsi air pada periode ini.
            </p>
            <p className="text-xs text-[#64786B]">
              Gunakan tombol takaran cepat di atas untuk mencatat segelas air pertama Anda.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#EBF0EB]" data-testid="water-history-list">
            {visibleEntries.map((entry) => (
              <li
                key={entry.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono tabular-nums text-sm font-semibold text-[#17281F]">
                      {entry.amountMl.toLocaleString('id-ID')} ml
                    </span>
                    <span aria-hidden="true" className="text-[#8DA194]">·</span>
                    <span className="text-xs text-[#556B5D] font-mono tabular-nums">
                      {entry.time}
                    </span>
                    <span aria-hidden="true" className="text-[#8DA194]">·</span>
                    <span className="text-xs text-[#556B5D]">
                      {entry.date === todayISO ? 'Hari Ini' : formatDateIndo(entry.date)}
                    </span>
                  </div>
                  {entry.note && (
                    <p className="text-xs text-[#5E7366] mt-1 truncate">{entry.note}</p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleStartEdit(entry)}
                    aria-label={`Edit catatan air ${entry.amountMl} ml pukul ${entry.time}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#D4E0D5] text-[#334D3D] hover:bg-[#EDF3EE] min-h-[36px]"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteEntry(entry.id)}
                    aria-label={`Hapus catatan air ${entry.amountMl} ml pukul ${entry.time}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E7CBC7] text-[#8E3930] hover:bg-[#FDF3F2] min-h-[36px]"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Hapus</span>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};
