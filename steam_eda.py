"""
Steam Games Dataset — Complete Exploratory Data Analysis (EDA)
============================================================
Libraries: Pandas, NumPy, Matplotlib, Seaborn
Tasks Covered:
  1. Data Cleaning (missing values, duplicates, data types, outliers)
  2. Statistical Analysis (central tendency, dispersion, normality, skewness, kurtosis)
  3. Data Transformation & Feature Engineering (derived metrics, selective encoding)
  4. Visualization & Industry Insights (8 targeted Matplotlib/Seaborn charts)
"""

import ast
import os
import re

import warnings

import matplotlib.pyplot as plt
import matplotlib.ticker as mtick
import numpy as np
import pandas as pd
import seaborn as sns

warnings.filterwarnings("ignore")

# Set clean, consistent visualization style
sns.set_theme(style="whitegrid", context="notebook", palette="deep")
plt.rcParams["figure.dpi"] = 150
plt.rcParams["savefig.dpi"] = 300
plt.rcParams["axes.titlesize"] = 12
plt.rcParams["axes.titleweight"] = "bold"
plt.rcParams["axes.labelsize"] = 10
plt.rcParams["text.parse_math"] = False  # Keep literal '$' signs in price labels

DATA_PATH = r"d:\Data Analysis Project\games.csv"
CLEAN_DATA_PATH = r"d:\Data Analysis Project\games_cleaned.csv"
CHARTS_DIR = r"d:\Data Analysis Project\charts"
os.makedirs(CHARTS_DIR, exist_ok=True)


# ==============================================================================
# HELPER FUNCTIONS (Clean, Reusable & Beginner-Friendly)
# ==============================================================================

def parse_language_list(value):
    """Safely count languages in stringified list columns (handles truncated strings)."""
    if pd.isna(value) or value in ("", "[]"):
        return 0
    text = str(value).strip()
    try:
        parsed = ast.literal_eval(text)
        if isinstance(parsed, list):
            return len(parsed)
    except (ValueError, SyntaxError):
        # Fallback for ~2,429 truncated language strings cut off mid-element
        pass
    quoted_items = re.findall(r"'([^']+)'", text)
    return len(quoted_items)


def parse_owners_range(value):
    """Extract (min_owners, max_owners, midpoint) from 'min - max' text intervals."""
    if pd.isna(value):
        return (np.nan, np.nan, np.nan)
    parts = str(value).split("-")
    if len(parts) != 2:
        return (np.nan, np.nan, np.nan)
    low = float(parts[0].strip())
    high = float(parts[1].strip())
    return (low, high, (low + high) / 2.0)


PUBLISHER_SPLIT_PATTERN = re.compile(
    r",(?!(?:\s*(?:Inc|Ltd|LLC|L\.L\.C|Co|Corp|GmbH|S\.A|L\.P|Pte|PLC)\b))",
    flags=re.IGNORECASE,
)


def split_publishers(value):
    """Split multi-publisher strings without breaking suffixes like ', Inc.' or ', Ltd.'."""
    if pd.isna(value) or value == "Unknown":
        return []
    return [p.strip() for p in PUBLISHER_SPLIT_PATTERN.split(str(value)) if p.strip()]


def compute_detailed_stats(series, name):
    """Compute central tendency, dispersion, IQR, skewness, and excess kurtosis."""
    s = series.dropna()
    q1 = s.quantile(0.25)
    q3 = s.quantile(0.75)
    iqr = q3 - q1
    mode_vals = s.mode()
    mode_val = mode_vals.iloc[0] if len(mode_vals) > 0 else np.nan
    return {
        "Feature": name,
        "Count": int(len(s)),
        "Mean": round(float(s.mean()), 3),
        "Median": round(float(s.median()), 3),
        "Mode": round(float(mode_val), 3) if pd.notna(mode_val) else np.nan,
        "Min": round(float(s.min()), 3),
        "Max": round(float(s.max()), 3),
        "Range": round(float(s.max() - s.min()), 3),
        "Std Dev": round(float(s.std()), 3),
        "Variance": round(float(s.var()), 3),
        "Q1 (25%)": round(float(q1), 3),
        "Q3 (75%)": round(float(q3), 3),
        "IQR": round(float(iqr), 3),
        "Skewness": round(float(s.skew()), 3),
        "Kurtosis (Excess)": round(float(s.kurt()), 3),
    }


def detect_iqr_outliers(df_in, col, cap_note=""):
    """Report Tukey IQR fences and outlier count/percentage for a numeric column."""
    s = df_in[col].dropna()
    q1 = s.quantile(0.25)
    q3 = s.quantile(0.75)
    iqr = q3 - q1
    lower_fence = q1 - 1.5 * iqr
    upper_fence = q3 + 1.5 * iqr
    outliers = s[(s < lower_fence) | (s > upper_fence)]
    return {
        "Column": col,
        "Q1": round(float(q1), 2),
        "Q3": round(float(q3), 2),
        "IQR": round(float(iqr), 2),
        "Upper Fence": round(float(upper_fence), 2),
        "Outlier Count": int(len(outliers)),
        "Outlier %": round(len(outliers) / len(s) * 100, 2),
        "Max Value": round(float(s.max()), 2),
        "Domain Context": cap_note,
    }


