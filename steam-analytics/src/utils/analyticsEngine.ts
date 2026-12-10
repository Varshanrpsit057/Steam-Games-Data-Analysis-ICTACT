import type {
  DashboardFilters,
  FilteredAggregates,
  GamesCoreData,
  GamesTextData,
} from '../types/analytics';

export const PRICE_TIER_LABELS = [
  'Free ($0)',
  'Budget ($0.01-$4.99)',
  'Indie ($5-$14.99)',
  'Mid-Range ($15-$29.99)',
  'AAA ($30-$70)',
  'Outlier (>$70)',
] as const;

export function getPriceTierIndex(priceCents: number): number {
  if (priceCents <= 0) return 0;
  if (priceCents <= 499) return 1;
  if (priceCents <= 1499) return 2;
  if (priceCents <= 2999) return 3;
  if (priceCents <= 7000) return 4;
  return 5;
}

function medianFromHist(hist: Int32Array, total: number, scale: number): number | null {
  if (total === 0) return null;
  const target = (total - 1) >> 1;
  let cum = 0;
  for (let i = 0; i < hist.length; i++) {
    cum += hist[i];
    if (cum > target) {
      return i / scale;
    }
  }
  return null;
}

export function formatCompactNumber(val: number): string {
  if (val >= 1_000_000_000) return `${(val / 1_000_000_000).toFixed(2)}B`;
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(2)}M`;
  if (val >= 1_000) return `${(val / 1_000).toFixed(1)}K`;
  return val.toLocaleString('en-US');
}

export function computeFilteredAggregates(
  core: GamesCoreData,
  text: GamesTextData | null,
  filters: DashboardFilters
): FilteredAggregates {
  const t0 = performance.now();
  const n = core.count;
  const cols = core.cols;
  const genresDict = core.dictionaries.genres;
  const genreCountTotal = genresDict.length;

  // Precompute genre bitmasks
  let selGenreLo = 0;
  let selGenreHi = 0;
  const hasGenreFilter = filters.genres.length > 0;
  if (hasGenreFilter) {
    for (const g of filters.genres) {
      const idx = genresDict.indexOf(g);
      if (idx >= 0) {
        if (idx < 30) selGenreLo |= 1 << idx;
        else selGenreHi |= 1 << (idx - 30);
      }
    }
  }

  // Precompute OS bitmask (requires all selected platforms to be supported)
  let reqOsMask = 0;
  if (filters.platforms.includes('windows')) reqOsMask |= 1;
  if (filters.platforms.includes('mac')) reqOsMask |= 2;
  if (filters.platforms.includes('linux')) reqOsMask |= 4;

  const [minYear, maxYear] = filters.yearRange;
  const minPriceCents = Math.round(filters.priceRange[0] * 100);
  const maxPriceCents = Math.round(filters.priceRange[1] * 100);
  const priceTierIdxFilter = filters.priceTier
    ? PRICE_TIER_LABELS.indexOf(filters.priceTier as (typeof PRICE_TIER_LABELS)[number])
    : -1;

  const searchLower = filters.search.trim().toLowerCase();
  const hasSearch = searchLower.length > 0 && text !== null;

  const matchedIndices: number[] = [];

  // KPI accumulators (zero-allocation histograms for O(1) exact/sub-percent medians)
  let freeCount = 0;
  let paidCount = 0;
  let paidPriceSumCents = 0;
  const priceHist = new Int32Array(20002); // $0.00 to $200.00 in 1-cent bins + overflow
  let priceHistTotal = 0;
  let approvalSum20 = 0;
  let approvalCnt20 = 0;
  let metacriticSum = 0;
  let metacriticCnt = 0;
  let aiCount = 0;
  let success50kCount = 0;
  let totalPositive = 0;
  let playtimeSumMins = 0;
  let playtimeCnt = 0;
  let crossPlatformCount = 0;

  // Yearly (2012..2026 => indices 0..14)
  const YEAR_START = 2012;
  const YEAR_END = 2026;
  const yearTotal = new Int32Array(15);
  const yearAi = new Int32Array(15);
  const yearApprSum = new Float64Array(15);
  const yearApprCnt = new Int32Array(15);

  // Price Tiers (6) with 0.1% approval histograms
  const tierCnt = new Int32Array(6);
  const tierSucc = new Int32Array(6);
  const tierApprHists = Array.from({ length: 6 }, () => new Int32Array(1001));
  const tierApprCnt = new Int32Array(6);

  // Genres (up to 34)
  const gCnt = new Int32Array(genreCountTotal);
  const gSucc = new Int32Array(genreCountTotal);
  const gApprSum = new Float64Array(genreCountTotal);
  const gApprCnt = new Int32Array(genreCountTotal);
  const gPlaySums = new Float64Array(genreCountTotal);
  const gPlayCnts = new Int32Array(genreCountTotal);

  // Platforms: Win(0), Mac(1), Linux(2), CrossOS(3)
  const platCnt = new Int32Array(4);
  const platSucc = new Int32Array(4);

  // Languages: Single(0), Small(1:2-5), Med(2:6-10), Global(3:11+)
  const langCnt = new Int32Array(4);
  const langSucc = new Int32Array(4);

  // Top Publishers & Developers accumulators
  const pubMap = new Map<number, { titles: number; totalPos: number; succ: number }>();
  const devMap = new Map<number, { titles: number; totalPos: number; succ: number }>();

  // Scatter sample candidates
  const scatterCandidates: Array<{
    idx: number;
    metacritic: number;
    approval: number;
    positive: number;
    price: number;
    playtimeHrs: number;
  }> = [];

  const cYear = cols.year;
  const cPrice = cols.priceCents;
  const cPos = cols.positive;
  const cNeg = cols.negative;
  const cMeta = cols.metacritic;
  const cPlay = cols.playtimeMins;
  const cOwners = cols.ownersTier;
  const cOs = cols.osMask;
  const cFlags = cols.flagsMask;
  const cLang = cols.langCount;
  const cGLo = cols.genreLo;
  const cGHi = cols.genreHi;
  const cPub = cols.pubId;
  const cDev = cols.devId;

  const extraPubs = text?.extraPubs;
  const extraDevs = text?.extraDevs;
  const names = text?.namesLower ?? text?.names;
  const pubsDict = text?.pubsLower ?? text?.publishers;
  const devsDict = text?.devsLower ?? text?.developers;
  const alreadyLower = Boolean(text?.namesLower);

  for (let i = 0; i < n; i++) {
    const flags = cFlags[i];
    if (filters.excludeSoftware && (flags & 2) !== 0) continue;
    if (filters.excludePriceOutliers && (flags & 4) !== 0) continue;

    const yr = cYear[i];
    if (yr < minYear || yr > maxYear) continue;

    const pc = cPrice[i];
    if (pc < minPriceCents || pc > maxPriceCents) continue;

    const ptIdx = getPriceTierIndex(pc);
    if (priceTierIdxFilter >= 0 && ptIdx !== priceTierIdxFilter) continue;

    const os = cOs[i];
    if (reqOsMask !== 0 && (os & reqOsMask) !== reqOsMask) continue;

    const isAi = (flags & 1) !== 0;
    if (filters.aiOnly === 'ai' && !isAi) continue;
    if (filters.aiOnly === 'non-ai' && isAi) continue;

    const pos = cPos[i];
    const neg = cNeg[i];
    const totRev = pos + neg;
    if (filters.minReviews > 0 && totRev < filters.minReviews) continue;

    const glo = cGLo[i];
    const ghi = cGHi[i];
    if (hasGenreFilter && (glo & selGenreLo) === 0 && (ghi & selGenreHi) === 0) continue;

    const pId = cPub[i];
    if (filters.publisherId !== null) {
      const exP = extraPubs?.[String(i)];
      if (pId !== filters.publisherId && (!exP || !exP.includes(filters.publisherId))) continue;
    }

    const dId = cDev[i];
    if (filters.developerId !== null) {
      const exD = extraDevs?.[String(i)];
      if (dId !== filters.developerId && (!exD || !exD.includes(filters.developerId))) continue;
    }

    if (hasSearch && names) {
      const nm = alreadyLower ? names[i] : names[i].toLowerCase();
      const pubNm = pubsDict ? (alreadyLower ? pubsDict[pId] : pubsDict[pId].toLowerCase()) : '';
      const devNm = devsDict ? (alreadyLower ? devsDict[dId] : devsDict[dId].toLowerCase()) : '';
      if (!nm.includes(searchLower) && !pubNm.includes(searchLower) && !devNm.includes(searchLower)) {
        continue;
      }
    }

    // Passed all filters!
    matchedIndices.push(i);

    if (pc === 0) {
      freeCount++;
    } else {
      paidCount++;
      paidPriceSumCents += pc;
    }
    priceHist[pc > 20000 ? 20001 : pc < 0 ? 0 : pc]++;
    priceHistTotal++;

    const is50k = cOwners[i] >= 3; // '50000 - 100000' and above
    if (is50k) success50kCount++;
    if (isAi) aiCount++;
    totalPositive += pos;

    const approval = totRev > 0 ? (pos / totRev) * 100 : -1;
    if (totRev >= 20) {
      approvalSum20 += approval;
      approvalCnt20++;
    }

    const mc = cMeta[i];
    if (mc > 0) {
      metacriticSum += mc;
      metacriticCnt++;
    }

    const pmins = cPlay[i];
    const cleanPlaytimeValid = pmins > 0 && (flags & 8) === 0;
    if (cleanPlaytimeValid) {
      playtimeSumMins += pmins;
      playtimeCnt++;
    }

    const osCount = (os & 1) + ((os >> 1) & 1) + ((os >> 2) & 1);
    if (osCount >= 2) crossPlatformCount++;

    // Yearly aggregation
    if (yr >= YEAR_START && yr <= YEAR_END) {
      const yi = yr - YEAR_START;
      yearTotal[yi]++;
      if (isAi) yearAi[yi]++;
      if (totRev >= 20) {
        yearApprSum[yi] += approval;
        yearApprCnt[yi]++;
      }
    }

    // Price tier aggregation
    tierCnt[ptIdx]++;
    if (is50k) tierSucc[ptIdx]++;
    if (totRev >= 20) {
      const bucket = Math.min(1000, Math.max(0, Math.round(approval * 10)));
      tierApprHists[ptIdx][bucket]++;
      tierApprCnt[ptIdx]++;
    }

    // Genre bitmask scan (0..29 in glo, 30..33 in ghi)
    let tmpLo = glo;
    while (tmpLo !== 0) {
      const bit = Math.clz32(tmpLo & -tmpLo) ^ 31;
      gCnt[bit]++;
      if (is50k) gSucc[bit]++;
      if (totRev >= 50) {
        gApprSum[bit] += approval;
        gApprCnt[bit]++;
      }
      if (cleanPlaytimeValid) {
        gPlaySums[bit] += pmins / 60;
        gPlayCnts[bit]++;
      }
      tmpLo &= tmpLo - 1;
    }
    let tmpHi = ghi;
    while (tmpHi !== 0) {
      const bit = (Math.clz32(tmpHi & -tmpHi) ^ 31) + 30;
      if (bit < genreCountTotal) {
        gCnt[bit]++;
        if (is50k) gSucc[bit]++;
        if (totRev >= 50) {
          gApprSum[bit] += approval;
          gApprCnt[bit]++;
        }
        if (cleanPlaytimeValid) {
          gPlaySums[bit] += pmins / 60;
          gPlayCnts[bit]++;
        }
      }
      tmpHi &= tmpHi - 1;
    }

    // Platforms
    if ((os & 1) !== 0) {
      platCnt[0]++;
      if (is50k) platSucc[0]++;
    }
    if ((os & 2) !== 0) {
      platCnt[1]++;
      if (is50k) platSucc[1]++;
    }
    if ((os & 4) !== 0) {
      platCnt[2]++;
      if (is50k) platSucc[2]++;
    }
    if (osCount >= 2) {
      platCnt[3]++;
      if (is50k) platSucc[3]++;
    }

    // Languages
    const lc = cLang[i];
    if (lc > 0) {
      const li = lc === 1 ? 0 : lc <= 5 ? 1 : lc <= 10 ? 2 : 3;
      langCnt[li]++;
      if (is50k) langSucc[li]++;
    }

    // Publisher aggregation (exclude Unknown if dictionary available)
    const pName = pubsDict ? pubsDict[pId] : '';
    if (pName !== 'Unknown') {
      const cur = pubMap.get(pId);
      if (cur) {
        cur.titles++;
        cur.totalPos += pos;
        if (is50k) cur.succ++;
      } else {
        pubMap.set(pId, { titles: 1, totalPos: pos, succ: is50k ? 1 : 0 });
      }
    }

    const dName = devsDict ? devsDict[dId] : '';
    if (dName !== 'Unknown') {
      const curD = devMap.get(dId);
      if (curD) {
        curD.titles++;
        curD.totalPos += pos;
        if (is50k) curD.succ++;
      } else {
        devMap.set(dId, { titles: 1, totalPos: pos, succ: is50k ? 1 : 0 });
      }
    }

    if (mc > 0 && totRev >= 20 && scatterCandidates.length < 2500) {
      scatterCandidates.push({
        idx: i,
        metacritic: mc,
        approval: Number(approval.toFixed(1)),
        positive: pos,
        price: pc / 100,
        playtimeHrs: cleanPlaytimeValid ? Number((pmins / 60).toFixed(1)) : 0,
      });
    }
  }

  const totalGames = matchedIndices.length;
  const medianPriceUsd = medianFromHist(priceHist, priceHistTotal, 100);

  // Build Yearly array
  const yearly = [];
  for (let yi = 0; yi <= YEAR_END - YEAR_START; yi++) {
    const t = yearTotal[yi];
    const ai = yearAi[yi];
    yearly.push({
      year: YEAR_START + yi,
      total: t,
      ai,
      aiPct: t > 0 ? Number(((ai / t) * 100).toFixed(2)) : 0,
      avgApproval: yearApprCnt[yi] > 0 ? Number((yearApprSum[yi] / yearApprCnt[yi]).toFixed(1)) : null,
    });
  }

  // Build Price Tiers array
  const priceTiers = PRICE_TIER_LABELS.map((tier, idx) => ({
    tier,
    count: tierCnt[idx],
    success50kPct: tierCnt[idx] > 0 ? Number(((tierSucc[idx] / tierCnt[idx]) * 100).toFixed(2)) : 0,
    medianApproval:
      tierApprCnt[idx] > 0
        ? Number((medianFromHist(tierApprHists[idx], tierApprCnt[idx], 10) ?? 0).toFixed(1))
        : null,
  }));

  // Build Top 12 Genres
  const genreItems = [];
  for (let g = 0; g < genreCountTotal; g++) {
    const name = genresDict[g];
    if (name === 'Unspecified' || gCnt[g] === 0) continue;
    genreItems.push({
      genre: name,
      count: gCnt[g],
      success50kPct: Number(((gSucc[g] / gCnt[g]) * 100).toFixed(2)),
      avgApproval: gApprCnt[g] > 0 ? Number((gApprSum[g] / gApprCnt[g]).toFixed(1)) : null,
      medianPlaytimeHrs: gPlayCnts[g] > 0 ? Number((gPlaySums[g] / gPlayCnts[g]).toFixed(2)) : null,
    });
  }
  genreItems.sort((a, b) => b.count - a.count);
  const topGenres = genreItems.slice(0, 12);

  // Build Top 10 Publishers & Developers
  const topPublishers = Array.from(pubMap.entries())
    .sort((a, b) => b[1].totalPos - a[1].totalPos)
    .slice(0, 10)
    .map(([id, v]) => ({
      id,
      name: pubsDict ? pubsDict[id] : `Publisher #${id}`,
      titles: v.titles,
      totalPositive: v.totalPos,
      success50kPct: Number(((v.succ / v.titles) * 100).toFixed(1)),
    }));

  const topDevelopers = Array.from(devMap.entries())
    .sort((a, b) => b[1].totalPos - a[1].totalPos)
    .slice(0, 10)
    .map(([id, v]) => ({
      id,
      name: devsDict ? devsDict[id] : `Developer #${id}`,
      titles: v.titles,
      totalPositive: v.totalPos,
      success50kPct: Number(((v.succ / v.titles) * 100).toFixed(1)),
    }));

  const platNames = ['Windows', 'Mac', 'Linux', 'Cross-Platform (2+ OS)'];
  const platforms = platNames.map((name, idx) => ({
    name,
    count: platCnt[idx],
    pct: totalGames > 0 ? Number(((platCnt[idx] / totalGames) * 100).toFixed(2)) : 0,
    success50kPct: platCnt[idx] > 0 ? Number(((platSucc[idx] / platCnt[idx]) * 100).toFixed(2)) : 0,
  }));

  const langNames = ['Single (1)', 'Small (2-5)', 'Medium (6-10)', 'Global (11+)'];
  const languages = langNames.map((bucket, idx) => ({
    bucket,
    count: langCnt[idx],
    success50kPct: langCnt[idx] > 0 ? Number(((langSucc[idx] / langCnt[idx]) * 100).toFixed(2)) : 0,
  }));

  // Uniform stride down to max 450 scatter points for smooth GPU rendering
  const stride = Math.max(1, Math.floor(scatterCandidates.length / 450));
  const scatterSample = scatterCandidates.filter((_, idx) => idx % stride === 0).slice(0, 450);

  return {
    matchedCount: totalGames,
    matchedIndices,
    computeMs: Number((performance.now() - t0).toFixed(1)),
    kpis: {
      totalGames,
      freeCount,
      freePct: totalGames > 0 ? Number(((freeCount / totalGames) * 100).toFixed(2)) : 0,
      avgPaidPrice: paidCount > 0 ? Number((paidPriceSumCents / paidCount / 100).toFixed(2)) : 0,
      medianPrice: medianPriceUsd !== null ? Number(medianPriceUsd.toFixed(2)) : 0,
      avgApprovalPct: approvalCnt20 > 0 ? Number((approvalSum20 / approvalCnt20).toFixed(2)) : null,
      avgMetacritic: metacriticCnt > 0 ? Number((metacriticSum / metacriticCnt).toFixed(2)) : null,
      ratedMetacriticCount: metacriticCnt,
      aiCount,
      aiPct: totalGames > 0 ? Number(((aiCount / totalGames) * 100).toFixed(2)) : 0,
      success50kCount,
      success50kPct: totalGames > 0 ? Number(((success50kCount / totalGames) * 100).toFixed(2)) : 0,
      totalPositive,
      avgCleanPlaytimeHrs: playtimeCnt > 0 ? Number((playtimeSumMins / playtimeCnt / 60).toFixed(2)) : null,
      crossPlatformPct: totalGames > 0 ? Number(((crossPlatformCount / totalGames) * 100).toFixed(2)) : 0,
    },
    yearly,
    priceTiers,
    topGenres,
    topPublishers,
    topDevelopers,
    platforms,
    languages,
    scatterSample,
  };
}
