import { useMemo, useState } from 'react';
import type { EChartsOption } from 'echarts';
import {
  Award,
  Bot,
  Clock,
  Coins,
  Gamepad2,
  Laptop,
  Star,
  TrendingUp,
} from 'lucide-react';
import type {
  DashboardFilters,
  FilteredAggregates,
  GamesCoreData,
  GamesTextData,
} from '../types/analytics';
import { formatCompactNumber } from '../utils/analyticsEngine';
import { EChartPanel } from './EChartPanel';
import { KpiCard } from './KpiCard';

interface OverviewSectionProps {
  aggregates: FilteredAggregates;
  filters: DashboardFilters;
  onChangeFilters: (next: DashboardFilters) => void;
  core: GamesCoreData | null;
  text: GamesTextData | null;
  onInspectGame: (idx: number) => void;
}

type OverviewTab = 'market' | 'genres' | 'engagement' | 'all';

const TOOLTIP_BASE = {
  confine: true,
  backgroundColor: 'rgba(13, 19, 31, 0.96)',
  borderColor: 'rgba(242, 200, 17, 0.35)',
  borderWidth: 1,
  padding: [10, 14],
  textStyle: { color: '#f1f5f9', fontSize: 12 },
};

export function OverviewSection({
  aggregates,
  filters,
  onChangeFilters,
  text,
  onInspectGame,
}: OverviewSectionProps) {
  const [overviewTab, setOverviewTab] = useState<OverviewTab>('market');
  const [genreMetric, setGenreMetric] = useState<'count' | 'success50kPct' | 'medianPlaytimeHrs'>('count');
  const [studioMode, setStudioMode] = useState<'publishers' | 'developers'>('publishers');

  const k = aggregates.kpis;

  // 1. Annual Releases & Generative AI Surge
  const yearlyOption: EChartsOption = useMemo(() => {
    const years = aggregates.yearly.map((d) => String(d.year));
    const totals = aggregates.yearly.map((d) => d.total);
    const aiCounts = aggregates.yearly.map((d) => d.ai);
    const aiShares = aggregates.yearly.map((d) => d.aiPct);

    return {
      tooltip: {
        ...TOOLTIP_BASE,
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
      },
      legend: {
        top: 2,
        left: 'center',
        itemGap: 18,
        textStyle: { color: '#cbd5e1', fontSize: 11.5 },
      },
      grid: {
        left: 16,
        right: 16,
        top: 64,
        bottom: 58,
        containLabel: true,
      },
      dataZoom: [
        { type: 'inside', start: 0, end: 100 },
        {
          type: 'slider',
          height: 18,
          bottom: 8,
          borderColor: '#334155',
          backgroundColor: '#0f172a',
          fillerColor: 'rgba(242, 200, 17, 0.18)',
          textStyle: { color: '#94a3b8', fontSize: 10 },
        },
      ],
      xAxis: {
        type: 'category',
        data: years,
        axisLine: { lineStyle: { color: '#334155' } },
        axisLabel: { color: '#cbd5e1', fontSize: 11, hideOverlap: true },
      },
      yAxis: [
        {
          type: 'value',
          name: 'Releases',
          nameGap: 14,
          nameTextStyle: { color: '#94a3b8', fontSize: 11, align: 'left' },
          splitLine: { lineStyle: { color: 'rgba(148,163,184,0.1)' } },
          axisLabel: {
            color: '#94a3b8',
            fontSize: 11,
            formatter: (v: number) => formatCompactNumber(v),
          },
        },
        {
          type: 'value',
          name: 'AI %',
          nameGap: 14,
          nameTextStyle: { color: '#10b981', fontSize: 11, align: 'right' },
          splitLine: { show: false },
          axisLabel: { color: '#10b981', fontSize: 11, formatter: '{value}%' },
        },
      ],
      series: [
        {
          name: 'Total Releases',
          type: 'bar',
          barMaxWidth: 26,
          data: totals,
          itemStyle: { color: '#38bdf8', borderRadius: [4, 4, 0, 0] },
          emphasis: { itemStyle: { color: '#f2c811' } },
        },
        {
          name: 'AI Disclosed',
          type: 'bar',
          barMaxWidth: 26,
          data: aiCounts,
          itemStyle: { color: '#f59e0b', borderRadius: [4, 4, 0, 0] },
        },
        {
          name: 'AI Share (%)',
          type: 'line',
          yAxisIndex: 1,
          smooth: true,
          symbolSize: 7,
          data: aiShares,
          lineStyle: { width: 2.5, color: '#10b981' },
          itemStyle: { color: '#10b981' },
        },
      ],
    };
  }, [aggregates.yearly]);

  // 2. Price Tier Cross-Filter Chart
  const priceTierOption: EChartsOption = useMemo(() => {
    const items = aggregates.priceTiers.filter((t) => t.tier !== 'Outlier (>$70)');
    const shortLabels = items.map((i) => {
      if (i.tier.startsWith('Free')) return 'Free ($0)';
      if (i.tier.startsWith('Budget')) return 'Budget\n$0.01–$4.99';
      if (i.tier.startsWith('Indie')) return 'Indie\n$5–$14.99';
      if (i.tier.startsWith('Mid-Range')) return 'Mid-Range\n$15–$29.99';
      return 'AAA\n$30–$70';
    });

    return {
      tooltip: {
        ...TOOLTIP_BASE,
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: unknown) => {
          const arr = Array.isArray(params) ? params : [params];
          const first = arr[0] as { dataIndex?: number };
          const row = items[first?.dataIndex ?? 0];
          if (!row) return '';
          return `<strong>${row.tier}</strong><br/>Titles: ${row.count.toLocaleString('en-US')}<br/>50k+ Owners Rate: ${row.success50kPct}%<br/>Median Approval: ${row.medianApproval ?? '—'}%<br/><span style="color:#f2c811">Click bar to cross-filter</span>`;
        },
      },
      legend: {
        top: 2,
        left: 'center',
        itemGap: 18,
        textStyle: { color: '#cbd5e1', fontSize: 11.5 },
      },
      grid: {
        left: 16,
        right: 16,
        top: 64,
        bottom: 24,
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: shortLabels,
        axisLabel: { color: '#cbd5e1', fontSize: 11, interval: 0, lineHeight: 15 },
        axisLine: { lineStyle: { color: '#334155' } },
      },
      yAxis: [
        {
          type: 'value',
          name: '50k+ Rate',
          nameGap: 14,
          nameTextStyle: { color: '#94a3b8', fontSize: 11, align: 'left' },
          splitLine: { lineStyle: { color: 'rgba(148,163,184,0.1)' } },
          axisLabel: { color: '#94a3b8', fontSize: 11, formatter: '{value}%' },
        },
        {
          type: 'value',
          name: 'Approval',
          nameGap: 14,
          min: 50,
          max: 100,
          nameTextStyle: { color: '#f2c811', fontSize: 11, align: 'right' },
          splitLine: { show: false },
          axisLabel: { color: '#f2c811', fontSize: 11, formatter: '{value}%' },
        },
      ],
      series: [
        {
          name: '50k+ Owners Rate (%)',
          type: 'bar',
          barMaxWidth: 42,
          data: items.map((i) => ({
            value: i.success50kPct,
            itemStyle: {
              color: filters.priceTier === i.tier ? '#f2c811' : '#38bdf8',
              borderRadius: [6, 6, 0, 0],
            },
          })),
        },
        {
          name: 'Median Approval (%)',
          type: 'line',
          yAxisIndex: 1,
          symbolSize: 8,
          data: items.map((i) => i.medianApproval),
          lineStyle: { width: 2.5, color: '#f2c811' },
          itemStyle: { color: '#f2c811' },
        },
      ],
    };
  }, [aggregates.priceTiers, filters.priceTier]);

  // 3. Top 12 Genres Cross-Filter Bar
  const genreOption: EChartsOption = useMemo(() => {
    const sorted = [...aggregates.topGenres].sort((a, b) => {
      const va = a[genreMetric] ?? 0;
      const vb = b[genreMetric] ?? 0;
      return va - vb;
    });
    const labelMap = {
      count: 'Catalog Titles',
      success50kPct: '50k+ Owners Rate (%)',
      medianPlaytimeHrs: 'Avg Clean Playtime (hrs)',
    };

    return {
      tooltip: {
        ...TOOLTIP_BASE,
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: unknown) => {
          const arr = Array.isArray(params) ? params : [params];
          const first = arr[0] as { dataIndex?: number };
          const row = sorted[first?.dataIndex ?? 0];
          if (!row) return '';
          return `<strong>${row.genre}</strong><br/>Titles: ${row.count.toLocaleString('en-US')}<br/>50k+ Hit Rate: ${row.success50kPct}%<br/>Avg Clean Playtime: ${row.medianPlaytimeHrs ?? '—'} hrs<br/><span style="color:#f2c811">Click bar to cross-filter</span>`;
        },
      },
      grid: {
        left: 14,
        right: 28,
        top: 16,
        bottom: 16,
        containLabel: true,
      },
      xAxis: {
        type: 'value',
        splitLine: { lineStyle: { color: 'rgba(148,163,184,0.1)' } },
        axisLabel: {
          color: '#94a3b8',
          fontSize: 11,
          hideOverlap: true,
          formatter: (v: number) =>
            genreMetric === 'count'
              ? formatCompactNumber(v)
              : genreMetric === 'success50kPct'
              ? `${v}%`
              : `${v}h`,
        },
      },
      yAxis: {
        type: 'category',
        data: sorted.map((g) => g.genre),
        axisLabel: {
          color: '#e2e8f0',
          fontSize: 11.5,
          width: 140,
          overflow: 'truncate',
        },
        axisLine: { lineStyle: { color: '#334155' } },
      },
      series: [
        {
          name: labelMap[genreMetric],
          type: 'bar',
          barMaxWidth: 20,
          data: sorted.map((g) => ({
            value: g[genreMetric] ?? 0,
            itemStyle: {
              color: filters.genres.includes(g.genre)
                ? '#f2c811'
                : genreMetric === 'count'
                ? '#60a5fa'
                : genreMetric === 'success50kPct'
                ? '#10b981'
                : '#a78bfa',
              borderRadius: [0, 5, 5, 0],
            },
          })),
        },
      ],
    };
  }, [aggregates.topGenres, genreMetric, filters.genres]);

  // 4. Top Studios Leaderboard
  const studioOption: EChartsOption = useMemo(() => {
    const list =
      studioMode === 'publishers' ? aggregates.topPublishers : aggregates.topDevelopers;
    const reversed = [...list].reverse();
    const activeId = studioMode === 'publishers' ? filters.publisherId : filters.developerId;

    return {
      tooltip: {
        ...TOOLTIP_BASE,
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: unknown) => {
          const arr = Array.isArray(params) ? params : [params];
          const first = arr[0] as { dataIndex?: number };
          const row = reversed[first?.dataIndex ?? 0];
          if (!row) return '';
          return `<strong>${row.name}</strong><br/>Positive Reviews: ${row.totalPositive.toLocaleString('en-US')}<br/>Titles: ${row.titles} | 50k+ Rate: ${row.success50kPct}%<br/><span style="color:#f2c811">Click bar to cross-filter</span>`;
        },
      },
      grid: {
        left: 14,
        right: 28,
        top: 16,
        bottom: 16,
        containLabel: true,
      },
      xAxis: {
        type: 'value',
        splitLine: { lineStyle: { color: 'rgba(148,163,184,0.1)' } },
        axisLabel: {
          color: '#94a3b8',
          fontSize: 11,
          hideOverlap: true,
          formatter: (v: number) => formatCompactNumber(v),
        },
      },
      yAxis: {
        type: 'category',
        data: reversed.map((s) => s.name),
        axisLabel: {
          color: '#e2e8f0',
          fontSize: 11.5,
          width: 145,
          overflow: 'truncate',
        },
        axisLine: { lineStyle: { color: '#334155' } },
      },
      series: [
        {
          name: 'Total Positive Reviews',
          type: 'bar',
          barMaxWidth: 20,
          data: reversed.map((s) => ({
            value: s.totalPositive,
            studioId: s.id,
            itemStyle: {
              color: activeId === s.id ? '#f2c811' : '#38bdf8',
              borderRadius: [0, 5, 5, 0],
            },
          })),
        },
      ],
    };
  }, [aggregates.topPublishers, aggregates.topDevelopers, studioMode, filters.publisherId, filters.developerId]);

  // 5. Metacritic vs Player Approval Interactive Scatter
  const scatterOption: EChartsOption = useMemo(() => {
    const pts = aggregates.scatterSample.map((p) => [
      p.metacritic,
      p.approval,
      p.positive,
      p.price,
      p.idx,
    ]);
    return {
      tooltip: {
        ...TOOLTIP_BASE,
        trigger: 'item',
        formatter: (params: unknown) => {
          const p = params as { value?: number[] };
          const v = p.value ?? [];
          const gameIdx = v[4];
          const gameName = text?.names[gameIdx] ?? `Game #${gameIdx}`;
          return `<strong>${gameName}</strong><br/>Metacritic: ${v[0]}<br/>Steam Approval: ${v[1]}%<br/>Positive Reviews: ${Number(v[2]).toLocaleString('en-US')}<br/>Price: $${Number(v[3]).toFixed(2)}<br/><span style="color:#f2c811">Click dot for full details</span>`;
        },
      },
      dataZoom: [
        { type: 'inside', xAxisIndex: 0 },
        { type: 'inside', yAxisIndex: 0 },
      ],
      grid: {
        left: 18,
        right: 22,
        top: 40,
        bottom: 24,
        containLabel: true,
      },
      xAxis: {
        type: 'value',
        name: 'Metacritic Score',
        nameLocation: 'middle',
        nameGap: 28,
        min: 20,
        max: 100,
        nameTextStyle: { color: '#94a3b8', fontSize: 11 },
        splitLine: { lineStyle: { color: 'rgba(148,163,184,0.1)' } },
        axisLabel: { color: '#94a3b8', fontSize: 11 },
      },
      yAxis: {
        type: 'value',
        name: 'Approval %',
        nameGap: 14,
        min: 10,
        max: 100,
        nameTextStyle: { color: '#94a3b8', fontSize: 11, align: 'left' },
        splitLine: { lineStyle: { color: 'rgba(148,163,184,0.1)' } },
        axisLabel: { color: '#94a3b8', fontSize: 11, formatter: '{value}%' },
      },
      series: [
        {
          type: 'scatter',
          data: pts,
          symbolSize: (val: number[]) => Math.max(6, Math.min(20, Math.log10((val[2] || 1) + 1) * 3.2)),
          itemStyle: {
            color: 'rgba(56, 189, 248, 0.72)',
            borderColor: '#f2c811',
            borderWidth: 0.7,
          },
          emphasis: {
            scale: 1.4,
            itemStyle: { color: '#f2c811' },
          },
        },
      ],
    };
  }, [aggregates.scatterSample, text]);

  // 6. Localization ROI Bar Chart
  const locOption: EChartsOption = useMemo(() => {
    return {
      tooltip: {
        ...TOOLTIP_BASE,
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: unknown) => {
          const arr = Array.isArray(params) ? params : [params];
          const first = arr[0] as { dataIndex?: number };
          const row = aggregates.languages[first?.dataIndex ?? 0];
          if (!row) return '';
          return `<strong>${row.bucket}</strong><br/>Games: ${row.count.toLocaleString('en-US')}<br/>50k+ Owners Rate: ${row.success50kPct}%`;
        },
      },
      grid: {
        left: 16,
        right: 22,
        top: 42,
        bottom: 20,
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: aggregates.languages.map((l) => l.bucket),
        axisLabel: { color: '#cbd5e1', fontSize: 11.5, interval: 0 },
        axisLine: { lineStyle: { color: '#334155' } },
      },
      yAxis: {
        type: 'value',
        name: '50k+ Owners %',
        nameGap: 14,
        nameTextStyle: { color: '#94a3b8', fontSize: 11, align: 'left' },
        splitLine: { lineStyle: { color: 'rgba(148,163,184,0.1)' } },
        axisLabel: { color: '#94a3b8', fontSize: 11, formatter: '{value}%' },
      },
      series: [
        {
          name: '50k+ Owners Rate (%)',
          type: 'bar',
          barMaxWidth: 48,
          data: aggregates.languages.map((l, idx) => ({
            value: l.success50kPct,
            itemStyle: {
              color: ['#64748b', '#38bdf8', '#10b981', '#a78bfa'][idx] ?? '#38bdf8',
              borderRadius: [6, 6, 0, 0],
            },
          })),
        },
      ],
    };
  }, [aggregates.languages]);

  const showMarket = overviewTab === 'market' || overviewTab === 'all';
  const showGenres = overviewTab === 'genres' || overviewTab === 'all';
  const showEngagement = overviewTab === 'engagement' || overviewTab === 'all';

  return (
    <div className="space-y-8">
      {/* Dynamic KPI Grid: Strictly 4 per row on lg+, 2 on md, 1 on sm */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <KpiCard
          index={0}
          label="Matching Titles"
          numericValue={k.totalGames}
          formatValue={(v) => Math.round(v).toLocaleString('en-US')}
          subtext={`${k.freePct.toFixed(1)}% Free (${k.freeCount.toLocaleString('en-US')} titles)`}
          icon={Gamepad2}
          accent="gold"
        />
        <KpiCard
          index={1}
          label="Avg Paid Price"
          numericValue={k.avgPaidPrice}
          formatValue={(v) => `$${v.toFixed(2)}`}
          subtext={`Overall Median: $${k.medianPrice.toFixed(2)} USD`}
          icon={Coins}
          accent="cyan"
        />
        <KpiCard
          index={2}
          label="Player Approval"
          numericValue={k.avgApprovalPct}
          formatValue={(v) => `${v.toFixed(1)}%`}
          subtext={`${formatCompactNumber(k.totalPositive)} positive reviews (>=20 rev avg)`}
          icon={Star}
          accent="emerald"
        />
        <KpiCard
          index={3}
          label="50k+ Owners Rate"
          numericValue={k.success50kPct}
          formatValue={(v) => `${v.toFixed(1)}%`}
          subtext={`${k.success50kCount.toLocaleString('en-US')} titles reaching 50k+ bracket`}
          icon={TrendingUp}
          accent="gold"
        />
        <KpiCard
          index={4}
          label="Metacritic Mean"
          numericValue={k.avgMetacritic}
          formatValue={(v) => v.toFixed(1)}
          subtext={`${k.ratedMetacriticCount.toLocaleString('en-US')} critic-rated titles`}
          icon={Award}
          accent="violet"
        />
        <KpiCard
          index={5}
          label="Clean Playtime Avg"
          numericValue={k.avgCleanPlaytimeHrs}
          formatValue={(v) => `${v.toFixed(1)} hrs`}
          subtext="Tracked gameplay excluding >1,000h anomalies"
          icon={Clock}
          accent="cyan"
        />
        <KpiCard
          index={6}
          label="Cross-Platform Share"
          numericValue={k.crossPlatformPct}
          formatValue={(v) => `${v.toFixed(1)}%`}
          subtext="Titles supporting 2 or more desktop OS"
          icon={Laptop}
          accent="emerald"
        />
        <KpiCard
          index={7}
          label="AI Disclosure Rate"
          numericValue={k.aiPct}
          formatValue={(v) => `${v.toFixed(1)}%`}
          subtext={`${k.aiCount.toLocaleString('en-US')} titles disclosing generative AI`}
          icon={Bot}
          accent="rose"
        />
      </div>

      {/* Power BI Canvas View Switcher (reduces congestion) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
        <div>
          <h2 className="text-sm font-bold text-white">Interactive Visual Canvas</h2>
          <p className="text-xs text-slate-400">
            Switch views to focus cleanly on two spacious charts at a time, or expand all views
          </p>
        </div>

        <div className="flex flex-wrap rounded-xl bg-slate-900/90 border border-slate-800 p-1 text-xs">
          {(
            [
              { id: 'market', label: 'Market & Pricing' },
              { id: 'genres', label: 'Genres & Studios' },
              { id: 'engagement', label: 'Ratings & Localization' },
              { id: 'all', label: 'Show All (6)' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setOverviewTab(tab.id)}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                overviewTab === tab.id
                  ? 'bg-[#f2c811] text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* View 1: Market Releases & Pricing Tiers */}
      {showMarket && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="bi-card rounded-2xl p-6">
            <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
              <div>
                <h3 className="text-sm font-bold text-white">
                  Annual Releases &amp; Generative AI Wave (2012–2026)
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Click any year bar to toggle single-year filter &bull; Drag slider to zoom
                </p>
              </div>
              {filters.yearRange[0] === filters.yearRange[1] && (
                <button
                  type="button"
                  onClick={() => onChangeFilters({ ...filters, yearRange: [1997, 2026] })}
                  className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/30 cursor-pointer"
                >
                  Clear Year ({filters.yearRange[0]})
                </button>
              )}
            </div>
            <EChartPanel
              option={yearlyOption}
              height={350}
              onChartClick={(params) => {
                const yr = Number(params.name);
                if (!Number.isNaN(yr)) {
                  const already = filters.yearRange[0] === yr && filters.yearRange[1] === yr;
                  onChangeFilters({
                    ...filters,
                    yearRange: already ? [1997, 2026] : [yr, yr],
                  });
                }
              }}
            />
          </div>

          <div className="bi-card rounded-2xl p-6">
            <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
              <div>
                <h3 className="text-sm font-bold text-white">
                  Pricing Tiers: Commercial Hit Rate vs. Sentiment
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Click any tier bar to cross-filter all dashboard KPIs and visuals
                </p>
              </div>
              {filters.priceTier && (
                <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Active: {filters.priceTier}
                </span>
              )}
            </div>
            <EChartPanel
              option={priceTierOption}
              height={350}
              onChartClick={(params) => {
                const items = aggregates.priceTiers.filter((t) => t.tier !== 'Outlier (>$70)');
                const clicked = items[params.dataIndex ?? -1];
                if (clicked) {
                  onChangeFilters({
                    ...filters,
                    priceTier: filters.priceTier === clicked.tier ? null : clicked.tier,
                  });
                }
              }}
            />
          </div>
        </div>
      )}

      {/* View 2: Genres & Studios */}
      {showGenres && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="bi-card rounded-2xl p-6">
            <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
              <div>
                <h3 className="text-sm font-bold text-white">Top 12 Genres Cross-Filter</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Click any genre bar to isolate that category across the dashboard
                </p>
              </div>
              <div className="flex rounded-lg bg-slate-900 border border-slate-700/80 p-0.5 text-xs">
                {(
                  [
                    { id: 'count', label: 'Volume' },
                    { id: 'success50kPct', label: '50k+ %' },
                    { id: 'medianPlaytimeHrs', label: 'Playtime' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setGenreMetric(m.id)}
                    className={`px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                      genreMetric === m.id
                        ? 'bg-[#f2c811] text-slate-950'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
            <EChartPanel
              option={genreOption}
              height={375}
              onChartClick={(params) => {
                const gName = params.name;
                if (!gName) return;
                const exists = filters.genres.includes(gName);
                onChangeFilters({
                  ...filters,
                  genres: exists ? filters.genres.filter((x) => x !== gName) : [gName],
                });
              }}
            />
          </div>

          <div className="bi-card rounded-2xl p-6">
            <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
              <div>
                <h3 className="text-sm font-bold text-white">
                  Top 10 Studios by Cumulative Positive Reviews
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Click any studio bar to filter all metrics to that publisher or developer
                </p>
              </div>
              <div className="flex rounded-lg bg-slate-900 border border-slate-700/80 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setStudioMode('publishers')}
                  className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                    studioMode === 'publishers'
                      ? 'bg-sky-500 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Publishers
                </button>
                <button
                  type="button"
                  onClick={() => setStudioMode('developers')}
                  className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                    studioMode === 'developers'
                      ? 'bg-sky-500 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Developers
                </button>
              </div>
            </div>
            <EChartPanel
              option={studioOption}
              height={375}
              onChartClick={(params) => {
                const dataItem = params.data as { studioId?: number } | undefined;
                const id = dataItem?.studioId;
                if (id === undefined) return;
                if (studioMode === 'publishers') {
                  onChangeFilters({
                    ...filters,
                    publisherId: filters.publisherId === id ? null : id,
                  });
                } else {
                  onChangeFilters({
                    ...filters,
                    developerId: filters.developerId === id ? null : id,
                  });
                }
              }}
            />
          </div>
        </div>
      )}

      {/* View 3: Ratings Scatter & Localization ROI */}
      {showEngagement && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="bi-card rounded-2xl p-6">
            <div className="mb-4">
              <h3 className="text-sm font-bold text-white">
                Metacritic vs. Steam Player Approval (Zoom &amp; Drill-Down)
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Bubble size shows positive review volume &bull; Scroll to zoom &bull; Click any dot to inspect
              </p>
            </div>
            <EChartPanel
              option={scatterOption}
              height={350}
              onChartClick={(params) => {
                const v = params.value as number[] | undefined;
                if (v && typeof v[4] === 'number') {
                  onInspectGame(v[4]);
                }
              }}
            />
          </div>

          <div className="bi-card rounded-2xl p-6">
            <div className="mb-4">
              <h3 className="text-sm font-bold text-white">
                Localization ROI &amp; Multi-Language Traction
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Share of games reaching 50,000+ owners across language-support tiers (6–10 languages leads)
              </p>
            </div>
            <EChartPanel option={locOption} height={350} />
          </div>
        </div>
      )}
    </div>
  );
}