def plot_normal_overlay(ax, data, color="#d62728", label="Normal Fit"):
    """Overlay a theoretical Gaussian PDF using sample mean and standard deviation."""
    mu = float(np.mean(data))
    sigma = float(np.std(data))
    if sigma <= 0:
        return
    x = np.linspace(data.min(), data.max(), 300)
    y = (1.0 / (sigma * np.sqrt(2 * np.pi))) * np.exp(-0.5 * ((x - mu) / sigma) ** 2)
    ax.plot(x, y, color=color, linestyle="--", linewidth=2, label=label)


# ==============================================================================
# TASK 1: DATA CLEANING
# ==============================================================================
print("=" * 80)
print("TASK 1: DATA CLEANING")
print("=" * 80)

raw_df = pd.read_csv(DATA_PATH, low_memory=False)
print(f"Raw dataset loaded: {raw_df.shape[0]:,} rows x {raw_df.shape[1]} columns")

# 1A. Missingness Audit on Raw Dataset
null_summary = pd.DataFrame({
    "Null Count": raw_df.isna().sum(),
    "Null %": (raw_df.isna().mean() * 100).round(2),
    "Dtype": raw_df.dtypes.astype(str),
})
print("\n[1A] Columns with Missing Values (> 0%):")
print(null_summary[null_summary["Null Count"] > 0].sort_values("Null %", ascending=False).to_string())

# 1B. Drop Ultra-Sparse / Redundant URL, Media & Snapshot-Specific Columns
cols_to_drop = [
    "Header image", "Website", "Support url", "Support email",
    "Metacritic url", "Score rank", "Reviews", "Notes",
    "Screenshots", "Movies", "Initial price", "Discount percent",
    "Content descriptors", "Last updated", "AI disclosure", "About the game",
]
df = raw_df.drop(columns=cols_to_drop).copy()
print(f"\n[1B] Dropped {len(cols_to_drop)} sparse/media/redundant text columns -> {df.shape[1]} columns remain.")

# 1C. Remove Invalid Titles, Playtest Entries, and Metadata-Empty Stubs
initial_rows = len(df)
missing_name_mask = df["Name"].isna()
playtest_mask = df["Name"].fillna("").str.contains(r"\bPlaytest\b", case=False, regex=True)
empty_meta_mask = raw_df[["About the game", "Developers", "Publishers", "Genres"]].isna().all(axis=1)

df = df[~(missing_name_mask | playtest_mask | empty_meta_mask)].copy()
print(f"[1C] Removed {missing_name_mask.sum()} null-Name rows and {(playtest_mask | empty_meta_mask).sum():,} Playtests/metadata-empty stubs -> {len(df):,} rows remain.")

# 1D. Detect and Remove Duplicates
exact_dups = df.duplicated().sum()
appid_dups = df.duplicated(subset=["AppID"]).sum()
name_date_dups = df.duplicated(subset=["Name", "Release date"]).sum()

# Keep the primary store page record (highest Positive reviews, then Recommendations, then Price)
df = df.sort_values(
    by=["Positive", "Recommendations", "Price", "AppID"],
    ascending=[False, False, False, True],
)
df = df.drop_duplicates(subset=["Name", "Release date"], keep="first").copy()
print(
    f"[1D] Duplicates check -> Exact rows: {exact_dups}, AppID: {appid_dups}, "
    f"(Name, Release date) duplicate store AppIDs removed: {name_date_dups} -> {len(df):,} rows remain."
)

# 1E. Fix Data Types & Impute Remaining Missing Values
df["Release_date"] = pd.to_datetime(df["Release date"], format="mixed", errors="coerce")
df["Discount"] = df["Discount"].fillna(0.0).clip(0.0, 100.0).astype(float)
df["Uses AI"] = df["Uses AI"].fillna(False).astype(bool)

df["Developers"] = df["Developers"].fillna("Unknown")
df["Publishers"] = df["Publishers"].fillna("Unknown")
df["Genres"] = df["Genres"].fillna("Unspecified")
df["Categories"] = df["Categories"].fillna("Unspecified")
df["Tags"] = df["Tags"].fillna("No Tags")

# Treat sentinel 0 in Metacritic score & User score as NaN (unrated)
df["Metacritic_score_clean"] = df["Metacritic score"].replace(0, np.nan)
df["User_score_clean"] = df["User score"].replace(0, np.nan)

# Flag pure non-game software/utilities (e.g., Utilities, Animation & Modeling, Video Production)
software_genres = {
    "Utilities", "Design & Illustration", "Animation & Modeling",
    "Video Production", "Audio Production", "Software Training",
    "Photo Editing", "Web Publishing", "Accounting", "Game Development",
}
standard_game_genres = {
    "Action", "Adventure", "Casual", "Indie", "RPG", "Simulation",
    "Strategy", "Sports", "Racing", "Massively Multiplayer",
    "Free To Play", "Early Access",
}

def is_pure_software(genre_str):
    parts = {g.strip() for g in str(genre_str).split(",")}
    return len(parts & software_genres) > 0 and len(parts & standard_game_genres) == 0

