import { useMemo, useState } from 'react';
import type { EChartsOption } from 'echarts';
import { Search } from 'lucide-react';
import type { EdaSummaryData, GamesCoreData } from '../types/analytics';
import { EChartPanel } from './EChartPanel';

interface StatisticsSectionProps {
  summary: EdaSummaryData;
  core: GamesCoreData | null;
}

const CONCEPT_GUIDES = [
  {
    term: 'Mean vs. Median vs. Mode',
    plain: 'Mean is the average; Median is the exact middle game; Mode is the most frequent value.',
    finding: 'Positive Reviews average 864.6, yet the Median is 2.0 and Mode is 0—proving extreme top-hit skew.',
  },
  {
    term: 'Range, Variance & Std Dev',
    plain: 'Range spans Min to Max. Std Dev and Variance measure how wildly games spread away from the mean.',
    finding: 'Positive Reviews Std Dev (25,862) is ~30x larger than the mean, confirming massive inequality.',
  },
  {
    term: 'IQR (Interquartile Range)',
    plain: 'IQR = Q3 (75%) − Q1 (25%) isolates the middle 50% of games without outlier distortion.',
    finding: 'All-title price Q1 is $0.99 and Q3 is $6.99 (IQR = $6.00), so 75% of Steam titles cost under $7.',
  },
  {
    term: 'Skewness & Normal Distribution',
    plain: 'A symmetric bell curve has Skewness = 0. Positive skew (>1) means a long right tail; negative (< -1) means clustering at high scores.',
    finding: 'Paid prices skew right (4.05), while Review Score % skews left (-1.04, median 81.4%). Log1p(Price) drops skew to 0.25.',
  },
  {
    term: 'Excess Kurtosis (Tail Heaviness)',
    plain: 'Bell curves have Excess Kurtosis ≈ 0. Extreme positive kurtosis indicates sharp peaks and massive Pareto outliers.',
    finding: 'Kurtosis hits 53,212 for Positive Reviews and 89,706 for raw Playtime before cleaning bot anomalies.',
  },
];

