import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { FilterRibbon } from './components/FilterRibbon';
import { GameDetailModal } from './components/GameDetailModal';
import { OverviewSection } from './components/OverviewSection';
import { MobileHeader, Sidebar } from './components/Sidebar';
import { useDebouncedValue } from './hooks/useDebouncedValue';
import type {
  DashboardFilters,
  EdaSummaryData,
  FilteredAggregates,
  GamesCoreData,
  GamesTextData,
  SectionId,
} from './types/analytics';
import { computeFilteredAggregates } from './utils/analyticsEngine';

// Lazy-load secondary analytical sections for snappy initial paint
const DataExplorerSection = lazy(() =>
  import('./components/DataExplorerSection').then((m) => ({ default: m.DataExplorerSection }))
);
const CleaningSection = lazy(() =>
  import('./components/CleaningSection').then((m) => ({ default: m.CleaningSection }))
);
const StatisticsSection = lazy(() =>
  import('./components/StatisticsSection').then((m) => ({ default: m.StatisticsSection }))
);
const VisualizationsSection = lazy(() =>
  import('./components/VisualizationsSection').then((m) => ({ default: m.VisualizationsSection }))
);
const TransformationSection = lazy(() =>
  import('./components/TransformationSection').then((m) => ({ default: m.TransformationSection }))
);
const InsightsSection = lazy(() =>
  import('./components/InsightsSection').then((m) => ({ default: m.InsightsSection }))
);

const DEFAULT_FILTERS: DashboardFilters = {
  search: '',
  genres: [],
  yearRange: [1997, 2026],
  priceRange: [0, 1000],
  priceTier: null,
  platforms: [],
  publisherId: null,
  developerId: null,
  aiOnly: 'all',
  excludeSoftware: true,
  excludePriceOutliers: false,
  minReviews: 0,
};

function buildInitialSummaryAggregates(summary: EdaSummaryData): FilteredAggregates {
  const k = summary.kpis;
  return {
    matchedCount: k.clean_rows,
    matchedIndices: [],
    computeMs: 0,
    kpis: {
      totalGames: k.clean_rows,
      freeCount: k.free_games_count,
      freePct: k.free_games_pct,
      avgPaidPrice: k.avg_price_paid_clean,
      medianPrice: k.median_price_all,
      avgApprovalPct: k.avg_review_score_pct,
      avgMetacritic: k.avg_metacritic,
      ratedMetacriticCount: k.rated_metacritic_count,
      aiCount: k.ai_games_count,
      aiPct: k.ai_games_pct,
      success50kCount: k.success_50k_count,
      success50kPct: k.success_50k_pct,
      totalPositive: 0,
      avgCleanPlaytimeHrs: k.avg_playtime_clean_mean,
      crossPlatformPct: k.cross_platform_pct,
    },
    yearly: summary.yearly.map((y) => ({
      year: y.Release_year,
      total: y.total_games,
      ai: y.ai_games,
      aiPct: y.ai_share_pct,
      avgApproval: null,
    })),
    priceTiers: summary.price_tiers.map((p) => ({
      tier: p.Price_tier,
      count: p.count,
      success50kPct: p.success_50k_pct,
      medianApproval: p.median_score,
    })),
    topGenres: summary.top_genres.map((g) => ({
      genre: g.Genre,
      count: g.count,
      success50kPct: g.success_50k_pct,
      avgApproval: g.median_score_pct,
      medianPlaytimeHrs: g.median_playtime_hrs,
    })),
    topPublishers: summary.top_publishers.slice(0, 10).map((p, i) => ({
      id: i,
      name: p.Publisher,
      titles: p.titles,
      totalPositive: p.total_positive,
      success50kPct: p.success_50k_pct,
    })),
    topDevelopers: summary.top_developers.slice(0, 10).map((d, i) => ({
      id: i,
      name: d.Developer,
      titles: 0,
      totalPositive: d.total_positive,
      success50kPct: 0,
    })),
    platforms: [
      { name: 'Windows', count: Math.round((k.windows_pct / 100) * k.clean_rows), pct: k.windows_pct, success50kPct: 0 },
      { name: 'Mac', count: Math.round((k.mac_pct / 100) * k.clean_rows), pct: k.mac_pct, success50kPct: 0 },
      { name: 'Linux', count: Math.round((k.linux_pct / 100) * k.clean_rows), pct: k.linux_pct, success50kPct: 0 },
      { name: 'Cross-Platform (2+ OS)', count: k.cross_platform_count, pct: k.cross_platform_pct, success50kPct: k.cross_os_50k_pct },
    ],
    languages: summary.languages.map((l) => ({
      bucket: l.Language_bucket,
      count: l.count,
      success50kPct: l.success_50k_pct,
    })),
    scatterSample: [],
  };
}

