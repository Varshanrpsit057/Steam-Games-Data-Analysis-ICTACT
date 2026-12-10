// Auto-generated from games.csv and games_cleaned.csv — zero dummy data
window.STEAM_EDA_DATA = {
  "kpis": {
    "raw_rows": 154221,
    "raw_cols": 46,
    "clean_rows": 145798,
    "clean_cols": 68,
    "removed_rows": 8423,
    "missing_name_removed": 3,
    "stubs_removed": 8309,
    "duplicates_removed": 111,
    "raw_null_cells": 1761907,
    "dropped_sparse_cols": 16,
    "avg_price_all": 5.52,
    "avg_price_paid_clean": 5.91,
    "median_price_all": 2.99,
    "median_price_paid_clean": 3.99,
    "free_games_count": 21507,
    "free_games_pct": 14.75,
    "avg_review_score_pct": 77.65,
    "median_review_score_pct": 81.4,
    "avg_metacritic": 73.87,
    "rated_metacritic_count": 4229,
    "avg_user_score": 75.69,
    "rated_user_score_count": 2760,
    "reviewed_games_count": 83137,
    "reviewed_games_pct": 57.02,
    "success_50k_count": 14130,
    "success_50k_pct": 9.69,
    "ai_games_count": 21459,
    "ai_games_pct": 14.72,
    "ai_2026_pct": 43.49,
    "ai_2026_count": 13783,
    "cross_platform_count": 32437,
    "cross_platform_pct": 22.25,
    "windows_pct": 99.95,
    "mac_pct": 18.0,
    "linux_pct": 13.73,
    "single_os_50k_pct": 8.42,
    "cross_os_50k_pct": 14.12,
    "software_flagged": 1101,
    "price_outliers_flagged": 347,
    "playtime_outliers_flagged": 35,
    "metacritic_zeros_fixed": 141569,
    "user_score_zeros_fixed": 143038,
    "truncated_langs_recovered": 2429,
    "reviewed_median_total": 23,
    "reviewed_top1_pct_threshold": 24052,
    "critic_user_pearson_r": 0.61,
    "critic_user_sample_n": 4075,
    "avg_playtime_clean_mean": 10.83,
    "avg_playtime_clean_median": 3.62
  },
  "cleaning": {
    "raw_nulls": [
      {
        "column": "Content descriptors",
        "null_count": 152060,
        "null_pct": 98.6,
        "dtype": "object"
      },
      {
        "column": "Score rank",
        "null_count": 151461,
        "null_pct": 98.21,
        "dtype": "float64"
      },
      {
        "column": "Metacritic url",
        "null_count": 149930,
        "null_pct": 97.22,
        "dtype": "object"
      },
      {
        "column": "Movies",
        "null_count": 144670,
        "null_pct": 93.81,
        "dtype": "object"
      },
      {
        "column": "Initial price",
        "null_count": 143755,
        "null_pct": 93.21,
        "dtype": "float64"
      },
      {
        "column": "Discount percent",
        "null_count": 143755,
        "null_pct": 93.21,
        "dtype": "float64"
      },
      {
        "column": "Last updated",
        "null_count": 143755,
        "null_pct": 93.21,
        "dtype": "object"
      },
      {
        "column": "Reviews",
        "null_count": 141387,
        "null_pct": 91.68,
        "dtype": "object"
      },
      {
        "column": "AI disclosure",
        "null_count": 132755,
        "null_pct": 86.08,
        "dtype": "object"
      },
      {
        "column": "Notes",
        "null_count": 124810,
        "null_pct": 80.93,
        "dtype": "object"
      },
      {
        "column": "Website",
        "null_count": 95597,
        "null_pct": 61.99,
        "dtype": "object"
      },
      {
        "column": "Support url",
        "null_count": 88790,
        "null_pct": 57.57,
        "dtype": "object"
      },
      {
        "column": "Tags",
        "null_count": 70544,
        "null_pct": 45.74,
        "dtype": "object"
      },
      {
        "column": "Support email",
        "null_count": 25699,
        "null_pct": 16.66,
        "dtype": "object"
      },
      {
        "column": "Categories",
        "null_count": 8977,
        "null_pct": 5.82,
        "dtype": "object"
      },
      {
        "column": "Publishers",
        "null_count": 8952,
        "null_pct": 5.8,
        "dtype": "object"
      },
      {
        "column": "About the game",
        "null_count": 8552,
        "null_pct": 5.55,
        "dtype": "object"
      },
      {
        "column": "Developers",
        "null_count": 8466,
        "null_pct": 5.49,
        "dtype": "object"
      },
      {
        "column": "Genres",
        "null_count": 8438,
        "null_pct": 5.47,
        "dtype": "object"
      },
      {
        "column": "Screenshots",
        "null_count": 6039,
        "null_pct": 3.92,
        "dtype": "object"
      },
      {
        "column": "Discount",
        "null_count": 3075,
        "null_pct": 1.99,
        "dtype": "float64"
      },
      {
        "column": "Uses AI",
        "null_count": 352,
        "null_pct": 0.23,
        "dtype": "object"
      },
      {
        "column": "Header image",
        "null_count": 85,
        "null_pct": 0.06,
        "dtype": "object"
      },
      {
        "column": "Name",
        "null_count": 3,
        "null_pct": 0.0,
        "dtype": "object"
      }
    ],
    "imputed_counts": {
      "Tags": 62201,
      "Discount": 3072,
      "Categories": 981,
      "Publishers": 646,
      "Uses AI": 345,
      "Developers": 161,
      "Genres": 139
    },
    "outliers": [
      {
        "column": "Price (USD)",
        "q1": 0.99,
        "q3": 6.99,
        "iqr": 6.0,
        "upper_fence": 15.99,
        "outlier_count": 6931,
        "outlier_pct": 4.75,
        "max_val": 999.99,
        "action": "Flag >$100 (347 rows)",
        "note": "Upper fence $15.99; >$100 includes joke prices ($999.99) & pro software."
      },
      {
        "column": "Positive Reviews",
        "q1": 0.0,
        "q3": 24.0,
        "iqr": 24.0,
        "upper_fence": 60.0,
        "outlier_count": 24830,
        "outlier_pct": 17.03,
        "max_val": 7642084.0,
        "action": "Retained (Market Hits)",
        "note": "Power-law distribution; Counter-Strike 2 reaches 7,642,084 positive reviews."
      },
      {
        "column": "Peak CCU",
        "q1": 0.0,
        "q3": 0.0,
        "iqr": 0.0,
        "upper_fence": 0.0,
        "outlier_count": 19699,
        "outlier_pct": 13.51,
        "max_val": 1088741.0,
        "action": "Retained (Live-Service Hits)",
        "note": "Dota 2 (1,088,741) & CS2 (1,013,936) dominate concurrent player peaks."
      },
      {
        "column": "DLC Count",
        "q1": 0.0,
        "q3": 0.0,
        "iqr": 0.0,
        "upper_fence": 0.0,
        "outlier_count": 23625,
        "outlier_pct": 16.2,
        "max_val": 3703.0,
        "action": "Flag Software (1,101 rows)",
        "note": "Fantasy Grounds VTT (3,703 DLCs) & RPG Maker tools inflate DLC counts."
      },
      {
        "column": "Achievements",
        "q1": 0.0,
        "q3": 20.0,
        "iqr": 20.0,
        "upper_fence": 50.0,
        "outlier_count": 9249,
        "outlier_pct": 6.34,
        "max_val": 9821.0,
        "action": "Retained & Monitored",
        "note": "Achievement-spam games push max up to 9,821 achievements."
      },
      {
        "column": "Avg Playtime (Non-Zero Mins)",
        "q1": 86.0,
        "q3": 463.0,
        "iqr": 377.0,
        "upper_fence": 1028.5,
        "outlier_count": 3045,
        "outlier_pct": 11.91,
        "max_val": 3429544.0,
        "action": "Flag >60,000 mins (35 rows)",
        "note": "Max 3,429,544 mins (6.52 yrs) caused by bot/achievement-idler apps."
      }
    ]
  },
  "stats_table": [
    {
      "feature": "Price (All Titles, USD)",
      "category": "Pricing",
      "count": 145798,
      "mean": 5.52,
      "median": 2.99,
      "mode": 0.0,
      "min": 0.0,
      "max": 999.99,
      "range": 999.99,
      "std": 12.755,
      "variance": 162.689,
      "q1": 0.99,
      "q3": 6.99,
      "iqr": 6.0,
      "skewness": 25.055,
      "kurtosis": 1402.114
    },
    {
      "feature": "Price (Paid <= $100, USD)",
      "category": "Pricing",
      "count": 123944,
      "mean": 5.913,
      "median": 3.99,
      "mode": 4.99,
      "min": 0.49,
      "max": 100.0,
      "range": 99.51,
      "std": 6.659,
      "variance": 44.34,
      "q1": 1.99,
      "q3": 7.91,
      "iqr": 5.92,
      "skewness": 4.051,
      "kurtosis": 29.709
    },
    {
      "feature": "Log1p(Price) (All Titles)",
      "category": "Transformed",
      "count": 145798,
      "mean": 1.403,
      "median": 1.384,
      "mode": 0.0,
      "min": 0.0,
      "max": 6.909,
      "range": 6.909,
      "std": 0.92,
      "variance": 0.846,
      "q1": 0.688,
      "q3": 2.078,
      "iqr": 1.39,
      "skewness": 0.248,
      "kurtosis": -0.051
    },
    {
      "feature": "Discount (%)",
      "category": "Pricing",
      "count": 145798,
      "mean": 15.158,
      "median": 0.0,
      "mode": 0.0,
      "min": 0.0,
      "max": 100.0,
      "range": 100.0,
      "std": 26.976,
      "variance": 727.693,
      "q1": 0.0,
      "q3": 20.0,
      "iqr": 20.0,
      "skewness": 1.519,
      "kurtosis": 0.818
    },
    {
      "feature": "DLC Count",
      "category": "Monetization",
      "count": 145798,
      "mean": 0.499,
      "median": 0.0,
      "mode": 0.0,
      "min": 0.0,
      "max": 3703.0,
      "range": 3703.0,
      "std": 12.738,
      "variance": 162.247,
      "q1": 0.0,
      "q3": 0.0,
      "iqr": 0.0,
      "skewness": 207.85,
      "kurtosis": 54038.453
    },
    {
      "feature": "Achievements",
      "category": "Engagement",
      "count": 145798,
      "mean": 18.52,
      "median": 6.0,
      "mode": 0.0,
      "min": 0.0,
      "max": 9821.0,
      "range": 9821.0,
      "std": 131.136,
      "variance": 17196.542,
      "q1": 0.0,
      "q3": 20.0,
      "iqr": 20.0,
      "skewness": 35.179,
      "kurtosis": 1387.105
    },
    {
      "feature": "Positive Reviews",
      "category": "Reviews",
      "count": 145798,
      "mean": 864.578,
      "median": 2.0,
      "mode": 0.0,
      "min": 0.0,
      "max": 7642084.0,
      "range": 7642084.0,
      "std": 25862.478,
      "variance": 668867764.702,
      "q1": 0.0,
      "q3": 24.0,
      "iqr": 24.0,
      "skewness": 193.264,
      "kurtosis": 53211.905
    },
    {
      "feature": "Negative Reviews",
      "category": "Reviews",
      "count": 145798,
      "mean": 139.58,
      "median": 0.0,
      "mode": 0.0,
      "min": 0.0,
      "max": 1173003.0,
      "range": 1173003.0,
      "std": 5044.913,
      "variance": 25451148.906,
      "q1": 0.0,
      "q3": 7.0,
      "iqr": 7.0,
      "skewness": 171.428,
      "kurtosis": 35963.035
    },
    {
      "feature": "Log1p(Positive Reviews)",
      "category": "Transformed",
      "count": 145798,
      "mean": 1.901,
      "median": 1.099,
      "mode": 0.0,
      "min": 0.0,
      "max": 15.849,
      "range": 15.849,
      "std": 2.342,
      "variance": 5.487,
      "q1": 0.0,
      "q3": 3.219,
      "iqr": 3.219,
      "skewness": 1.297,
      "kurtosis": 1.33
    },
    {
      "feature": "Review Score % (Reviews >= 20)",
      "category": "Ratings",
      "count": 44420,
      "mean": 77.654,
      "median": 81.395,
      "mode": 100.0,
      "min": 0.0,
      "max": 100.0,
      "range": 100.0,
      "std": 16.711,
      "variance": 279.274,
      "q1": 68.28,
      "q3": 90.638,
      "iqr": 22.359,
      "skewness": -1.038,
      "kurtosis": 0.843
    },
    {
      "feature": "Metacritic Score (Rated Only)",
      "category": "Ratings",
      "count": 4229,
      "mean": 73.869,
      "median": 76.0,
      "mode": 80.0,
      "min": 6.0,
      "max": 97.0,
      "range": 91.0,
      "std": 10.284,
      "variance": 105.761,
      "q1": 68.0,
      "q3": 81.0,
      "iqr": 13.0,
      "skewness": -1.019,
      "kurtosis": 1.865
    },
    {
      "feature": "User Score (Rated Only)",
      "category": "Ratings",
      "count": 2760,
      "mean": 75.687,
      "median": 80.0,
      "mode": 100.0,
      "min": 3.0,
      "max": 100.0,
      "range": 97.0,
      "std": 19.503,
      "variance": 380.375,
      "q1": 64.0,
      "q3": 91.0,
      "iqr": 27.0,
      "skewness": -0.828,
      "kurtosis": 0.229
    },
    {
      "feature": "Peak CCU",
      "category": "Engagement",
      "count": 145798,
      "mean": 54.978,
      "median": 0.0,
      "mode": 0.0,
      "min": 0.0,
      "max": 1088741.0,
      "range": 1088741.0,
      "std": 4625.862,
      "variance": 21398597.072,
      "q1": 0.0,
      "q3": 0.0,
      "iqr": 0.0,
      "skewness": 202.888,
      "kurtosis": 44052.693
    },
    {
      "feature": "Avg Playtime (All, hrs)",
      "category": "Playtime",
      "count": 145798,
      "mean": 2.929,
      "median": 0.0,
      "mode": 0.0,
      "min": 0.0,
      "max": 57159.067,
      "range": 57159.067,
      "std": 171.602,
      "variance": 29447.13,
      "q1": 0.0,
      "q3": 0.0,
      "iqr": 0.0,
      "skewness": 285.953,
      "kurtosis": 89705.761
    },
    {
      "feature": "Avg Playtime (Tracked <= 1,000h)",
      "category": "Playtime",
      "count": 25542,
      "mean": 10.828,
      "median": 3.617,
      "mode": 0.017,
      "min": 0.017,
      "max": 991.117,
      "range": 991.1,
      "std": 37.658,
      "variance": 1418.147,
      "q1": 1.433,
      "q3": 7.667,
      "iqr": 6.233,
      "skewness": 12.744,
      "kurtosis": 222.107
    },
    {
      "feature": "Supported Languages Count",
      "category": "Localization",
      "count": 145798,
      "mean": 5.939,
      "median": 1.0,
      "mode": 1.0,
      "min": 0.0,
      "max": 103.0,
      "range": 103.0,
      "std": 13.948,
      "variance": 194.539,
      "q1": 1.0,
      "q3": 6.0,
      "iqr": 5.0,
      "skewness": 5.779,
      "kurtosis": 36.523
    }
  ],
  "yearly": [
    {
      "Release_year": 2012,
      "total_games": 319,
      "ai_games": 2,
      "ai_share_pct": 0.63
    },
    {
      "Release_year": 2013,
      "total_games": 465,
      "ai_games": 1,
      "ai_share_pct": 0.22
    },
    {
      "Release_year": 2014,
      "total_games": 1517,
      "ai_games": 4,
      "ai_share_pct": 0.26
    },
    {
      "Release_year": 2015,
      "total_games": 2504,
      "ai_games": 10,
      "ai_share_pct": 0.4
    },
    {
      "Release_year": 2016,
      "total_games": 4139,
      "ai_games": 10,
      "ai_share_pct": 0.24
    },
    {
      "Release_year": 2017,
      "total_games": 5924,
      "ai_games": 29,
      "ai_share_pct": 0.49
    },
    {
      "Release_year": 2018,
      "total_games": 7437,
      "ai_games": 44,
      "ai_share_pct": 0.59
    },
    {
      "Release_year": 2019,
      "total_games": 7239,
      "ai_games": 49,
      "ai_share_pct": 0.68
    },
    {
      "Release_year": 2020,
      "total_games": 8745,
      "ai_games": 53,
      "ai_share_pct": 0.61
    },
    {
      "Release_year": 2021,
      "total_games": 10381,
      "ai_games": 57,
      "ai_share_pct": 0.55
    },
    {
      "Release_year": 2022,
      "total_games": 11354,
      "ai_games": 101,
      "ai_share_pct": 0.89
    },
    {
      "Release_year": 2023,
      "total_games": 13289,
      "ai_games": 205,
      "ai_share_pct": 1.54
    },
    {
      "Release_year": 2024,
      "total_games": 18043,
      "ai_games": 2254,
      "ai_share_pct": 12.49
    },
    {
      "Release_year": 2025,
      "total_games": 21619,
      "ai_games": 4852,
      "ai_share_pct": 22.44
    },
    {
      "Release_year": 2026,
      "total_games": 31692,
      "ai_games": 13783,
      "ai_share_pct": 43.49
    }
  ],
  "price_tiers": [
    {
      "Price_tier": "Free ($0)",
      "count": 21507,
      "median_reviews": 0.0,
      "mean_reviews": 1834.0,
      "success_50k_pct": 10.99,
      "median_score": 78.57,
      "share_pct": 14.75
    },
    {
      "Price_tier": "Budget ($0.01-$4.99)",
      "count": 78295,
      "median_reviews": 4.0,
      "mean_reviews": 522.9,
      "success_50k_pct": 9.07,
      "median_score": 82.25,
      "share_pct": 53.7
    },
    {
      "Price_tier": "Indie ($5-$14.99)",
      "count": 38293,
      "median_reviews": 1.0,
      "mean_reviews": 1006.4,
      "success_50k_pct": 9.26,
      "median_score": 83.33,
      "share_pct": 26.26
    },
    {
      "Price_tier": "Mid-Range ($15-$29.99)",
      "count": 6220,
      "median_reviews": 4.0,
      "mean_reviews": 2787.4,
      "success_50k_pct": 15.42,
      "median_score": 81.25,
      "share_pct": 4.27
    },
    {
      "Price_tier": "AAA ($30-$70)",
      "count": 1079,
      "median_reviews": 1.0,
      "mean_reviews": 9396.1,
      "success_50k_pct": 14.37,
      "median_score": 75.83,
      "share_pct": 0.74
    },
    {
      "Price_tier": "Outlier (>$70)",
      "count": 404,
      "median_reviews": 0.0,
      "mean_reviews": 16.1,
      "success_50k_pct": 0.99,
      "median_score": 50.0,
      "share_pct": 0.28
    }
  ],
  "top_genres": [
    {
      "Genre": "Indie",
      "count": 103642,
      "success_50k_pct": 8.65,
      "median_playtime_hrs": 3.33,
      "median_score_pct": 82.52
    },
    {
      "Genre": "Casual",
      "count": 65845,
      "success_50k_pct": 6.06,
      "median_playtime_hrs": 3.17,
      "median_score_pct": 83.54
    },
    {
      "Genre": "Action",
      "count": 56325,
      "success_50k_pct": 11.57,
      "median_playtime_hrs": 3.5,
      "median_score_pct": 80.51
    },
    {
      "Genre": "Adventure",
      "count": 54671,
      "success_50k_pct": 10.92,
      "median_playtime_hrs": 3.63,
      "median_score_pct": 82.55
    },
    {
      "Genre": "Simulation",
      "count": 32926,
      "success_50k_pct": 9.45,
      "median_playtime_hrs": 4.0,
      "median_score_pct": 79.67
    },
    {
      "Genre": "Strategy",
      "count": 30203,
      "success_50k_pct": 11.62,
      "median_playtime_hrs": 4.95,
      "median_score_pct": 79.48
    },
    {
      "Genre": "RPG",
      "count": 26313,
      "success_50k_pct": 13.47,
      "median_playtime_hrs": 5.1,
      "median_score_pct": 80.7
    },
    {
      "Genre": "Free To Play",
      "count": 15671,
      "success_50k_pct": 10.66,
      "median_playtime_hrs": 2.69,
      "median_score_pct": 78.83
    },
    {
      "Genre": "Early Access",
      "count": 15647,
      "success_50k_pct": 5.87,
      "median_playtime_hrs": 3.77,
      "median_score_pct": 77.21
    },
    {
      "Genre": "Sports",
      "count": 5952,
      "success_50k_pct": 8.74,
      "median_playtime_hrs": 3.57,
      "median_score_pct": 79.17
    },
    {
      "Genre": "Racing",
      "count": 4854,
      "success_50k_pct": 10.03,
      "median_playtime_hrs": 3.2,
      "median_score_pct": 79.33
    },
    {
      "Genre": "Massively Multiplayer",
      "count": 3126,
      "success_50k_pct": 19.51,
      "median_playtime_hrs": 6.37,
      "median_score_pct": 68.24
    }
  ],
  "top_publishers": [
    {
      "Publisher": "Valve",
      "titles": 34,
      "total_positive": 14965509,
      "total_negative": 2002977,
      "success_50k_pct": 97.1,
      "avg_positive_per_title": 440162,
      "approval_pct": 88.2
    },
    {
      "Publisher": "Electronic Arts",
      "titles": 170,
      "total_positive": 3743314,
      "total_negative": 1094498,
      "success_50k_pct": 67.1,
      "avg_positive_per_title": 22019,
      "approval_pct": 77.38
    },
    {
      "Publisher": "Ubisoft",
      "titles": 156,
      "total_positive": 3568433,
      "total_negative": 775270,
      "success_50k_pct": 75.0,
      "avg_positive_per_title": 22875,
      "approval_pct": 82.15
    },
    {
      "Publisher": "Rockstar Games",
      "titles": 19,
      "total_positive": 2994241,
      "total_negative": 417140,
      "success_50k_pct": 89.5,
      "avg_positive_per_title": 157592,
      "approval_pct": 87.77
    },
    {
      "Publisher": "Bethesda Softworks",
      "titles": 73,
      "total_positive": 2727892,
      "total_negative": 422202,
      "success_50k_pct": 76.7,
      "avg_positive_per_title": 37368,
      "approval_pct": 86.6
    },
    {
      "Publisher": "Bandai Namco Entertainment",
      "titles": 40,
      "total_positive": 2019634,
      "total_negative": 227001,
      "success_50k_pct": 72.5,
      "avg_positive_per_title": 50491,
      "approval_pct": 89.9
    },
    {
      "Publisher": "Xbox Game Studios",
      "titles": 70,
      "total_positive": 1992846,
      "total_negative": 277854,
      "success_50k_pct": 77.1,
      "avg_positive_per_title": 28469,
      "approval_pct": 87.76
    },
    {
      "Publisher": "KRAFTON, Inc.",
      "titles": 24,
      "total_positive": 1771975,
      "total_negative": 1107015,
      "success_50k_pct": 41.7,
      "avg_positive_per_title": 73832,
      "approval_pct": 61.55
    },
    {
      "Publisher": "2K",
      "titles": 82,
      "total_positive": 1751158,
      "total_negative": 314062,
      "success_50k_pct": 82.9,
      "avg_positive_per_title": 21356,
      "approval_pct": 84.79
    },
    {
      "Publisher": "CAPCOM Co., Ltd.",
      "titles": 53,
      "total_positive": 1735448,
      "total_negative": 306386,
      "success_50k_pct": 67.9,
      "avg_positive_per_title": 32744,
      "approval_pct": 84.99
    },
    {
      "Publisher": "SEGA",
      "titles": 143,
      "total_positive": 1724388,
      "total_negative": 242557,
      "success_50k_pct": 81.1,
      "avg_positive_per_title": 12059,
      "approval_pct": 87.67
    },
    {
      "Publisher": "FromSoftware, Inc.",
      "titles": 7,
      "total_positive": 1722217,
      "total_negative": 150442,
      "success_50k_pct": 100.0,
      "avg_positive_per_title": 246031,
      "approval_pct": 91.97
    }
  ],
  "languages": [
    {
      "Language_bucket": "Single (1)",
      "count": 72803,
      "success_50k_pct": 6.72,
      "median_reviews": 2.0
    },
    {
      "Language_bucket": "Small (2-5)",
      "count": 35420,
      "success_50k_pct": 8.99,
      "median_reviews": 4.0
    },
    {
      "Language_bucket": "Medium (6-10)",
      "count": 17729,
      "success_50k_pct": 17.41,
      "median_reviews": 9.0
    },
    {
      "Language_bucket": "Global (11+)",
      "count": 19741,
      "success_50k_pct": 15.02,
      "median_reviews": 0.0
    }
  ],
  "top_games": [
    {
      "AppID": 730,
      "Name": "Counter-Strike 2",
      "Release_year": 2012,
      "Price": 0.0,
      "Estimated owners": "100000000 - 200000000",
      "Positive": 7642084,
      "Negative": 1173003,
      "Review_score_pct": 86.7,
      "Peak CCU": 1013936
    },
    {
      "AppID": 570,
      "Name": "Dota 2",
      "Release_year": 2013,
      "Price": 0.0,
      "Estimated owners": "200000000 - 500000000",
      "Positive": 2285196,
      "Negative": 559715,
      "Review_score_pct": 80.3,
      "Peak CCU": 1088741
    },
    {
      "AppID": 271590,
      "Name": "Grand Theft Auto V Legacy",
      "Release_year": 2015,
      "Price": 0.0,
      "Estimated owners": "50000000 - 100000000",
      "Positive": 1739980,
      "Negative": 250576,
      "Review_score_pct": 87.4,
      "Peak CCU": 67851
    },
    {
      "AppID": 578080,
      "Name": "PUBG: BATTLEGROUNDS",
      "Release_year": 2017,
      "Price": 0.0,
      "Estimated owners": "100000000 - 200000000",
      "Positive": 1659560,
      "Negative": 1081655,
      "Review_score_pct": 60.5,
      "Peak CCU": 831036
    },
    {
      "AppID": 105600,
      "Name": "Terraria",
      "Release_year": 2011,
      "Price": 4.99,
      "Estimated owners": "20000000 - 50000000",
      "Positive": 1373979,
      "Negative": 35494,
      "Review_score_pct": 97.5,
      "Peak CCU": 24580
    },
    {
      "AppID": 359550,
      "Name": "Tom Clancy's Rainbow Six\u00ae Siege X",
      "Release_year": 2015,
      "Price": 0.0,
      "Estimated owners": "20000000 - 50000000",
      "Positive": 1172854,
      "Negative": 225730,
      "Review_score_pct": 83.9,
      "Peak CCU": 51847
    },
    {
      "AppID": 4000,
      "Name": "Garry's Mod",
      "Release_year": 2006,
      "Price": 4.99,
      "Estimated owners": "20000000 - 50000000",
      "Positive": 1122546,
      "Negative": 37161,
      "Review_score_pct": 96.8,
      "Peak CCU": 18400
    },
    {
      "AppID": 2358720,
      "Name": "Black Myth: Wukong",
      "Release_year": 2024,
      "Price": 59.99,
      "Estimated owners": "50000000 - 100000000",
      "Positive": 1111720,
      "Negative": 38378,
      "Review_score_pct": 96.7,
      "Peak CCU": 15004
    },
    {
      "AppID": 440,
      "Name": "Team Fortress 2",
      "Release_year": 2007,
      "Price": 0.0,
      "Estimated owners": "50000000 - 100000000",
      "Positive": 1044264,
      "Negative": 117208,
      "Review_score_pct": 89.9,
      "Peak CCU": 43819
    },
    {
      "AppID": 252490,
      "Name": "Rust",
      "Release_year": 2018,
      "Price": 39.99,
      "Estimated owners": "50000000 - 100000000",
      "Positive": 1033219,
      "Negative": 154579,
      "Review_score_pct": 87.0,
      "Peak CCU": 138479
    }
  ],
  "top_tags": [
    {
      "Tag": "Singleplayer",
      "count": 50535,
      "success_50k_pct": 18.42
    },
    {
      "Tag": "Indie",
      "count": 48709,
      "success_50k_pct": 14.43
    },
    {
      "Tag": "Action",
      "count": 36853,
      "success_50k_pct": 19.21
    },
    {
      "Tag": "Casual",
      "count": 36705,
      "success_50k_pct": 12.36
    },
    {
      "Tag": "Adventure",
      "count": 35254,
      "success_50k_pct": 18.91
    },
    {
      "Tag": "2D",
      "count": 26930,
      "success_50k_pct": 14.95
    },
    {
      "Tag": "3D",
      "count": 18108,
      "success_50k_pct": 12.83
    },
    {
      "Tag": "Simulation",
      "count": 17973,
      "success_50k_pct": 18.68
    },
    {
      "Tag": "Strategy",
      "count": 17923,
      "success_50k_pct": 21.82
    },
    {
      "Tag": "Puzzle",
      "count": 16387,
      "success_50k_pct": 17.47
    },
    {
      "Tag": "Atmospheric",
      "count": 16327,
      "success_50k_pct": 22.84
    },
    {
      "Tag": "RPG",
      "count": 15797,
      "success_50k_pct": 24.54
    }
  ],
  "correlation": {
    "labels": [
      "Price",
      "Discount",
      "DLCs",
      "Achievements",
      "Log(Positive)",
      "Review %",
      "Peak CCU",
      "Owners Tier",
      "Avg Playtime",
      "Languages",
      "OS Count"
    ],
    "matrix": [
      [
        1.0,
        -0.02,
        0.1,
        0.14,
        0.01,
        0.06,
        0.12,
        0.04,
        0.23,
        0.13,
        0.04
      ],
      [
        -0.02,
        1.0,
        0.13,
        0.17,
        0.37,
        0.0,
        0.29,
        0.39,
        0.11,
        0.13,
        0.05
      ],
      [
        0.1,
        0.13,
        1.0,
        0.27,
        0.16,
        0.04,
        0.24,
        0.13,
        0.25,
        0.17,
        0.11
      ],
      [
        0.14,
        0.17,
        0.27,
        1.0,
        0.17,
        0.11,
        0.2,
        0.12,
        0.26,
        0.29,
        0.16
      ],
      [
        0.01,
        0.37,
        0.16,
        0.17,
        1.0,
        0.07,
        0.5,
        0.73,
        0.43,
        0.05,
        0.09
      ],
      [
        0.06,
        0.0,
        0.04,
        0.11,
        0.07,
        1.0,
        0.06,
        -0.04,
        0.17,
        -0.0,
        0.08
      ],
      [
        0.12,
        0.29,
        0.24,
        0.2,
        0.5,
        0.06,
        1.0,
        0.44,
        0.5,
        0.19,
        0.08
      ],
      [
        0.04,
        0.39,
        0.13,
        0.12,
        0.73,
        -0.04,
        0.44,
        1.0,
        0.38,
        0.02,
        0.07
      ],
      [
        0.23,
        0.11,
        0.25,
        0.26,
        0.43,
        0.17,
        0.5,
        0.38,
        1.0,
        0.19,
        0.02
      ],
      [
        0.13,
        0.13,
        0.17,
        0.29,
        0.05,
        -0.0,
        0.19,
        0.02,
        0.19,
        1.0,
        0.05
      ],
      [
        0.04,
        0.05,
        0.11,
        0.16,
        0.09,
        0.08,
        0.08,
        0.07,
        0.02,
        0.05,
        1.0
      ]
    ]
  }
};