df["Is_software"] = df["Genres"].apply(is_pure_software)

# 1F. Identify Outliers & Flag Domain Artifacts vs Legitimate Blockbusters
df["Is_price_outlier"] = df["Price"] > 100.0
df["Is_playtime_anomaly"] = df["Average playtime forever"] > 60000  # > 1,000 hrs avg (idler/bot distortion)

outlier_table = pd.DataFrame([
    detect_iqr_outliers(df, "Price", "Upper fence $15.99; >$100 includes joke prices ($999.99) & pro software"),
    detect_iqr_outliers(df, "Positive", "Power-law market: top hits reach 7.64M (CS2); genuine hits kept"),
    detect_iqr_outliers(df, "Peak CCU", "Skewed by F2P live-service giants (Dota 2: 1.09M, CS2: 1.01M)"),
    detect_iqr_outliers(df, "DLC count", "Skewed by software/sim platforms (Fantasy Grounds VTT: 3,703 DLCs)"),
    detect_iqr_outliers(df, "Achievements", "Achievement-spam games push max to 9,821"),
    detect_iqr_outliers(df[df["Average playtime forever"] > 0], "Average playtime forever", "Non-zero subset; max 3.43M mins (6.5 yrs) due to idler bots"),
])
print("\n[1F] Outlier Detection Summary (Tukey IQR):")
print(outlier_table.to_string(index=False))
print(
    f"\nFlagged {df['Is_price_outlier'].sum()} extreme price entries (>$100), "
    f"{df['Is_playtime_anomaly'].sum()} extreme playtime anomalies (>1,000 hrs avg), "
    f"and {df['Is_software'].sum():,} pure non-game software utilities."
)


# ==============================================================================
# TASK 3 (Prepared Early for Full Stats): DATA TRANSFORMATION & FEATURE ENGINEERING
# ==============================================================================
print("\n" + "=" * 80)
print("TASK 3: DATA TRANSFORMATION & FEATURE ENGINEERING")
print("=" * 80)

# Temporal Features
df["Release_year"] = df["Release_date"].dt.year
df["Release_month"] = df["Release_date"].dt.month
df["Release_quarter"] = df["Release_date"].dt.to_period("Q").astype(str)
df["Release_era"] = pd.cut(
    df["Release_year"],
    bins=[1996, 2014, 2019, 2022, 2026],
    labels=["Pre-2015", "2015-2019", "2020-2022", "2023-2026"],
)

# Estimated Owners Numeric Parsing & Ordinal Encoding
owners_parsed = df["Estimated owners"].apply(parse_owners_range)
df["Owners_min"] = [x[0] for x in owners_parsed]
df["Owners_max"] = [x[1] for x in owners_parsed]
df["Estimated_owners_mid"] = [x[2] for x in owners_parsed]

owners_order = [
    "0 - 0", "0 - 20000", "20000 - 50000", "50000 - 100000",
    "100000 - 200000", "200000 - 500000", "500000 - 1000000",
    "1000000 - 2000000", "2000000 - 5000000", "5000000 - 10000000",
    "10000000 - 20000000", "20000000 - 50000000", "50000000 - 100000000",
    "100000000 - 200000000", "200000000 - 500000000",
]
owners_map = {label: idx for idx, label in enumerate(owners_order)}
df["Owners_tier_encoded"] = df["Estimated owners"].map(owners_map).astype(int)
df["Success_50k_plus"] = df["Owners_min"] >= 50000

# Pricing Features & Log Transform
df["Is_free"] = df["Price"] == 0.0
df["Has_discount"] = df["Discount"] > 0.0
df["Price_tier"] = pd.cut(
    df["Price"],
    bins=[-0.01, 0.0, 4.99, 14.99, 29.99, 70.0, 10000.0],
    labels=[
        "Free ($0)",
        "Budget ($0.01-$4.99)",
        "Indie ($5-$14.99)",
        "Mid-Range ($15-$29.99)",
        "AAA ($30-$70)",
        "Outlier (>$70)",
    ],
)
df["Log_price"] = np.log1p(df["Price"])

# Review & Sentiment Engineering
df["Total_reviews"] = df["Positive"] + df["Negative"]
df["Has_reviews"] = df["Total_reviews"] > 0
df["Review_score_pct"] = np.where(
    df["Total_reviews"] > 0,
    (df["Positive"] / df["Total_reviews"]) * 100.0,
    np.nan,
)
df["Log_positive"] = np.log1p(df["Positive"])
df["Log_total_reviews"] = np.log1p(df["Total_reviews"])

df["Sentiment_tier"] = pd.cut(
    df["Review_score_pct"],
    bins=[-0.1, 39.999, 69.999, 79.999, 100.1],
    labels=["Negative (<40%)", "Mixed (40-69%)", "Mostly Positive (70-79%)", "Very Positive (80%+)"],
)

# Playtime Conversions (Minutes -> Hours)
df["Average_playtime_hrs"] = df["Average playtime forever"] / 60.0
df["Median_playtime_hrs"] = df["Median playtime forever"] / 60.0
df["Average_playtime_hrs_clean"] = np.where(
    (df["Average playtime forever"] > 0) & (~df["Is_playtime_anomaly"]),
    df["Average_playtime_hrs"],
    np.nan,
)

