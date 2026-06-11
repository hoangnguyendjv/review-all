const state = {
  products: [],
  activeConfig: null,
  recordingConfig: null,
  slots: new Map(),
  activeProduct: null,
  scoreCounter: null,
  progressSteps: new Map(),
  masterTimeline: null,
  isPreviewMode: false
};

const DEFAULT_RECORDING_CONFIG = {
  enabled: true,
  recordingMode: false,
  targetFps: 60,
  effectQuality: "medium",
  confettiLevel: "medium",
  preloadImages: true,
  hideControlsWhenRecording: true,
  syncTimelineOnRecord: true,
  countdownSeconds: 3,
  autoStopOnComplete: true
};

const DEFAULT_LAYOUT_CONFIG = {
  radiusLarge: 24,
  radiusMedium: 16,
  radiusSmall: 10,
  pagePadding: 24,
  panelGap: 18
};

const DEFAULT_OPTION_SETS = {
  criteriaTemplates: [
    { label: "Thiết kế", defaultScore: 8.5 },
    { label: "Hiệu năng", defaultScore: 8.5 },
    { label: "Giá trị", defaultScore: 8.5 },
    { label: "Trải nghiệm", defaultScore: 8.5 }
  ]
};

const STORAGE_KEYS = {
  activeConfig: "rankingEngine.activeConfig",
  collections: "rankingEngine.collections",
  previewConfig: "rankingEngine.previewConfig"
};

const els = {
  appShell: document.querySelector(".app-shell"),
  backgroundEffectLayer: document.getElementById("backgroundEffectLayer"),
  recordingPanel: document.getElementById("recordingPanel"),
  recordingStatus: document.getElementById("recordingStatus"),
  startRecordingBtn: document.getElementById("startRecordingBtn"),
  recordCountdown: document.getElementById("recordCountdown"),
  recordCountdownValue: document.getElementById("recordCountdownValue"),
  rankingList: document.getElementById("rankingList"),
  progressTimeline: document.getElementById("progressTimeline"),
  transitionScene: document.getElementById("transitionScene"),
  transitionKicker: document.getElementById("transitionKicker"),
  transitionRank: document.getElementById("transitionRank"),
  introScene: document.getElementById("introScene"),
  introTitle: document.getElementById("introTitle"),
  travelCard: document.getElementById("travelCard"),
  mysteryRank: document.getElementById("mysteryRank"),
  cardRank: document.getElementById("cardRank"),
  cardName: document.getElementById("cardName"),
  cardImage: document.getElementById("cardImage"),
  cardImageFallback: document.getElementById("cardImageFallback"),
  centerProductHero: document.getElementById("centerProductHero"),
  heroImage: document.getElementById("heroImage"),
  heroImageFallback: document.getElementById("heroImageFallback"),
  heroBadge: document.getElementById("heroBadge"),
  heroName: document.getElementById("heroName"),
  winnerParticles: document.getElementById("winnerParticles"),
  winnerHalo: document.getElementById("winnerHalo"),
  finalBattleScene: document.getElementById("finalBattleScene"),
  battleSecondName: document.getElementById("battleSecondName"),
  battleFirstName: document.getElementById("battleFirstName"),
  finalScene: document.getElementById("finalScene"),
  finalTitle: document.getElementById("finalTitle"),
  hudLabel: document.getElementById("hudLabel"),
  detailRank: document.getElementById("detailRank"),
  detailName: document.getElementById("detailName"),
  detailImage: document.getElementById("detailImage"),
  detailImageFallback: document.getElementById("detailImageFallback"),
  scoreValue: document.getElementById("scoreValue"),
  criteriaList: document.getElementById("criteriaList"),
  prosList: document.getElementById("prosList"),
  consList: document.getElementById("consList"),
  descriptionText: document.getElementById("descriptionText")
};

window.addEventListener("DOMContentLoaded", init);

async function init() {
  state.isPreviewMode = isPreviewMode();
  document.body.classList.toggle("preview-mode", state.isPreviewMode);

  state.activeConfig = loadAppliedConfig();
  state.products = await loadProducts();
  state.recordingConfig = state.isPreviewMode
    ? normalizePreviewRecordingConfig(state.activeConfig?.recording)
    : normalizeRecordingConfig(state.activeConfig?.recording);

  applyThemeConfig(state.activeConfig?.theme);
  applyBackgroundEffect(state.activeConfig?.theme, state.recordingConfig);
  applyRecordingConfig(state.recordingConfig);
  setupRecordingControls();
  renderRankingBoard(state.products);
  renderProgressTimeline(state.products);
  resetDetailPanel();
  prepareStaticElements();
  if (state.recordingConfig.preloadImages) {
    await preloadProductImages(state.products);
  }
  state.masterTimeline = buildMasterTimeline(state.products);
  state.masterTimeline.eventCallback("onComplete", handleTimelineComplete);
  state.masterTimeline.pause(0);
}

async function loadProducts() {
  const appliedProducts = normalizeProducts(state.activeConfig?.products, state.activeConfig?.optionSets);
  if (appliedProducts.length > 0) {
    return appliedProducts;
  }

  try {
    const response = await fetch("products.json", { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`Products request failed: ${response.status}`);
    }

    const data = await response.json();
    if (!state.activeConfig && data?.theme) {
      state.activeConfig = data;
    }
    const normalized = normalizeProducts(data, data?.optionSets || state.activeConfig?.optionSets);

    return normalized.length > 0 ? normalized : getDemoProducts();
  } catch (error) {
    console.warn("Đang dùng dữ liệu demo vì không thể tải products.json.", error);
    return getDemoProducts();
  }
}

