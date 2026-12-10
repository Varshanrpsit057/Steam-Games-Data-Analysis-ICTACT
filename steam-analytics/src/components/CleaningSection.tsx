import { useMemo, useState } from 'react';
import { CheckCircle2, CopyCheck, Filter, Search, ShieldAlert } from 'lucide-react';
import type { EdaSummaryData } from '../types/analytics';

interface CleaningSectionProps {
  summary: EdaSummaryData;
}

const DROPPED_COLS = new Set([
  'Header image', 'Website', 'Support url', 'Support email',
  'Metacritic url', 'Score rank', 'Reviews', 'Notes',
  'Screenshots', 'Movies', 'Initial price', 'Discount percent',
  'Content descriptors', 'Last updated', 'AI disclosure', 'About the game',
]);

function getActionBadge(col: string): { label: string; style: string } {
  if (col === 'Name') return { label: 'Dropped 3 invalid rows', style: 'bg-rose-500/15 text-rose-300 border-rose-500/30' };
  if (DROPPED_COLS.has(col)) return { label: 'Dropped sparse/media col', style: 'bg-amber-500/15 text-amber-300 border-amber-500/30' };
  if (col === 'Tags') return { label: 'Filled "No Tags"', style: 'bg-sky-500/15 text-sky-300 border-sky-500/30' };
  if (col === 'Discount') return { label: 'Imputed 0.0', style: 'bg-sky-500/15 text-sky-300 border-sky-500/30' };
  if (col === 'Uses AI') return { label: 'Imputed False', style: 'bg-sky-500/15 text-sky-300 border-sky-500/30' };
  return { label: 'Stubs removed + imputed', style: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' };
}

export function CleaningSection({ summary }: CleaningSectionProps) {
  const [nullQuery, setNullQuery] = useState('');
  const k = summary.kpis;

  const filteredNulls = useMemo(() => {
    const q = nullQuery.trim().toLowerCase();
    return summary.cleaning.raw_nulls.filter((r) => r.column.toLowerCase().includes(q));
  }, [summary.cleaning.raw_nulls, nullQuery]);

  const steps = [
    {
      badge: '01 • MISSING VALUES',
      title: 'Column Pruning & Sentinel Cleaning',
      icon: Filter,
      desc: `Audited ${k.raw_null_cells.toLocaleString('en-US')} raw null cells across 46 columns. Dropped ${k.dropped_sparse_cols} ultra-sparse URL/media/snapshot columns (80–99% null), removed ${k.missing_name_removed} null-Name rows and ${k.stubs_removed.toLocaleString('en-US')} Steam Playtest/beta stubs.`,
      points: [
        `Imputed Tags (${summary.cleaning.imputed_counts.Tags.toLocaleString('en-US')} -> "No Tags") & Discount (${summary.cleaning.imputed_counts.Discount.toLocaleString('en-US')} -> 0.0)`,
        `Converted ${k.metacritic_zeros_fixed.toLocaleString('en-US')} Metacritic & ${k.user_score_zeros_fixed.toLocaleString('en-US')} User Score sentinel 0s to NaN`,
      ],
    },
    {
      badge: '02 • DUPLICATES',
      title: 'Semantic Store AppID Deduplication',
      icon: CopyCheck,
      desc: 'Exact row duplicates and AppID duplicates were zero, but 71 games appeared multiple times under separate AppIDs on identical release dates (e.g., Train Simulator Classic, Call of Duty, Assassin\'s Creed 2).',
      points: [
        'Sorted records by Positive reviews, Recommendations & Price descending',
        `Removed ${k.duplicates_removed} duplicate store AppIDs -> ${k.clean_rows.toLocaleString('en-US')} unique titles`,
      ],
    },
    {
      badge: '03 • DATA TYPES & PARSING',
      title: 'Dates, Booleans & Regex Recovery',
      icon: CheckCircle2,
      desc: `Parsed Release date strings to datetime64, standardized Uses AI to boolean (filling ${summary.cleaning.imputed_counts['Uses AI']} missing values as False), and clipped Discount to [0, 100].`,
      points: [
        `Recovered ${k.truncated_langs_recovered.toLocaleString('en-US')} truncated Supported languages lists via regex fallback`,
        'Protected corporate suffixes (", Inc.", ", Ltd.") when splitting multi-publisher strings',
      ],
    },
    {
      badge: '04 • OUTLIERS (TUKEY IQR)',
      title: 'Separating Artifacts from Hit Giants',
      icon: ShieldAlert,
      desc: 'Tukey 1.5×IQR fences flag both genuine viral blockbusters and erroneous scraper/idler records. We preserved real market hits while flagging data distortions.',
      points: [
        `Flagged ${k.price_outliers_flagged} extreme prices >$100 (joke $999.99 & pro tools)`,
        `Flagged ${k.playtime_outliers_flagged} idler-bot playtimes >1,000h & ${k.software_flagged.toLocaleString('en-US')} software utilities`,
      ],
    },
  ];

  return (
    <div className="space-y-6">
      {/* Funnel KPI Row */}
      <div className="bi-card rounded-2xl p-5">
        <h3 className="text-sm font-bold text-white mb-3">Dataset Hygiene Funnel</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-center">
          <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3">
            <div className="text-[11px] uppercase text-slate-400 font-semibold">Raw Input</div>
            <div className="font-mono-num text-xl font-extrabold text-white mt-1">
              {k.raw_rows.toLocaleString('en-US')}
            </div>
            <div className="text-[11px] text-slate-500">46 original columns</div>
          </div>
          <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3">
            <div className="text-[11px] uppercase text-amber-300 font-semibold">Playtests &amp; Stubs Cut</div>
            <div className="font-mono-num text-xl font-extrabold text-amber-300 mt-1">
              -{(k.stubs_removed + k.missing_name_removed).toLocaleString('en-US')}
            </div>
            <div className="text-[11px] text-slate-500">Empty metadata / null names</div>
          </div>
          <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3">
            <div className="text-[11px] uppercase text-rose-300 font-semibold">Duplicate AppIDs Cut</div>
            <div className="font-mono-num text-xl font-extrabold text-rose-300 mt-1">
              -{k.duplicates_removed}
            </div>
            <div className="text-[11px] text-slate-500">Same Name + Release Date</div>
          </div>
          <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3">
            <div className="text-[11px] uppercase text-emerald-300 font-semibold">Clean Analysis Set</div>
            <div className="font-mono-num text-xl font-extrabold text-emerald-300 mt-1">
              {k.clean_rows.toLocaleString('en-US')}
            </div>
            <div className="text-[11px] text-emerald-400/80">68 engineered columns</div>
          </div>
        </div>
      </div>

      {/* 4-Step Pipeline Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {steps.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.badge} className="bi-card rounded-2xl p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10.5px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#f2c811]/15 text-[#f2c811] border border-[#f2c811]/30">
                  {s.badge}
                </span>
                <Icon className="h-4 w-4 text-slate-400" />
              </div>
              <h3 className="text-base font-bold text-white mb-1.5">{s.title}</h3>
              <p className="text-xs text-slate-300 leading-relaxed mb-3">{s.desc}</p>
              <ul className="space-y-1 text-xs text-slate-400 list-disc pl-4">
                {s.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {/* Raw Null Audit & Outlier Tables */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="bi-card rounded-2xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h3 className="text-sm font-bold text-white">
                Raw Missing Values Audit ({summary.cleaning.raw_nulls.length} columns)
              </h3>
              <p className="text-xs text-slate-400">
                Inspect every raw column with missing entries prior to cleaning
              </p>
            </div>
            <div className="relative">
              <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-500" />
              <input
                type="search"
                value={nullQuery}
                onChange={(e) => setNullQuery(e.target.value)}
                placeholder="Filter column..."
                className="rounded-lg bg-slate-900 border border-slate-700 pl-8 pr-3 py-1 text-xs text-white"
              />
            </div>
          </div>

          <div className="max-h-[340px] overflow-y-auto rounded-xl border border-slate-800">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="sticky top-0 bg-slate-900 text-slate-300 border-b border-slate-800">
                <tr>
                  <th className="px-3 py-2 font-bold">Column</th>
                  <th className="px-3 py-2 font-bold text-right">Nulls</th>
                  <th className="px-3 py-2 font-bold text-right">%</th>
                  <th className="px-3 py-2 font-bold">Action Taken</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filteredNulls.map((row) => {
                  const badge = getActionBadge(row.column);
                  return (
                    <tr key={row.column} className="hover:bg-slate-800/40">
                      <td className="px-3 py-2 font-semibold text-white">{row.column}</td>
                      <td className="px-3 py-2 text-right font-mono-num text-slate-300">
                        {row.null_count.toLocaleString('en-US')}
                      </td>
                      <td className="px-3 py-2 text-right font-mono-num text-slate-400">
                        {row.null_pct.toFixed(2)}%
                      </td>
                      <td className="px-3 py-2">
                        <span className={`inline-block px-2 py-0.5 rounded-full border text-[10.5px] font-semibold ${badge.style}`}>
                          {badge.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bi-card rounded-2xl p-5">
          <div className="mb-3">
            <h3 className="text-sm font-bold text-white">
              Tukey 1.5&times;IQR Outlier Analysis
            </h3>
            <p className="text-xs text-slate-400">
              Statistical fences vs. domain-driven retention and artifact flagging
            </p>
          </div>
          <div className="max-h-[340px] overflow-y-auto rounded-xl border border-slate-800">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="sticky top-0 bg-slate-900 text-slate-300 border-b border-slate-800">
                <tr>
                  <th className="px-3 py-2 font-bold">Metric</th>
                  <th className="px-3 py-2 font-bold text-right">IQR</th>
                  <th className="px-3 py-2 font-bold text-right">Upper Fence</th>
                  <th className="px-3 py-2 font-bold text-right">Outliers</th>
                  <th className="px-3 py-2 font-bold">Decision</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {summary.cleaning.outliers.map((o) => (
                  <tr key={o.column} className="hover:bg-slate-800/40">
                    <td className="px-3 py-2.5">
                      <div className="font-semibold text-white">{o.column}</div>
                      <div className="text-[10.5px] text-slate-400 mt-0.5">{o.note}</div>
                    </td>
                    <td className="px-3 py-2 text-right font-mono-num text-slate-300">{o.iqr.toFixed(2)}</td>
                    <td className="px-3 py-2 text-right font-mono-num text-slate-300">{o.upper_fence.toFixed(2)}</td>
                    <td className="px-3 py-2 text-right font-mono-num text-amber-300">
                      {o.outlier_count.toLocaleString('en-US')} ({o.outlier_pct}%)
                    </td>
                    <td className="px-3 py-2">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full border text-[10.5px] font-semibold ${
                          o.action.startsWith('Flag')
                            ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                            : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        }`}
                      >
                        {o.action}
                      </span>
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