# Platform, Localization & Genre Features
df["Platform_count"] = df[["Windows", "Mac", "Linux"]].sum(axis=1)
df["Is_cross_platform"] = df["Platform_count"] >= 2
df["Supported_language_count"] = df["Supported languages"].apply(parse_language_list)
df["Full_audio_language_count"] = df["Full audio languages"].apply(parse_language_list)
df["Language_bucket"] = pd.cut(
    df["Supported_language_count"],
    bins=[-1, 0, 1, 5, 10, 1000],
    labels=["Unspecified (0)", "Single (1)", "Small (2-5)", "Medium (6-10)", "Global (11+)"],
)

df["Primary_genre"] = df["Genres"].apply(lambda x: str(x).split(",")[0].strip())
df["Genre_count"] = df["Genres"].apply(lambda x: 0 if x == "Unspecified" else len(str(x).split(",")))
df["Tag_count"] = df["Tags"].apply(lambda x: 0 if x == "No Tags" else len(str(x).split(",")))
df["Is_indie"] = df["Genres"].str.contains("Indie", na=False)
df["Is_multiplayer"] = df["Categories"].str.contains("Multi-player|Co-op|PvP", case=False, na=False)

# Binary Encode Required Boolean Flags for Modeling Readiness
binary_cols = ["Windows", "Mac", "Linux", "Uses AI", "Is_free", "Is_cross_platform", "Is_indie", "Is_multiplayer", "Is_software", "Success_50k_plus"]
for bcol in binary_cols:
    df[bcol] = df[bcol].astype(int)

print("Engineered features summary:")
print(f"  - Clean dataset shape: {df.shape[0]:,} rows x {df.shape[1]} columns")
print(f"  - Free games: {df['Is_free'].sum():,} ({df['Is_free'].mean()*100:.2f}%)")
print(f"  - Games with >= 1 review: {df['Has_reviews'].sum():,} ({df['Has_reviews'].mean()*100:.2f}%)")
print(f"  - Games reaching 50k+ owners: {df['Success_50k_plus'].sum():,} ({df['Success_50k_plus'].mean()*100:.2f}%)")
print(f"  - Cross-platform games (>=2 OS): {df['Is_cross_platform'].sum():,} ({df['Is_cross_platform'].mean()*100:.2f}%)")
print(f"  - Games disclosing AI usage: {df['Uses AI'].sum():,} ({df['Uses AI'].mean()*100:.2f}%)")

# Save clean analysis-ready CSV (dropping bulky raw string list cols? keep compact for users)
df.to_csv(CLEAN_DATA_PATH, index=False)
print(f"Saved clean dataset -> {CLEAN_DATA_PATH}")


# ==============================================================================
# TASK 2: STATISTICAL ANALYSIS
# ==============================================================================
print("\n" + "=" * 80)
print("TASK 2: STATISTICAL ANALYSIS")
print("=" * 80)

stats_rows = [
    compute_detailed_stats(df["Price"], "Price (All Titles, USD)"),
    compute_detailed_stats(df.loc[(df["Price"] > 0) & (~df["Is_price_outlier"]), "Price"], "Price (Paid <=$100, USD)"),
    compute_detailed_stats(df["Log_price"], "Log1p(Price) (All Titles)"),
    compute_detailed_stats(df["Discount"], "Discount (%)"),
    compute_detailed_stats(df["DLC count"], "DLC Count"),
    compute_detailed_stats(df["Achievements"], "Achievements"),
    compute_detailed_stats(df["Positive"], "Positive Reviews"),
    compute_detailed_stats(df["Negative"], "Negative Reviews"),
    compute_detailed_stats(df["Log_positive"], "Log1p(Positive Reviews)"),
    compute_detailed_stats(df.loc[df["Total_reviews"] >= 20, "Review_score_pct"], "Review Score % (Reviews >= 20)"),
    compute_detailed_stats(df["Metacritic_score_clean"], "Metacritic Score (Rated Only)"),
    compute_detailed_stats(df["User_score_clean"], "User Score (Rated Only)"),
    compute_detailed_stats(df["Peak CCU"], "Peak CCU"),
    compute_detailed_stats(df["Average_playtime_hrs"], "Avg Playtime (All, hrs)"),
    compute_detailed_stats(df["Average_playtime_hrs_clean"], "Avg Playtime (Tracked & <=1000h)"),
    compute_detailed_stats(df["Supported_language_count"], "Supported Languages Count"),
]

stats_df = pd.DataFrame(stats_rows)
print("\n[2A] Comprehensive Statistical Summary Table:")
print(stats_df.to_string(index=False))

# Additional Industry Summary Breakdowns for Insights
print("\n[2B] Key Industry Breakdowns:")
ai_yearly = df[df["Release_year"] >= 2020].groupby("Release_year").agg(
    Total_Games=("AppID", "count"),
    AI_Games=("Uses AI", "sum"),
)
ai_yearly["AI_Share_%"] = (ai_yearly["AI_Games"] / ai_yearly["Total_Games"] * 100).round(2)
print("\n-- Annual Releases & AI Adoption (2020-2026) --")
print(ai_yearly.to_string())