function loadAppliedConfig() {
  try {
    const storageKey = state.isPreviewMode ? STORAGE_KEYS.previewConfig : STORAGE_KEYS.activeConfig;
    const rawConfig = localStorage.getItem(storageKey);
    if (!rawConfig) {
      return null;
    }

    const parsed = JSON.parse(rawConfig);
    if (!parsed || !Array.isArray(parsed.products)) {
      return null;
    }

    return parsed;
  } catch (error) {
    console.warn("Không thể đọc cấu hình đang áp dụng.", error);
    return null;
  }
}

function isPreviewMode() {
  return new URLSearchParams(window.location.search).get("preview") === "1";
}

function applyThemeConfig(theme = {}) {
  const root = document.documentElement;
  const preset = getThemePreset(theme.themePreset);
  const accent = theme.accentColor || preset.accentColor;
  const gold = theme.awardColor || preset.awardColor;
  const background = theme.backgroundColor || preset.backgroundColor;
  const layoutPreset = normalizeLayoutPreset(theme.layoutPreset);

  document.body.dataset.layout = layoutPreset;
  document.body.dataset.motion = getLayoutMotionPreset(layoutPreset);
  root.style.setProperty("--accent", accent);
  root.style.setProperty("--gold", gold);
  root.style.setProperty("--bg", background);
  root.style.setProperty("--radius-lg", `${clampNumber(theme.radiusLarge, 0, 48, DEFAULT_LAYOUT_CONFIG.radiusLarge)}px`);
  root.style.setProperty("--radius-md", `${clampNumber(theme.radiusMedium, 0, 36, DEFAULT_LAYOUT_CONFIG.radiusMedium)}px`);
  root.style.setProperty("--radius-sm", `${clampNumber(theme.radiusSmall, 0, 24, DEFAULT_LAYOUT_CONFIG.radiusSmall)}px`);
  root.style.setProperty("--page-padding", `${clampNumber(theme.pagePadding, 12, 64, DEFAULT_LAYOUT_CONFIG.pagePadding)}px`);
  root.style.setProperty("--panel-gap", `${clampNumber(theme.panelGap, 8, 48, DEFAULT_LAYOUT_CONFIG.panelGap)}px`);
}

function normalizeLayoutPreset(layoutPreset) {
  const allowedLayouts = [
    "classic-stage",
    "magazine-review",
    "score-arena",
    "cinematic-poster",
    "broadcast-studio",
    "neon-arena",
    "premium-magazine",
    "dashboard-pro",
    "hero-split",
    "award-night",
    "minimal-luxe",
    "tech-radar",
    "social-shorts"
  ];
  return allowedLayouts.includes(layoutPreset) ? layoutPreset : "classic-stage";
}

function getLayoutMotionPreset(layoutPreset) {
  const cinematicLayouts = ["cinematic-poster", "award-night", "minimal-luxe"];
  const hudLayouts = ["dashboard-pro", "tech-radar", "score-arena"];
  const punchyLayouts = ["broadcast-studio", "neon-arena", "hero-split", "social-shorts"];

  if (cinematicLayouts.includes(layoutPreset)) {
    return "cinematic";
  }
  if (hudLayouts.includes(layoutPreset)) {
    return "hud";
  }
  if (punchyLayouts.includes(layoutPreset)) {
    return "punchy";
  }
  return "classic";
}

function normalizeRecordingConfig(recording = {}) {
  return {
    ...DEFAULT_RECORDING_CONFIG,
    ...(recording || {}),
    targetFps: Number(recording?.targetFps) === 30 ? 30 : 60,
    countdownSeconds: Number(recording?.countdownSeconds) === 5 ? 5 : 3
  };
}

function normalizePreviewRecordingConfig(recording = {}) {
  return {
    ...normalizeRecordingConfig(recording),
    enabled: false,
    recordingMode: true,
    effectQuality: "low",
    confettiLevel: "low",
    preloadImages: false,
    hideControlsWhenRecording: true,
    syncTimelineOnRecord: false
  };
}

function applyBackgroundEffect(theme = {}, recording = DEFAULT_RECORDING_CONFIG) {
  const effect = theme?.backgroundEffect || "stage-halo";
  const intensity = recording.recordingMode && recording.effectQuality === "low"
    ? "low"
    : theme?.backgroundIntensity || "medium";

  els.backgroundEffectLayer.className = [
    "background-effect-layer",
    `effect-${effect}`,
    `intensity-${intensity}`
  ].join(" ");
}

function applyRecordingConfig(recording) {
  document.body.classList.toggle("recording-mode", Boolean(recording.recordingMode));
  document.body.classList.toggle("hide-recording-controls", Boolean(recording.hideControlsWhenRecording));
  document.body.dataset.effectQuality = recording.effectQuality;

  if (!recording.enabled || state.isPreviewMode) {
    els.recordingPanel.hidden = true;
  }
}

function getConfettiMultiplier() {
  const level = state.recordingConfig?.recordingMode ? state.recordingConfig?.confettiLevel : state.recordingConfig?.confettiLevel || "medium";

  if (level === "low") {
    return 0.45;
  }
  if (level === "high") {
    return 1.25;
  }
  return 0.8;
}

function scaleConfettiCount(count) {
  return Math.max(12, Math.round(count * getConfettiMultiplier()));
}

function preloadProductImages(products) {
  const imageUrls = [...new Set(products.map((product) => product.image).filter(Boolean))];
  if (imageUrls.length === 0) {
    return Promise.resolve();
  }

  updateHud("Đang tải ảnh sản phẩm");

  return Promise.allSettled(
    imageUrls.map((src) => new Promise((resolve) => {
      const image = new Image();
      image.onload = resolve;
      image.onerror = resolve;
      image.src = src;
    }))
  );
}