const SECTION_TITLES: Record<SectionId, { title: string; desc: string }> = {
  overview: {
    title: 'Executive Analytics Dashboard',
    desc: 'Cross-filtered KPIs and Apache ECharts visuals across all 145,798 cleaned Steam records.',
  },
  explorer: {
    title: 'Live Steam Game Catalog Explorer',
    desc: 'Search, sort, and drill into individual records across the entire cleaned Steam dataset.',
  },
  cleaning: {
    title: 'Data Cleaning & Anomaly Pipeline',
    desc: 'Audit of 1.76M null cells, Playtest stub removal, AppID deduplication, sentinel zeros, and Tukey IQR outliers.',
  },
  statistics: {
    title: 'Statistical Analysis & Normality Lab',
    desc: 'Central tendency, dispersion, skewness, excess kurtosis, and log-transformation diagnostics.',
  },
  visualizations: {
    title: 'Python EDA Visualizations (Matplotlib & Seaborn)',
    desc: 'All 8 analytical figures paired with interactive ECharts correlation heatmap and beginner explanations.',
  },
  transformation: {
    title: 'Data Transformation & Feature Engineering',
    desc: 'How 38 engineered columns transformed raw text ranges, dates, and lists into modeling-ready signals.',
  },
  insights: {
    title: 'Steam Industry Strategic Insights',
    desc: 'Key findings on AI adoption, pricing psychology, power-law review concentration, genres, and localization ROI.',
  },
};