export function StatisticsSection({ summary, core }: StatisticsSectionProps) {
  const [catFilter, setCatFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [distMode, setDistMode] = useState<'rawPrice' | 'logPrice'>('rawPrice');

  const categories = ['All', 'Pricing', 'Reviews', 'Ratings', 'Playtime', 'Transformed'];

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return summary.stats_table.filter((r) => {
      const catOk = catFilter === 'All' || r.category === catFilter;
      const qOk = r.feature.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [summary.stats_table, catFilter, query]);

  // Live histogram computed directly from 145,798 real price records
  const distOption: EChartsOption = useMemo(() => {
    const prices = core?.cols.priceCents ?? [];
    if (prices.length === 0) return {};

    if (distMode === 'rawPrice') {
      const bins = ['$0', '$0.01–$2', '$2–$5', '$5–$10', '$10–$15', '$15–$20', '$20–$30', '$30–$50', '$50–$70', '>$70'];
      const counts = new Int32Array(bins.length);
      for (let i = 0; i < prices.length; i++) {
        const p = prices[i] / 100;
        if (p === 0) counts[0]++;
        else if (p <= 2) counts[1]++;
        else if (p <= 5) counts[2]++;
        else if (p <= 10) counts[3]++;
        else if (p <= 15) counts[4]++;
        else if (p <= 20) counts[5]++;
        else if (p <= 30) counts[6]++;
        else if (p <= 50) counts[7]++;
        else if (p <= 70) counts[8]++;
        else counts[9]++;
      }
      return {
        tooltip: { trigger: 'axis', confine: true, backgroundColor: 'rgba(13,19,31,0.95)', textStyle: { color: '#f1f5f9', fontSize: 12 } },
        grid: { left: 16, right: 20, top: 32, bottom: 24, containLabel: true },
        xAxis: { type: 'category', data: bins, axisLabel: { color: '#cbd5e1', fontSize: 11, interval: 0, rotate: 20 } },
        yAxis: { type: 'value', splitLine: { lineStyle: { color: 'rgba(148,163,184,0.1)' } }, axisLabel: { color: '#94a3b8', fontSize: 11 } },
        series: [
          {
            name: 'Game Count',
            type: 'bar',
            data: Array.from(counts),
            itemStyle: { color: '#38bdf8', borderRadius: [5, 5, 0, 0] },
          },
        ],
      };
    }

    // Log1p(Price) histogram (16 bins across 0.0 to 4.5)
    const binLabels: string[] = [];
    const counts = new Int32Array(16);
    for (let b = 0; b < 16; b++) {
      binLabels.push((b * 0.3).toFixed(1));
    }
    for (let i = 0; i < prices.length; i++) {
      const lp = Math.log1p(prices[i] / 100);
      const bi = Math.min(15, Math.floor(lp / 0.3));
      counts[bi]++;
    }
    return {
      tooltip: { trigger: 'axis', confine: true, backgroundColor: 'rgba(13,19,31,0.95)', textStyle: { color: '#f1f5f9', fontSize: 12 } },
      grid: { left: 16, right: 20, top: 32, bottom: 36, containLabel: true },
      xAxis: { type: 'category', name: 'log1p(Price) Bin', nameLocation: 'middle', nameGap: 26, data: binLabels, axisLabel: { color: '#cbd5e1', fontSize: 11, hideOverlap: true }, nameTextStyle: { color: '#94a3b8', fontSize: 11 } },
      yAxis: { type: 'value', splitLine: { lineStyle: { color: 'rgba(148,163,184,0.1)' } }, axisLabel: { color: '#94a3b8', fontSize: 11 } },
      series: [
        {
          name: 'Log1p(Price) Count',
          type: 'bar',
          data: Array.from(counts),
          itemStyle: { color: '#10b981', borderRadius: [5, 5, 0, 0] },
        },
      ],
    };
  }, [core, distMode]);

  return (
    <div className="space-y-6">
      {/* Beginner Glossary */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3.5">
        {CONCEPT_GUIDES.map((c) => (
          <div key={c.term} className="bi-card rounded-2xl p-4 border-l-4 border-l-[#f2c811]">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#f2c811] mb-1.5">
              {c.term}
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed mb-2">{c.plain}</p>
            <div className="text-[11px] text-sky-300/90 bg-sky-500/10 border border-sky-500/20 rounded-lg p-2">
              {c.finding}
            </div>
          </div>
        ))}
      </div>

      {/* Interactive Normality Demo */}
      <div className="bi-card rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
          <div>
            <h3 className="text-sm font-bold text-white">
              Normality &amp; Skewness Transformation Explorer (All 145,798 Titles)
            </h3>
            <p className="text-xs text-slate-400">
              Toggle between raw USD price (Skew = 25.06, Kurtosis = 1,402) and log1p(Price) (Skew = 0.25, Kurtosis = -0.05)
            </p>
          </div>
          <div className="flex rounded-lg bg-slate-900 border border-slate-700/80 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setDistMode('rawPrice')}
              className={`px-3 py-1 rounded-md font-semibold cursor-pointer ${
                distMode === 'rawPrice' ? 'bg-sky-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              Raw Price (Right-Skewed)
            </button>
            <button
              type="button"
              onClick={() => setDistMode('logPrice')}
              className={`px-3 py-1 rounded-md font-semibold cursor-pointer ${
                distMode === 'logPrice' ? 'bg-emerald-400 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              log1p(Price) (Near-Normal)
            </button>
          </div>
        </div>
        <EChartPanel option={distOption} height={250} />
      </div>

      {/* Complete 16-Row Statistical Table */}
      <div className="bi-card rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-sm font-bold text-white">
              Descriptive Statistics, Dispersion, Skewness &amp; Kurtosis
            </h3>
            <p className="text-xs text-slate-400">
              Computed across cleaned and sentinel-corrected Steam variables
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap gap-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCatFilter(cat)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer ${
                    catFilter === cat
                      ? 'bg-[#f2c811] text-slate-950 border-[#f2c811]'
                      : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-500" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search feature..."
                className="rounded-lg bg-slate-900 border border-slate-700 pl-8 pr-3 py-1 text-xs text-white"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-slate-900 text-slate-300 border-b border-slate-800">
                <th className="px-3 py-2.5 font-bold">Feature</th>
                <th className="px-3 py-2.5 font-bold text-right">Count</th>
                <th className="px-3 py-2.5 font-bold text-right">Mean</th>
                <th className="px-3 py-2.5 font-bold text-right">Median</th>
                <th className="px-3 py-2.5 font-bold text-right">Mode</th>
                <th className="px-3 py-2.5 font-bold text-right">Range</th>
                <th className="px-3 py-2.5 font-bold text-right">Std Dev</th>
                <th className="px-3 py-2.5 font-bold text-right">Variance</th>
                <th className="px-3 py-2.5 font-bold text-right">IQR</th>
                <th className="px-3 py-2.5 font-bold text-right">Skewness</th>
                <th className="px-3 py-2.5 font-bold text-right">Kurtosis</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {filteredRows.map((r) => {
                const skewBadge =
                  Math.abs(r.skewness) < 1
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                    : r.skewness < 0
                    ? 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                    : 'bg-amber-500/15 text-amber-300 border-amber-500/30';

                return (
                  <tr key={r.feature} className="hover:bg-slate-800/40">
                    <td className="px-3 py-2.5 font-semibold text-white whitespace-nowrap">{r.feature}</td>
                    <td className="px-3 py-2.5 text-right font-mono-num text-slate-300">{r.count.toLocaleString('en-US')}</td>
                    <td className="px-3 py-2.5 text-right font-mono-num text-white">{r.mean.toFixed(2)}</td>
                    <td className="px-3 py-2.5 text-right font-mono-num text-sky-300">{r.median.toFixed(2)}</td>
                    <td className="px-3 py-2.5 text-right font-mono-num text-slate-400">
                      {r.mode !== null ? r.mode.toFixed(2) : '—'}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono-num text-slate-300">{r.range.toLocaleString('en-US')}</td>
                    <td className="px-3 py-2.5 text-right font-mono-num text-slate-300">{r.std.toLocaleString('en-US')}</td>
                    <td className="px-3 py-2.5 text-right font-mono-num text-slate-400">
                      {r.variance > 100000 ? r.variance.toExponential(2) : r.variance.toFixed(2)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono-num text-slate-300">{r.iqr.toFixed(2)}</td>
                    <td className="px-3 py-2.5 text-right font-mono-num">
                      <span className={`inline-block px-2 py-0.5 rounded-full border text-[10.5px] font-semibold ${skewBadge}`}>
                        {r.skewness.toFixed(2)}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono-num text-slate-300">
                      {r.kurtosis.toLocaleString('en-US', { maximumFractionDigits: 1 })}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