function normalizeProducts(data, optionSets = DEFAULT_OPTION_SETS) {
  const products = Array.isArray(data) ? data : data?.products;
  if (!Array.isArray(products)) {
    return [];
  }

  return products
    .map((product, index) => {
      const rank = Number.isFinite(Number(product.rank)) ? Number(product.rank) : index + 1;
      const score = Number.isFinite(Number(product.score)) ? Number(product.score) : 8;

      return {
        rank,
        name: product.name || `Sản phẩm demo ${index + 1}`,
        score,
        badge: product.badge || getDefaultBadge(rank),
        criteria: normalizeCriteria(product.criteria, score, optionSets?.criteriaTemplates),
        image: product.image || "",
        pros: Array.isArray(product.pros) ? product.pros : [],
        cons: Array.isArray(product.cons) ? product.cons : [],
        description: product.description || "Một sản phẩm có nền tảng tốt, trải nghiệm chỉn chu và đủ sức tạo điểm nhấn trong bảng xếp hạng."
      };
    })
    .sort((a, b) => a.rank - b.rank);
}

function normalizeCriteria(criteria, score, templates = DEFAULT_OPTION_SETS.criteriaTemplates) {
  const fallback = getCriteriaFromTemplates(templates, score);

  if (!criteria || typeof criteria !== "object" || Array.isArray(criteria)) {
    return fallback;
  }

  const source = Object.keys(criteria).length > 0 ? criteria : fallback;
  return Object.entries(source).reduce((result, [label, value]) => {
    result[label] = Number.isFinite(Number(value)) ? clampScore(Number(value)) : fallback[label] || clampScore(score);
    return result;
  }, {});
}

function getCriteriaFromTemplates(templates = DEFAULT_OPTION_SETS.criteriaTemplates, score = 8.5) {
  const source = Array.isArray(templates) && templates.length > 0 ? templates : DEFAULT_OPTION_SETS.criteriaTemplates;
  return source.reduce((result, template) => {
    const label = String(template.label || "").trim();
    if (label) {
      result[label] = clampScore(template.defaultScore ?? score);
    }
    return result;
  }, {});
}

function clampScore(value) {
  return Math.max(0, Math.min(10, Number(value)));
}

function clampNumber(value, min, max, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) {
    return fallback;
  }

  return Math.max(min, Math.min(max, number));
}

function getDefaultBadge(rank) {
  if (rank === 1) {
    return "Quán quân toàn diện";
  }
  if (rank === 2) {
    return "Á quân nổi bật";
  }
  if (rank === 3) {
    return "Top 3 đáng chú ý";
  }
  return "Lựa chọn đáng cân nhắc";
}

function getThemePreset(preset = "dark-tech") {
  const presets = {
    "dark-tech": { accentColor: "#00e5ff", awardColor: "#ffd166", backgroundColor: "#0f1115" },
    "luxury-gold": { accentColor: "#ffd166", awardColor: "#ffb703", backgroundColor: "#100d09" },
    "cyber-blue": { accentColor: "#38bdf8", awardColor: "#a78bfa", backgroundColor: "#06111f" },
    "minimal-apple": { accentColor: "#f5f5f7", awardColor: "#00e5ff", backgroundColor: "#111111" }
  };

  return presets[preset] || presets["dark-tech"];
}

function getDemoProducts() {
  return normalizeProducts([
    {
      rank: 1,
      name: "Demo Apex Ultra",
      score: 9.8,
      badge: "Quán quân toàn diện",
      criteria: {
        "Thiết kế": 9.7,
        "Hiệu năng": 9.9,
        "Giá trị": 9.2,
        "Trải nghiệm": 9.8
      },
      image: "",
      pros: ["Hiệu năng đầu bảng", "Vật liệu cao cấp", "Trải nghiệm tổng thể tốt nhất"],
      cons: ["Giá cao nhất trong danh sách"],
      description: "Demo Apex Ultra là sản phẩm mẫu cho vị trí số 1, dùng để trình diễn hiệu ứng grand reveal trước khi bạn thêm dữ liệu thật."
    },
    {
      rank: 2,
      name: "Demo Nova Studio",
      score: 9.4,
      badge: "Á quân cân bằng",
      criteria: {
        "Thiết kế": 9.5,
        "Hiệu năng": 9.3,
        "Giá trị": 9.1,
        "Trải nghiệm": 9.4
      },
      image: "",
      pros: ["Màn hình đẹp", "Quy trình làm việc mượt", "Pin rất tốt"],
      cons: ["Phụ kiện bán riêng"],
      description: "Demo Nova Studio tạo một ứng viên hạng hai đủ mạnh, giúp bảng xếp hạng có cảm giác cao cấp và dễ hình dung khi demo."
    },
    {
      rank: 3,
      name: "Demo Pulse Max",
      score: 9.1,
      badge: "Âm thanh đáng mua",
      criteria: {
        "Thiết kế": 8.9,
        "Hiệu năng": 9.2,
        "Giá trị": 9.0,
        "Trải nghiệm": 9.1
      },
      image: "",
      pros: ["Âm thanh cân bằng", "Đeo thoải mái", "Kết nối nhanh"],
      cons: ["Hộp đựng hơi lớn"],
      description: "Demo Pulse Max lấp đầy nhóm giữa bảng với cảm giác chỉn chu, thực dụng và phù hợp cho nhu cầu hằng ngày."
    },
    {
      rank: 4,
      name: "Demo Orbit Cam",
      score: 8.9,
      badge: "Tối ưu livestream",
      criteria: {
        "Thiết kế": 8.7,
        "Hiệu năng": 9.0,
        "Giá trị": 8.6,
        "Trải nghiệm": 8.9
      },
      image: "",
      pros: ["Hình ảnh sắc nét", "Lấy nét ổn định", "Thiếu sáng tốt"],
      cons: ["Cần vài phút thiết lập"],
      description: "Demo Orbit Cam cho thấy panel chi tiết cập nhật ảnh, ưu nhược điểm, điểm số và phần đánh giá dạng gõ chữ."
    },
    {
      rank: 5,
      name: "Demo Volt Dock",
      score: 8.7,
      badge: "Gọn bàn làm việc",
      criteria: {
        "Thiết kế": 8.8,
        "Hiệu năng": 8.6,
        "Giá trị": 8.4,
        "Trải nghiệm": 8.7
      },
      image: "",
      pros: ["Bàn làm việc gọn hơn", "Sạc nhanh", "Thiết kế hiện đại"],
      cons: ["Không kèm củ sạc"],
      description: "Demo Volt Dock mở đầu phần đếm ngược và chứng minh timeline vẫn chạy đầy đủ ngay cả khi chưa có sản phẩm thật."
    }
  ]);
}

