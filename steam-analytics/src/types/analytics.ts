export type SectionId =
  | 'overview'
  | 'explorer'
  | 'cleaning'
  | 'statistics'
  | 'visualizations'
  | 'transformation'
  | 'insights';

export interface TopEntityItem {
  id: number;
  name: string;
  totalPositive: number;
}

export interface GamesCoreData {
  count: number;
  dictionaries: {
    genres: string[];
    ownersLabels: string[];
    ownersMids: number[];
    topPublishers: TopEntityItem[];
    topDevelopers: TopEntityItem[];
  };
  cols: {
    appId: number[];
    year: number[];
    priceCents: number[];
    discount: number[];
    positive: number[];
    negative: number[];
    peakCcu: number[];
    dlc: number[];
    achievements: number[];
    metacritic: number[];
    playtimeMins: number[];
    ownersTier: number[];
    osMask: number[];
    flagsMask: number[];
    langCount: number[];
    primaryGenre: number[];
    genreLo: number[];
    genreHi: number[];
    pubId: number[];
    devId: number[];
  };
}

export interface GamesTextData {
  names: string[];
  publishers: string[];
  developers: string[];
  extraPubs: Record<string, number[]>;
  extraDevs: Record<string, number[]>;
  namesLower?: string[];
  pubsLower?: string[];
  devsLower?: string[];
}

export interface StatRow {
  feature: string;
  category: string;
  count: number;
  mean: number;
  median: number;
  mode: number | null;
  min: number;
  max: number;
  range: number;
  std: number;
  variance: number;
  q1: number;
  q3: number;
  iqr: number;
  skewness: number;
  kurtosis: number;
}

export interface RawNullItem {
  column: string;
  null_count: number;
  null_pct: number;
  dtype: string;
}

export interface OutlierRow {
  column: string;
  q1: number;
  q3: number;
  iqr: number;
  upper_fence: number;
  outlier_count: number;
  outlier_pct: number;
  max_val: number;
  action: string;
  note: string;
}

export interface TransformationItem {
  group: string;
  source: string;
  created: string[];
  purpose: string;
  exampleBefore: string;
  exampleAfter: string;
}

export interface EngineeredFeatureExample {
  appId: number;
  name: string;
  originalValue: string;
  transformedValue: string;
}

export interface EngineeredFeatureItem {
  columnName: string;
  displayName: string;
  category: string;
  dataType: 'numeric' | 'categorical' | 'boolean' | 'date';
  sourceColumn: string;
  transformationType: string;
  formula: string;
  purpose: string;
  stats: {
    nonNullCount: number;
    nonNullPct: number;
    nunique: number;
    mean?: number;
    median?: number;
    min?: number | string;
    max?: number | string;
    std?: number;
    trueCount?: number;
    truePct?: number;
    falseCount?: number;
    topValues?: Array<{ value: string; count: number; pct: number }>;
  };
  examples: EngineeredFeatureExample[];
}

export interface TransformationsCatalogData {
  totalEngineeredColumns: number;
  rawColumnCount: number;
  droppedColumnCount: number;
  cleanColumnCount: number;
  cleanRowCount: number;
  features: EngineeredFeatureItem[];
}