export function App() {
  const [activeSection, setActiveSection] = useState<SectionId>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [summary, setSummary] = useState<EdaSummaryData | null>(null);
  const [core, setCore] = useState<GamesCoreData | null>(null);
  const [text, setText] = useState<GamesTextData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [filters, setFilters] = useState<DashboardFilters>(DEFAULT_FILTERS);
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedValue(searchInput, 180);

  const [inspectIdx, setInspectIdx] = useState<number | null>(null);

  // Sync debounced search into filters
  const effectiveFilters = useMemo<DashboardFilters>(
    () => ({ ...filters, search: debouncedSearch }),
    [filters, debouncedSearch]
  );

  // Progressive data loading: fast 20KB summary first, then columnar core + text
  useEffect(() => {
    let active = true;
    fetch('/data/eda_summary.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data: EdaSummaryData) => {
        if (active) setSummary(data);
        return Promise.all([
          fetch('/data/games_core.json').then((r) => r.json()),
          fetch('/data/games_text.json').then((r) => r.json()),
        ]);
      })
      .then(([coreData, textData]: [GamesCoreData, GamesTextData]) => {
        if (!active) return;
        textData.namesLower = textData.names.map((s) => s.toLowerCase());
        textData.pubsLower = textData.publishers.map((s) => s.toLowerCase());
        textData.devsLower = textData.developers.map((s) => s.toLowerCase());
        setCore(coreData);
        setText(textData);
      })
      .catch((err) => {
        if (active) setLoadError(err instanceof Error ? err.message : 'Failed to load data');
      });

    return () => {
      active = false;
    };
  }, []);

  const aggregates = useMemo<FilteredAggregates | null>(() => {
    if (core) {
      return computeFilteredAggregates(core, text, effectiveFilters);
    }
    if (summary) {
      return buildInitialSummaryAggregates(summary);
    }
    return null;
  }, [core, text, summary, effectiveFilters]);

  const handleReset = () => {
    setSearchInput('');
    setFilters(DEFAULT_FILTERS);
  };

  if (loadError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0b0f17] text-rose-300 p-6">
        <div className="bi-card rounded-2xl p-6 max-w-md text-center">
          <h1 className="text-lg font-bold text-white mb-2">Dataset Load Error</h1>
          <p className="text-xs text-slate-300">{loadError}</p>
        </div>
      </div>
    );
  }

  if (!summary || !aggregates) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0b0f17] text-slate-300">
        <div className="text-center space-y-2">
          <div className="h-8 w-8 mx-auto rounded-full border-2 border-[#f2c811] border-t-transparent animate-spin" />
          <p className="text-xs font-medium text-slate-400">Loading SteamPulse BI analytics workspace...</p>
        </div>
      </div>
    );
  }

  const showFilterRibbon =
    activeSection === 'overview' || activeSection === 'explorer' || activeSection === 'insights';

  const headerMeta = SECTION_TITLES[activeSection];

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bi-backdrop text-slate-100 lg:flex">
        <Sidebar
          activeSection={activeSection}
          onSelectSection={setActiveSection}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
          matchedCount={aggregates.matchedCount}
          totalCount={core?.count ?? summary.kpis.clean_rows}
          computeMs={aggregates.computeMs}
          isFullDataReady={core !== null && text !== null}
        />

        <div className="flex-1 min-w-0 flex flex-col">
          <MobileHeader
            onOpenMobile={() => setMobileOpen(true)}
            matchedCount={aggregates.matchedCount}
          />

          <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-10 py-7 pb-20">
            {/* Power BI Top Context Header */}
            <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#f2c811]/12 border border-[#f2c811]/30 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#f2c811] mb-2.5">
                  <Sparkles className="h-3.5 w-3.5" />
                  Steam Games EDA &bull; {summary.kpis.raw_rows.toLocaleString('en-US')} Raw &rarr;{' '}
                  {summary.kpis.clean_rows.toLocaleString('en-US')} Clean
                </div>
                <h1 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-white">
                  {headerMeta.title}
                </h1>
                <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-3xl leading-relaxed">
                  {headerMeta.desc}
                </p>
              </div>

              {!core && (
                <div className="text-xs px-3 py-1.5 rounded-lg bg-sky-500/10 border border-sky-500/30 text-sky-300">
                  Streaming full 145,798-record columnar engine...
                </div>
              )}
            </header>

            {/* Persistent Interactive Power BI Slicer Ribbon */}
            {showFilterRibbon && (
              <FilterRibbon
                filters={filters}
                onChange={setFilters}
                onReset={handleReset}
                searchInput={searchInput}
                onSearchInputChange={setSearchInput}
                availableGenres={core?.dictionaries.genres ?? summary.top_genres.map((g) => g.Genre)}
                topPublishers={core?.dictionaries.topPublishers ?? []}
                topDevelopers={core?.dictionaries.topDevelopers ?? []}
                publisherNameLookup={(id) => text?.publishers[id] ?? `Publisher #${id}`}
                developerNameLookup={(id) => text?.developers[id] ?? `Developer #${id}`}
                matchedCount={aggregates.matchedCount}
                totalCount={core?.count ?? summary.kpis.clean_rows}
                computeMs={aggregates.computeMs}
              />
            )}

            {/* Animated Section Content */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSection}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
              >
                <Suspense
                  fallback={
                    <div className="bi-card rounded-2xl p-10 text-center text-xs text-slate-400">
                      Loading analytics module...
                    </div>
                  }
                >
                  {activeSection === 'overview' && (
                    <OverviewSection
                      aggregates={aggregates}
                      filters={filters}
                      onChangeFilters={setFilters}
                      core={core}
                      text={text}
                      onInspectGame={setInspectIdx}
                    />
                  )}
                  {activeSection === 'explorer' && (
                    <DataExplorerSection
                      core={core}
                      text={text}
                      matchedIndices={aggregates.matchedIndices}
                      onInspectGame={setInspectIdx}
                    />
                  )}
                  {activeSection === 'cleaning' && <CleaningSection summary={summary} />}
                  {activeSection === 'statistics' && (
                    <StatisticsSection summary={summary} core={core} />
                  )}
                  {activeSection === 'visualizations' && <VisualizationsSection summary={summary} />}
                  {activeSection === 'transformation' && <TransformationSection summary={summary} />}
                  {activeSection === 'insights' && (
                    <InsightsSection summary={summary} aggregates={aggregates} />
                  )}
                </Suspense>
              </motion.div>
            </AnimatePresence>
          </main>
        </div>

        <GameDetailModal
          gameIdx={inspectIdx}
          onClose={() => setInspectIdx(null)}
          core={core}
          text={text}
        />
      </div>
    </MotionConfig>
  );
}

export default App;