function renderRankingBoard(products) {
  els.rankingList.innerHTML = "";
  els.rankingList.classList.toggle("is-compact", products.length > 5);
  state.slots.clear();

  products.forEach((product) => {
    const slot = document.createElement("article");
    slot.className = "rank-slot";
    slot.dataset.rank = product.rank;
    slot.innerHTML = `
      <div class="rank-number">#${product.rank}</div>
      <div class="rank-meta">
        <p class="rank-name">Chờ công bố</p>
        <span class="rank-score">Chưa có điểm</span>
        <div class="rank-thumb"></div>
      </div>
    `;
    els.rankingList.appendChild(slot);
    state.slots.set(product.rank, slot);
  });
}

function renderProgressTimeline(products) {
  els.progressTimeline.innerHTML = "";
  state.progressSteps.clear();

  products.forEach((product) => {
    const step = document.createElement("span");
    step.className = "progress-step";
    step.textContent = `#${product.rank}`;
    step.dataset.rank = product.rank;
    els.progressTimeline.appendChild(step);
    state.progressSteps.set(product.rank, step);
  });
}

function resetDetailPanel() {
  els.detailRank.textContent = "Chờ công bố";
  els.detailName.textContent = "Sản phẩm bí ẩn";
  els.scoreValue.textContent = "0.0";
  els.criteriaList.innerHTML = "";
  els.prosList.innerHTML = "";
  els.consList.innerHTML = "";
  els.descriptionText.textContent = "";
  setProductImage(els.detailImage, els.detailImageFallback, { name: "Sản phẩm bí ẩn", image: "" });
}

function prepareStaticElements() {
  const headline = state.activeConfig?.theme?.headline || `TOP ${state.products.length} SẢN PHẨM ĐÁNG MUA`;
  els.introTitle.textContent = headline;
  els.finalTitle.textContent = `HOÀN TẤT TOP ${state.products.length}`;

  gsap.set(els.travelCard, {
    xPercent: -50,
    yPercent: -50,
    left: "50%",
    top: "50%",
    rotationY: 0,
    opacity: 0,
    scale: 0.88
  });
  gsap.set(els.finalScene, { autoAlpha: 0, scale: 0.92 });
  gsap.set(els.transitionScene, { autoAlpha: 0, y: 22, scale: 0.94 });
  gsap.set(els.centerProductHero, { autoAlpha: 0, y: 28, scale: 0.82 });
  gsap.set(els.finalBattleScene, { autoAlpha: 0, scale: 0.92, y: 26 });
  gsap.set(els.winnerParticles, { autoAlpha: 0, scale: 0.55, rotation: 0 });
  gsap.set(els.winnerHalo, { autoAlpha: 0, scale: 0.6, rotation: -18 });
}

function buildMasterTimeline(products) {
  const masterTimeline = gsap.timeline({
    defaults: {
      ease: "power3.out"
    }
  });

  const revealOrder = [...products].sort((a, b) => b.rank - a.rank);
  const winner = revealOrder.find((product) => product.rank === 1);
  const regularProducts = revealOrder.filter((product) => product.rank !== 1);

  masterTimeline.add(buildIntroScene());

  regularProducts.forEach((product, index) => {
    masterTimeline
      .add(buildTransitionScene(product, index))
      .add(buildProgressScene(product), "<0.15")
      .add(buildRevealScene(product, index))
      .add(buildHeroImageScene(product), ">-0.08")
      .add(buildBadgeScene(product), ">-0.2")
      .add(buildMoveToRankingScene(product), ">-0.05")
      .add(buildDetailScene(product), ">-0.18")
      .add(buildScoreBreakdownScene(product), ">-0.2")
      .add(buildClearHeroScene(), ">0.18");
  });

  if (winner) {
    masterTimeline
      .add(buildFinalBattleScene(products), ">0.2")
      .add(buildTransitionScene(winner, regularProducts.length))
      .add(buildProgressScene(winner), "<0.15")
      .add(buildRevealScene(winner, regularProducts.length))
      .add(buildHeroImageScene(winner), ">-0.08")
      .add(buildBadgeScene(winner), ">-0.2")
      .add(buildMoveToRankingScene(winner), ">-0.05")
      .add(buildDetailScene(winner), ">-0.18")
      .add(buildScoreBreakdownScene(winner), ">-0.2")
      .add(buildClearHeroScene(), ">0.18");
  }

  masterTimeline.add(buildFinalScene(products), ">0.35");
  return masterTimeline;
}

