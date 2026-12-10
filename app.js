/* ==========================================================================
   Steam Games EDA Presentation Dashboard — Application Logic
   All figures dynamically read from window.STEAM_EDA_DATA (dashboard_data.js)
   ========================================================================== */

(function () {
  "use strict";

  const data = window.STEAM_EDA_DATA;
  if (!data) {
    console.error("STEAM_EDA_DATA not found. Ensure dashboard_data.js is loaded.");
    return;
  }

  const fmtInt = (n) => Number(n).toLocaleString("en-US");
  const fmtDec = (n, d = 2) =>
    n === null || n === undefined || Number.isNaN(Number(n))
      ? "—"
      : Number(n).toLocaleString("en-US", {
          minimumFractionDigits: d,
          maximumFractionDigits: d,
        });

  const escapeHtml = (str) =>
    String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  // --------------------------------------------------------------------------
  // 1. Sidebar Navigation, Mobile Drawer & Snapshot Pill
  // --------------------------------------------------------------------------
  const k = data.kpis;
  const sidebarMeta = document.getElementById("sidebarMeta");
  if (sidebarMeta) {
    sidebarMeta.innerHTML =
      `<strong>${fmtInt(k.clean_rows)}</strong> clean titles<br>` +
      `From <strong>${fmtInt(k.raw_rows)}</strong> raw records<br>` +
      `<span>${fmtInt(k.clean_cols)} engineered columns</span>`;
  }

  const sidebar = document.getElementById("sidebar");
  const menuToggle = document.getElementById("menuToggle");
  if (menuToggle && sidebar) {
    menuToggle.addEventListener("click", () => sidebar.classList.toggle("open"));
    document.querySelectorAll(".nav-link").forEach((link) => {
      link.addEventListener("click", () => sidebar.classList.remove("open"));
    });
  }

  // Highlight active nav link on scroll
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  const updateActiveNav = () => {
    const scrollPos = window.scrollY + 120;
    let currentId = sections[0]?.id;
    for (const sec of sections) {
      if (sec.offsetTop <= scrollPos) currentId = sec.id;
    }
    navLinks.forEach((a) => {
      a.classList.toggle("active", a.getAttribute("href") === `#${currentId}`);
    });
  };
  window.addEventListener("scroll", updateActiveNav, { passive: true });

  // --------------------------------------------------------------------------
  // 2. Dashboard KPI Cards
  // --------------------------------------------------------------------------
  const kpiCards = [
    {
      label: "Clean Unique Titles",
      value: fmtInt(k.clean_rows),
      sub: `From ${fmtInt(k.raw_rows)} raw rows (${fmtInt(k.removed_rows)} removed)`,
      tone: "",
    },
    {
      label: "Missing & Sentinel Audit",
      value: fmtInt(k.raw_null_cells),
      sub: `${k.dropped_sparse_cols} sparse cols dropped; ${fmtInt(k.metacritic_zeros_fixed)} zero scores fixed`,
      tone: "cyan",
    },
    {
      label: "Duplicates Removed",
      value: fmtInt(k.duplicates_removed),
      sub: "Duplicate (Name, Release date) store AppIDs merged",
      tone: "amber",
    },
    {
      label: "Average Price (Paid <= $100)",
      value: `$${fmtDec(k.avg_price_paid_clean)}`,
      sub: `Overall mean $${fmtDec(k.avg_price_all)} | Median $${fmtDec(k.median_price_all)} | ${k.free_games_pct}% Free`,
      tone: "emerald",
    },
    {
      label: "Avg Player Approval",
      value: `${fmtDec(k.avg_review_score_pct)}%`,
      sub: `Median ${fmtDec(k.median_review_score_pct)}% (games with >=20 reviews)`,
      tone: "emerald",
    },
    {
      label: "Metacritic Average",
      value: `${fmtDec(k.avg_metacritic)} / 100`,
      sub: `Across ${fmtInt(k.rated_metacritic_count)} critic-rated games`,
      tone: "violet",
    },
    {
      label: "2026 AI Adoption Share",
      value: `${fmtDec(k.ai_2026_pct)}%`,
      sub: `${fmtInt(k.ai_2026_count)} titles in 2026 (${k.ai_games_pct}% full catalog)`,
      tone: "rose",
    },
    {
      label: "50k+ Owners Hit Rate",
      value: `${fmtDec(k.success_50k_pct)}%`,
      sub: `${fmtInt(k.success_50k_count)} games | Cross-OS: ${k.cross_os_50k_pct}% vs ${k.single_os_50k_pct}%`,
      tone: "cyan",
    },
  ];

  const kpiGrid = document.getElementById("kpiGrid");
  if (kpiGrid) {
    kpiGrid.innerHTML = kpiCards
      .map(
        (c) => `
      <article class="kpi-card ${c.tone}">
        <div class="kpi-label">${escapeHtml(c.label)}</div>
        <div class="kpi-value">${escapeHtml(c.value)}</div>
        <div class="kpi-sub">${escapeHtml(c.sub)}</div>
      </article>`
      )
      .join("");
  }

  // --------------------------------------------------------------------------
  // 3. Interactive Charts (Chart.js with Offline Graceful Fallback)
  // --------------------------------------------------------------------------
  const hasChartJs = typeof window.Chart !== "undefined";

  function renderFallbackBars(containerId, labels, values, suffix = "") {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.hidden = false;
    const maxVal = Math.max(...values, 1);
    el.innerHTML = labels
      .map((lbl, idx) => {
        const pct = Math.max(2, (values[idx] / maxVal) * 100);
        return `
          <div class="fb-row">
            <span title="${escapeHtml(lbl)}">${escapeHtml(lbl)}</span>
            <div class="fb-track"><div class="fb-fill" style="width:${pct.toFixed(1)}%"></div></div>
            <strong style="text-align:right">${fmtDec(values[idx], Number.isInteger(values[idx]) ? 0 : 1)}${suffix}</strong>
          </div>`;
      })
      .join("");
  }

  let yearlyChart = null;
  function drawYearlyChart(mode) {
    const years = data.yearly.map((r) => String(r.Release_year));
    const totalVals = data.yearly.map((r) => r.total_games);
    const aiVals = data.yearly.map((r) => r.ai_games);
    const shareVals = data.yearly.map((r) => r.ai_share_pct);

    if (!hasChartJs) {
      document.getElementById("yearlyInteractiveChart").style.display = "none";
      const vals = mode === "ai_share" ? shareVals : totalVals;
      renderFallbackBars("yearlyFallback", years.slice(-8), vals.slice(-8), mode === "ai_share" ? "%" : "");
      return;
    }

    const ctx = document.getElementById("yearlyInteractiveChart");
    if (yearlyChart) yearlyChart.destroy();

    if (mode === "ai_share") {
      yearlyChart = new Chart(ctx, {
        type: "line",
        data: {
          labels: years,
          datasets: [
            {
              label: "AI-Disclosed Share (%)",
              data: shareVals,
              borderColor: "#059669",
              backgroundColor: "rgba(5, 150, 105, 0.14)",
              fill: true,
              tension: 0.3,
              pointRadius: 4,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: "top" } },
          scales: {
            y: { beginAtZero: true, ticks: { callback: (v) => v + "%" } },
          },
        },
      });
    } else {
      yearlyChart = new Chart(ctx, {
        type: "bar",
        data: {
          labels: years,
          datasets: [
            {
              label: "Total Releases",
              data: totalVals,
              backgroundColor: "rgba(26, 115, 232, 0.8)",
              borderRadius: 4,
            },
            {
              label: "AI-Disclosed Releases",
              data: aiVals,
              backgroundColor: "rgba(217, 119, 6, 0.85)",
              borderRadius: 4,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: "top" } },
          scales: { y: { beginAtZero: true } },
        },
      });
    }
  }

  let tierChart = null;
  function drawTierChart(metric) {
    const tiers = data.price_tiers.filter((r) => r.Price_tier !== "Outlier (>$70)");
    const labels = tiers.map((r) => r.Price_tier);
    const values = tiers.map((r) => r[metric]);
    const labelMap = {
      success_50k_pct: "Games Reaching 50k+ Owners (%)",
      share_pct: "Share of Steam Catalog (%)",
      median_score: "Median Positive Review Score (%)",
    };

    if (!hasChartJs) {
      document.getElementById("tierInteractiveChart").style.display = "none";
      renderFallbackBars("tierFallback", labels, values, "%");
      return;
    }

    const ctx = document.getElementById("tierInteractiveChart");
    if (tierChart) tierChart.destroy();
    tierChart = new Chart(ctx, {
      type: "bar",
      data: {
        labels,
        datasets: [
          {
            label: labelMap[metric],
            data: values,
            backgroundColor: ["#64748b", "#0891b2", "#1a73e8", "#059669", "#6d28d9"],
            borderRadius: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, ticks: { callback: (v) => v + "%" } } },
      },
    });
  }

  let genreChart = null;
  function drawGenreChart(metric) {
    const sorted = [...data.top_genres].sort((a, b) => b[metric] - a[metric]);
    const labels = sorted.map((r) => r.Genre);
    const values = sorted.map((r) => r[metric]);
    const meta = {
      count: { label: "Number of Titles", color: "#1a73e8", suffix: "" },
      success_50k_pct: { label: "50k+ Owners Rate (%)", color: "#059669", suffix: "%" },
      median_playtime_hrs: { label: "Median Playtime (Hours)", color: "#d97706", suffix: "h" },
    }[metric];

    if (!hasChartJs) {
      document.getElementById("genreInteractiveChart").style.display = "none";
      renderFallbackBars("genreFallback", labels.slice(0, 8), values.slice(0, 8), meta.suffix);
      return;
    }

    const ctx = document.getElementById("genreInteractiveChart");
    if (genreChart) genreChart.destroy();
    genreChart = new Chart(ctx, {
      type: "bar",
      data: {
        labels,
        datasets: [
          {
            label: meta.label,
            data: values,
            backgroundColor: meta.color,
            borderRadius: 4,
          },
        ],
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { x: { beginAtZero: true } },
      },
    });
  }

  function wireToggle(groupId, callback, attrName) {
    const group = document.getElementById(groupId);
    if (!group) return;
    group.querySelectorAll(".pill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        group.querySelectorAll(".pill-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        callback(btn.dataset[attrName]);
      });
    });
  }

  drawYearlyChart("counts");
  drawTierChart("success_50k_pct");
  drawGenreChart("count");
  wireToggle("yearlyChartToggle", drawYearlyChart, "mode");
  wireToggle("tierChartToggle", drawTierChart, "metric");
  wireToggle("genreChartToggle", drawGenreChart, "metric");

  // Top 10 Games Table
  const topGamesBody = document.querySelector("#topGamesTable tbody");
  if (topGamesBody) {
    topGamesBody.innerHTML = data.top_games
      .map(
        (g) => `
      <tr>
        <td><strong>${escapeHtml(g.Name)}</strong><br><span style="font-size:0.75rem;color:var(--text-muted)">Owners: ${escapeHtml(g["Estimated owners"])}</span></td>
        <td class="num">${g.Release_year}</td>
        <td class="num">${g.Price === 0 ? '<span class="tag-chip good">Free</span>' : `$${fmtDec(g.Price)}`}</td>
        <td class="num">${fmtInt(g.Positive)}</td>
        <td class="num">${fmtDec(g.Review_score_pct, 1)}%</td>
        <td class="num">${fmtInt(g["Peak CCU"])}</td>
      </tr>`
      )
      .join("");
  }

  // --------------------------------------------------------------------------
  // 4. Data Cleaning Section
  // --------------------------------------------------------------------------
  const cleaningCardsData = [
    {
      step: "STEP 1 • MISSING VALUES",
      title: "Column Pruning & Targeted Imputation",
      body: `Audited ${fmtInt(k.raw_null_cells)} missing cells across 46 raw columns. Dropped ${k.dropped_sparse_cols} ultra-sparse URL/media/snapshot columns (80–99% null) and removed ${fmtInt(k.missing_name_removed)} null-Name rows plus ${fmtInt(k.stubs_removed)} Steam Playtest/beta stubs.`,
      bullets: [
        `Imputed Tags (${fmtInt(data.cleaning.imputed_counts.Tags)} -> "No Tags") & Discount (${fmtInt(data.cleaning.imputed_counts.Discount)} -> 0.0)`,
        `Converted ${fmtInt(k.metacritic_zeros_fixed)} Metacritic & ${fmtInt(k.user_score_zeros_fixed)} User Score sentinel 0s to NaN`,
      ],
    },
    {
      step: "STEP 2 • DUPLICATES",
      title: "Semantic Store AppID Deduplication",
      body: `Exact row duplicates and duplicate AppIDs were 0, but 71 titles appeared multiple times under separate AppIDs on identical release dates (e.g., Train Simulator Classic, Call of Duty, Assassin's Creed 2).`,
      bullets: [
        `Sorted by Positive reviews, Recommendations & Price`,
        `Removed ${fmtInt(k.duplicates_removed)} duplicate AppIDs -> ${fmtInt(k.clean_rows)} unique titles`,
      ],
    },
    {
      step: "STEP 3 • DATA TYPES & PARSING",
      title: "Dates, Booleans, Regex Recovery",
      body: `Standardized Release date to datetime64, Uses AI to boolean (filling ${fmtInt(data.cleaning.imputed_counts["Uses AI"])} nulls as False), and Discount to [0, 100] float.`,
      bullets: [
        `Recovered ${fmtInt(k.truncated_langs_recovered)} truncated Supported languages arrays via regex`,
        `Protected corporate commas (", Inc.", ", Ltd.") when splitting Publishers`,
      ],
    },
    {
      step: "STEP 4 • OUTLIERS",
      title: "IQR Fences vs. Real Market Giants",
      body: `Tukey's 1.5×IQR flagged genuine viral blockbusters alongside data artifacts. We preserved true hits while flagging distorting errors.`,
      bullets: [
        `Flagged ${fmtInt(k.price_outliers_flagged)} extreme prices >$100 (joke $999.99 & pro tools)`,
        `Flagged ${fmtInt(k.playtime_outliers_flagged)} idler-bot playtimes >1,000h & ${fmtInt(k.software_flagged)} software tools`,
      ],
    },
  ];

  const cleaningSteps = document.getElementById("cleaningSteps");
  if (cleaningSteps) {
    cleaningSteps.innerHTML = cleaningCardsData
      .map(
        (c) => `
      <article class="step-card">
        <span class="step-num">${escapeHtml(c.step)}</span>
        <h3>${escapeHtml(c.title)}</h3>
        <p>${escapeHtml(c.body)}</p>
        <ul>${c.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}</ul>
      </article>`
      )
      .join("");
  }

  const droppedColsSet = new Set([
    "Header image", "Website", "Support url", "Support email",
    "Metacritic url", "Score rank", "Reviews", "Notes",
    "Screenshots", "Movies", "Initial price", "Discount percent",
    "Content descriptors", "Last updated", "AI disclosure", "About the game",
  ]);

  function getNullAction(col) {
    if (col === "Name") return { label: "Dropped 3 invalid rows", cls: "danger" };
    if (droppedColsSet.has(col)) return { label: "Dropped sparse/media col", cls: "warn" };
    if (col === "Tags") return { label: 'Filled "No Tags"', cls: "" };
    if (col === "Discount") return { label: "Imputed 0.0", cls: "" };
    if (col === "Uses AI") return { label: "Imputed False", cls: "" };
    return { label: "Stubs removed + imputed", cls: "good" };
  }

  function renderNullAuditTable(query = "") {
    const tbody = document.querySelector("#nullAuditTable tbody");
    if (!tbody) return;
    const q = query.trim().toLowerCase();
    const rows = data.cleaning.raw_nulls.filter((r) => r.column.toLowerCase().includes(q));
    tbody.innerHTML = rows
      .map((r) => {
        const act = getNullAction(r.column);
        return `
        <tr>
          <td><strong>${escapeHtml(r.column)}</strong></td>
          <td class="num">${fmtInt(r.null_count)}</td>
          <td class="num">${fmtDec(r.null_pct)}%</td>
          <td><span class="tag-chip ${act.cls}">${escapeHtml(act.label)}</span></td>
        </tr>`;
      })
      .join("");
  }
  renderNullAuditTable();
  const nullSearch = document.getElementById("nullSearch");
  if (nullSearch) {
    nullSearch.addEventListener("input", (e) => renderNullAuditTable(e.target.value));
  }

  const outlierBody = document.querySelector("#outlierTable tbody");
  if (outlierBody) {
    outlierBody.innerHTML = data.cleaning.outliers
      .map(
        (o) => `
      <tr>
        <td><strong>${escapeHtml(o.column)}</strong><br><span style="font-size:0.74rem;color:var(--text-muted)">${escapeHtml(o.note)}</span></td>
        <td class="num">${fmtDec(o.iqr)}</td>
        <td class="num">${fmtDec(o.upper_fence)}</td>
        <td class="num">${fmtInt(o.outlier_count)} (${fmtDec(o.outlier_pct)}%)</td>
        <td class="num">${fmtInt(o.max_val)}</td>
        <td><span class="tag-chip ${o.action.startsWith("Flag") ? "warn" : "good"}">${escapeHtml(o.action)}</span></td>
      </tr>`
      )
      .join("");
  }

  // --------------------------------------------------------------------------
  // 5. Statistical Analysis Table (Searchable & Filterable)
  // --------------------------------------------------------------------------
  let activeStatsCat = "All";
  let statsQuery = "";

  function renderStatsTable() {
    const tbody = document.querySelector("#statsTable tbody");
    if (!tbody) return;
    const rows = data.stats_table.filter((r) => {
      const catOk = activeStatsCat === "All" || r.category === activeStatsCat;
      const qOk = r.feature.toLowerCase().includes(statsQuery.toLowerCase());
      return catOk && qOk;
    });
    tbody.innerHTML = rows
      .map((r) => {
        const skewCls = Math.abs(r.skewness) < 1 ? "good" : r.skewness < 0 ? "" : "warn";
        return `
        <tr>
          <td><strong>${escapeHtml(r.feature)}</strong></td>
          <td class="num">${fmtInt(r.count)}</td>
          <td class="num">${fmtDec(r.mean, 2)}</td>
          <td class="num">${fmtDec(r.median, 2)}</td>
          <td class="num">${fmtDec(r.mode, 2)}</td>
          <td class="num">${fmtDec(r.range, 1)}</td>
          <td class="num">${fmtDec(r.std, 2)}</td>
          <td class="num">${Number(r.variance) > 100000 ? Number(r.variance).toExponential(2) : fmtDec(r.variance, 2)}</td>
          <td class="num">${fmtDec(r.iqr, 2)}</td>
          <td class="num"><span class="tag-chip ${skewCls}">${fmtDec(r.skewness, 2)}</span></td>
          <td class="num">${fmtDec(r.kurtosis, 2)}</td>
        </tr>`;
      })
      .join("");
  }
  renderStatsTable();

  wireToggle(
    "statsFilterGroup",
    (cat) => {
      activeStatsCat = cat;
      renderStatsTable();
    },
    "cat"
  );
  const statsSearch = document.getElementById("statsSearch");
  if (statsSearch) {
    statsSearch.addEventListener("input", (e) => {
      statsQuery = e.target.value;
      renderStatsTable();
    });
  }

  // --------------------------------------------------------------------------
  // 6. Visualizations Gallery (All 8 Matplotlib & Seaborn Charts)
  // --------------------------------------------------------------------------
  const visualizations = [
    {
      title: "Chart 1: Annual Steam Releases & Generative AI Surge (2006–2026)",
      src: "charts/01_annual_releases_and_ai_adoption.png",
      why: "A combined bar and dual-axis line chart is ideal for showing both long-term market supply expansion and rapid percentage shifts in AI disclosures over recent years.",
      represents: "Left: annual count of clean Steam titles from 2006 to 2026, marking the 2017 Steam Direct launch. Right: count (orange bars) and annual share (green line) of games disclosing generative AI usage from 2020 to 2026.",
      insights: `Annual releases surged past 21,619 in 2025 and 31,692 in 2026 after Steam Direct lowered publishing barriers. Generative AI disclosures jumped from just 1.5% in 2023 to 12.5% (2024), 22.4% (2025), and ${fmtDec(k.ai_2026_pct)}% (${fmtInt(k.ai_2026_count)} games) in 2026.`,
    },
    {
      title: "Chart 2: Paid Game Price Distribution & Log-Normality Comparison",
      src: "charts/02_price_distribution_and_normality.png",
      why: "Histograms with KDE curves and a theoretical normal overlay make it easy for beginners to visually inspect skewness, price clustering, and whether a log transformation fixes asymmetry.",
      represents: "Left: paid game prices ($0.01–$70) against a dashed red normal curve, Mean ($5.87), and Median ($3.99). Right: the same paid prices transformed with log1p(Price).",
      insights: "Steam prices cluster sharply at psychological price points ($0.99, $1.99, $4.99, $9.99, $19.99) and exhibit heavy right skew (Skew = 3.44, Excess Kurtosis = 19.56). Taking log1p(Price) drops skewness to 0.31 and excess kurtosis to -0.36, closely resembling a bell curve.",
    },
    {
      title: "Chart 3: Top 12 Steam Genres — Catalog Volume vs. Commercial Traction",
      src: "charts/03_top_genres_volume_vs_engagement.png",
      why: "Side-by-side horizontal bar charts prevent misleading comparisons between total supply and per-title success probability across multi-label genres.",
      represents: "Left: total titles per genre (excluding pure non-game software). Right: the percentage of titles reaching 50,000+ estimated owners, annotated with median player review scores.",
      insights: "Indie (103,642 titles) and Casual (65,845) dominate catalog volume but have low commercial hit rates (8.7% and 6.1%). By contrast, Massively Multiplayer (19.5%) and RPG (13.5%) achieve far higher traction, though MMO games score lower with players (68.2% median).",
    },
    {
      title: "Chart 4: Review Volume Power-Law & Player Approval Sentiment",
      src: "charts/04_reviews_power_law_and_sentiment.png",
      why: "Raw review counts span 0 to 8.8M, so a log10 histogram reveals hidden distribution shape, while a density plot on approval % tests normality in player ratings.",
      represents: `Left: log10(Total Reviews) across all ${fmtInt(k.reviewed_games_count)} reviewed games, marking the median (${k.reviewed_median_total} reviews) vs. top 1% threshold (>=${fmtInt(k.reviewed_top1_pct_threshold)}). Right: approval % for games with >=20 reviews.`,
      insights: "Attention on Steam follows a stark Pareto distribution: half of reviewed games have <=23 reviews while the top 1% clears 24,052+. Player ratings are moderately left-skewed (Skew = -1.04) with an 81.4% median approval, showing strong baseline positivity.",
    },
    {
      title: "Chart 5: Pricing Tiers vs. Commercial Traction & Review Sentiment",
      src: "charts/05_pricing_tiers_vs_success_boxplots.png",
      why: "Combining a bar chart for hit rates with IQR boxplots (outliers hidden for clarity) reveals whether charging more hurts player satisfaction or signals higher production value.",
      represents: "Left: share of games reaching 50,000+ owners across five pricing tiers ($0 to $70). Right: distribution of positive review percentages (Q1, median line, Q3, whiskers) per tier.",
      insights: "Budget games ($0.01–$4.99) represent 53.7% of all titles yet only 9.1% reach 50k+ owners. Mid-Range ($15–$29.99) leads commercial traction at 15.4%, while Indie ($5–$14.99) earns the highest median approval (83.3%)—proving cheap pricing does not guarantee traction.",
    },
    {
      title: "Chart 6: Platform Support & Localization ROI",
      src: "charts/06_platform_and_localization_impact.png",
      why: "Bar charts clearly communicate categorical reach across operating systems and show step-by-step traction gains as studios add more language localizations.",
      represents: "Left: % of catalog supporting Windows, Mac, Linux, and Cross-Platform (>=2 OS). Right: 50k+ owner hit rate across four language-count tiers (1, 2–5, 6–10, 11+).",
      insights: `Windows appears on ${k.windows_pct}% of titles, while Mac (${k.mac_pct}%) and Linux (${k.linux_pct}%) remain secondary; however, cross-platform games hit 50k+ owners at ${k.cross_os_50k_pct}% vs. ${k.single_os_50k_pct}% for single-OS. Supporting 6–10 languages lifts hit rate 2.6x (17.4% vs. 6.7% for 1 language).`,
    },
    {
      title: "Chart 7: Metacritic Critic Scores vs. Player Approval & Genre Playtime",
      src: "charts/07_playtime_vs_price_and_metacritic.png",
      why: "A scatter plot with linear regression measures critic-to-player consensus, while horizontal boxplots compare player engagement depth across major genres without extreme bot distortion.",
      represents: `Left: Metacritic score vs. Steam approval % across n=${fmtInt(k.critic_user_sample_n)} titles (Pearson r=${k.critic_user_pearson_r}) with a 1:1 agreement line. Right: cleaned tracked average playtime (<=1,000h) by genre.`,
      insights: "Critics and Steam players align moderately (r = 0.61), though Steam users consistently rate games higher than Metacritic averages. Playtime scales with systemic depth: Massively Multiplayer (6.37h median), RPG (5.10h), and Strategy (4.95h) more than double Casual (3.17h).",
    },
    {
      title: "Chart 8: Spearman Correlation Matrix & Top 12 Publishers",
      src: "charts/08_correlation_heatmap_and_top_publishers.png",
      why: "Spearman rank correlation handles heavy-tailed non-normal variables accurately, and horizontal bars compare cumulative positive review power across leading publishers.",
      represents: "Left: pairwise Spearman correlations across 11 numerical and ordinal features. Right: top 12 publishers ranked by total cumulative positive reviews (preserving corporate suffixes cleanly).",
      insights: "Owners Tier correlates strongly with Log(Positive) (0.73), Peak CCU (0.44), Discount (0.39), and Avg Playtime (0.38)—while Price shows near-zero correlation with Review % (0.06). Valve dominates publishing with 14.97M positive reviews across just 34 titles, while FromSoftware averages ~246k positive reviews per game across 7 titles.",
    },
  ];

  const vizGallery = document.getElementById("vizGallery");
  if (vizGallery) {
    vizGallery.innerHTML = visualizations
      .map(
        (v, idx) => `
      <article class="viz-card">
        <div class="viz-header">
          <h3>${escapeHtml(v.title)}</h3>
          <button class="viz-zoom-btn" data-idx="${idx}" type="button">Expand Chart</button>
        </div>
        <div class="viz-img-frame" data-idx="${idx}">
          <img src="${escapeHtml(v.src)}" alt="${escapeHtml(v.title)}" loading="lazy" />
        </div>
        <div class="viz-notes">
          <div class="viz-note-box">
            <h4>Why This Chart Was Selected</h4>
            <p>${escapeHtml(v.why)}</p>
          </div>
          <div class="viz-note-box represents">
            <h4>What It Represents</h4>
            <p>${escapeHtml(v.represents)}</p>
          </div>
          <div class="viz-note-box insights">
            <h4>Insights Obtained</h4>
            <p>${escapeHtml(v.insights)}</p>
          </div>
        </div>
      </article>`
      )
      .join("");
  }

  // Lightbox Modal Controls
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxClose = document.getElementById("lightboxClose");

  function openLightbox(idx) {
    const v = visualizations[idx];
    if (!v || !lightbox) return;
    lightboxImg.src = v.src;
    lightboxTitle.textContent = v.title;
    lightbox.classList.add("open");
  }

  function closeLightbox() {
    if (lightbox) lightbox.classList.remove("open");
  }

  document.querySelectorAll(".viz-zoom-btn, .viz-img-frame").forEach((el) => {
    el.addEventListener("click", () => openLightbox(Number(el.dataset.idx)));
  });
  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });

  // --------------------------------------------------------------------------
  // 7. Key Industry Insights & Supporting Tables
  // --------------------------------------------------------------------------
  const insightsCards = [
    {
      kicker: "Market Supply & AI Wave",
      metric: `${fmtDec(k.ai_2026_pct)}% AI Share in 2026`,
      text: `Steam releases climbed to ${fmtInt(data.yearly[data.yearly.length - 1].total_games)} in 2026, with ${fmtInt(k.ai_2026_count)} titles disclosing generative AI usage—up from just 1.54% in 2023.`,
    },
    {
      kicker: "Pricing & Sweet Spot",
      metric: "$15–$29.99 Leads Traction",
      text: `Mid-Range games hit 50k+ owners at 15.42% vs. 9.07% for Budget ($0.01–$4.99), which makes up 53.7% of all titles. Indie ($5–$14.99) leads approval (83.3%).`,
    },
    {
      kicker: "Winner-Take-All Popularity",
      metric: `Top 1% >= ${fmtInt(k.reviewed_top1_pct_threshold)} Reviews`,
      text: `While ${fmtInt(k.reviewed_games_count)} titles (${k.reviewed_games_pct}%) have >=1 review, the median reviewed game has just ${k.reviewed_median_total} reviews—and 42.98% of games have zero reviews.`,
    },
    {
      kicker: "Ratings & Critic Alignment",
      metric: `r = ${k.critic_user_pearson_r} Critic-Player Match`,
      text: `Across ${fmtInt(k.critic_user_sample_n)} critic-scored games, Steam user approval (median ${k.median_review_score_pct}%) correlates positively with Metacritic (mean ${k.avg_metacritic}) while scoring slightly higher.`,
    },
    {
      kicker: "Genres: Supply vs. Opportunity",
      metric: "MMO (19.5%) & RPG (13.5%)",
      text: `Indie (103,642) and Casual (65,845) are heavily crowded (8.7% & 6.1% hit rates). Deeper genres like RPG, Strategy (11.6%), and MMO show nearly double the 50k+ owner odds.`,
    },
    {
      kicker: "Player Behavior & Localization",
      metric: "6–10 Languages = 2.6x Hit Rate",
      text: `Tracked playtime averages ${k.avg_playtime_clean_mean}h (median ${k.avg_playtime_clean_median}h), led by MMOs & RPGs. Cross-OS support (${k.cross_os_50k_pct}%) and 6–10 languages (17.41%) sharply lift reach.`,
    },
  ];

  const insightsGrid = document.getElementById("insightsGrid");
  if (insightsGrid) {
    insightsGrid.innerHTML = insightsCards
      .map(
        (item) => `
      <article class="insight-card">
        <div class="insight-kicker">${escapeHtml(item.kicker)}</div>
        <div class="insight-metric">${escapeHtml(item.metric)}</div>
        <p>${escapeHtml(item.text)}</p>
      </article>`
      )
      .join("");
  }

  // Publishers Table
  const pubBody = document.querySelector("#publishersTable tbody");
  if (pubBody) {
    pubBody.innerHTML = data.top_publishers
      .map(
        (p) => `
      <tr>
        <td><strong>${escapeHtml(p.Publisher)}</strong></td>
        <td class="num">${fmtInt(p.titles)}</td>
        <td class="num">${fmtInt(p.total_positive)}</td>
        <td class="num">${fmtInt(p.avg_positive_per_title)}</td>
        <td class="num">${fmtDec(p.success_50k_pct, 1)}%</td>
      </tr>`
      )
      .join("");
  }

  // Tags Table
  const tagsBody = document.querySelector("#tagsTable tbody");
  if (tagsBody) {
    tagsBody.innerHTML = data.top_tags
      .map(
        (t) => `
      <tr>
        <td><strong>${escapeHtml(t.Tag)}</strong></td>
        <td class="num">${fmtInt(t.count)}</td>
        <td class="num">${fmtDec(t.success_50k_pct)}%</td>
      </tr>`
      )
      .join("");
  }

  // Languages Table
  const langBody = document.querySelector("#langTable tbody");
  if (langBody) {
    langBody.innerHTML = data.languages
      .map(
        (l) => `
      <tr>
        <td><strong>${escapeHtml(l.Language_bucket)}</strong></td>
        <td class="num">${fmtInt(l.count)}</td>
        <td class="num">${fmtDec(l.success_50k_pct)}%</td>
        <td class="num">${fmtDec(l.median_reviews, 0)}</td>
      </tr>`
      )
      .join("");
  }
})();