price_tier_summary = df.groupby("Price_tier", observed=True).agg(
    Count=("AppID", "count"),
    Share_Pct=("AppID", lambda s: round(len(s) / len(df) * 100, 2)),
    Median_Reviews=("Total_reviews", "median"),
    Mean_Reviews=("Total_reviews", "mean"),
    Success_50k_Pct=("Success_50k_plus", lambda s: round(s.mean() * 100, 2)),
    Median_Score=("Review_score_pct", "median"),
)
print("\n-- Performance by Price Tier --")
print(price_tier_summary.round(2).to_string())

lang_summary = df.groupby("Language_bucket", observed=True).agg(
    Count=("AppID", "count"),
    Success_50k_Pct=("Success_50k_plus", lambda s: round(s.mean() * 100, 2)),
    Median_Reviews=("Total_reviews", "median"),
)
print("\n-- Performance by Language Support --")
print(lang_summary.to_string())

os_summary = {
    "Windows %": round(df["Windows"].mean() * 100, 2),
    "Mac %": round(df["Mac"].mean() * 100, 2),
    "Linux %": round(df["Linux"].mean() * 100, 2),
    "Single OS (50k+ owners %)": round(df.loc[df["Platform_count"] == 1, "Success_50k_plus"].mean() * 100, 2),
    "Cross-Platform >=2 OS (50k+ owners %)": round(df.loc[df["Is_cross_platform"] == 1, "Success_50k_plus"].mean() * 100, 2),
}
print("\n-- Platform Support Summary --", os_summary)


# ==============================================================================
# TASK 4: VISUALIZATION & INSIGHTS
# ==============================================================================
print("\n" + "=" * 80)
print("TASK 4: GENERATING VISUALIZATIONS")
print("=" * 80)

# --- Chart 1: Annual Releases & AI Adoption Surge ---
fig, axes = plt.subplots(1, 2, figsize=(14, 5.5))

yearly_counts = df[df["Release_year"].between(2006, 2026)].groupby("Release_year")["AppID"].count()
axes[0].bar(yearly_counts.index, yearly_counts.values, color="#1f77b4", alpha=0.85, edgecolor="white")
axes[0].axvline(2017, color="#d62728", linestyle="--", linewidth=1.5)
axes[0].text(2017.2, yearly_counts.max() * 0.88, "Steam Direct\nLaunched (2017)", color="#d62728", fontsize=9, fontweight="bold")
axes[0].set_title("Annual Steam Game Releases (2006–2026)")
axes[0].set_xlabel("Release Year")
axes[0].set_ylabel("Number of Releases")
axes[0].yaxis.set_major_formatter(mtick.StrMethodFormatter("{x:,.0f}"))

ax_ai = axes[1]
bars = ax_ai.bar(ai_yearly.index, ai_yearly["AI_Games"], color="#ff7f0e", alpha=0.85, label="AI-Disclosed Games")
ax_ai_twin = ax_ai.twinx()
line = ax_ai_twin.plot(ai_yearly.index, ai_yearly["AI_Share_%"], color="#2ca02c", marker="o", linewidth=2.5, label="AI Share (%)")
ax_ai_twin.grid(False)
for yr, share in zip(ai_yearly.index, ai_yearly["AI_Share_%"]):
    ax_ai_twin.annotate(f"{share:.1f}%", (yr, share), textcoords="offset points", xytext=(0, 8), ha="center", fontsize=8.5, fontweight="bold", color="#1b6b1b")
ax_ai.set_title("Generative AI Adoption Surge on Steam (2020–2026)")
ax_ai.set_xlabel("Release Year")
ax_ai.set_ylabel("Games Disclosing AI Usage")
ax_ai_twin.set_ylabel("Share of Annual Releases (%)")
ax_ai_twin.set_ylim(0, max(ai_yearly["AI_Share_%"]) * 1.2)
ax_ai.yaxis.set_major_formatter(mtick.StrMethodFormatter("{x:,.0f}"))
h1, l1 = ax_ai.get_legend_handles_labels()
h2, l2 = ax_ai_twin.get_legend_handles_labels()
ax_ai.legend(h1 + h2, l1 + l2, loc="upper left", fontsize=8.5)

plt.tight_layout()
plt.savefig(os.path.join(CHARTS_DIR, "01_annual_releases_and_ai_adoption.png"))
plt.close()

# --- Chart 2: Price Distribution & Log-Normality Analysis ---
fig, axes = plt.subplots(1, 2, figsize=(14, 5.5))

paid_normal = df.loc[(df["Price"] > 0) & (df["Price"] <= 70), "Price"]
sns.histplot(paid_normal, bins=35, stat="density", color="#4c72b0", alpha=0.65, kde=True, ax=axes[0], label="Observed KDE")
plot_normal_overlay(axes[0], paid_normal, color="#d62728", label="Theoretical Normal")
axes[0].axvline(paid_normal.mean(), color="#111111", linestyle="-", linewidth=1.8, label=f"Mean (${paid_normal.mean():.2f})")
axes[0].axvline(paid_normal.median(), color="#2ca02c", linestyle="-.", linewidth=1.8, label=f"Median (${paid_normal.median():.2f})")
axes[0].set_title(f"Paid Game Price Distribution ($0.01–$70)\nSkew = {paid_normal.skew():.2f}, Excess Kurtosis = {paid_normal.kurt():.2f}")
axes[0].set_xlabel("Price (USD)")
axes[0].set_ylabel("Density")
axes[0].legend(fontsize=8.5)

