import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import type { GamesCoreData, GamesTextData } from '../types/analytics';

interface DataExplorerSectionProps {
  core: GamesCoreData | null;
  text: GamesTextData | null;
  matchedIndices: number[];
  onInspectGame: (idx: number) => void;
}

type SortKey = 'positive' | 'totalReviews' | 'approval' | 'price' | 'year' | 'peakCcu' | 'playtime' | 'metacritic';

export function DataExplorerSection({
  core,
  text,
  matchedIndices,
  onInspectGame,
}: DataExplorerSectionProps) {
  const [sortBy, setSortBy] = useState<SortKey>('positive');
  const [sortDir, setSortDir] = useState<'desc' | 'asc'>('desc');
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(25);

  const sortedIndices = useMemo(() => {
    if (!core) return [];
    // Default order from JSON is already Positive desc!
    if (sortBy === 'positive' && sortDir === 'desc') {
      return matchedIndices;
    }

    const cols = core.cols;
    const arr = matchedIndices.slice();
    const mult = sortDir === 'desc' ? -1 : 1;

    arr.sort((a, b) => {
      let va = 0;
      let vb = 0;
      switch (sortBy) {
        case 'positive':
          va = cols.positive[a];
          vb = cols.positive[b];
          break;
        case 'totalReviews':
          va = cols.positive[a] + cols.negative[a];
          vb = cols.positive[b] + cols.negative[b];
          break;
        case 'approval': {
          const ta = cols.positive[a] + cols.negative[a];
          const tb = cols.positive[b] + cols.negative[b];
          va = ta >= 10 ? cols.positive[a] / ta : -1;
          vb = tb >= 10 ? cols.positive[b] / tb : -1;
          break;
        }
        case 'price':
          va = cols.priceCents[a];
          vb = cols.priceCents[b];
          break;
        case 'year':
          va = cols.year[a];
          vb = cols.year[b];
          break;
        case 'peakCcu':
          va = cols.peakCcu[a];
          vb = cols.peakCcu[b];
          break;
        case 'playtime':
          va = cols.playtimeMins[a];
          vb = cols.playtimeMins[b];
          break;
        case 'metacritic':
          va = cols.metacritic[a];
          vb = cols.metacritic[b];
          break;
      }
      return (va - vb) * mult;
    });
    return arr;
  }, [core, matchedIndices, sortBy, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sortedIndices.length / pageSize));
  const safePage = Math.min(page, totalPages - 1);
  const pageSlice = sortedIndices.slice(safePage * pageSize, (safePage + 1) * pageSize);

  const handleSort = (col: SortKey) => {
    setPage(0);
    if (sortBy === col) {
      setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortBy(col);
      setSortDir('desc');
    }
  };

  if (!core || !text) {
    return (
      <div className="bi-card rounded-2xl p-8 text-center text-slate-400">
        Loading 145,798 game catalog records into columnar engine...
      </div>
    );
  }

  const cols = core.cols;
  const genresDict = core.dictionaries.genres;
  const ownersDict = core.dictionaries.ownersLabels;

  const SortIcon = ({ col }: { col: SortKey }) =>
    sortBy === col ? (
      sortDir === 'desc' ? (
        <ArrowDown className="inline h-3 w-3 text-[#f2c811] ml-1" />
      ) : (
        <ArrowUp className="inline h-3 w-3 text-[#f2c811] ml-1" />
      )
    ) : null;

  return (
    <div className="bi-card rounded-2xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-base font-bold text-white">
            Interactive Steam Catalog Explorer ({sortedIndices.length.toLocaleString('en-US')} records)
          </h3>
          <p className="text-xs text-slate-400">
            Click any column header to sort across all matching games, or click any row to drill down
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-400">Rows:</span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(0);
            }}
            className="rounded-lg bg-slate-900 border border-slate-700 px-2 py-1 text-white"
          >
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-900/95 text-slate-300 border-b border-slate-800">
              <th className="px-3 py-2.5 font-bold">Game / Studio</th>
              <th className="px-3 py-2.5 font-bold">Genre</th>
              <th
                className="px-3 py-2.5 font-bold text-right cursor-pointer hover:text-white"
                onClick={() => handleSort('year')}
              >
                Year <SortIcon col="year" />
              </th>
              <th
                className="px-3 py-2.5 font-bold text-right cursor-pointer hover:text-white"
                onClick={() => handleSort('price')}
              >
                Price <SortIcon col="price" />
              </th>
              <th
                className="px-3 py-2.5 font-bold text-right cursor-pointer hover:text-white"
                onClick={() => handleSort('positive')}
              >
                Positive <SortIcon col="positive" />
              </th>
              <th
                className="px-3 py-2.5 font-bold text-right cursor-pointer hover:text-white"
                onClick={() => handleSort('approval')}
              >
                Approval <SortIcon col="approval" />
              </th>
              <th
                className="px-3 py-2.5 font-bold text-right cursor-pointer hover:text-white"
                onClick={() => handleSort('peakCcu')}
              >
                Peak CCU <SortIcon col="peakCcu" />
              </th>
              <th
                className="px-3 py-2.5 font-bold text-right cursor-pointer hover:text-white"
                onClick={() => handleSort('playtime')}
              >
                Playtime <SortIcon col="playtime" />
              </th>
              <th
                className="px-3 py-2.5 font-bold text-right cursor-pointer hover:text-white"
                onClick={() => handleSort('metacritic')}
              >
                Meta <SortIcon col="metacritic" />
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {pageSlice.map((idx) => {
              const pos = cols.positive[idx];
              const neg = cols.negative[idx];
              const tot = pos + neg;
              const appr = tot > 0 ? ((pos / tot) * 100).toFixed(1) : null;
              const price = cols.priceCents[idx] / 100;
              const mc = cols.metacritic[idx];
              const ptHrs = cols.playtimeMins[idx] > 0 ? (cols.playtimeMins[idx] / 60).toFixed(1) : '—';
              const isAi = (cols.flagsMask[idx] & 1) !== 0;

              return (
                <tr
                  key={cols.appId[idx]}
                  onClick={() => onInspectGame(idx)}
                  className="hover:bg-slate-800/50 transition-colors cursor-pointer"
                >
                  <td className="px-3 py-2.5 max-w-[260px]">
                    <div className="flex items-center gap-1.5 font-semibold text-white truncate">
                      <span className="truncate">{text.names[idx]}</span>
                      <ExternalLink className="h-3 w-3 shrink-0 text-slate-500" />
                    </div>
                    <div className="text-[10.5px] text-slate-400 truncate">
                      {text.publishers[cols.pubId[idx]]} &bull; {ownersDict[cols.ownersTier[idx]]}
                      {isAi && (
                        <span className="ml-1.5 px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[9.5px] font-bold">
                          AI
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-slate-300">
                    <span className="px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-[10.5px]">
                      {genresDict[cols.primaryGenre[idx]]}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono-num text-slate-300">
                    {cols.year[idx]}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono-num">
                    {price === 0 ? (
                      <span className="text-emerald-400 font-semibold">Free</span>
                    ) : (
                      <span className="text-white">${price.toFixed(2)}</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono-num text-sky-300">
                    {pos.toLocaleString('en-US')}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono-num">
                    {appr !== null ? (
                      <span
                        className={
                          Number(appr) >= 80
                            ? 'text-emerald-400'
                            : Number(appr) >= 60
                            ? 'text-amber-300'
                            : 'text-rose-400'
                        }
                      >
                        {appr}%
                      </span>
                    ) : (
                      <span className="text-slate-500">—</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono-num text-slate-300">
                    {cols.peakCcu[idx].toLocaleString('en-US')}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono-num text-slate-300">
                    {ptHrs === '—' ? '—' : `${ptHrs}h`}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono-num text-violet-300">
                    {mc > 0 ? mc : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
        <div>
          Showing{' '}
          <span className="font-mono-num text-white font-semibold">
            {sortedIndices.length === 0 ? 0 : safePage * pageSize + 1}
          </span>
          –
          <span className="font-mono-num text-white font-semibold">
            {Math.min((safePage + 1) * pageSize, sortedIndices.length)}
          </span>{' '}
          of <span className="font-mono-num text-white">{sortedIndices.length.toLocaleString('en-US')}</span>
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
            Page {safePage + 1} / {totalPages.toLocaleString('en-US')}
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
  );
}