function buildIntroScene() {
  const tl = gsap.timeline();

  tl.call(() => updateHud("Mở màn"))
    .fromTo(
    els.introScene,
    { autoAlpha: 0, scale: 0.72, filter: "blur(24px)", y: 36 },
    { autoAlpha: 1, scale: 1, filter: "blur(0px)", y: 0, duration: 0.78, ease: "expo.out" }
  )
    .fromTo(".intro-line", { scaleX: 0 }, { scaleX: 1, duration: 0.7 }, "<0.12")
    .fromTo(".stage-orbit", { autoAlpha: 0, scale: 0.55 }, { autoAlpha: 0.9, scale: 1, stagger: 0.1, duration: 0.9 }, "<")
    .to(els.introScene, {
      scale: 1.1,
      textShadow: "0 0 58px rgba(0, 229, 255, 0.65)",
      duration: 0.85
    })
    .to(els.introScene, { autoAlpha: 0, scale: 1.18, filter: "blur(16px)", duration: 0.45 });

  return tl;
}

function buildTransitionScene(product, index) {
  const tl = gsap.timeline();

  tl.call(() => {
    updateHud(`Chuẩn bị hạng #${product.rank}`);
    els.transitionKicker.textContent = index === 0 ? "Bắt đầu đếm ngược" : "Tiếp theo";
    els.transitionRank.textContent = `Hạng #${product.rank}`;
  })
    .fromTo(
      els.transitionScene,
      { autoAlpha: 0, y: 30, scale: 0.9, filter: "blur(16px)" },
      { autoAlpha: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 0.42, ease: "expo.out" }
    )
    .fromTo(".transition-scan", { scaleX: 0 }, { scaleX: 1, duration: 0.5 }, "<0.05")
    .to(els.transitionScene, { autoAlpha: 0, y: -26, scale: 1.04, filter: "blur(12px)", duration: 0.34 }, ">0.18");

  return tl;
}

function buildProgressScene(product) {
  const tl = gsap.timeline();

  tl.call(() => {
    state.progressSteps.forEach((step) => {
      const rank = Number(step.dataset.rank);
      step.classList.toggle("is-active", rank === product.rank);
      step.classList.toggle("is-complete", rank > product.rank);
    });
  });

  return tl;
}

function buildRevealScene(product, index) {
  const isWinner = product.rank === 1;
  const tl = gsap.timeline();
  const variant = getRevealVariant(product, index);
  const tilt = variant === "dropAwardReveal" ? 0 : index % 2 === 0 ? -4 : 4;
  const entryRotation = variant === "splitLightReveal" ? 0 : index % 3 === 0 ? -8 : 8;

  tl.call(() => {
    state.activeProduct = product;
    updateHud(isWinner ? "Màn công bố quán quân" : `Công bố #${product.rank}`);
    els.travelCard.dataset.variant = variant;
    hydrateCard(product);
    gsap.set(els.travelCard, {
      xPercent: -50,
      yPercent: -50,
      left: "50%",
      top: "50%",
      x: 0,
      y: 0,
      rotationY: 0,
      rotationZ: entryRotation,
      scale: isWinner ? 1.1 : 0.9,
      opacity: 0,
      filter: isWinner ? "drop-shadow(0 0 62px rgba(255, 209, 102, 0.62))" : "drop-shadow(0 0 32px rgba(0, 229, 255, 0.34))"
    });
    gsap.set(".light-sweep", { xPercent: -180, opacity: 0 });
  })
    .fromTo(
      els.travelCard,
      getRevealFromVars(variant, isWinner),
      getRevealToVars(variant, isWinner)
    )
    .to(els.travelCard, {
      rotationZ: tilt,
      x: index % 2 === 0 ? 10 : -10,
      duration: 0.12,
      repeat: 5,
      yoyo: true,
      ease: "sine.inOut"
    })
    .to(".light-sweep", { xPercent: 430, opacity: 1, duration: 0.75, ease: "power2.inOut" }, "<0.05");

  if (isWinner) {
    tl.add(buildWinnerBurst(), "<0.12");
  }

  tl.to(els.travelCard, {
    rotationY: 180,
    rotationZ: 0,
    scale: isWinner ? 1.34 : 1.06,
    duration: isWinner ? 1.02 : 0.74,
    ease: "back.out(1.45)"
  })
    .to(els.travelCard, { scale: isWinner ? 1.2 : 1, duration: 0.32 }, ">")
    .to({}, { duration: isWinner ? 0.36 : 0.18 });

  return tl;
}

function buildHeroImageScene(product) {
  const tl = gsap.timeline();

  tl.call(() => hydrateCenterHero(product))
    .fromTo(
      els.centerProductHero,
      { autoAlpha: 0, y: 42, scale: 0.72, filter: "blur(16px)" },
      { autoAlpha: 1, y: 0, scale: product.rank === 1 ? 1.1 : 1, filter: "blur(0px)", duration: 0.62, ease: "expo.out" }
    )
    .fromTo(".hero-image-shell", { rotationY: -18 }, { rotationY: 0, duration: 0.58, ease: "power3.out" }, "<")
    .to({}, { duration: 0.18 });

  return tl;
}

function buildBadgeScene(product) {
  const tl = gsap.timeline();

  tl.fromTo(
    els.heroBadge,
    { autoAlpha: 0, scale: 1.8, rotation: -12 },
    { autoAlpha: 1, scale: 1, rotation: -4, duration: 0.38, ease: "back.out(2.6)" }
  )
    .to(els.heroBadge, { scale: 1.04, duration: 0.16, yoyo: true, repeat: 1 })
    .to({}, { duration: 0.16 });

  return tl;
}