log_paid = np.log1p(paid_normal)
sns.histplot(log_paid, bins=30, stat="density", color="#55a868", alpha=0.65, kde=True, ax=axes[1], label="Log1p(Price) KDE")
plot_normal_overlay(axes[1], log_paid, color="#d62728", label="Theoretical Normal")
axes[1].set_title(f"Log-Transformed Paid Price: log1p(Price)\nSkew = {log_paid.skew():.2f}, Excess Kurtosis = {log_paid.kurt():.2f}")
axes[1].set_xlabel("log(1 + Price)")
axes[1].set_ylabel("Density")
axes[1].legend(fontsize=8.5)

plt.tight_layout()
plt.savefig(os.path.join(CHARTS_DIR, "02_price_distribution_and_normality.png"))
plt.close()

# --- Chart 3: Top 12 Genres — Catalog Supply vs Player Traction ---
games_only = df[df["Is_software"] == 0].copy()
genre_exploded = games_only.assign(Genre=games_only["Genres"].str.split(",")).explode("Genre")
genre_exploded["Genre"] = genre_exploded["Genre"].str.strip()
genre_exploded = genre_exploded[genre_exploded["Genre"] != "Unspecified"]

top12_genres = genre_exploded["Genre"].value_counts().head(12).index.tolist()
genre_stats = genre_exploded[genre_exploded["Genre"].isin(top12_genres)].groupby("Genre").agg(
    Count=("AppID", "count"),
    Success_50k_Pct=("Success_50k_plus", lambda s: s.mean() * 100),
).loc[top12_genres]

genre_reviewed = genre_exploded[(genre_exploded["Genre"].isin(top12_genres)) & (genre_exploded["Total_reviews"] >= 50)]
genre_med_score = genre_reviewed.groupby("Genre")["Review_score_pct"].median().reindex(top12_genres)
genre_stats["Median_Score_Pct"] = genre_med_score

fig, axes = plt.subplots(1, 2, figsize=(15, 6))
order_vol = genre_stats.sort_values("Count", ascending=True)
axes[0].barh(order_vol.index, order_vol["Count"], color="#3b75af")
for i, v in enumerate(order_vol["Count"]):
    axes[0].text(v + 1200, i, f"{v:,}", va="center", fontsize=8.5)
axes[0].set_xlim(0, order_vol["Count"].max() * 1.18)
axes[0].set_title("Top 12 Steam Genres by Catalog Volume")
axes[0].set_xlabel("Number of Titles (Multi-Label)")
axes[0].xaxis.set_major_formatter(mtick.StrMethodFormatter("{x:,.0f}"))

order_succ = genre_stats.sort_values("Success_50k_Pct", ascending=True)
colors_succ = sns.color_palette("viridis", len(order_succ))
axes[1].barh(order_succ.index, order_succ["Success_50k_Pct"], color=colors_succ)
for i, (pct, sc) in enumerate(zip(order_succ["Success_50k_Pct"], order_succ["Median_Score_Pct"])):
    axes[1].text(pct + 0.4, i, f"{pct:.1f}%  (Med Score: {sc:.1f}%)", va="center", fontsize=8.5)
axes[1].set_xlim(0, order_succ["Success_50k_Pct"].max() * 1.52)
axes[1].set_title("Commercial Traction (50k+ Owners Rate) by Top Genre")
axes[1].set_xlabel("% of Titles Reaching 50,000+ Estimated Owners")

print("\n-- Top 12 Genres Summary --")
print(genre_stats.round(2).to_string())

plt.tight_layout()
plt.savefig(os.path.join(CHARTS_DIR, "03_top_genres_volume_vs_engagement.png"))
plt.close()

# --- Chart 4: Power-Law Review Concentration & Sentiment Positivity Bias ---
fig, axes = plt.subplots(1, 2, figsize=(14, 5.5))

reviewed = df[df["Total_reviews"] > 0]
log10_rev = np.log10(reviewed["Total_reviews"])
sns.histplot(log10_rev, bins=35, color="#8172b3", alpha=0.75, kde=True, ax=axes[0])
axes[0].axvline(np.log10(reviewed["Total_reviews"].median()), color="#2ca02c", linestyle="-.", linewidth=2,
                label=f"Median ({reviewed['Total_reviews'].median():.0f} reviews)")
axes[0].axvline(np.log10(reviewed["Total_reviews"].quantile(0.99)), color="#d62728", linestyle="--", linewidth=2,
                label=f"Top 1% (>= {reviewed['Total_reviews'].quantile(0.99):,.0f})")
