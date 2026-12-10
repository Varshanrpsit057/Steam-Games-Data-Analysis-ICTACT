import { useMemo, useState } from 'react';
import type { EChartsOption } from 'echarts';
import { Maximize2, X } from 'lucide-react';
import type { EdaSummaryData } from '../types/analytics';
import { EChartPanel } from './EChartPanel';

interface VisualizationsSectionProps {
  summary: EdaSummaryData;
}

export function VisualizationsSection({ summary }: VisualizationsSectionProps) {
  const [expanded, setExpanded] = useState<{ title: string; src: string } | null>(null);
  const k = summary.kpis;

  const charts = [
    {
      title: '1. Annual Steam Releases & Generative AI Surge (2006–2026)',
      src: '/charts/01_annual_releases_and_ai_adoption.png',
      why: 'Combines an annual supply bar chart with a dual-axis trend line to capture both long-term catalog growth and recent AI inflection.',
      represents: 'Left: yearly Steam releases marking Steam Direct (2017). Right: AI-disclosed game counts (bars) and annual % share (line) from 2020 to 2026.',
      insights: `Annual releases hit 21,619 in 2025 and 31,692 in 2026, while AI disclosures jumped from 1.54% in 2023 to ${k.ai_2026_pct}% (${k.ai_2026_count.toLocaleString('en-US')} titles) in 2026.`,
    },
    {
      title: '2. Paid Game Price Distribution & Log-Normality Analysis',
      src: '/charts/02_price_distribution_and_normality.png',
      why: 'Histograms with KDE curves and normal overlays allow beginners to immediately spot right-skew, price clustering, and transformation effects.',
      represents: 'Left: paid prices ($0.01–$70) vs theoretical normal curve. Right: log1p(Price) transformed distribution.',
      insights: 'Steam prices spike at $0.99, $4.99, $9.99, and $19.99 (Skew = 3.44). Applying log1p(Price) drops skewness to 0.31 and excess kurtosis to -0.36.',
    },
    {
      title: '3. Top 12 Genres — Catalog Volume vs. Commercial Traction',
      src: '/charts/03_top_genres_volume_vs_engagement.png',
      why: 'Horizontal paired bars separate total market supply from per-title odds of reaching 50,000+ owners.',
      represents: 'Left: catalog volume across top 12 game genres. Right: % reaching 50k+ owners annotated with median player review scores.',
      insights: 'Indie (103,642) and Casual (65,845) have the most supply yet low hit rates (8.7% and 6.1%). Massively Multiplayer (19.5%) and RPG (13.5%) lead commercial traction.',
    },
    {
      title: '4. Review Volume Power-Law & Player Approval Sentiment',
      src: '/charts/04_reviews_power_law_and_sentiment.png',
      why: 'A log10 scale exposes extreme Pareto review inequality while a density overlay reveals positive rating skew.',
      represents: `Left: log10(Total Reviews) across ${k.reviewed_games_count.toLocaleString('en-US')} reviewed games. Right: approval % for games with >=20 reviews.`,
      insights: `Median reviewed games get ${k.reviewed_median_total} reviews while the top 1% exceeds ${k.reviewed_top1_pct_threshold.toLocaleString('en-US')}. Player ratings skew left (-1.04) with an ${k.median_review_score_pct}% median.`,
    },
    {
      title: '5. Pricing Tiers vs. Commercial Hit Rate & Sentiment',
      src: '/charts/05_pricing_tiers_vs_success_boxplots.png',
      why: 'Combining hit-rate bars with IQR boxplots tests whether higher prices yield better quality perception and commercial odds.',
      represents: 'Left: 50k+ owner rates across 5 price tiers. Right: IQR distribution of player approval % per tier.',
      insights: 'Budget ($0.01–$4.99) represents 53.7% of titles but only 9.1% reach 50k+ owners. Mid-Range ($15–$29.99) leads traction at 15.4%, while Indie ($5–$14.99) achieves the highest median rating (83.3%).',
    },
    {
      title: '6. Platform Support & Localization ROI',
      src: '/charts/06_platform_and_localization_impact.png',
      why: 'Categorical bar comparisons quantify how cross-OS builds and multi-language localization expand addressable demand.',
      represents: 'Left: OS support share across catalog. Right: 50k+ owner hit rate across language-count tiers.',
      insights: `Windows covers ${k.windows_pct}% of Steam, yet cross-OS games hit 50k+ owners at ${k.cross_os_50k_pct}% vs ${k.single_os_50k_pct}% single-OS. Supporting 6–10 languages lifts hit rate 2.6x (17.4% vs 6.7%).`,
    },
    {
      title: '7. Metacritic Critic Scores vs. Player Approval & Genre Playtime',
      src: '/charts/07_playtime_vs_price_and_metacritic.png',
      why: 'Regression scatter evaluates critic-vs-player alignment while horizontal boxplots compare retention across genres without bot outliers.',
      represents: `Left: Metacritic vs Steam approval % (n=${k.critic_user_sample_n.toLocaleString('en-US')}, r=${k.critic_user_pearson_r}). Right: clean tracked playtime <=1,000h by genre.`,
      insights: 'Critics and players correlate moderately (r = 0.61), with players scoring slightly higher. MMOs (6.37h median), RPGs (5.10h), and Strategy (4.95h) retain players longest.',
    },
    {
      title: '8. Spearman Correlation Matrix & Top 12 Publishers',
      src: '/charts/08_correlation_heatmap_and_top_publishers.png',
      why: 'Spearman rank correlation stays robust against non-normal Pareto tails, paired with cumulative publisher concentration.',
      represents: 'Left: pairwise rank correlations across 11 numerical features. Right: top 12 publishers by total positive reviews.',
      insights: 'Owners Tier correlates strongly with Log(Positive) (0.73), Peak CCU (0.44), Discount (0.39), and Avg Playtime (0.38). Valve leads with 14.97M positive reviews across 34 titles.',
    },
  ];

  // Interactive ECharts Spearman Correlation Heatmap
  const heatmapOption: EChartsOption = useMemo(() => {
    const labels = summary.correlation.labels;
    const mat = summary.correlation.matrix;
    const data: Array<[number, number, number]> = [];
    for (let i = 0; i < labels.length; i++) {
      for (let j = 0; j < labels.length; j++) {
        data.push([j, i, mat[i][j]]);
      }
    }
    return {
      tooltip: {
        position: 'top',
        confine: true,
        backgroundColor: 'rgba(13,19,31,0.96)',
        borderColor: 'rgba(242,200,17,0.3)',
        borderWidth: 1,
        textStyle: { color: '#f1f5f9', fontSize: 12 },
        formatter: (params: unknown) => {
          const p = params as { value: [number, number, number] };
          return `${labels[p.value[1]]} vs ${labels[p.value[0]]}: <strong>${p.value[2]}</strong>`;
        },
      },
      grid: { left: 16, right: 86, top: 24, bottom: 24, containLabel: true },
      xAxis: {
        type: 'category',
        data: labels,
        axisLabel: { color: '#cbd5e1', fontSize: 11, rotate: 35, interval: 0 },
      },
      yAxis: {
        type: 'category',
        data: labels,
        axisLabel: { color: '#cbd5e1', fontSize: 11, interval: 0 },
      },
      visualMap: {
        min: -0.3,
        max: 1.0,
        calculable: true,
        orient: 'vertical',
        right: 8,
        top: 'center',
        inRange: { color: ['#3b82f6', '#1e293b', '#f59e0b', '#ef4444'] },
        textStyle: { color: '#94a3b8', fontSize: 10 },
      },
      series: [
        {
          type: 'heatmap',
          data,
          label: { show: true, fontSize: 10, color: '#f8fafc' },
        },
      ],
    };
  }, [summary.correlation]);

  return (
    <div className="space-y-6">
      {/* Interactive Spearman Heatmap via ECharts */}
      <div className="bi-card rounded-2xl p-5">
        <h3 className="text-sm font-bold text-white mb-1">
          Interactive Spearman Rank Correlation Matrix (ECharts)
        </h3>
        <p className="text-xs text-slate-400 mb-3">
          Hover any cell to inspect monotonic relationships across 11 key numerical &amp; ordinal features
        </p>
        <EChartPanel option={heatmapOption} height={470} />
      </div>

      {/* All 8 Matplotlib & Seaborn Charts */}
      <div className="grid grid-cols-1 gap-6">
        {charts.map((c) => (
          <article key={c.src} className="bi-card rounded-2xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="text-base font-bold text-white">{c.title}</h3>
              <button
                type="button"
                onClick={() => setExpanded({ title: c.title, src: c.src })}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 hover:bg-[#f2c811] text-slate-200 hover:text-slate-950 px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                Expand Chart
              </button>
            </div>

            <div
              onClick={() => setExpanded({ title: c.title, src: c.src })}
              className="rounded-xl overflow-hidden border border-slate-700/80 bg-white cursor-zoom-in"
            >
              <img src={c.src} alt={c.title} loading="lazy" className="w-full h-auto block" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4">
              <div className="rounded-xl bg-slate-900/90 border border-slate-800 border-t-2 border-t-sky-400 p-3.5">
                <div className="text-[10.5px] font-bold uppercase tracking-wider text-sky-300 mb-1">
                  Why This Chart Was Selected
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{c.why}</p>
              </div>
              <div className="rounded-xl bg-slate-900/90 border border-slate-800 border-t-2 border-t-[#f2c811] p-3.5">
                <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#f2c811] mb-1">
                  What It Represents
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{c.represents}</p>
              </div>
              <div className="rounded-xl bg-slate-900/90 border border-slate-800 border-t-2 border-t-emerald-400 p-3.5">
                <div className="text-[10.5px] font-bold uppercase tracking-wider text-emerald-300 mb-1">
                  Insights Obtained
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{c.insights}</p>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Fullscreen Chart Zoom Modal */}
      {expanded && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4"
          onClick={() => setExpanded(null)}
        >
          <div
            className="max-w-6xl w-full rounded-2xl bg-slate-900 border border-slate-700 p-4 max-h-[92vh] overflow-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-bold text-white">{expanded.title}</span>
              <button
                type="button"
                onClick={() => setExpanded(null)}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1 text-xs font-semibold cursor-pointer"
              >
                <X className="h-4 w-4" /> Close
              </button>
            </div>
            <img src={expanded.src} alt={expanded.title} className="w-full h-auto rounded-lg bg-white" />
          </div>
        </div>
      )}
    </div>
  );
}
