import { X } from 'lucide-react';
import type { GamesCoreData, GamesTextData } from '../types/analytics';

interface GameDetailModalProps {
  gameIdx: number | null;
  onClose: () => void;
  core: GamesCoreData | null;
  text: GamesTextData | null;
}

export function GameDetailModal({ gameIdx, onClose, core, text }: GameDetailModalProps) {
  if (gameIdx === null || !core || !text) return null;

  const cols = core.cols;
  const appId = cols.appId[gameIdx];
  const name = text.names[gameIdx];
  const pub = text.publishers[cols.pubId[gameIdx]];
  const dev = text.developers[cols.devId[gameIdx]];
  const pos = cols.positive[gameIdx];
  const neg = cols.negative[gameIdx];
  const tot = pos + neg;
  const appr = tot > 0 ? ((pos / tot) * 100).toFixed(1) : 'Unrated';
  const price = cols.priceCents[gameIdx] / 100;
  const os = cols.osMask[gameIdx];
  const platforms = [
    (os & 1) !== 0 ? 'Windows' : null,
    (os & 2) !== 0 ? 'Mac' : null,
    (os & 4) !== 0 ? 'Linux' : null,
  ].filter(Boolean);

  const genreNames: string[] = [];
  const glo = cols.genreLo[gameIdx];
  const ghi = cols.genreHi[gameIdx];
  core.dictionaries.genres.forEach((g, idx) => {
    if (idx < 30 ? (glo & (1 << idx)) !== 0 : (ghi & (1 << (idx - 30))) !== 0) {
      genreNames.push(g);
    }
  });

  const flags = cols.flagsMask[gameIdx];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="bi-card max-w-xl w-full rounded-2xl p-6 border border-slate-700"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <span className="font-mono-num text-[11px] text-[#f2c811] font-semibold">
              AppID #{appId} &bull; Released {cols.year[gameIdx]}
            </span>
            <h3 className="text-lg font-extrabold text-white mt-0.5">{name}</h3>
            <p className="text-xs text-slate-400 mt-1">
              Developer: <strong className="text-slate-200">{dev}</strong> &bull; Publisher:{' '}
              <strong className="text-slate-200">{pub}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-800 hover:bg-slate-700 p-1.5 text-slate-300 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4 text-xs">
          <div className="rounded-xl bg-slate-900 border border-slate-800 p-3">
            <div className="text-slate-400">Price / Discount</div>
            <div className="font-mono-num text-base font-bold text-white mt-0.5">
              {price === 0 ? 'Free' : `$${price.toFixed(2)}`}{' '}
              {cols.discount[gameIdx] > 0 && (
                <span className="text-emerald-400 text-xs">(-{cols.discount[gameIdx]}%)</span>
              )}
            </div>
          </div>
          <div className="rounded-xl bg-slate-900 border border-slate-800 p-3">
            <div className="text-slate-400">Reviews &amp; Approval</div>
            <div className="font-mono-num text-base font-bold text-emerald-300 mt-0.5">
              {appr === 'Unrated' ? 'Unrated' : `${appr}%`}
            </div>
            <div className="text-[10.5px] text-slate-400 font-mono-num">
              +{pos.toLocaleString('en-US')} / -{neg.toLocaleString('en-US')}
            </div>
          </div>
          <div className="rounded-xl bg-slate-900 border border-slate-800 p-3">
            <div className="text-slate-400">Estimated Owners</div>
            <div className="font-mono-num text-sm font-bold text-sky-300 mt-0.5">
              {core.dictionaries.ownersLabels[cols.ownersTier[gameIdx]]}
            </div>
          </div>
          <div className="rounded-xl bg-slate-900 border border-slate-800 p-3">
            <div className="text-slate-400">Peak CCU</div>
            <div className="font-mono-num text-base font-bold text-white mt-0.5">
              {cols.peakCcu[gameIdx].toLocaleString('en-US')}
            </div>
          </div>
          <div className="rounded-xl bg-slate-900 border border-slate-800 p-3">
            <div className="text-slate-400">Avg Playtime</div>
            <div className="font-mono-num text-base font-bold text-white mt-0.5">
              {cols.playtimeMins[gameIdx] > 0
                ? `${(cols.playtimeMins[gameIdx] / 60).toFixed(1)} hrs`
                : 'Untracked'}
            </div>
          </div>
          <div className="rounded-xl bg-slate-900 border border-slate-800 p-3">
            <div className="text-slate-400">Metacritic / DLCs</div>
            <div className="font-mono-num text-base font-bold text-violet-300 mt-0.5">
              {cols.metacritic[gameIdx] > 0 ? cols.metacritic[gameIdx] : '—'} / {cols.dlc[gameIdx]} DLCs
            </div>
          </div>
        </div>

        <div className="space-y-2 text-xs">
          <div>
            <span className="text-slate-400 font-semibold">Genres: </span>
            <span className="text-slate-200">{genreNames.join(', ')}</span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold">Platforms: </span>
            <span className="text-slate-200">{platforms.join(', ') || 'None'}</span>
            <span className="mx-2 text-slate-600">&bull;</span>
            <span className="text-slate-400 font-semibold">Languages: </span>
            <span className="text-slate-200">{cols.langCount[gameIdx]}</span>
          </div>
          <div className="flex flex-wrap gap-1.5 pt-2">
            {(flags & 1) !== 0 && (
              <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 font-semibold">
                Discloses Generative AI
              </span>
            )}
            {(flags & 2) !== 0 && (
              <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 font-semibold">
                Non-Game Software
              </span>
            )}
            {(flags & 8) !== 0 && (
              <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 font-semibold">
                Playtime Bot Anomaly (&gt;1,000h)
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
