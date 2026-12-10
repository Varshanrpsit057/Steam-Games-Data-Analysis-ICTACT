# Steam Games Data Analytics & SteamPulse BI

Comprehensive Exploratory Data Analysis (EDA), Statistical Investigation, Executive Microsoft Word Report, Static Presentation Website, and Interactive Power BI-inspired Analytics Platform (**SteamPulse BI**) for the Steam PC Gaming Marketplace (**154,221 raw records -> 145,798 clean unique titles**).

## Repository Contents

- **`steam_eda.py`** — Clean, beginner-friendly Python EDA pipeline (Pandas, NumPy, Matplotlib, Seaborn) performing data cleaning, Tukey IQR outlier detection, statistical testing (skewness, excess kurtosis, log-normality), feature engineering (38 new columns), and visualization generation.
- **`charts/`** — 8 high-resolution (300 DPI) Matplotlib & Seaborn analytical visualizations covering release trends, AI adoption, price normality, genre traction, review power-laws, pricing tiers, platform/localization ROI, critic-player alignment, and publisher concentration.
- **`Steam_Games_Data_Analytics_Report.docx`** — Comprehensive, beginner-friendly Microsoft Word business intelligence report covering 12 real-world business problems, dataset schema, cleaning funnel, statistical analysis, embedded figures, recommendations, limitations, and glossary.
- **`Steam_Games_Senior_Data_Analysis.ipynb`** — Jupyter Notebook analysis.
- **`index.html`, `styles.css`, `app.js`, `dashboard_data.js`** — Lightweight, zero-backend static EDA presentation website.
- **`steam-analytics/`** — Interactive Power BI-inspired dark-theme analytics dashboard built with **React 18, TypeScript, Vite 6, Tailwind CSS v4, Apache ECharts, and Framer Motion**:
  - Single-pass bitwise columnar cross-filtering across all **145,798** real records (`public/data/games_core.json`, `games_text.json`, `eda_summary.json`).
  - Dynamic 4-column responsive KPI grid with animated counters.
  - Global Power BI slicer ribbon (search, genre, publisher, developer, price window, release years, OS platforms, AI filter).
  - Interactive **38-column Transformations Explorer** (`public/data/transformations_detail.json`) with search, category/dtype/transformation/source filters, sorting, pagination, and real game before/after inspection modals.

> **Dataset Note:** `games.csv` (~502 MB) and `games_cleaned.csv` (~91 MB) are excluded via `.gitignore` to comply with GitHub file-size limits. Re-run `python steam_eda.py` with `games.csv` in the project root to regenerate `games_cleaned.csv`, or explore all **145,798 cleaned records** directly inside `steam-analytics/public/data/`.

## Key Analytical Findings

- **Catalog Hygiene:** Removed `8,309` Playtest/empty metadata stubs, `3` null-name entries, and `111` duplicate `(Name, Release date)` store AppIDs (`154,221 -> 145,798` clean titles). Converted `141,569` Metacritic sentinel `0`s to `NaN`.
- **Winner-Take-All Popularity:** `42.98%` of titles have zero reviews; among reviewed titles, the median is `23` reviews while the top 1% clear `24,052+` reviews.
- **Pricing Sweet Spot:** Budget games (`$0.01–$4.99`) represent `53.70%` of catalog supply yet only `9.07%` reach `50,000+` estimated owners, whereas **Mid-Range (`$15–$29.99`)** leads at `15.42%` and **Indie (`$5–$14.99`)** achieves the highest median approval (`83.33%`).
- **Generative AI Surge:** AI usage disclosures climbed from `1.54%` (`205` games) in 2023 to `43.49%` (`13,783` games) in 2026.
- **Localization ROI:** Supporting `6–10` languages lifts the `50,000+` owner hit rate 2.6x (`17.41%` vs. `6.72%` for single-language releases).

## Running Locally

### 1. Run Python EDA Script
```bash
python steam_eda.py
```

### 2. Run SteamPulse BI (React + TypeScript + ECharts)
```bash
cd steam-analytics
npm install
npm run dev
```

### 3. Run Static Presentation Website
```bash
python -m http.server 8000 --bind 127.0.0.1
```