export interface EdaSummaryData {
  kpis: {
    raw_rows: number;
    raw_cols: number;
    clean_rows: number;
    clean_cols: number;
    removed_rows: number;
    missing_name_removed: number;
    stubs_removed: number;
    duplicates_removed: number;
    raw_null_cells: number;
    dropped_sparse_cols: number;
    avg_price_all: number;
    avg_price_paid_clean: number;
    median_price_all: number;
    median_price_paid_clean: number;
    free_games_count: number;
    free_games_pct: number;
    avg_review_score_pct: number;
    median_review_score_pct: number;
    avg_metacritic: number;
    rated_metacritic_count: number;
    avg_user_score: number;
    rated_user_score_count: number;
    reviewed_games_count: number;
    reviewed_games_pct: number;
    success_50k_count: number;
    success_50k_pct: number;
    ai_games_count: number;
    ai_games_pct: number;
    ai_2026_pct: number;
    ai_2026_count: number;
    cross_platform_count: number;
    cross_platform_pct: number;
    windows_pct: number;
    mac_pct: number;
    linux_pct: number;
    single_os_50k_pct: number;
    cross_os_50k_pct: number;
    software_flagged: number;
    price_outliers_flagged: number;
    playtime_outliers_flagged: number;
    metacritic_zeros_fixed: number;
    user_score_zeros_fixed: number;
    truncated_langs_recovered: number;
    reviewed_median_total: number;
    reviewed_top1_pct_threshold: number;
    critic_user_pearson_r: number;
    critic_user_sample_n: number;
    avg_playtime_clean_mean: number;
    avg_playtime_clean_median: number;
  };
  cleaning: {
    raw_nulls: RawNullItem[];
    imputed_counts: Record<string, number>;
    outliers: OutlierRow[];
  };
  stats_table: StatRow[];
  yearly: Array<{ Release_year: number; total_games: number; ai_games: number; ai_share_pct: number }>;
  price_tiers: Array<{
    Price_tier: string;
    count: number;
    median_reviews: number;
    mean_reviews: number;
    success_50k_pct: number;
    median_score: number;
    share_pct: number;
  }>;
  top_genres: Array<{
    Genre: string;
    count: number;
    success_50k_pct: number;
    median_playtime_hrs: number;
    median_score_pct: number;
  }>;
  top_publishers: Array<{
    Publisher: string;
    titles: number;
    total_positive: number;
    total_negative: number;
    success_50k_pct: number;
    avg_positive_per_title: number;
    approval_pct: number;
  }>;
  top_developers: Array<{ Developer: string; total_positive: number }>;
  languages: Array<{
    Language_bucket: string;
    count: number;
    success_50k_pct: number;
    median_reviews: number;
  }>;
  top_games: Array<{
    AppID: number;
    Name: string;
    Release_year: number;
    Price: number;
    'Estimated owners': string;
    Positive: number;
    Negative: number;
    Review_score_pct: number;
    'Peak CCU': number;
  }>;
  top_tags: Array<{ Tag: string; count: number; success_50k_pct: number }>;
  correlation: {
    labels: string[];
    matrix: number[][];
  };
  transformations: TransformationItem[];
}

export interface DashboardFilters {
  search: string;
  genres: string[];
  yearRange: [number, number];
  priceRange: [number, number]; // USD
  priceTier: string | null; // cross-filter from Price Tier chart
  platforms: Array<'windows' | 'mac' | 'linux'>;
  publisherId: number | null;
  developerId: number | null;
  aiOnly: 'all' | 'ai' | 'non-ai';
  excludeSoftware: boolean;
  excludePriceOutliers: boolean;
  minReviews: number;
}

export interface FilteredAggregates {
  matchedCount: number;
  matchedIndices: number[];
  computeMs: number;
  kpis: {
    totalGames: number;
    freeCount: number;
    freePct: number;
    avgPaidPrice: number;
    medianPrice: number;
    avgApprovalPct: number | null;
    avgMetacritic: number | null;
    ratedMetacriticCount: number;
    aiCount: number;
    aiPct: number;
    success50kCount: number;
    success50kPct: number;
    totalPositive: number;
    avgCleanPlaytimeHrs: number | null;
    crossPlatformPct: number;
  };
  yearly: Array<{ year: number; total: number; ai: number; aiPct: number; avgApproval: number | null }>;
  priceTiers: Array<{ tier: string; count: number; success50kPct: number; medianApproval: number | null }>;
  topGenres: Array<{ genre: string; count: number; success50kPct: number; avgApproval: number | null; medianPlaytimeHrs: number | null }>;
  topPublishers: Array<{ id: number; name: string; titles: number; totalPositive: number; success50kPct: number }>;
  topDevelopers: Array<{ id: number; name: string; titles: number; totalPositive: number; success50kPct: number }>;
  platforms: Array<{ name: string; count: number; pct: number; success50kPct: number }>;
  languages: Array<{ bucket: string; count: number; success50kPct: number }>;
  scatterSample: Array<{
    idx: number;
    metacritic: number;
    approval: number;
    positive: number;
    price: number;
    playtimeHrs: number;
  }>;
}