function buildMoveToRankingScene(product) {
  const tl = gsap.timeline();

  tl.to(els.travelCard, {
    x: () => getSlotDelta(product).x,
    y: () => getSlotDelta(product).y,
    scale: 0.28,
    rotationY: 180,
    rotationZ: 0,
    duration: product.rank === 1 ? 0.92 : 0.74,
    ease: "power4.inOut"
  })
    .call(() => fillRankingSlot(product))
    .to(els.travelCard, { autoAlpha: 0, duration: 0.2 }, "<0.04")
    .fromTo(
      getSlot(product),
      { scale: 0.94 },
      { scale: 1, duration: 0.38, ease: "back.out(2)" },
      "<"
    );

  return tl;
}

function buildClearHeroScene() {
  const tl = gsap.timeline();

  tl.to(els.centerProductHero, {
    autoAlpha: 0,
    y: -18,
    scale: 0.84,
    filter: "blur(10px)",
    duration: 0.32,
    ease: "power2.in"
  });

  return tl;
}

function buildDetailScene(product) {
  const tl = gsap.timeline();

  tl.call(() => {
    updateHud(`Review #${product.rank}`);
    hydrateDetailPanel(product);
  })
    .fromTo(".detail-panel", { x: 22 }, { x: 0, duration: 0.42 }, "<")
    .fromTo(".detail-hero", { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.42 })
    .call(() => animateScore(product.score))
    .fromTo(".score-card", { autoAlpha: 0, scale: 0.94 }, { autoAlpha: 1, scale: 1, duration: 0.42 }, "<")
    .to({}, { duration: 0.9 })
    .to("#prosList li", { autoAlpha: 1, y: 0, stagger: 0.16, duration: 0.34 }, ">-0.15")
    .to("#consList li", { autoAlpha: 1, y: 0, stagger: 0.16, duration: 0.34 }, ">-0.06")
    .add(typeDescription(product.description), ">-0.03")
    .to({}, { duration: 0.38 });

  return tl;
}

function buildScoreBreakdownScene(product) {
  const tl = gsap.timeline();

  tl.to(".criteria-fill", {
    scaleX: 1,
    stagger: 0.12,
    duration: 0.46,
    ease: "power3.out"
  }).to(".criteria-score", { autoAlpha: 1, x: 0, stagger: 0.1, duration: 0.28 }, "<0.08");

  return tl;
}

function buildFinalBattleScene(products) {
  const sorted = [...products].sort((a, b) => a.rank - b.rank);
  const first = sorted.find((product) => product.rank === 1);
  const second = sorted.find((product) => product.rank === 2);
  const tl = gsap.timeline();

  if (!first || !second) {
    return tl;
  }

  tl.call(() => {
    updateHud("Màn đối đầu cuối");
    els.battleFirstName.textContent = first.name;
    els.battleSecondName.textContent = second.name;
  })
    .fromTo(
      els.finalBattleScene,
      { autoAlpha: 0, y: 34, scale: 0.88, filter: "blur(18px)" },
      { autoAlpha: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 0.56, ease: "expo.out" }
    )
    .fromTo(".battle-grid article", { autoAlpha: 0, x: (index) => (index === 0 ? -60 : 60) }, { autoAlpha: 1, x: 0, stagger: 0.12, duration: 0.5 }, "<0.12")
    .to(els.finalBattleScene, { scale: 1.04, duration: 0.56, ease: "sine.inOut" })
    .to(els.finalBattleScene, { autoAlpha: 0, y: -32, scale: 1.08, filter: "blur(16px)", duration: 0.36 });

  return tl;
}

function buildFinalScene(products) {
  const tl = gsap.timeline();
  const finalConfetti = () => {
    if (typeof confetti === "function") {
      confetti({
        particleCount: scaleConfettiCount(products.length * 18),
        spread: 100,
        startVelocity: 32,
        origin: { y: 0.05 },
        colors: ["#00e5ff", "#ffd166", "#ffffff"]
      });
    }
  };

  tl.call(() => {
    updateHud("Hoàn tất bảng xếp hạng");
    if (typeof confetti === "function") {
      confetti({
        particleCount: scaleConfettiCount(120),
        spread: 82,
        origin: { y: 0.22 },
        colors: ["#00e5ff", "#ffd166", "#ffffff"]
      });
    }
  })
    .to(".ranking-board", { scale: 1.045, duration: 1.4, ease: "sine.inOut" }, "<")
    .fromTo(
      els.finalScene,
      { autoAlpha: 0, scale: 0.88, y: 35 },
      { autoAlpha: 1, scale: 1, y: 0, duration: 0.82, ease: "back.out(1.3)" },
      "<0.1"
    )
    .to(".app-shell", { scale: 1.025, duration: 4.1, ease: "sine.inOut" })
    .call(finalConfetti, null, "<0.6")
    .call(finalConfetti, null, "<1.1")
    .call(finalConfetti, null, "<1.1")
    .call(finalConfetti, null, "<1.1")
    .to({}, { duration: 0.9 });

  return tl;
}

