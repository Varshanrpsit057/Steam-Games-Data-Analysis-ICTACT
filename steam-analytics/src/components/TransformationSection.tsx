import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Layers,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import type {
  EdaSummaryData,
  EngineeredFeatureItem,
  TransformationsCatalogData,
} from '../types/analytics';

interface TransformationSectionProps {
  summary: EdaSummaryData;
}

type SortField = 'columnName' | 'category';

const DTYPE_STYLES: Record<EngineeredFeatureItem['dataType'], string> = {
  numeric: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  categorical: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
  boolean: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  date: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
};

export function TransformationSection({ summary }: TransformationSectionProps) {
  const reduceMotion = useReducedMotion();
  const [catalog, setCatalog] = useState<TransformationsCatalogData | null>(null);
  const [loadErr, setLoadErr] = useState<string | null>(null);

  // Filters & Sorting
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedValue(searchInput, 180);
  const [catFilter, setCatFilter] = useState('All');
  const [dtypeFilter, setDtypeFilter] = useState('All');
  const [transTypeFilter, setTransTypeFilter] = useState('All');
  const [sourceFilter, setSourceFilter] = useState('All');
  const [sortBy, setSortBy] = useState<SortField>('category');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  // Pagination & Detail Drawer
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(12);
  const [selectedFeature, setSelectedFeature] = useState<EngineeredFeatureItem | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/data/transformations_detail.json')
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((d: TransformationsCatalogData) => {
        if (active) setCatalog(d);
      })
      .catch((err) => {
        if (active) setLoadErr(err instanceof Error ? err.message : 'Failed to load transformations');
      });
    return () => {
      active = false;
    };
  }, []);

  const filterOptions = useMemo(() => {
    const feats = catalog?.features ?? [];
    return {
      categories: ['All', ...Array.from(new Set(feats.map((f) => f.category)))],
      dtypes: ['All', 'numeric', 'categorical', 'boolean', 'date'],
      transTypes: ['All', ...Array.from(new Set(feats.map((f) => f.transformationType))).sort()],
      sources: ['All', ...Array.from(new Set(feats.map((f) => f.sourceColumn))).sort()],
    };
  }, [catalog]);

  const filteredFeatures = useMemo(() => {
    if (!catalog) return [];
    const q = debouncedSearch.trim().toLowerCase();

    const list = catalog.features.filter((f) => {
      if (catFilter !== 'All' && f.category !== catFilter) return false;
      if (dtypeFilter !== 'All' && f.dataType !== dtypeFilter) return false;
      if (transTypeFilter !== 'All' && f.transformationType !== transTypeFilter) return false;
      if (sourceFilter !== 'All' && f.sourceColumn !== sourceFilter) return false;
      if (q) {
        const match =
          f.columnName.toLowerCase().includes(q) ||
          f.displayName.toLowerCase().includes(q) ||
          f.purpose.toLowerCase().includes(q) ||
          f.sourceColumn.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });

    const mult = sortDir === 'asc' ? 1 : -1;
    return list.slice().sort((a, b) => a[sortBy].localeCompare(b[sortBy]) * mult);
  }, [catalog, debouncedSearch, catFilter, dtypeFilter, transTypeFilter, sourceFilter, sortBy, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filteredFeatures.length / pageSize));
  const safePage = Math.min(page, totalPages - 1);
  const pageSlice = filteredFeatures.slice(safePage * pageSize, (safePage + 1) * pageSize);

  const hasFilters =
    searchInput !== '' ||
    catFilter !== 'All' ||
    dtypeFilter !== 'All' ||
    transTypeFilter !== 'All' ||
    sourceFilter !== 'All';

  const resetAll = () => {
    setSearchInput('');
    setCatFilter('All');
    setDtypeFilter('All');
    setTransTypeFilter('All');
    setSourceFilter('All');
    setPage(0);
  };

  const toggleSort = (field: SortField) => {
    setPage(0);
    if (sortBy === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortDir('asc');
    }
  };

  const SortIcon = ({ field }: { field: SortField }) =>
    sortBy === field ? (
      sortDir === 'asc' ? (
        <ArrowUp className="inline h-3 w-3 text-[#f2c811] ml-1" />
      ) : (
        <ArrowDown className="inline h-3 w-3 text-[#f2c811] ml-1" />
      )
    ) : null;

  if (loadErr) {
    return (
      <div className="bi-card rounded-2xl p-6 text-xs text-rose-300">
        Failed to load engineered feature metadata: {loadErr}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Schema Lineage Banner */}
      <div className="bi-card rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#f2c811] mb-1">
              <Layers className="h-4 w-4" />
              Interactive Feature Engineering Explorer
            </div>
            <h3 className="text-base font-bold text-white">
              {catalog?.totalEngineeredColumns ?? 38} Engineered Columns from steam_eda.py &amp; games_cleaned.csv
            </h3>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Search, filter, and click any column below to inspect exact transformation logic, summary statistics across{' '}
              {summary.kpis.clean_rows.toLocaleString('en-US')} clean records, and real game examples.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono-num text-xs">
            <span className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-300">
              Raw: {summary.kpis.raw_cols} cols
            </span>
            <ArrowRight className="h-4 w-4 text-[#f2c811]" />
            <span className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-sky-300">
              Core: 30 cols
            </span>
            <ArrowRight className="h-4 w-4 text-[#f2c811]" />
            <span className="px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-bold">
              Clean: {summary.kpis.clean_cols} cols (+38 new)
            </span>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bi-card rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="text-xs text-slate-300">
            Showing{' '}
            <span className="font-mono-num font-bold text-[#f2c811]">
              {filteredFeatures.length}
            </span>{' '}
            of {catalog?.totalEngineeredColumns ?? 38} engineered columns
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 px-3 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset Feature Filters
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Search Column
            </label>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-500" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  setPage(0);
                }}
                placeholder="e.g. Log_price, Owners..."
                className="w-full rounded-lg bg-slate-900 border border-slate-700 pl-8 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#f2c811]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Feature Category
            </label>
            <select
              value={catFilter}
              onChange={(e) => {
                setCatFilter(e.target.value);
                setPage(0);
              }}
              className="w-full rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-2 text-xs text-white focus:outline-none focus:border-[#f2c811]"
            >
              {filterOptions.categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Data Type
            </label>
            <select
              value={dtypeFilter}
              onChange={(e) => {
                setDtypeFilter(e.target.value);
                setPage(0);
              }}
              className="w-full rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-2 text-xs text-white focus:outline-none focus:border-[#f2c811]"
            >
              {filterOptions.dtypes.map((d) => (
                <option key={d} value={d}>
                  {d === 'All' ? 'All Data Types' : d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Transformation Type
            </label>
            <select
              value={transTypeFilter}
              onChange={(e) => {
                setTransTypeFilter(e.target.value);
                setPage(0);
              }}
              className="w-full rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-2 text-xs text-white focus:outline-none focus:border-[#f2c811]"
            >
              {filterOptions.transTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Source Column
            </label>
            <select
              value={sourceFilter}
              onChange={(e) => {
                setSourceFilter(e.target.value);
                setPage(0);
              }}
              className="w-full rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-2 text-xs text-white focus:outline-none focus:border-[#f2c811]"
            >
              {filterOptions.sources.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Interactive Feature Explorer Table */}
      <div className="bi-card rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="text-xs text-slate-400">
            Click any column row to inspect real game before/after values and summary statistics
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">Rows per page:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(0);
              }}
              className="rounded-lg bg-slate-900 border border-slate-700 px-2 py-1 text-white"
            >
              <option value={10}>10</option>
              <option value={12}>12</option>
              <option value={20}>20</option>
              <option value={38}>All (38)</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-900 text-slate-300 border-b border-slate-800">
                <th
                  className="px-3.5 py-3 font-bold cursor-pointer hover:text-white whitespace-nowrap"
                  onClick={() => toggleSort('columnName')}
                >
                  Column Name <SortIcon field="columnName" />
                </th>
                <th className="px-3.5 py-3 font-bold whitespace-nowrap">Display Name</th>
                <th
                  className="px-3.5 py-3 font-bold cursor-pointer hover:text-white whitespace-nowrap"
                  onClick={() => toggleSort('category')}
                >
                  Category <SortIcon field="category" />
                </th>
                <th className="px-3.5 py-3 font-bold whitespace-nowrap">Data Type</th>
                <th className="px-3.5 py-3 font-bold whitespace-nowrap">Source Column</th>
                <th className="px-3.5 py-3 font-bold whitespace-nowrap">Transformation</th>
                <th className="px-3.5 py-3 font-bold min-w-[240px]">Purpose</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {!catalog ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                    Loading 38 engineered columns...
                  </td>
                </tr>
              ) : pageSlice.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                    No engineered columns match the active filters.
                  </td>
                </tr>
              ) : (
                pageSlice.map((f) => (
                  <tr
                    key={f.columnName}
                    onClick={() => setSelectedFeature(f)}
                    className="hover:bg-slate-800/55 transition-colors cursor-pointer"
                  >
                    <td className="px-3.5 py-3 whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5 font-mono-num font-semibold text-[#f2c811]">
                        {f.columnName}
                        <ExternalLink className="h-3 w-3 text-slate-500" />
                      </div>
                    </td>
                    <td className="px-3.5 py-3 font-semibold text-white whitespace-nowrap">
                      {f.displayName}
                    </td>
                    <td className="px-3.5 py-3 text-slate-300 whitespace-nowrap">
                      {f.category}
                    </td>
                    <td className="px-3.5 py-3 whitespace-nowrap">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full border text-[10.5px] font-semibold capitalize ${DTYPE_STYLES[f.dataType]}`}
                      >
                        {f.dataType}
                      </span>
                    </td>
                    <td className="px-3.5 py-3 font-mono-num text-slate-300 whitespace-nowrap">
                      {f.sourceColumn}
                    </td>
                    <td className="px-3.5 py-3 whitespace-nowrap">
                      <span className="font-semibold text-sky-300">{f.transformationType}</span>
                    </td>
                    <td className="px-3.5 py-3 text-slate-300 leading-relaxed">
                      {f.purpose}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
          <div>
            Showing{' '}
            <span className="font-mono-num text-white font-semibold">
              {filteredFeatures.length === 0 ? 0 : safePage * pageSize + 1}
            </span>
            –
            <span className="font-mono-num text-white font-semibold">
              {Math.min((safePage + 1) * pageSize, filteredFeatures.length)}
            </span>{' '}
            of <span className="font-mono-num text-white">{filteredFeatures.length}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1.5 text-slate-200 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Prev
            </button>
            <span className="font-mono-num text-slate-300">
              Page {safePage + 1} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages - 1}
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1.5 text-slate-200 disabled:opacity-40 cursor-pointer"
            >
              Next <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Column Detail Inspection Modal */}
      <AnimatePresence>
        {selectedFeature && (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
            onClick={() => setSelectedFeature(null)}
          >
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18 }}
              className="bi-card max-w-3xl w-full max-h-[90vh] overflow-y-auto rounded-2xl p-6 border border-slate-700"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className="font-mono-num text-xs font-bold text-[#f2c811]">
                      {selectedFeature.columnName}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full border text-[10.5px] font-semibold capitalize ${DTYPE_STYLES[selectedFeature.dataType]}`}
                    >
                      {selectedFeature.dataType}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 text-[10.5px] font-semibold">
                      {selectedFeature.category}
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold text-white">
                    {selectedFeature.displayName}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedFeature(null)}
                  className="rounded-lg bg-slate-800 hover:bg-slate-700 p-1.5 text-slate-300 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Formula & Purpose */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-4 text-xs">
                <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3.5">
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-sky-300 mb-1">
                    Transformation ({selectedFeature.transformationType})
                  </div>
                  <p className="text-slate-300 mb-2">
                    Source: <strong className="text-white">{selectedFeature.sourceColumn}</strong>
                  </p>
                  <code className="block font-mono-num text-[11px] bg-slate-950 border border-slate-800 rounded-lg p-2 text-emerald-300">
                    {selectedFeature.formula}
                  </code>
                </div>

                <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3.5">
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#f2c811] mb-1">
                    Business Purpose
                  </div>
                  <p className="text-slate-300 leading-relaxed">{selectedFeature.purpose}</p>
                </div>
              </div>

              {/* Relevant Summary Statistics */}
              <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-4 mb-4">
                <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                  Verified Dataset Summary Statistics ({selectedFeature.stats.nonNullCount.toLocaleString('en-US')} populated &bull; {selectedFeature.stats.nonNullPct}%)
                </div>

                {selectedFeature.dataType === 'numeric' && (
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
                    {[
                      ['Mean', selectedFeature.stats.mean],
                      ['Median', selectedFeature.stats.median],
                      ['Min', selectedFeature.stats.min],
                      ['Max', selectedFeature.stats.max],
                      ['Std Dev', selectedFeature.stats.std],
                    ].map(([lbl, val]) => (
                      <div key={String(lbl)} className="rounded-lg bg-slate-950/80 border border-slate-800 p-2.5">
                        <div className="text-[10px] uppercase text-slate-400">{lbl}</div>
                        <div className="font-mono-num font-bold text-white mt-0.5">
                          {typeof val === 'number' ? val.toLocaleString('en-US') : String(val ?? '—')}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {selectedFeature.dataType === 'boolean' && (
                  <div className="grid grid-cols-3 gap-3 text-xs">
                    <div className="rounded-lg bg-slate-950/80 border border-slate-800 p-2.5">
                      <div className="text-[10px] uppercase text-slate-400">True (1)</div>
                      <div className="font-mono-num font-bold text-emerald-300 mt-0.5">
                        {selectedFeature.stats.trueCount?.toLocaleString('en-US')} ({selectedFeature.stats.truePct}%)
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-950/80 border border-slate-800 p-2.5">
                      <div className="text-[10px] uppercase text-slate-400">False (0)</div>
                      <div className="font-mono-num font-bold text-slate-200 mt-0.5">
                        {selectedFeature.stats.falseCount?.toLocaleString('en-US')}
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-950/80 border border-slate-800 p-2.5">
                      <div className="text-[10px] uppercase text-slate-400">Unique Values</div>
                      <div className="font-mono-num font-bold text-white mt-0.5">
                        {selectedFeature.stats.nunique}
                      </div>
                    </div>
                  </div>
                )}

                {selectedFeature.dataType === 'date' && (
                  <div className="grid grid-cols-3 gap-3 text-xs">
                    <div className="rounded-lg bg-slate-950/80 border border-slate-800 p-2.5">
                      <div className="text-[10px] uppercase text-slate-400">Earliest Date</div>
                      <div className="font-mono-num font-bold text-white mt-0.5">
                        {String(selectedFeature.stats.min ?? '—')}
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-950/80 border border-slate-800 p-2.5">
                      <div className="text-[10px] uppercase text-slate-400">Latest Date</div>
                      <div className="font-mono-num font-bold text-white mt-0.5">
                        {String(selectedFeature.stats.max ?? '—')}
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-950/80 border border-slate-800 p-2.5">
                      <div className="text-[10px] uppercase text-slate-400">Unique Dates</div>
                      <div className="font-mono-num font-bold text-white mt-0.5">
                        {selectedFeature.stats.nunique.toLocaleString('en-US')}
                      </div>
                    </div>
                  </div>
                )}

                {selectedFeature.dataType === 'categorical' && (
                  <div className="space-y-2 text-xs">
                    {(selectedFeature.stats.topValues ?? []).map((tv) => (
                      <div key={tv.value} className="flex items-center justify-between gap-3">
                        <span className="text-slate-200 font-medium truncate">{tv.value}</span>
                        <span className="font-mono-num text-sky-300 shrink-0">
                          {tv.count.toLocaleString('en-US')} ({tv.pct}%)
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Real Dataset Examples */}
              <div>
                <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Actual Sample Games From games_cleaned.csv
                </div>
                <div className="overflow-x-auto rounded-xl border border-slate-800">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-900 text-slate-300 border-b border-slate-800">
                        <th className="px-3 py-2 font-bold">AppID &amp; Game</th>
                        <th className="px-3 py-2 font-bold">Original ({selectedFeature.sourceColumn})</th>
                        <th className="px-3 py-2 font-bold">Transformed ({selectedFeature.columnName})</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {selectedFeature.examples.map((ex) => (
                        <tr key={ex.appId} className="hover:bg-slate-800/40">
                          <td className="px-3 py-2">
                            <div className="font-semibold text-white">{ex.name}</div>
                            <div className="font-mono-num text-[10px] text-slate-400">AppID {ex.appId}</div>
                          </td>
                          <td className="px-3 py-2 font-mono-num text-rose-300">{ex.originalValue}</td>
                          <td className="px-3 py-2 font-mono-num text-emerald-300 font-semibold">
                            {ex.transformedValue}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
