import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronDown, ChevronUp, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import type { DashboardFilters, TopEntityItem } from '../types/analytics';

interface FilterRibbonProps {
  filters: DashboardFilters;
  onChange: (next: DashboardFilters) => void;
  onReset: () => void;
  searchInput: string;
  onSearchInputChange: (v: string) => void;
  availableGenres: string[];
  topPublishers: TopEntityItem[];
  topDevelopers: TopEntityItem[];
  publisherNameLookup?: (id: number) => string;
  developerNameLookup?: (id: number) => string;
  matchedCount: number;
  totalCount: number;
  computeMs: number;
}

const MAJOR_GENRES = [
  'Action',
  'Adventure',
  'Casual',
  'Indie',
  'RPG',
  'Simulation',
  'Strategy',
  'Free To Play',
  'Early Access',
  'Massively Multiplayer',
  'Sports',
  'Racing',
];

export function FilterRibbon({
  filters,
  onChange,
  onReset,
  searchInput,
  onSearchInputChange,
  availableGenres,
  topPublishers,
  topDevelopers,
  publisherNameLookup,
  developerNameLookup,
  matchedCount,
  totalCount,
  computeMs,
}: FilterRibbonProps) {
  const [expanded, setExpanded] = useState(true);
  const reduceMotion = useReducedMotion();

  const genreOptions =
    availableGenres.length > 0
      ? MAJOR_GENRES.filter((g) => availableGenres.includes(g)).concat(
          availableGenres.filter((g) => !MAJOR_GENRES.includes(g) && g !== 'Unspecified')
        )
      : MAJOR_GENRES;

  const hasActiveFilters =
    filters.search !== '' ||
    filters.genres.length > 0 ||
    filters.yearRange[0] !== 1997 ||
    filters.yearRange[1] !== 2026 ||
    filters.priceRange[0] !== 0 ||
    filters.priceRange[1] !== 1000 ||
    filters.priceTier !== null ||
    filters.platforms.length > 0 ||
    filters.publisherId !== null ||
    filters.developerId !== null ||
    filters.aiOnly !== 'all' ||
    !filters.excludeSoftware ||
    filters.excludePriceOutliers ||
    filters.minReviews > 0;

  const togglePlatform = (p: 'windows' | 'mac' | 'linux') => {
    const exists = filters.platforms.includes(p);
    onChange({
      ...filters,
      platforms: exists
        ? filters.platforms.filter((item) => item !== p)
        : [...filters.platforms, p],
    });
  };

  return (
    <section className="bi-card rounded-2xl p-5 mb-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#f2c811]/15 text-[#f2c811] border border-[#f2c811]/30">
            <SlidersHorizontal className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-white">
              Power BI Global Slicers &amp; Cross-Filters
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Filtering{' '}
              <span className="font-mono-num text-amber-300 font-semibold">
                {matchedCount.toLocaleString('en-US')}
              </span>{' '}
              of {totalCount.toLocaleString('en-US')} games ({computeMs} ms)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasActiveFilters && (
            <motion.button
              type="button"
              whileTap={reduceMotion ? undefined : { scale: 0.96 }}
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Slicers
            </motion.button>
          )}
          <motion.button
            type="button"
            whileTap={reduceMotion ? undefined : { scale: 0.96 }}
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
            aria-expanded={expanded}
          >
            {expanded ? (
              <>
                Hide Slicers <ChevronUp className="h-3.5 w-3.5" />
              </>
            ) : (
              <>
                Show Slicers <ChevronDown className="h-3.5 w-3.5" />
              </>
            )}
          </motion.button>
        </div>
      </div>

      {/* Collapsible Slicer Controls */}
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={reduceMotion ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="pt-4 mt-4 border-t border-slate-800/80 space-y-4">
              {/* Primary Slicer Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
                <div className="xl:col-span-2">
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                    Search Title / Studio
                  </label>
                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
                    <input
                      type="search"
                      value={searchInput}
                      onChange={(e) => onSearchInputChange(e.target.value)}
                      placeholder="e.g. Counter-Strike, Elden Ring, Valve..."
                      className="w-full rounded-lg bg-slate-900/90 border border-slate-700/80 pl-8 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#f2c811] transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                    Genre
                  </label>
                  <select
                    value={filters.genres[0] ?? ''}
                    onChange={(e) =>
                      onChange({ ...filters, genres: e.target.value ? [e.target.value] : [] })
                    }
                    className="w-full rounded-lg bg-slate-900/90 border border-slate-700/80 px-2.5 py-2 text-xs text-white focus:outline-none focus:border-[#f2c811]"
                  >
                    <option value="">All Genres</option>
                    {genreOptions.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                    Publisher
                  </label>
                  <select
                    value={filters.publisherId ?? ''}
                    onChange={(e) =>
                      onChange({
                        ...filters,
                        publisherId: e.target.value === '' ? null : Number(e.target.value),
                      })
                    }
                    className="w-full rounded-lg bg-slate-900/90 border border-slate-700/80 px-2.5 py-2 text-xs text-white focus:outline-none focus:border-[#f2c811]"
                  >
                    <option value="">All Publishers (82.5K)</option>
                    {topPublishers.slice(0, 120).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                    Developer
                  </label>
                  <select
                    value={filters.developerId ?? ''}
                    onChange={(e) =>
                      onChange({
                        ...filters,
                        developerId: e.target.value === '' ? null : Number(e.target.value),
                      })
                    }
                    className="w-full rounded-lg bg-slate-900/90 border border-slate-700/80 px-2.5 py-2 text-xs text-white focus:outline-none focus:border-[#f2c811]"
                  >
                    <option value="">All Developers (91.8K)</option>
                    {topDevelopers.slice(0, 120).map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                    Price Window
                  </label>
                  <select
                    value={`${filters.priceRange[0]}-${filters.priceRange[1]}`}
                    onChange={(e) => {
                      const [lo, hi] = e.target.value.split('-').map(Number);
                      onChange({ ...filters, priceRange: [lo, hi], priceTier: null });
                    }}
                    className="w-full rounded-lg bg-slate-900/90 border border-slate-700/80 px-2.5 py-2 text-xs text-white focus:outline-none focus:border-[#f2c811]"
                  >
                    <option value="0-1000">All Prices ($0 – $999)</option>
                    <option value="0-0">Free to Play ($0)</option>
                    <option value="0.01-4.99">Budget ($0.01 – $4.99)</option>
                    <option value="5-14.99">Indie ($5 – $14.99)</option>
                    <option value="15-29.99">Mid-Range ($15 – $29.99)</option>
                    <option value="30-70">AAA ($30 – $70)</option>
                    <option value="0-70">Standard Cap (&le; $70)</option>
                  </select>
                </div>
              </div>

              {/* Secondary Slicer Bar */}
              <div className="pt-3 border-t border-slate-800/70 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-400 font-medium">Release Years:</span>
                    <select
                      value={filters.yearRange[0]}
                      onChange={(e) =>
                        onChange({
                          ...filters,
                          yearRange: [Math.min(Number(e.target.value), filters.yearRange[1]), filters.yearRange[1]],
                        })
                      }
                      className="rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1.5 text-xs text-white"
                    >
                      {[1997, 2006, 2012, 2015, 2017, 2020, 2022, 2023, 2024, 2025, 2026].map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                    <span className="text-slate-500">to</span>
                    <select
                      value={filters.yearRange[1]}
                      onChange={(e) =>
                        onChange({
                          ...filters,
                          yearRange: [filters.yearRange[0], Math.max(Number(e.target.value), filters.yearRange[0])],
                        })
                      }
                      className="rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1.5 text-xs text-white"
                    >
                      {[2015, 2018, 2020, 2022, 2023, 2024, 2025, 2026].map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {(['windows', 'mac', 'linux'] as const).map((plat) => {
                      const active = filters.platforms.includes(plat);
                      return (
                        <button
                          key={plat}
                          type="button"
                          onClick={() => togglePlatform(plat)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize border transition-colors cursor-pointer ${
                            active
                              ? 'bg-sky-500/20 text-sky-300 border-sky-400/50'
                              : 'bg-slate-900 text-slate-400 border-slate-700/80 hover:text-white'
                          }`}
                        >
                          {plat}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center rounded-lg bg-slate-900 border border-slate-700/80 p-0.5 text-xs">
                    {(
                      [
                        { id: 'all', label: 'All AI' },
                        { id: 'ai', label: 'Uses AI' },
                        { id: 'non-ai', label: 'No AI' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onChange({ ...filters, aiOnly: opt.id })}
                        className={`px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                          filters.aiOnly === opt.id
                            ? 'bg-[#f2c811] text-slate-950'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
                  <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={filters.excludeSoftware}
                      onChange={(e) => onChange({ ...filters, excludeSoftware: e.target.checked })}
                      className="accent-[#f2c811] rounded"
                    />
                    Exclude Software Tools (1,101)
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={filters.excludePriceOutliers}
                      onChange={(e) => onChange({ ...filters, excludePriceOutliers: e.target.checked })}
                      className="accent-[#f2c811] rounded"
                    />
                    Exclude &gt;$100 Outliers (347)
                  </label>
                  <select
                    value={filters.minReviews}
                    onChange={(e) => onChange({ ...filters, minReviews: Number(e.target.value) })}
                    className="rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1.5 text-xs text-white"
                    aria-label="Minimum reviews filter"
                  >
                    <option value={0}>Any Review Count</option>
                    <option value={20}>&ge; 20 Reviews (Established)</option>
                    <option value={100}>&ge; 100 Reviews</option>
                    <option value={1000}>&ge; 1,000 Reviews (Popular)</option>
                  </select>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active Cross-Filter Chips (Always Visible Even When Collapsed) */}
      {(filters.priceTier !== null ||
        filters.genres.length > 0 ||
        filters.publisherId !== null ||
        filters.developerId !== null) && (
        <div className="mt-4 pt-3 border-t border-slate-800/70 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-amber-300">Active Cross-Filters:</span>
          {filters.genres.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => onChange({ ...filters, genres: filters.genres.filter((x) => x !== g) })}
              className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/20 border border-sky-400/40 px-3 py-1 text-xs font-semibold text-sky-200 cursor-pointer hover:bg-sky-500/30"
            >
              Genre: {g} <X className="h-3.5 w-3.5" />
            </button>
          ))}
          {filters.priceTier && (
            <button
              type="button"
              onClick={() => onChange({ ...filters, priceTier: null })}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-3 py-1 text-xs font-semibold text-emerald-200 cursor-pointer hover:bg-emerald-500/30"
            >
              Tier: {filters.priceTier} <X className="h-3.5 w-3.5" />
            </button>
          )}
          {filters.publisherId !== null && (
            <button
              type="button"
              onClick={() => onChange({ ...filters, publisherId: null })}
              className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 border border-amber-400/40 px-3 py-1 text-xs font-semibold text-amber-200 cursor-pointer hover:bg-amber-500/30"
            >
              Publisher: {publisherNameLookup?.(filters.publisherId) ?? `#${filters.publisherId}`}{' '}
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          {filters.developerId !== null && (
            <button
              type="button"
              onClick={() => onChange({ ...filters, developerId: null })}
              className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/20 border border-violet-400/40 px-3 py-1 text-xs font-semibold text-violet-200 cursor-pointer hover:bg-violet-500/30"
            >
              Developer: {developerNameLookup?.(filters.developerId) ?? `#${filters.developerId}`}{' '}
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}
    </section>
  );
}