function buildWinnerBurst() {
  const tl = gsap.timeline();

  tl.fromTo(
    els.winnerHalo,
    { autoAlpha: 0, scale: 0.6, rotation: -18 },
    { autoAlpha: 1, scale: 1.08, rotation: 0, duration: 0.82, ease: "expo.out" }
  )
    .fromTo(
    els.winnerParticles,
    { autoAlpha: 0, scale: 0.55, rotation: -18 },
    { autoAlpha: 1, scale: 1.18, rotation: 16, duration: 0.72, ease: "power2.out" }
  , "<0.05")
    .call(() => {
      if (typeof confetti === "function") {
        confetti({
          particleCount: scaleConfettiCount(95),
          spread: 65,
          startVelocity: 38,
          origin: { x: 0.5, y: 0.42 },
          colors: ["#00e5ff", "#ffd166", "#ffffff"]
        });
      }
    }, null, "<0.12")
    .to(els.winnerParticles, { autoAlpha: 0, scale: 1.5, duration: 0.55 }, ">-0.2")
    .to(els.winnerHalo, { autoAlpha: 0, scale: 1.36, duration: 0.55 }, "<");

  return tl;
}

function hydrateCard(product) {
  els.mysteryRank.textContent = `#${product.rank}`;
  els.cardRank.textContent = `#${product.rank}`;
  els.cardName.textContent = product.name;
  setProductImage(els.cardImage, els.cardImageFallback, product);
}

function hydrateCenterHero(product) {
  els.heroName.textContent = product.name;
  els.heroBadge.textContent = product.badge;
  setProductImage(els.heroImage, els.heroImageFallback, product);
  gsap.set(els.heroBadge, { autoAlpha: 0, scale: 1.8, rotation: -12 });
}

function hydrateDetailPanel(product) {
  els.detailRank.textContent = `Hạng #${product.rank}`;
  els.detailName.textContent = product.name;
  els.scoreValue.textContent = "0.0";
  els.descriptionText.textContent = "";
  setProductImage(els.detailImage, els.detailImageFallback, product);
  renderCriteria(product.criteria);
  renderList(els.prosList, product.pros);
  renderList(els.consList, product.cons);

  gsap.set([".detail-hero", ".score-card"], { autoAlpha: 0 });
  gsap.set(".criteria-fill", { scaleX: 0, transformOrigin: "left center" });
  gsap.set(".criteria-score", { autoAlpha: 0, x: 12 });
  gsap.set("#prosList li, #consList li", { autoAlpha: 0, y: 10 });
}

