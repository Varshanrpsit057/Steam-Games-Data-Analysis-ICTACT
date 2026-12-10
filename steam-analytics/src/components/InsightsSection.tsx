import type { EdaSummaryData, FilteredAggregates } from '../types/analytics';

interface InsightsSectionProps {
  summary: EdaSummaryData;
  aggregates: FilteredAggregates;
}

export function InsightsSection({ summary, aggregates }: InsightsSectionProps) {
  const k = summary.kpis;
  const live = aggregates.kpis;
  const isFiltered = aggregates.matchedCount !== k.clean_rows;

  const cards = [
    {
      category: 'Industry Supply & AI Inflection',
      headline: `${k.ai_2026_pct}% AI Usage in 2026 Releases`,
      body: `Annual launches climbed to 31,692 in 2026 after Steam Direct (2017) opened the storefront. Generative AI disclosures rose from 1.54% in 2023 to ${k.ai_2026_pct}% (${k.ai_2026_count.toLocaleString('en-US')} games) in 2026.`,
      liveNote: isFiltered
        ? `Current filter slice: ${live.aiPct.toFixed(1)}% AI (${live.aiCount.toLocaleString('en-US')} titles)`
        : undefined,
      accent: 'border-t-rose-400',
    },
    {
      category: 'Pricing Psychology & Sweet Spot',
      headline: '$15–$29.99 Leads Traction (15.4%)',
      body: `Over half of Steam (53.7%) sits in Budget ($0.01–$4.99) yet only 9.07% reach 50k+ owners. Mid-Range ($15–$29.99) achieves the highest 50k+ hit rate (15.42%), while Indie ($5–$14.99) earns the highest median approval (83.33%).`,
      liveNote: isFiltered
        ? `Slice avg paid price: $${live.avgPaidPrice.toFixed(2)} | Free: ${live.freePct.toFixed(1)}%`
        : undefined,
      accent: 'border-t-[#f2c811]',
    },
    {
      category: 'Hit-Driven Power-Law Popularity',
      headline: `Top 1% >= ${k.reviewed_top1_pct_threshold.toLocaleString('en-US')} Reviews`,
      body: `Only ${k.reviewed_games_pct}% of clean titles have >=1 review. Among reviewed games, the median is just ${k.reviewed_median_total} reviews while blockbusters like Counter-Strike 2 exceed 7.64M positive reviews.`,
      liveNote: isFiltered
        ? `Slice 50k+ owner hit rate: ${live.success50kPct.toFixed(1)}%`
        : undefined,
      accent: 'border-t-sky-400',
    },
    {
      category: 'Ratings & Critic Alignment',
      headline: `r = ${k.critic_user_pearson_r} Critic-Player Match`,
      body: `Steam ratings skew left (median ${k.median_review_score_pct}% approval across games with >=20 reviews). Across ${k.critic_user_sample_n.toLocaleString('en-US')} critic-scored games, Metacritic (mean ${k.avg_metacritic}) correlates moderately with Steam users.`,
      liveNote: isFiltered && live.avgApprovalPct !== null
        ? `Slice player approval mean: ${live.avgApprovalPct.toFixed(1)}%`
        : undefined,
      accent: 'border-t-emerald-400',
    },
    {
      category: 'Genres: Saturation vs. Opportunity',
      headline: 'MMO (19.5%) & RPG (13.5%) Lead',
      body: 'Indie (103,642 titles) and Casual (65,845) are heavily crowded with 8.65% and 6.06% 50k+ hit rates. Deeper genres like Massively Multiplayer, RPG, and Strategy (11.62%) deliver much stronger commercial odds.',
      liveNote: isFiltered && aggregates.topGenres[0]
        ? `Top genre in slice: ${aggregates.topGenres[0].genre} (${aggregates.topGenres[0].count.toLocaleString('en-US')})`
        : undefined,
      accent: 'border-t-violet-400',
    },
    {
      category: 'Player Behavior & Localization ROI',
      headline: '6–10 Languages = 2.6x Hit Rate',
      body: `Clean tracked playtime averages ${k.avg_playtime_clean_mean}h (median ${k.avg_playtime_clean_median}h), led by MMOs (6.37h) and RPGs (5.10h). Supporting >=2 OS (${k.cross_os_50k_pct}% vs ${k.single_os_50k_pct}%) and 6–10 languages (17.41%) sharply boosts reach.`,
      liveNote: isFiltered && live.avgCleanPlaytimeHrs !== null
        ? `Slice avg clean playtime: ${live.avgCleanPlaytimeHrs.toFixed(1)} hrs`
        : undefined,
      accent: 'border-t-cyan-400',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {cards.map((c) => (
          <article key={c.category} className={`bi-card rounded-2xl p-5 border-t-2 ${c.accent}`}>
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              {c.category}
            </div>
            <h3 className="text-base font-extrabold text-white mb-2">{c.headline}</h3>
            <p className="text-xs text-slate-300 leading-relaxed">{c.body}</p>
            {c.liveNote && (
              <div className="mt-3 text-[11px] font-semibold text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-lg px-2.5 py-1.5">
                {c.liveNote}
              </div>
            )}
          </article>
        ))}
      </div>

      {/* Supporting Tables: Top Publishers & Top Tags */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="bi-card rounded-2xl p-5">
          <h3 className="text-sm font-bold text-white mb-1">
            Top 12 Publishers (Full Clean Catalog)
          </h3>
          <p className="text-xs text-slate-400 mb-3">
            Ranked by cumulative positive reviews; notice Valve leads with 14.97M across 34 titles
          </p>
          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-slate-900 text-slate-300 border-b border-slate-800">
                  <th className="px-3 py-2 font-bold">Publisher</th>
                  <th className="px-3 py-2 font-bold text-right">Titles</th>
                  <th className="px-3 py-2 font-bold text-right">Positive Reviews</th>
                  <th className="px-3 py-2 font-bold text-right">Avg / Title</th>
                  <th className="px-3 py-2 font-bold text-right">Approval</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {summary.top_publishers.map((p) => (
                  <tr key={p.Publisher} className="hover:bg-slate-800/40">
                    <td className="px-3 py-2 font-semibold text-white">{p.Publisher}</td>
                    <td className="px-3 py-2 text-right font-mono-num text-slate-300">{p.titles}</td>
                    <td className="px-3 py-2 text-right font-mono-num text-sky-300">
                      {p.total_positive.toLocaleString('en-US')}
                    </td>
                    <td className="px-3 py-2 text-right font-mono-num text-slate-300">
                      {p.avg_positive_per_title.toLocaleString('en-US')}
                    </td>
                    <td className="px-3 py-2 text-right font-mono-num text-emerald-300">
                      {p.approval_pct.toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bi-card rounded-2xl p-5">
          <h3 className="text-sm font-bold text-white mb-1">
            Top 12 Community Tags &amp; Commercial Traction
          </h3>
          <p className="text-xs text-slate-400 mb-3">
            Most frequent tags across tagged Steam games paired with 50k+ owner achievement rate
          </p>
          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-slate-900 text-slate-300 border-b border-slate-800">
                  <th className="px-3 py-2 font-bold">Tag</th>
                  <th className="px-3 py-2 font-bold text-right">Tagged Games</th>
                  <th className="px-3 py-2 font-bold text-right">50k+ Owners Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {summary.top_tags.map((t) => (
                  <tr key={t.Tag} className="hover:bg-slate-800/40">
                    <td className="px-3 py-2 font-semibold text-white">{t.Tag}</td>
                    <td className="px-3 py-2 text-right font-mono-num text-slate-300">
                      {t.count.toLocaleString('en-US')}
                    </td>
                    <td className="px-3 py-2 text-right font-mono-num text-amber-300">
                      {t.success_50k_pct.toFixed(2)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
