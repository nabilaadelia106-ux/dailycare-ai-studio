import React, { useState } from 'react';
import { ArrowRight, Bookmark, CheckCircle2, Search, X } from 'lucide-react';
import { HEALTH_TIPS, type HealthTip, type TipCategory } from '../data/healthTips';

interface HealthTipsViewProps {
  savedTipIds: string[];
  onToggleSaveTip: (tipId: string) => void;
}

const CATEGORIES: TipCategory[] = [
  'Semua',
  'Minum Air Putih',
  'Pola Tidur',
  'Aktivitas Fisik',
  'Pola Hidup Sehat',
];

export const HealthTipsView: React.FC<HealthTipsViewProps> = ({
  savedTipIds,
  onToggleSaveTip,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<TipCategory>('Semua');
  const [onlySaved, setOnlySaved] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTip, setActiveTip] = useState<HealthTip | null>(null);

  const filteredTips = HEALTH_TIPS.filter((tip) => {
    if (selectedCategory !== 'Semua' && tip.category !== selectedCategory) return false;
    if (onlySaved && !savedTipIds.includes(tip.id)) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        tip.title.toLowerCase().includes(q) ||
        tip.summary.toLowerCase().includes(q) ||
        tip.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <section className="bg-white border border-[#DCE5DD] rounded-2xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#17281F]">
              Panduan & Tips Kesehatan Harian
            </h2>
            <p className="text-sm text-[#556B5D] mt-0.5">
              Informasi praktis seputar hidrasi, tidur berkualitas, aktivitas fisik, dan pola hidup
              sehat sehari-hari.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative flex-1 sm:flex-none">
              <Search
                className="w-4 h-4 text-[#6C8074] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="tips-search" className="sr-only">
                Cari tips kesehatan
              </label>
              <input
                id="tips-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari tips..."
                className="pl-9 pr-3 py-2 text-xs border border-[#CEDBCE] rounded-xl bg-[#FBFDFB] text-[#17281F] w-full sm:w-52 focus:outline-2 focus:outline-[#1B3B2B] min-h-[38px]"
              />
            </div>

            <button
              type="button"
              onClick={() => setOnlySaved((prev) => !prev)}
              aria-pressed={onlySaved}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap min-h-[38px] ${
                onlySaved
                  ? 'bg-[#1B3B2B] border-[#1B3B2B] text-white'
                  : 'bg-[#F8FAF8] border-[#CEDBCE] text-[#3E5547] hover:bg-[#EDF3EE]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Disimpan ({savedTipIds.length})</span>
            </button>
          </div>
        </div>

        {/* Interactive Category Tabs */}
        <div
          className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#EBF0EB]"
          role="tablist"
          aria-label="Kategori tips kesehatan"
        >
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 text-xs font-medium rounded-xl transition-colors whitespace-nowrap min-h-[36px] ${
                  isActive
                    ? 'bg-[#1B3B2B] text-white'
                    : 'bg-[#F3F6F3] text-[#4C6354] hover:bg-[#E6EFE7] hover:text-[#17281F]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </section>

      {/* Tips Grid */}
      {filteredTips.length === 0 ? (
        <div className="bg-white border border-[#DCE5DD] rounded-2xl p-10 text-center space-y-2">
          <p className="text-sm font-medium text-[#3E5547]">
            Tidak ada tips yang cocok dengan filter Anda.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('Semua');
              setOnlySaved(false);
              setSearchQuery('');
            }}
            className="text-xs font-semibold text-[#1B3B2B] underline underline-offset-2"
          >
            Tampilkan semua tips
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4" data-testid="tips-grid">
          {filteredTips.map((tip) => {
            const isSaved = savedTipIds.includes(tip.id);
            return (
              <article
                key={tip.id}
                className="bg-white border border-[#DCE5DD] rounded-2xl p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#556B5D]">
                    <span>
                      {tip.category} · {tip.readTime}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleSaveTip(tip.id)}
                      aria-label={isSaved ? `Hapus simpanan ${tip.title}` : `Simpan ${tip.title}`}
                      aria-pressed={isSaved}
                      className={`p-1.5 rounded-lg transition-colors min-h-[34px] min-w-[34px] flex items-center justify-center ${
                        isSaved
                          ? 'text-[#1B3B2B] bg-[#E8F1E9]'
                          : 'text-[#6A7F71] hover:bg-[#F2F6F3] hover:text-[#17281F]'
                      }`}
                    >
                      <Bookmark
                        className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  <h3 className="font-display text-lg font-semibold text-[#17281F] leading-snug">
                    {tip.title}
                  </h3>
                  <p className="text-sm text-[#4D6455] leading-relaxed">{tip.summary}</p>
                </div>

                <div className="pt-4 border-t border-[#EBF0EB] flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-[#37533E] truncate">
                    {tip.highlightMetric}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTip(tip)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#EDF3EE] text-[#1B3B2B] hover:bg-[#DFEAE0] transition-colors whitespace-nowrap shrink-0 min-h-[38px]"
                  >
                    <span>Baca Panduan</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Tip Detail Modal */}
      {activeTip && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tip-modal-title"
        >
          <div className="bg-white border border-[#DCE5DD] rounded-2xl max-w-xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-5 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#556B5D]">
                  {activeTip.category} · {activeTip.readTime}
                </p>
                <h3
                  id="tip-modal-title"
                  className="font-display text-xl font-bold text-[#17281F] mt-1"
                >
                  {activeTip.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveTip(null)}
                aria-label="Tutup panduan"
                className="p-2 rounded-xl text-[#4C6354] hover:bg-[#EEF3EE] min-h-[40px] min-w-[40px] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-[#3E5547] leading-relaxed">{activeTip.summary}</p>

            <div className="bg-[#F4F7F4] border border-[#DCE5DD] rounded-xl p-4">
              <p className="text-xs font-semibold text-[#1B3B2B]">{activeTip.highlightMetric}</p>
            </div>

            <div className="space-y-3">
              <h4 className="font-display text-sm font-semibold text-[#17281F]">
                Langkah Praktis yang Bisa Diterapkan
              </h4>
              <ul className="space-y-2.5">
                {activeTip.steps.map((step, index) => (
                  <li key={index} className="flex items-start gap-2.5 text-sm text-[#3E5547]">
                    <CheckCircle2
                      className="w-4 h-4 text-[#46684E] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-[#EBF0EB] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onToggleSaveTip(activeTip.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl border border-[#CEDBCE] text-[#1B3B2B] hover:bg-[#F1F5F1] min-h-[40px]"
              >
                <Bookmark
                  className={`w-3.5 h-3.5 ${
                    savedTipIds.includes(activeTip.id) ? 'fill-current' : ''
                  }`}
                  aria-hidden="true"
                />
                <span>
                  {savedTipIds.includes(activeTip.id) ? 'Tersimpan' : 'Simpan Tips'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTip(null)}
                className="px-5 py-2 text-xs font-semibold rounded-xl bg-[#1B3B2B] text-white hover:bg-[#26503B] min-h-[40px]"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