function renderCriteria(criteria) {
  els.criteriaList.innerHTML = Object.entries(criteria)
    .map(([label, value]) => {
      const score = clampScore(value);
      return `
        <div class="criteria-item">
          <div class="criteria-label">
            <span>${escapeHtml(label)}</span>
            <strong class="criteria-score">${score.toFixed(1)}</strong>
          </div>
          <div class="criteria-track">
            <span class="criteria-fill" style="width: ${score * 10}%"></span>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderList(list, items) {
  const values = items.length > 0 ? items : ["Chưa có ghi chú"];
  list.innerHTML = values.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
}

function fillRankingSlot(product) {
  const slot = getSlot(product);
  if (!slot) {
    return;
  }

  slot.classList.add("is-filled");
  slot.querySelector(".rank-name").textContent = product.name;
  slot.querySelector(".rank-score").textContent = `Điểm ${product.score.toFixed(1)}`;
  slot.querySelector(".rank-thumb").style.background = `linear-gradient(90deg, var(--accent) ${product.score * 10}%, rgba(255, 255, 255, 0.13) 0)`;
}

function getSlot(product) {
  return state.slots.get(product.rank);
}

function getSlotDelta(product) {
  const slot = getSlot(product);
  if (!slot) {
    return { x: 0, y: 0 };
  }

  const cardRect = els.travelCard.getBoundingClientRect();
  const slotRect = slot.getBoundingClientRect();

  return {
    x: slotRect.left + slotRect.width / 2 - (cardRect.left + cardRect.width / 2),
    y: slotRect.top + slotRect.height / 2 - (cardRect.top + cardRect.height / 2)
  };
}

function animateScore(score) {
  if (state.scoreCounter && typeof state.scoreCounter.reset === "function") {
    state.scoreCounter.reset();
  }

  const CountUpCtor = window.countUp?.CountUp || window.CountUp;

  if (CountUpCtor) {
    state.scoreCounter = new CountUpCtor("scoreValue", score, {
      startVal: 0,
      decimalPlaces: 1,
      duration: 0.9,
      useGrouping: false
    });

    if (!state.scoreCounter.error) {
      state.scoreCounter.start();
      return;
    }
  }

  gsap.fromTo(
    { value: 0 },
    { value: 0 },
    {
      value: score,
      duration: 0.9,
      ease: "power2.out",
      onUpdate() {
        els.scoreValue.textContent = this.targets()[0].value.toFixed(1);
      }
    }
  );
}

function typeDescription(text) {
  const copy = String(text || "");
  const proxy = { count: 0 };

  return gsap.to(proxy, {
    count: copy.length,
    duration: Math.min(2.3, Math.max(1.15, copy.length / 58)),
    ease: "none",
    onUpdate() {
      els.descriptionText.textContent = copy.slice(0, Math.round(proxy.count));
    }
  });
}

function setProductImage(imageEl, fallbackEl, product) {
  const initials = getInitials(product.name);
  fallbackEl.dataset.initials = initials;
  fallbackEl.style.display = "grid";
  imageEl.classList.add("is-hidden-image");
  imageEl.alt = product.name;

  if (!product.image) {
    imageEl.removeAttribute("src");
    return;
  }

  imageEl.onload = () => {
    imageEl.classList.remove("is-hidden-image");
    fallbackEl.style.display = "none";
  };
  imageEl.onerror = () => {
    imageEl.classList.add("is-hidden-image");
    fallbackEl.style.display = "grid";
  };
  imageEl.src = product.image;
}

function getInitials(name) {
  return String(name)
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function updateHud(label) {
  if (!els.hudLabel) {
    return;
  }

  els.hudLabel.textContent = label;
}

function setupRecordingControls() {
  if (!els.startRecordingBtn) {
    return;
  }

  if (!state.recordingConfig.enabled) {
    els.startRecordingBtn.disabled = true;
    els.recordingStatus.textContent = "Đã tắt điều khiển";
    return;
  }

  els.startRecordingBtn.addEventListener("click", startTimelineShow);
}

async function startTimelineShow() {
  try {
    els.startRecordingBtn.disabled = true;
    els.recordingStatus.textContent = "Chuẩn bị chạy";
    hideControlsBeforeRecordingRequest();
    await waitForNextPaint();
    resetMasterTimelineForRecording();
    if (state.recordingConfig.syncTimelineOnRecord) {
      await playRecordCountdown(state.recordingConfig.countdownSeconds);
    }
    startTimelineOnly();
  } catch (error) {
    console.warn("Không thể bắt đầu trình chiếu.", error);
    els.recordingStatus.textContent = "Chưa bắt đầu";
    hideRecordCountdown();
    restoreControlsAfterRecordingRequest();
    els.startRecordingBtn.disabled = false;
  }
}

function resetMasterTimelineForRecording() {
  state.masterTimeline?.kill();
  renderRankingBoard(state.products);
  renderProgressTimeline(state.products);
  resetDetailPanel();
  prepareStaticElements();
  state.masterTimeline = buildMasterTimeline(state.products);
  state.masterTimeline.eventCallback("onComplete", handleTimelineComplete);
  state.masterTimeline.pause(0);
}

function startTimelineOnly() {
  document.body.classList.add("is-recording");
  restoreControlsAfterRecordingRequest();
  els.recordingStatus.textContent = "Đang chạy";
  state.masterTimeline?.play(0);
}

async function playRecordCountdown(seconds = 3) {
  const total = Math.max(1, Math.min(5, Number(seconds) || 3));
  els.recordCountdown.classList.add("is-visible");
  els.recordCountdown.classList.remove("is-starting");
  els.recordCountdown.setAttribute("aria-hidden", "false");

  for (let value = total; value >= 1; value -= 1) {
    els.recordCountdownValue.textContent = String(value);
    await animateCountdownStep();
  }

  els.recordCountdown.classList.add("is-starting");
  els.recordCountdownValue.textContent = "Bắt đầu";
  await animateCountdownStep(0.55);
  els.recordCountdown.classList.remove("is-visible", "is-starting");
  els.recordCountdown.setAttribute("aria-hidden", "true");
}

function hideRecordCountdown() {
  els.recordCountdown.classList.remove("is-visible", "is-starting");
  els.recordCountdown.setAttribute("aria-hidden", "true");
}

function animateCountdownStep(duration = 0.72) {
  if (typeof gsap !== "undefined") {
    return new Promise((resolve) => {
      gsap.fromTo(
        els.recordCountdownValue,
        { autoAlpha: 0, scale: 0.65, filter: "blur(14px)" },
        {
          autoAlpha: 1,
          scale: 1,
          filter: "blur(0px)",
          duration: duration * 0.45,
          ease: "expo.out",
          onComplete: () => {
            gsap.to(els.recordCountdownValue, {
              autoAlpha: 0,
              scale: 1.18,
              filter: "blur(10px)",
              duration: duration * 0.55,
              ease: "power2.in",
              onComplete: resolve
            });
          }
        }
      );
    });
  }

  return new Promise((resolve) => setTimeout(resolve, duration * 1000));
}

function handleTimelineComplete() {
  document.body.classList.remove("is-recording");
  hideRecordCountdown();
  restoreControlsAfterRecordingRequest();
  els.recordingStatus.textContent = "Đã chạy xong";
}

function hideControlsBeforeRecordingRequest() {
  if (state.recordingConfig.hideControlsWhenRecording) {
    document.body.classList.add("is-requesting-recording");
  }
}

function restoreControlsAfterRecordingRequest() {
  document.body.classList.remove("is-requesting-recording");
}

function waitForNextPaint() {
  return new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
}

function getRevealVariant(product, index) {
  if (product.rank === 1) {
    return "championReveal";
  }

  const variants = ["flipScanReveal", "dropAwardReveal", "radarReveal", "splitLightReveal"];
  return variants[index % variants.length];
}

function getRevealFromVars(variant, isWinner) {
  const base = { autoAlpha: 0, filter: "blur(12px)" };
  const variants = {
    championReveal: { ...base, y: -112, scale: 1.3, rotationX: 10 },
    dropAwardReveal: { ...base, y: -220, scale: 1.08, rotationX: 16 },
    radarReveal: { ...base, y: 0, scale: 0.58, rotationZ: -22 },
    splitLightReveal: { ...base, x: -90, y: 0, scale: 0.82, rotationZ: 0 },
    flipScanReveal: { ...base, y: -44, scale: 0.86 }
  };

  return variants[variant] || (isWinner ? variants.championReveal : variants.flipScanReveal);
}

function getRevealToVars(variant, isWinner) {
  const base = { autoAlpha: 1, x: 0, y: 0, rotationX: 0, rotationZ: 0, filter: "blur(0px)", ease: "expo.out" };
  const variants = {
    championReveal: { ...base, scale: 1.24, duration: 0.72 },
    dropAwardReveal: { ...base, scale: 1.04, duration: 0.62, ease: "bounce.out" },
    radarReveal: { ...base, scale: 1.02, duration: 0.7 },
    splitLightReveal: { ...base, scale: 1, duration: 0.58 },
    flipScanReveal: { ...base, scale: 1, duration: 0.52 }
  };

  return variants[variant] || (isWinner ? variants.championReveal : variants.flipScanReveal);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