axes[0].set_title("Power-Law Distribution of Review Volume (Reviewed Games)")
axes[0].set_xlabel("log10(Total Reviews)  [1=10, 2=100, 3=1k, 4=10k, 6=1M]")
axes[0].set_ylabel("Game Count")
axes[0].legend(fontsize=8.5)

rev20 = df.loc[df["Total_reviews"] >= 20, "Review_score_pct"].dropna()
sns.histplot(rev20, bins=35, stat="density", color="#c44e52", alpha=0.65, kde=True, ax=axes[1], label="Observed KDE")
plot_normal_overlay(axes[1], rev20, color="#1f77b4", label="Theoretical Normal")
axes[1].axvline(rev20.median(), color="#111111", linestyle="-.", linewidth=1.8, label=f"Median ({rev20.median():.1f}%)")
axes[1].set_title(f"Player Approval % (Games with >= 20 Reviews)\nSkew = {rev20.skew():.2f}, Excess Kurtosis = {rev20.kurt():.2f}")
axes[1].set_xlabel("Positive Review Ratio (%)")
axes[1].set_ylabel("Density")
axes[1].legend(fontsize=8.5)

plt.tight_layout()
plt.savefig(os.path.join(CHARTS_DIR, "04_reviews_power_law_and_sentiment.png"))
plt.close()

# --- Chart 5: Pricing Tiers vs Commercial Traction & Player Sentiment ---
fig, axes = plt.subplots(1, 2, figsize=(14, 5.5))
tier_order_5 = ["Free ($0)", "Budget ($0.01-$4.99)", "Indie ($5-$14.99)", "Mid-Range ($15-$29.99)", "AAA ($30-$70)"]
tier_sub = df[df["Price_tier"].isin(tier_order_5)].copy()
tier_sub["Price_tier"] = tier_sub["Price_tier"].cat.remove_unused_categories()

succ_by_tier = tier_sub.groupby("Price_tier", observed=True)["Success_50k_plus"].mean() * 100
sns.barplot(x=succ_by_tier.index, y=succ_by_tier.values, palette="crest", ax=axes[0])
for i, v in enumerate(succ_by_tier.values):
    axes[0].text(i, v + 0.6, f"{v:.1f}%", ha="center", fontweight="bold", fontsize=9)
axes[0].set_title("Share of Games Reaching 50k+ Owners by Price Tier")
axes[0].set_xlabel("Price Tier")
axes[0].set_ylabel("% Reaching 50,000+ Owners")
axes[0].set_ylim(0, succ_by_tier.max() * 1.18)
axes[0].tick_params(axis="x", rotation=18)

tier_rev20 = tier_sub[tier_sub["Total_reviews"] >= 20]
sns.boxplot(data=tier_rev20, x="Price_tier", y="Review_score_pct", palette="crest", showfliers=False, ax=axes[1])
axes[1].set_title("Player Review Score % by Price Tier (Games >= 20 Reviews)")
axes[1].set_xlabel("Price Tier")
axes[1].set_ylabel("Positive Review Score (%)")
axes[1].tick_params(axis="x", rotation=18)

plt.tight_layout()
plt.savefig(os.path.join(CHARTS_DIR, "05_pricing_tiers_vs_success_boxplots.png"))
plt.close()

# --- Chart 6: OS Support & Localization ROI ---
fig, axes = plt.subplots(1, 2, figsize=(14, 5.5))

os_pcts = pd.Series({
    "Windows": df["Windows"].mean() * 100,
    "Mac": df["Mac"].mean() * 100,
    "Linux": df["Linux"].mean() * 100,
    "Cross-Platform\n(>=2 OS)": df["Is_cross_platform"].mean() * 100,
})
sns.barplot(x=os_pcts.index, y=os_pcts.values, palette=["#1f77b4", "#7f7f7f", "#ff7f0e", "#2ca02c"], ax=axes[0])
for i, v in enumerate(os_pcts.values):
    axes[0].text(i, v + 1.5, f"{v:.1f}%", ha="center", fontweight="bold", fontsize=9.5)
axes[0].set_ylim(0, 112)
axes[0].set_title("Platform Compatibility Across Steam Catalog")
axes[0].set_xlabel("")
axes[0].set_ylabel("Share of Titles (%)")

lang_valid = df[df["Supported_language_count"] > 0].copy()
lang_valid["Language_bucket"] = lang_valid["Language_bucket"].cat.remove_unused_categories()
lang_plot = lang_valid.groupby("Language_bucket", observed=True)["Success_50k_plus"].mean() * 100
sns.barplot(x=lang_plot.index, y=lang_plot.values, palette="magma", ax=axes[1])
for i, v in enumerate(lang_plot.values):
    axes[1].text(i, v + 0.4, f"{v:.1f}%", ha="center", fontweight="bold", fontsize=9.5)
axes[1].set_ylim(0, lang_plot.max() * 1.18)
axes[1].set_title("Localization ROI: 50k+ Owners Rate by Supported Languages")
axes[1].set_xlabel("Supported Languages Count")
axes[1].set_ylabel("% Reaching 50,000+ Owners")

plt.tight_layout()
plt.savefig(os.path.join(CHARTS_DIR, "06_platform_and_localization_impact.png"))
plt.close()

