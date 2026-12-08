import React, { useState } from 'react';
import {
  BatteryLow,
  HeartPulse,
  Pencil,
  Search,
  Smile,
  Sparkles,
  Thermometer,
  Trash2,
} from 'lucide-react';
import type { BodyCondition, JournalEntry } from '../types/health';
import {
  CONDITION_META,
  formatDateIndo,
  getCurrentTimeHHMM,
  sortJournalEntriesDesc,
  validateJournalInput,
} from '../utils/healthLogic';

interface HealthJournalViewProps {
  entries: JournalEntry[];
  todayISO: string;
  onAddEntry: (entry: Omit<JournalEntry, 'id'>) => void;
  onUpdateEntry: (entry: JournalEntry) => void;
  onDeleteEntry: (id: string) => void;
}

const CONDITION_OPTIONS: Array<{
  value: BodyCondition;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { value: 'segar', icon: Sparkles },
  { value: 'cukup_baik', icon: Smile },
  { value: 'lelah', icon: BatteryLow },
  { value: 'kurang_fit', icon: Thermometer },
];

export const HealthJournalView: React.FC<HealthJournalViewProps> = ({
  entries,
  todayISO,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
}) => {
  const [conditionInput, setConditionInput] = useState<BodyCondition>('segar');
  const [dateInput, setDateInput] = useState(todayISO);
  const [timeInput, setTimeInput] = useState(() => getCurrentTimeHHMM());
  const [noteInput, setNoteInput] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [conditionFilter, setConditionFilter] = useState<'Semua' | BodyCondition>('Semua');
  const [searchQuery, setSearchQuery] = useState('');

  const sortedEntries = sortJournalEntriesDesc(entries);
  const filteredEntries = sortedEntries.filter((entry) => {
    if (conditionFilter !== 'Semua' && entry.condition !== conditionFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const label = CONDITION_META[entry.condition].label.toLowerCase();
      return label.includes(q) || entry.note.toLowerCase().includes(q);
    }
    return true;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const candidate = {
      date: dateInput,
      time: timeInput,
      condition: conditionInput,
      note: noteInput.trim(),
    };
    const error = validateJournalInput(candidate);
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

    setConditionInput('segar');
    setDateInput(todayISO);
    setTimeInput(getCurrentTimeHHMM());
    setNoteInput('');
  };

  const handleStartEdit = (entry: JournalEntry) => {
    setEditingId(entry.id);
    setConditionInput(entry.condition);
    setDateInput(entry.date);
    setTimeInput(entry.time);
    setNoteInput(entry.note);
    setFormError(null);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setConditionInput('segar');
    setDateInput(todayISO);
    setTimeInput(getCurrentTimeHHMM());
    setNoteInput('');
    setFormError(null);
  };

  return (
    <div className="space-y-6">
      {/* Form */}
      <section aria-labelledby="journal-form-heading" className="bg-white border border-[#DCE5DD] rounded-2xl p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 id="journal-form-heading" className="font-display text-lg font-semibold text-[#17281F]">
              {editingId ? 'Edit Catatan Jurnal Tubuh' : 'Catat Kondisi Tubuh Hari Ini'}
            </h2>
            <p className="text-sm text-[#556B5D] mt-0.5">
              Pilih kondisi tubuh yang paling menggambarkan perasaan Anda saat ini.
            </p>
          </div>
          <HeartPulse className="w-5 h-5 text-[#46684E] hidden sm:block" aria-hidden="true" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <fieldset>
            <legend className="text-xs font-medium text-[#3E5547] mb-2.5">
              Pilihan Kondisi Tubuh
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {CONDITION_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const meta = CONDITION_META[opt.value];
                const isSelected = conditionInput === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setConditionInput(opt.value)}
                    aria-pressed={isSelected}
                    className={`p-4 rounded-xl border text-left transition-colors min-h-[44px] flex flex-col gap-1.5 ${
                      isSelected
                        ? 'bg-[#1B3B2B] border-[#1B3B2B] text-white'
                        : 'bg-[#F8FAF8] border-[#D4E0D5] text-[#17281F] hover:bg-[#EDF3EE]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span className="text-sm font-semibold">{meta.label}</span>
                    </div>
                    <span
                      className={`text-xs leading-snug ${
                        isSelected ? 'text-[#DAE7DC]' : 'text-[#556B5D]'
                      }`}
                    >
                      {meta.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="journal-date" className="block text-xs font-medium text-[#3E5547] mb-1.5">
                Tanggal
              </label>
              <input
                id="journal-date"
                type="date"
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#CEDBCE] rounded-xl bg-[#FBFDFB] text-[#17281F] focus:outline-2 focus:outline-[#1B3B2B]"
                required
              />
            </div>

            <div>
              <label htmlFor="journal-time" className="block text-xs font-medium text-[#3E5547] mb-1.5">
                Waktu Pencatatan
              </label>
              <input
                id="journal-time"
                type="time"
                value={timeInput}
                onChange={(e) => setTimeInput(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-[#CEDBCE] rounded-xl bg-[#FBFDFB] text-[#17281F] focus:outline-2 focus:outline-[#1B3B2B]"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="journal-note" className="block text-xs font-medium text-[#3E5547] mb-1.5">
              Catatan Tambahan
            </label>
            <textarea
              id="journal-note"
              rows={3}
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder="Tuliskan hal yang memengaruhi kondisi Anda hari ini (mis. pola makan, jam kuliah padat, pegal, atau tingkat energi)..."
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
              {editingId ? 'Simpan Perubahan' : 'Simpan Jurnal Tubuh'}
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

      {/* Journal History */}
      <section aria-labelledby="journal-history-heading" className="bg-white border border-[#DCE5DD] rounded-2xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 id="journal-history-heading" className="font-display text-lg font-semibold text-[#17281F]">
              Riwayat Jurnal Kesehatan
            </h2>
            <p className="text-xs text-[#556B5D] mt-0.5">
              Menampilkan {filteredEntries.length} catatan kondisi tubuh
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-[#6C8074] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <label htmlFor="journal-search" className="sr-only">
                Cari catatan jurnal
              </label>
              <input
                id="journal-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari catatan..."
                className="pl-9 pr-3 py-2 text-xs border border-[#CEDBCE] rounded-xl bg-[#FBFDFB] text-[#17281F] w-full sm:w-48 focus:outline-2 focus:outline-[#1B3B2B]"
              />
            </div>

            <label htmlFor="journal-filter" className="sr-only">
              Filter kondisi tubuh
            </label>
            <select
              id="journal-filter"
              value={conditionFilter}
              onChange={(e) => setConditionFilter(e.target.value as 'Semua' | BodyCondition)}
              className="px-3 py-2 text-xs border border-[#CEDBCE] rounded-xl bg-[#FBFDFB] text-[#17281F] focus:outline-2 focus:outline-[#1B3B2B]"
            >
              <option value="Semua">Semua Kondisi</option>
              <option value="segar">Segar</option>
              <option value="cukup_baik">Cukup Baik</option>
              <option value="lelah">Lelah</option>
              <option value="kurang_fit">Kurang Fit</option>
            </select>
          </div>
        </div>

        {filteredEntries.length === 0 ? (
          <div className="py-10 text-center space-y-2 border-t border-[#EBF0EB]">
            <p className="text-sm font-medium text-[#3E5547]">Belum ada catatan jurnal.</p>
            <p className="text-xs text-[#64786B]">
              Mulai catat kondisi tubuh harian Anda di formulir atas.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#EBF0EB]" data-testid="journal-history-list">
            {filteredEntries.map((entry) => {
              const meta = CONDITION_META[entry.condition];
              return (
                <li
                  key={entry.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`text-sm font-semibold ${meta.badgeTextClass}`}>
                        {meta.label}
                      </span>
                      <span aria-hidden="true" className="text-[#8DA194]">·</span>
                      <span className="text-xs font-mono tabular-nums text-[#556B5D]">
                        {entry.time}
                      </span>
                      <span aria-hidden="true" className="text-[#8DA194]">·</span>
                      <span className="text-xs text-[#556B5D]">
                        {entry.date === todayISO ? 'Hari Ini' : formatDateIndo(entry.date)}
                      </span>
                    </div>
                    <p className="text-sm text-[#3E5547] leading-relaxed">
                      {entry.note || meta.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleStartEdit(entry)}
                      aria-label={`Edit jurnal ${meta.label} tanggal ${entry.date}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#D4E0D5] text-[#334D3D] hover:bg-[#EDF3EE] min-h-[36px]"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteEntry(entry.id)}
                      aria-label={`Hapus jurnal ${meta.label} tanggal ${entry.date}`}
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