# --- Chart 7: Metacritic Critic Score vs Player Sentiment & Genre Playtime ---
fig, axes = plt.subplots(1, 2, figsize=(14, 5.5))

mc_df = df[(df["Metacritic_score_clean"].notna()) & (df["Total_reviews"] >= 20)].copy()
corr_mc = mc_df["Metacritic_score_clean"].corr(mc_df["Review_score_pct"])
sns.regplot(
    data=mc_df, x="Metacritic_score_clean", y="Review_score_pct",
    scatter_kws={"alpha": 0.28, "s": 18, "color": "#4c72b0"},
    line_kws={"color": "#d62728", "linewidth": 2},
    ax=axes[0],
)
axes[0].plot([20, 100], [20, 100], color="#444444", linestyle=":", linewidth=1.2, label="1:1 Agreement Line")
axes[0].set_title(f"Metacritic Critic Score vs Steam User Approval\n(n = {len(mc_df):,}, Pearson r = {corr_mc:.2f})")
axes[0].set_xlabel("Metacritic Score (0–100)")
axes[0].set_ylabel("Steam Positive Review Ratio (%)")
axes[0].legend(fontsize=8.5)

pt_genres = ["Strategy", "RPG", "Simulation", "Massively Multiplayer", "Action", "Adventure", "Indie", "Casual"]
pt_df = genre_exploded[
    (genre_exploded["Genre"].isin(pt_genres)) & (genre_exploded["Average_playtime_hrs_clean"].notna())
].copy()
pt_order = pt_df.groupby("Genre")["Average_playtime_hrs_clean"].median().sort_values(ascending=False).index.tolist()
print("\n-- Tracked Average Playtime (Hours) by Genre --")
print(pt_df.groupby("Genre")["Average_playtime_hrs_clean"].agg(["count", "median", "mean"]).loc[pt_order].round(2).to_string())
sns.boxplot(data=pt_df, y="Genre", x="Average_playtime_hrs_clean", order=pt_order, palette="Set2", showfliers=False, ax=axes[1])
axes[1].set_title("Tracked Average Playtime Distribution by Genre\n(Non-Zero Tracked Games <= 1,000 hrs)")
axes[1].set_xlabel("Average Playtime Forever (Hours)")
axes[1].set_ylabel("")

plt.tight_layout()
plt.savefig(os.path.join(CHARTS_DIR, "07_playtime_vs_price_and_metacritic.png"))
plt.close()

# --- Chart 8: Correlation Heatmap & Top Publishers Concentration ---
fig, axes = plt.subplots(1, 2, figsize=(15.5, 6.2))

corr_cols = [
    "Price", "Discount", "DLC count", "Achievements",
    "Log_positive", "Review_score_pct", "Peak CCU",
    "Owners_tier_encoded", "Average_playtime_hrs_clean",
    "Supported_language_count", "Platform_count",
]
corr_labels = [
    "Price", "Discount", "DLCs", "Achievements",
    "Log(Positive)", "Review %", "Peak CCU",
    "Owners Tier", "Avg Playtime", "Languages", "OS Count",
]
corr_mat = df[corr_cols].corr(method="spearman")
corr_mat.index = corr_labels
corr_mat.columns = corr_labels
mask = np.triu(np.ones_like(corr_mat, dtype=bool), k=1)
sns.heatmap(corr_mat, mask=mask, annot=True, fmt=".2f", cmap="RdBu_r", center=0, vmin=-0.5, vmax=1.0,
            square=True, linewidths=0.5, cbar_kws={"shrink": 0.8}, ax=axes[0], annot_kws={"size": 7.5})
axes[0].set_title("Spearman Rank Correlation Matrix (Key Features)")

pub_df = df[df["Publishers"] != "Unknown"].assign(Publisher=df["Publishers"].apply(split_publishers)).explode("Publisher")
pub_df = pub_df[pub_df["Publisher"].notna() & (pub_df["Publisher"] != "")]
top_pubs = pub_df.groupby("Publisher").agg(
    Titles=("AppID", "count"),
    Total_Positive=("Positive", "sum"),
).nlargest(12, "Total_Positive").sort_values("Total_Positive", ascending=True)
axes[1].barh(top_pubs.index, top_pubs["Total_Positive"].values / 1e6, color="#2b5c8f")
for i, v in enumerate(top_pubs["Total_Positive"].values / 1e6):
    axes[1].text(v + 0.15, i, f"{v:.2f}M", va="center", fontsize=8.5)
axes[1].set_xlim(0, (top_pubs["Total_Positive"].max() / 1e6) * 1.18)
axes[1].set_title("Top 12 Steam Publishers by Cumulative Positive Reviews")
axes[1].set_xlabel("Total Positive Reviews (Millions)")

print("\n-- Top 12 Publishers by Cumulative Positive Reviews --")
print(top_pubs.sort_values("Total_Positive", ascending=False).to_string())

print("\n-- Spearman Correlation Matrix --")
print(corr_mat.round(2).to_string())

plt.tight_layout()
plt.savefig(os.path.join(CHARTS_DIR, "08_correlation_heatmap_and_top_publishers.png"))
plt.close()

print(f"All 8 visualizations successfully saved to: {CHARTS_DIR}")
