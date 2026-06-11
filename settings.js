const STORAGE_KEYS = {
  activeConfig: "rankingEngine.activeConfig",
  collections: "rankingEngine.collections",
  previewConfig: "rankingEngine.previewConfig"
};

const PREVIEW_FRAME_SIZE = {
  width: 1920,
  height: 1080
};

const DEFAULT_THEME = {
  headline: "TOP 5 SẢN PHẨM ĐÁNG MUA",
  category: "Sản phẩm",
  year: new Date().getFullYear(),
  themePreset: "dark-tech",
  layoutPreset: "classic-stage",
  backgroundEffect: "stage-halo",
  backgroundIntensity: "medium",
  accentColor: "#00e5ff",
  awardColor: "#ffd166",
  backgroundColor: "#0f1115",
  radiusLarge: 24,
  radiusMedium: 16,
  radiusSmall: 10,
  pagePadding: 24,
  panelGap: 18
};

const DEFAULT_RECORDING = {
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

const DEFAULT_OPTION_SETS = {
  criteriaTemplates: [
    { label: "Thiết kế", defaultScore: 8.5 },
    { label: "Hiệu năng", defaultScore: 8.5 },
    { label: "Giá trị", defaultScore: 8.5 },
    { label: "Trải nghiệm", defaultScore: 8.5 }
  ],
  themePresets: [
    { value: "dark-tech", label: "Dark Tech" },
    { value: "luxury-gold", label: "Luxury Gold" },
    { value: "cyber-blue", label: "Cyber Blue" },
    { value: "minimal-apple", label: "Minimal Apple" }
  ],
  backgroundEffects: [
    { value: "stage-halo", label: "Hào quang sân khấu" },
    { value: "tech-grid", label: "Lưới công nghệ" },
    { value: "neon-waves", label: "Sóng neon" },
    { value: "star-field", label: "Không gian sao" },
    { value: "data-rain", label: "Mưa dữ liệu" },
    { value: "minimal", label: "Tối giản" }
  ]
};

const state = {
  collections: [],
  currentId: "",
  pendingAiJsonCollection: null,
  previewDebounceId: null,
  isPreviewPopupOpen: false
};

const els = {
  collectionSelect: document.getElementById("collectionSelect"),
  newCollectionBtn: document.getElementById("newCollectionBtn"),
  deleteCollectionBtn: document.getElementById("deleteCollectionBtn"),
  collectionNameInput: document.getElementById("collectionNameInput"),
  headlineInput: document.getElementById("headlineInput"),
  categoryInput: document.getElementById("categoryInput"),
  yearInput: document.getElementById("yearInput"),
  themePresetInput: document.getElementById("themePresetInput"),
  layoutPresetInput: document.getElementById("layoutPresetInput"),
  backgroundEffectInput: document.getElementById("backgroundEffectInput"),
  backgroundIntensityInput: document.getElementById("backgroundIntensityInput"),
  accentColorInput: document.getElementById("accentColorInput"),
  awardColorInput: document.getElementById("awardColorInput"),
  backgroundColorInput: document.getElementById("backgroundColorInput"),
  radiusLargeInput: document.getElementById("radiusLargeInput"),
  radiusMediumInput: document.getElementById("radiusMediumInput"),
  radiusSmallInput: document.getElementById("radiusSmallInput"),
  pagePaddingInput: document.getElementById("pagePaddingInput"),
  panelGapInput: document.getElementById("panelGapInput"),
  recordingEnabledInput: document.getElementById("recordingEnabledInput"),
  recordingModeInput: document.getElementById("recordingModeInput"),
  targetFpsInput: document.getElementById("targetFpsInput"),
  effectQualityInput: document.getElementById("effectQualityInput"),
  confettiLevelInput: document.getElementById("confettiLevelInput"),
  preloadImagesInput: document.getElementById("preloadImagesInput"),
  hideControlsWhenRecordingInput: document.getElementById("hideControlsWhenRecordingInput"),
  syncTimelineOnRecordInput: document.getElementById("syncTimelineOnRecordInput"),
  countdownSecondsInput: document.getElementById("countdownSecondsInput"),
  autoStopOnCompleteInput: document.getElementById("autoStopOnCompleteInput"),
  exportJsonBtn: document.getElementById("exportJsonBtn"),
  importJsonInput: document.getElementById("importJsonInput"),
  aiJsonInput: document.getElementById("aiJsonInput"),
  previewAiJsonBtn: document.getElementById("previewAiJsonBtn"),
  clearAiJsonBtn: document.getElementById("clearAiJsonBtn"),
  importAiJsonBtn: document.getElementById("importAiJsonBtn"),
  aiJsonValidation: document.getElementById("aiJsonValidation"),
  aiJsonPreview: document.getElementById("aiJsonPreview"),
  applyConfigBtn: document.getElementById("applyConfigBtn"),
  statusText: document.getElementById("statusText"),
  productForm: document.getElementById("productForm"),
  editorTitle: document.getElementById("editorTitle"),
  editingIndexInput: document.getElementById("editingIndexInput"),
  rankInput: document.getElementById("rankInput"),
  scoreInput: document.getElementById("scoreInput"),
  nameInput: document.getElementById("nameInput"),
  imageInput: document.getElementById("imageInput"),
  imageFileInput: document.getElementById("imageFileInput"),
  clearImageBtn: document.getElementById("clearImageBtn"),
  imagePreviewWrap: document.getElementById("imagePreviewWrap"),
  imagePreview: document.getElementById("imagePreview"),
  imagePreviewText: document.getElementById("imagePreviewText"),
  badgeInput: document.getElementById("badgeInput"),
  criteriaEditorList: document.getElementById("criteriaEditorList"),
  addCriteriaBtn: document.getElementById("addCriteriaBtn"),
  prosEditorList: document.getElementById("prosEditorList"),
  addProsBtn: document.getElementById("addProsBtn"),
  consEditorList: document.getElementById("consEditorList"),
  addConsBtn: document.getElementById("addConsBtn"),
  criteriaTemplateList: document.getElementById("criteriaTemplateList"),
  addCriteriaTemplateBtn: document.getElementById("addCriteriaTemplateBtn"),
  descriptionInput: document.getElementById("descriptionInput"),
  clearFormBtn: document.getElementById("clearFormBtn"),
  productCountText: document.getElementById("productCountText"),
  settingsProductList: document.getElementById("settingsProductList"),
  previewPopup: document.getElementById("previewPopup"),
  togglePreviewBtn: document.getElementById("togglePreviewBtn"),
  closePreviewBtn: document.getElementById("closePreviewBtn"),
  refreshPreviewBtn: document.getElementById("refreshPreviewBtn"),
  videoPreviewFrame: document.getElementById("videoPreviewFrame")
};

window.addEventListener("DOMContentLoaded", init);

function init() {
  state.collections = loadCollections();
  state.currentId = getInitialCollectionId();

  bindEvents();
  renderAll();
  setStatus("Đã tải màn hình cài đặt.");
}

function bindEvents() {
  els.collectionSelect.addEventListener("change", () => {
    saveCurrentCollectionMeta();
    state.currentId = els.collectionSelect.value;
    renderAll();
  });

  els.newCollectionBtn.addEventListener("click", createCollection);
  els.deleteCollectionBtn.addEventListener("click", deleteCollection);
  els.applyConfigBtn.addEventListener("click", applyCurrentConfig);
  els.exportJsonBtn.addEventListener("click", exportCurrentProducts);
  els.importJsonInput.addEventListener("change", importProductsFromFile);
  els.previewAiJsonBtn.addEventListener("click", previewAiJsonImport);
  els.clearAiJsonBtn.addEventListener("click", clearAiJsonImport);
  els.importAiJsonBtn.addEventListener("click", importPreviewedAiJson);
  els.aiJsonInput.addEventListener("input", resetAiJsonPreview);
  els.togglePreviewBtn.addEventListener("click", togglePreviewPopup);
  els.closePreviewBtn.addEventListener("click", closePreviewPopup);
  els.refreshPreviewBtn.addEventListener("click", () => syncPreviewConfig({ reload: true }));
  window.addEventListener("resize", resizePreviewFrame);
  els.clearFormBtn.addEventListener("click", clearProductForm);
  els.productForm.addEventListener("submit", saveProductFromForm);
  els.imageInput.addEventListener("input", () => {
    els.imageFileInput.value = "";
    updateImagePreview(els.imageInput.value.trim());
  });
  els.imageFileInput.addEventListener("change", handleImageFileSelection);
  els.clearImageBtn.addEventListener("click", clearProductImage);
  els.addCriteriaBtn.addEventListener("click", () => addCriteriaRow("", Number(els.scoreInput.value) || 8.5));
  els.addProsBtn.addEventListener("click", () => addTextRow(els.prosEditorList, ""));
  els.addConsBtn.addEventListener("click", () => addTextRow(els.consEditorList, ""));
  els.addCriteriaTemplateBtn.addEventListener("click", () => {
    addCriteriaTemplateRow("", Number(els.scoreInput.value) || 8.5);
    saveCurrentCollectionMeta();
    syncPreviewConfig();
  });
  els.themePresetInput.addEventListener("change", () => {
    const preset = getThemePreset(els.themePresetInput.value);
    els.accentColorInput.value = preset.accentColor;
    els.awardColorInput.value = preset.awardColor;
    els.backgroundColorInput.value = preset.backgroundColor;
    saveCurrentCollectionMeta();
    syncPreviewConfig();
  });

  [
    els.collectionNameInput,
    els.headlineInput,
    els.categoryInput,
    els.yearInput,
    els.themePresetInput,
    els.layoutPresetInput,
    els.backgroundEffectInput,
    els.backgroundIntensityInput,
    els.accentColorInput,
    els.awardColorInput,
    els.backgroundColorInput,
    els.radiusLargeInput,
    els.radiusMediumInput,
    els.radiusSmallInput,
    els.pagePaddingInput,
    els.panelGapInput,
    els.recordingEnabledInput,
    els.recordingModeInput,
    els.targetFpsInput,
    els.effectQualityInput,
    els.confettiLevelInput,
    els.preloadImagesInput,
    els.hideControlsWhenRecordingInput,
    els.syncTimelineOnRecordInput,
    els.countdownSecondsInput,
    els.autoStopOnCompleteInput
  ].forEach((input) => {
    input.addEventListener("input", () => {
      saveCurrentCollectionMeta();
      applyThemePreview(getCurrentCollection()?.theme);
      renderCollectionOptions();
      syncPreviewConfig();
    });
  });
}

function loadCollections() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.collections);
    const parsed = raw ? JSON.parse(raw) : null;
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.map(normalizeCollection);
    }
  } catch (error) {
    console.warn("Không thể đọc danh sách bộ sản phẩm.", error);
  }

  return [createDefaultCollection()];
}

function getInitialCollectionId() {
  try {
    const active = JSON.parse(localStorage.getItem(STORAGE_KEYS.activeConfig) || "null");
    if (active?.id && state.collections.some((collection) => collection.id === active.id)) {
      return active.id;
    }
  } catch {
    return state.collections[0].id;
  }

  return state.collections[0].id;
}

function createDefaultCollection() {
  return normalizeCollection({
    id: createId(),
    name: "Sản phẩm demo",
    theme: DEFAULT_THEME,
    recording: DEFAULT_RECORDING,
    optionSets: DEFAULT_OPTION_SETS,
    products: getDefaultProducts()
  });
}

function normalizeCollection(collection) {
  const optionSets = normalizeOptionSets(collection.optionSets);
  const theme = {
    ...DEFAULT_THEME,
    ...(collection.theme || {})
  };
  theme.layoutPreset = normalizeLayoutPreset(theme.layoutPreset);

  return {
    id: collection.id || createId(),
    name: collection.name || "Bộ sản phẩm mới",
    theme,
    recording: normalizeRecording(collection.recording),
    optionSets,
    products: normalizeProducts(collection.products, optionSets)
  };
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
  return allowedLayouts.includes(layoutPreset) ? layoutPreset : DEFAULT_THEME.layoutPreset;
}

function normalizeOptionSets(optionSets = {}) {
  const source = optionSets && typeof optionSets === "object" ? optionSets : {};

  return {
    criteriaTemplates: normalizeCriteriaTemplates(source.criteriaTemplates),
    themePresets: Array.isArray(source.themePresets) && source.themePresets.length > 0
      ? source.themePresets
      : DEFAULT_OPTION_SETS.themePresets,
    backgroundEffects: Array.isArray(source.backgroundEffects) && source.backgroundEffects.length > 0
      ? source.backgroundEffects
      : DEFAULT_OPTION_SETS.backgroundEffects
  };
}

function normalizeCriteriaTemplates(templates) {
  const source = Array.isArray(templates) && templates.length > 0
    ? templates
    : DEFAULT_OPTION_SETS.criteriaTemplates;

  return source
    .map((template) => ({
      label: String(template.label || "").trim(),
      defaultScore: clampScore(template.defaultScore ?? 8.5)
    }))
    .filter((template) => template.label);
}

function normalizeRecording(recording = {}) {
  return {
    ...DEFAULT_RECORDING,
    ...(recording || {}),
    targetFps: Number(recording?.targetFps) === 30 ? 30 : 60,
    countdownSeconds: Number(recording?.countdownSeconds) === 5 ? 5 : 3,
    effectQuality: ["low", "medium", "high"].includes(recording?.effectQuality) ? recording.effectQuality : DEFAULT_RECORDING.effectQuality,
    confettiLevel: ["low", "medium", "high"].includes(recording?.confettiLevel) ? recording.confettiLevel : DEFAULT_RECORDING.confettiLevel
  };
}

function applyThemePreview(theme = DEFAULT_THEME) {
  const root = document.documentElement;
  root.style.setProperty("--accent", theme.accentColor || DEFAULT_THEME.accentColor);
  root.style.setProperty("--gold", theme.awardColor || DEFAULT_THEME.awardColor);
  root.style.setProperty("--bg", theme.backgroundColor || DEFAULT_THEME.backgroundColor);
  root.style.setProperty("--radius-lg", `${clampNumber(theme.radiusLarge, 0, 48, DEFAULT_THEME.radiusLarge)}px`);
  root.style.setProperty("--radius-md", `${clampNumber(theme.radiusMedium, 0, 36, DEFAULT_THEME.radiusMedium)}px`);
  root.style.setProperty("--radius-sm", `${clampNumber(theme.radiusSmall, 0, 24, DEFAULT_THEME.radiusSmall)}px`);
  root.style.setProperty("--page-padding", `${clampNumber(theme.pagePadding, 12, 64, DEFAULT_THEME.pagePadding)}px`);
  root.style.setProperty("--panel-gap", `${clampNumber(theme.panelGap, 8, 48, DEFAULT_THEME.panelGap)}px`);
}

function clampNumber(value, min, max, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) {
    return fallback;
  }

  return Math.max(min, Math.min(max, number));
}

function normalizeProducts(products, optionSets = DEFAULT_OPTION_SETS) {
  if (!Array.isArray(products)) {
    return [];
  }

  return products
    .map((product, index) => {
      const rank = Number.isFinite(Number(product.rank)) ? Number(product.rank) : index + 1;
      const score = Number.isFinite(Number(product.score)) ? Number(product.score) : 8;

      return {
        rank,
        name: product.name || `Sản phẩm ${index + 1}`,
        score,
        badge: product.badge || getDefaultBadge(rank),
        criteria: normalizeCriteria(product.criteria, score, optionSets.criteriaTemplates),
        image: product.image || "",
        pros: Array.isArray(product.pros) ? product.pros : splitLines(product.pros),
        cons: Array.isArray(product.cons) ? product.cons : splitLines(product.cons),
        description: product.description || "Chưa có mô tả chi tiết."
      };
    })
    .sort((a, b) => a.rank - b.rank);
}

function renderAll() {
  renderCollectionOptions();
  renderCollectionForm();
  renderProductList();
  clearProductForm();
  syncPreviewConfig();
}

function renderCollectionOptions() {
  els.collectionSelect.innerHTML = state.collections
    .map((collection) => `<option value="${collection.id}">${escapeHtml(collection.name)}</option>`)
    .join("");
  els.collectionSelect.value = state.currentId;
}

function renderCollectionForm() {
  const collection = getCurrentCollection();
  if (!collection) {
    return;
  }

  els.collectionNameInput.value = collection.name;
  els.headlineInput.value = collection.theme.headline;
  els.categoryInput.value = collection.theme.category;
  els.yearInput.value = collection.theme.year;
  els.themePresetInput.value = collection.theme.themePreset;
  els.layoutPresetInput.value = collection.theme.layoutPreset;
  els.backgroundEffectInput.value = collection.theme.backgroundEffect;
  els.backgroundIntensityInput.value = collection.theme.backgroundIntensity;
  els.accentColorInput.value = collection.theme.accentColor;
  els.awardColorInput.value = collection.theme.awardColor;
  els.backgroundColorInput.value = collection.theme.backgroundColor;
  els.radiusLargeInput.value = collection.theme.radiusLarge;
  els.radiusMediumInput.value = collection.theme.radiusMedium;
  els.radiusSmallInput.value = collection.theme.radiusSmall;
  els.pagePaddingInput.value = collection.theme.pagePadding;
  els.panelGapInput.value = collection.theme.panelGap;
  applyThemePreview(collection.theme);

  els.recordingEnabledInput.checked = collection.recording.enabled;
  els.recordingModeInput.checked = collection.recording.recordingMode;
  els.targetFpsInput.value = String(collection.recording.targetFps);
  els.effectQualityInput.value = collection.recording.effectQuality;
  els.confettiLevelInput.value = collection.recording.confettiLevel;
  els.preloadImagesInput.checked = collection.recording.preloadImages;
  els.hideControlsWhenRecordingInput.checked = collection.recording.hideControlsWhenRecording;
  els.syncTimelineOnRecordInput.checked = collection.recording.syncTimelineOnRecord;
  els.countdownSecondsInput.value = String(collection.recording.countdownSeconds);
  els.autoStopOnCompleteInput.checked = collection.recording.autoStopOnComplete;
  renderCriteriaTemplateEditor(collection.optionSets.criteriaTemplates);
}

function renderProductList() {
  const collection = getCurrentCollection();
  const products = collection?.products || [];
  els.productCountText.textContent = `${products.length} sản phẩm`;

  if (products.length === 0) {
    els.settingsProductList.innerHTML = '<p class="empty-state">Chưa có sản phẩm nào. Hãy thêm sản phẩm đầu tiên để chạy demo.</p>';
    return;
  }

  els.settingsProductList.innerHTML = products
    .map(
      (product, index) => `
        <article class="settings-product-card">
          <div>
            <span class="settings-rank">#${product.rank}</span>
            <h3>${escapeHtml(product.name)}</h3>
            <p>${escapeHtml(product.badge)} · Điểm ${product.score.toFixed(1)} · ${product.pros.length} ưu điểm · ${product.cons.length} nhược điểm</p>
          </div>
          <div class="card-actions">
            <button type="button" data-action="edit" data-index="${index}">Sửa</button>
            <button type="button" data-action="delete" data-index="${index}">Xóa</button>
          </div>
        </article>
      `
    )
    .join("");

  els.settingsProductList.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", handleProductAction);
  });
}

function saveCurrentCollectionMeta() {
  const collection = getCurrentCollection();
  if (!collection) {
    return;
  }

  collection.name = els.collectionNameInput.value.trim() || "Bộ sản phẩm mới";
  collection.theme = {
    headline: els.headlineInput.value.trim() || DEFAULT_THEME.headline,
    category: els.categoryInput.value.trim() || DEFAULT_THEME.category,
    year: Number(els.yearInput.value) || DEFAULT_THEME.year,
    themePreset: els.themePresetInput.value || DEFAULT_THEME.themePreset,
    layoutPreset: normalizeLayoutPreset(els.layoutPresetInput.value),
    backgroundEffect: els.backgroundEffectInput.value || DEFAULT_THEME.backgroundEffect,
    backgroundIntensity: els.backgroundIntensityInput.value || DEFAULT_THEME.backgroundIntensity,
    accentColor: els.accentColorInput.value || DEFAULT_THEME.accentColor,
    awardColor: els.awardColorInput.value || DEFAULT_THEME.awardColor,
    backgroundColor: els.backgroundColorInput.value || DEFAULT_THEME.backgroundColor,
    radiusLarge: clampNumber(els.radiusLargeInput.value, 0, 48, DEFAULT_THEME.radiusLarge),
    radiusMedium: clampNumber(els.radiusMediumInput.value, 0, 36, DEFAULT_THEME.radiusMedium),
    radiusSmall: clampNumber(els.radiusSmallInput.value, 0, 24, DEFAULT_THEME.radiusSmall),
    pagePadding: clampNumber(els.pagePaddingInput.value, 12, 64, DEFAULT_THEME.pagePadding),
    panelGap: clampNumber(els.panelGapInput.value, 8, 48, DEFAULT_THEME.panelGap)
  };
  collection.recording = normalizeRecording({
    enabled: els.recordingEnabledInput.checked,
    recordingMode: els.recordingModeInput.checked,
    targetFps: Number(els.targetFpsInput.value),
    effectQuality: els.effectQualityInput.value,
    confettiLevel: els.confettiLevelInput.value,
    preloadImages: els.preloadImagesInput.checked,
    hideControlsWhenRecording: els.hideControlsWhenRecordingInput.checked,
    syncTimelineOnRecord: els.syncTimelineOnRecordInput.checked,
    countdownSeconds: Number(els.countdownSecondsInput.value),
    autoStopOnComplete: els.autoStopOnCompleteInput.checked
  });
  collection.optionSets = {
    ...collection.optionSets,
    criteriaTemplates: normalizeCriteriaTemplates(getCriteriaTemplatesFromForm())
  };
  persistCollections();
}

function createCollection() {
  saveCurrentCollectionMeta();

  const collection = normalizeCollection({
    id: createId(),
    name: `Bộ sản phẩm ${state.collections.length + 1}`,
    theme: DEFAULT_THEME,
    recording: DEFAULT_RECORDING,
    optionSets: DEFAULT_OPTION_SETS,
    products: []
  });

  state.collections.push(collection);
  state.currentId = collection.id;
  persistCollections();
  renderAll();
  setStatus("Đã tạo bộ sản phẩm mới.");
}

function deleteCollection() {
  if (state.collections.length <= 1) {
    setStatus("Cần giữ lại ít nhất một bộ sản phẩm.");
    return;
  }

  state.collections = state.collections.filter((collection) => collection.id !== state.currentId);
  state.currentId = state.collections[0].id;
  persistCollections();
  renderAll();
  setStatus("Đã xóa bộ sản phẩm.");
}

function saveProductFromForm(event) {
  event.preventDefault();
  const collection = getCurrentCollection();
  if (!collection) {
    return;
  }

  const product = {
    rank: Number(els.rankInput.value),
    name: els.nameInput.value.trim(),
    score: Number(els.scoreInput.value),
    badge: els.badgeInput.value.trim(),
    criteria: getCriteriaFromForm(),
    image: els.imageInput.value.trim(),
    pros: getTextRows(els.prosEditorList),
    cons: getTextRows(els.consEditorList),
    description: els.descriptionInput.value.trim()
  };

  const editingIndex = els.editingIndexInput.value === "" ? -1 : Number(els.editingIndexInput.value);
  if (editingIndex >= 0) {
    collection.products[editingIndex] = product;
  } else {
    collection.products.push(product);
  }

  collection.products = normalizeProducts(collection.products, collection.optionSets);
  persistCollections();
  renderProductList();
  clearProductForm();
  syncPreviewConfig({ reload: true });
  setStatus("Đã lưu sản phẩm.");
}

function handleProductAction(event) {
  const index = Number(event.currentTarget.dataset.index);
  const action = event.currentTarget.dataset.action;
  const collection = getCurrentCollection();
  const product = collection.products[index];

  if (!product) {
    return;
  }

  if (action === "delete") {
    collection.products.splice(index, 1);
    persistCollections();
    renderProductList();
    clearProductForm();
    syncPreviewConfig({ reload: true });
    setStatus("Đã xóa sản phẩm.");
    return;
  }

  els.editorTitle.textContent = `Sửa ${product.name}`;
  els.editingIndexInput.value = String(index);
  els.rankInput.value = product.rank;
  els.scoreInput.value = product.score;
  els.nameInput.value = product.name;
  els.imageInput.value = product.image;
  els.imageFileInput.value = "";
  updateImagePreview(product.image);
  els.badgeInput.value = product.badge;
  renderCriteriaEditor(product.criteria);
  renderTextRows(els.prosEditorList, product.pros);
  renderTextRows(els.consEditorList, product.cons);
  els.descriptionInput.value = product.description;
}

function clearProductForm() {
  els.editorTitle.textContent = "Thêm sản phẩm";
  els.editingIndexInput.value = "";
  els.rankInput.value = String((getCurrentCollection()?.products.length || 0) + 1);
  els.scoreInput.value = "8.5";
  els.nameInput.value = "";
  els.imageInput.value = "";
  els.imageFileInput.value = "";
  updateImagePreview("");
  els.badgeInput.value = "";
  renderCriteriaEditor(getCriteriaFromTemplates(getCurrentCollection()?.optionSets.criteriaTemplates, 8.5));
  renderTextRows(els.prosEditorList, []);
  renderTextRows(els.consEditorList, []);
  els.descriptionInput.value = "";
}

function handleImageFileSelection(event) {
  const file = event.target.files?.[0];
  if (!file) {
    return;
  }

  if (!file.type.startsWith("image/")) {
    event.target.value = "";
    setStatus("File được chọn không phải là ảnh.");
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    const dataUrl = String(reader.result || "");
    els.imageInput.value = dataUrl;
    updateImagePreview(dataUrl, file.name);

    if (file.size > 2 * 1024 * 1024) {
      setStatus("Ảnh đã được chọn. Lưu ý: file lớn hơn 2MB có thể làm JSON nặng hơn.");
    } else {
      setStatus(`Đã chọn ảnh ${file.name}.`);
    }
  };
  reader.onerror = () => {
    event.target.value = "";
    setStatus("Không thể đọc file ảnh đã chọn.");
  };
  reader.readAsDataURL(file);
}

function clearProductImage() {
  els.imageInput.value = "";
  els.imageFileInput.value = "";
  updateImagePreview("");
}

function updateImagePreview(src, label = "") {
  const imageSrc = String(src || "").trim();
  if (!imageSrc) {
    els.imagePreviewWrap.hidden = true;
    els.imagePreview.removeAttribute("src");
    els.imagePreviewText.textContent = "Chưa có ảnh";
    return;
  }

  els.imagePreviewWrap.hidden = false;
  els.imagePreviewText.textContent = label || (imageSrc.startsWith("data:image/") ? "Ảnh local đã sẵn sàng" : "Ảnh từ URL");
  els.imagePreview.onload = () => {
    els.imagePreviewWrap.classList.remove("is-preview-error");
  };
  els.imagePreview.onerror = () => {
    els.imagePreviewWrap.classList.add("is-preview-error");
    els.imagePreviewText.textContent = "Không thể tải ảnh preview";
  };
  els.imagePreview.src = imageSrc;
}

function applyCurrentConfig() {
  saveCurrentCollectionMeta();
  const collection = getCurrentCollection();
  if (!collection) {
    return;
  }

  const config = {
    id: collection.id,
    name: collection.name,
    theme: collection.theme,
    recording: collection.recording,
    optionSets: collection.optionSets,
    products: normalizeProducts(collection.products, collection.optionSets)
  };

  localStorage.setItem(STORAGE_KEYS.activeConfig, JSON.stringify(config));
  persistCollections();
  setStatus(`Đã áp dụng "${collection.name}" cho màn video.`);
}

function buildCurrentPreviewConfig() {
  const collection = getCurrentCollection();
  if (!collection) {
    return null;
  }

  return {
    id: collection.id,
    name: collection.name,
    theme: collection.theme,
    recording: {
      ...collection.recording,
      enabled: false,
      recordingMode: true,
      effectQuality: "low",
      confettiLevel: "low",
      preloadImages: false,
      hideControlsWhenRecording: true,
      syncTimelineOnRecord: false
    },
    optionSets: collection.optionSets,
    products: normalizeProducts(collection.products, collection.optionSets)
  };
}

function syncPreviewConfig({ reload = false } = {}) {
  const previewConfig = buildCurrentPreviewConfig();
  if (!previewConfig) {
    return;
  }

  localStorage.setItem(STORAGE_KEYS.previewConfig, JSON.stringify(previewConfig));

  if (reload) {
    if (state.isPreviewPopupOpen) {
      refreshPreviewFrame();
    }
    return;
  }

  if (!state.isPreviewPopupOpen) {
    return;
  }

  clearTimeout(state.previewDebounceId);
  state.previewDebounceId = window.setTimeout(refreshPreviewFrame, 350);
}

function refreshPreviewFrame() {
  if (!els.videoPreviewFrame) {
    return;
  }

  const previewUrl = `index.html?preview=1&t=${Date.now()}`;
  els.videoPreviewFrame.src = previewUrl;
  resizePreviewFrame();
}

function resizePreviewFrame() {
  const wrap = els.videoPreviewFrame?.parentElement;
  if (!wrap || !els.videoPreviewFrame) {
    return;
  }

  const scale = wrap.clientWidth / PREVIEW_FRAME_SIZE.width;
  els.videoPreviewFrame.style.setProperty("--preview-frame-scale", String(scale));
}

function togglePreviewPopup() {
  setPreviewPopupState(!state.isPreviewPopupOpen);
}

function openPreviewPopup() {
  setPreviewPopupState(true);
}

function closePreviewPopup() {
  setPreviewPopupState(false);
}

function setPreviewPopupState(isOpen) {
  state.isPreviewPopupOpen = Boolean(isOpen);
  els.previewPopup.hidden = !state.isPreviewPopupOpen;
  els.previewPopup.classList.toggle("is-open", state.isPreviewPopupOpen);
  els.togglePreviewBtn.textContent = state.isPreviewPopupOpen ? "Ẩn preview" : "Hiện preview";

  if (state.isPreviewPopupOpen) {
    resizePreviewFrame();
    syncPreviewConfig({ reload: true });
  } else {
    clearTimeout(state.previewDebounceId);
  }
}

async function exportCurrentProducts() {
  saveCurrentCollectionMeta();
  const collection = getCurrentCollection();
  const products = normalizeProducts(collection.products, collection.optionSets);
  const fileName = `products-${slugify(collection.name)}.json`;
  const content = JSON.stringify(
    {
      name: collection.name,
      theme: collection.theme,
      recording: collection.recording,
      optionSets: collection.optionSets,
      products
    },
    null,
    2
  );

  if (window.showSaveFilePicker) {
    try {
      const handle = await window.showSaveFilePicker({
        suggestedName: fileName,
        types: [
          {
            description: "JSON",
            accept: { "application/json": [".json"] }
          }
        ]
      });
      const writable = await handle.createWritable();
      await writable.write(content);
      await writable.close();
      setStatus(`Đã lưu file ${fileName}.`);
      return;
    } catch (error) {
      if (error.name !== "AbortError") {
        console.warn("Không thể dùng Save As, chuyển sang tải file.", error);
      } else {
        return;
      }
    }
  }

  const blob = new Blob([content], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
  setStatus(`Đã xuất file ${fileName}.`);
}

function importProductsFromFile(event) {
  const file = event.target.files?.[0];
  if (!file) {
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result || ""));
      const products = Array.isArray(parsed) ? parsed : parsed.products;
      const importedOptionSets = normalizeOptionSets(parsed.optionSets);
      const importedProducts = normalizeProducts(products, importedOptionSets);
      if (importedProducts.length === 0) {
        setStatus("File JSON không có sản phẩm hợp lệ.");
        return;
      }

      saveCurrentCollectionMeta();
      const collection = normalizeCollection({
        id: createId(),
        name: parsed.name || file.name.replace(/\.json$/i, ""),
        theme: parsed.theme || DEFAULT_THEME,
        recording: parsed.recording || DEFAULT_RECORDING,
        optionSets: importedOptionSets,
        products: importedProducts
      });
      state.collections.push(collection);
      state.currentId = collection.id;
      persistCollections();
      renderAll();
      setStatus(`Đã nhập ${importedProducts.length} sản phẩm.`);
    } catch (error) {
      console.error(error);
      setStatus("Không thể đọc file JSON.");
    } finally {
      event.target.value = "";
    }
  };
  reader.readAsText(file);
}

function previewAiJsonImport() {
  const result = parseAiJsonInput();
  renderAiJsonPreview(result);
  state.pendingAiJsonCollection = result.isValid ? result.collection : null;
}

function parseAiJsonInput() {
  const rawInput = els.aiJsonInput.value.trim();
  if (!rawInput) {
    return {
      isValid: false,
      errors: ["Vui lòng dán JSON do AI tạo trước khi kiểm tra."],
      warnings: [],
      collection: null
    };
  }

  try {
    return validateImportedConfig(JSON.parse(rawInput));
  } catch (error) {
    return {
      isValid: false,
      errors: [`JSON chưa hợp lệ: ${error.message}`],
      warnings: [],
      collection: null
    };
  }
}

function validateImportedConfig(parsed) {
  const errors = [];
  const warnings = [];
  const isArrayInput = Array.isArray(parsed);
  const source = isArrayInput ? { products: parsed } : parsed;

  if (!source || typeof source !== "object") {
    return {
      isValid: false,
      errors: ["JSON phải là array sản phẩm hoặc object có field products."],
      warnings,
      collection: null
    };
  }

  if (!Array.isArray(source.products)) {
    errors.push("Thiếu field products dạng array.");
  } else if (source.products.length === 0) {
    errors.push("Field products cần có ít nhất 1 sản phẩm.");
  } else {
    validateImportedProducts(source.products, errors, warnings);
  }

  if (!isArrayInput && !source.optionSets) {
    warnings.push("Thiếu optionSets, app sẽ dùng mẫu tiêu chí mặc định.");
  }

  if (errors.length > 0) {
    return { isValid: false, errors, warnings, collection: null };
  }

  const collection = buildImportedCollection(source);
  const normalizedRanks = collection.products.map((product) => product.rank);
  if (new Set(normalizedRanks).size !== normalizedRanks.length) {
    errors.push("Thứ hạng bị trùng sau khi normalize.");
  }

  if (collection.products.length === 0) {
    errors.push("Không có sản phẩm hợp lệ sau khi normalize.");
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    collection: errors.length === 0 ? collection : null
  };
}

function validateImportedProducts(products, errors, warnings) {
  const ranks = new Set();
  let missingImages = 0;
  let missingBadges = 0;
  let missingDescriptions = 0;

  products.forEach((product, index) => {
    const prefix = `Sản phẩm #${index + 1}`;

    if (!product || typeof product !== "object" || Array.isArray(product)) {
      errors.push(`${prefix}: phải là object.`);
      return;
    }

    const rank = Number(product.rank);
    if (!Number.isFinite(rank) || rank < 1) {
      errors.push(`${prefix}: rank phải là số lớn hơn hoặc bằng 1.`);
    } else if (ranks.has(rank)) {
      errors.push(`${prefix}: rank ${rank} bị trùng.`);
    } else {
      ranks.add(rank);
    }

    const score = Number(product.score);
    if (!Number.isFinite(score) || score < 0 || score > 10) {
      errors.push(`${prefix}: score phải nằm trong khoảng 0-10.`);
    }

    if (!String(product.name || "").trim()) {
      errors.push(`${prefix}: name không được rỗng.`);
    }

    if (product.pros !== undefined && !Array.isArray(product.pros) && typeof product.pros !== "string") {
      errors.push(`${prefix}: pros phải là array hoặc string nhiều dòng.`);
    }

    if (product.cons !== undefined && !Array.isArray(product.cons) && typeof product.cons !== "string") {
      errors.push(`${prefix}: cons phải là array hoặc string nhiều dòng.`);
    }

    if (product.criteria !== undefined) {
      if (!product.criteria || typeof product.criteria !== "object" || Array.isArray(product.criteria)) {
        errors.push(`${prefix}: criteria phải là object key/value.`);
      } else {
        Object.entries(product.criteria).forEach(([label, value]) => {
          if (!String(label).trim() || !Number.isFinite(Number(value))) {
            errors.push(`${prefix}: criteria "${label}" phải có điểm dạng số.`);
          }
        });
      }
    }

    if (!String(product.image || "").trim()) {
      missingImages += 1;
    }
    if (!String(product.badge || "").trim()) {
      missingBadges += 1;
    }
    if (!String(product.description || "").trim()) {
      missingDescriptions += 1;
    }
  });

  if (missingImages > 0) {
    warnings.push(`${missingImages} sản phẩm chưa có ảnh, bạn có thể chọn ảnh local sau khi import.`);
  }
  if (missingBadges > 0) {
    warnings.push(`${missingBadges} sản phẩm thiếu badge, app sẽ dùng danh hiệu fallback.`);
  }
  if (missingDescriptions > 0) {
    warnings.push(`${missingDescriptions} sản phẩm thiếu mô tả, app sẽ dùng mô tả fallback.`);
  }
}

function buildImportedCollection(source) {
  const optionSets = normalizeOptionSets(source.optionSets);
  const importedProducts = normalizeProducts(source.products, optionSets);

  return normalizeCollection({
    id: createId(),
    name: source.name || `AI JSON ${new Date().toLocaleString("vi-VN")}`,
    theme: source.theme || DEFAULT_THEME,
    recording: source.recording || DEFAULT_RECORDING,
    optionSets,
    products: importedProducts
  });
}

function renderAiJsonPreview(result) {
  els.importAiJsonBtn.disabled = !result.isValid;
  els.aiJsonValidation.innerHTML = [
    ...result.errors.map((message) => `<p class="validation-error">${escapeHtml(message)}</p>`),
    ...result.warnings.map((message) => `<p class="validation-warning">${escapeHtml(message)}</p>`)
  ].join("");

  if (!result.isValid || !result.collection) {
    els.aiJsonPreview.hidden = true;
    els.aiJsonPreview.innerHTML = "";
    return;
  }

  const products = result.collection.products;
  els.aiJsonPreview.hidden = false;
  els.aiJsonPreview.innerHTML = `
    <div class="ai-json-preview-summary">
      <strong>${escapeHtml(result.collection.name)}</strong>
      <span>${products.length} sản phẩm sẵn sàng import</span>
    </div>
    <div class="ai-json-preview-list">
      ${products
        .map(
          (product) => `
            <article>
              <span>#${product.rank}</span>
              <strong>${escapeHtml(product.name)}</strong>
              <em>Điểm ${product.score.toFixed(1)}</em>
            </article>
          `
        )
        .join("")}
    </div>
  `;
}

function importPreviewedAiJson() {
  if (!state.pendingAiJsonCollection) {
    previewAiJsonImport();
  }

  const collection = state.pendingAiJsonCollection;
  if (!collection) {
    setStatus("JSON chưa hợp lệ, vui lòng kiểm tra lại trước khi import.");
    return;
  }

  saveCurrentCollectionMeta();
  state.collections.push(collection);
  state.currentId = collection.id;
  persistCollections();
  renderAll();
  clearAiJsonImport();
  setStatus(`Đã import ${collection.products.length} sản phẩm từ AI JSON.`);
}

function clearAiJsonImport() {
  els.aiJsonInput.value = "";
  resetAiJsonPreview();
}

function resetAiJsonPreview() {
  state.pendingAiJsonCollection = null;
  els.importAiJsonBtn.disabled = true;
  els.aiJsonValidation.innerHTML = "";
  els.aiJsonPreview.hidden = true;
  els.aiJsonPreview.innerHTML = "";
}

function persistCollections() {
  localStorage.setItem(STORAGE_KEYS.collections, JSON.stringify(state.collections));
}

function getCurrentCollection() {
  return state.collections.find((collection) => collection.id === state.currentId) || state.collections[0];
}

function splitLines(value) {
  if (Array.isArray(value)) {
    return value.map(String).filter(Boolean);
  }

  return String(value || "")
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function getCriteriaFromForm() {
  const entries = [...els.criteriaEditorList.querySelectorAll(".dynamic-row")];
  const criteria = entries.reduce((result, row) => {
    const label = row.querySelector("[data-field='label']").value.trim();
    const value = row.querySelector("[data-field='score']").value;
    if (label) {
      result[label] = clampScore(value);
    }
    return result;
  }, {});

  return normalizeCriteria(criteria, Number(els.scoreInput.value), getCurrentCollection()?.optionSets.criteriaTemplates);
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
  const normalizedTemplates = normalizeCriteriaTemplates(templates);
  return normalizedTemplates.reduce((result, template) => {
    result[template.label] = clampScore(template.defaultScore ?? score);
    return result;
  }, {});
}

function renderCriteriaEditor(criteria = {}) {
  els.criteriaEditorList.innerHTML = "";
  Object.entries(criteria).forEach(([label, score]) => addCriteriaRow(label, score));
}

function addCriteriaRow(label = "", score = 8.5) {
  const row = document.createElement("div");
  row.className = "dynamic-row criteria-row";
  row.innerHTML = `
    <input data-field="label" type="text" placeholder="Tên tiêu chí" value="${escapeAttribute(label)}" />
    <input data-field="score" type="number" min="0" max="10" step="0.1" value="${clampScore(score).toFixed(1)}" />
    <button type="button" data-action="remove-row">Xóa</button>
  `;
  row.querySelector("[data-action='remove-row']").addEventListener("click", () => row.remove());
  els.criteriaEditorList.appendChild(row);
}

function renderTextRows(container, values = []) {
  container.innerHTML = "";
  values.forEach((value) => addTextRow(container, value));
}

function addTextRow(container, value = "") {
  const row = document.createElement("div");
  row.className = "dynamic-row text-row";
  row.innerHTML = `
    <input data-field="text" type="text" placeholder="Nhập nội dung" value="${escapeAttribute(value)}" />
    <button type="button" data-action="remove-row">Xóa</button>
  `;
  row.querySelector("[data-action='remove-row']").addEventListener("click", () => row.remove());
  container.appendChild(row);
}

function getTextRows(container) {
  return [...container.querySelectorAll("[data-field='text']")]
    .map((input) => input.value.trim())
    .filter(Boolean);
}

function renderCriteriaTemplateEditor(templates = DEFAULT_OPTION_SETS.criteriaTemplates) {
  els.criteriaTemplateList.innerHTML = "";
  normalizeCriteriaTemplates(templates).forEach((template) => addCriteriaTemplateRow(template.label, template.defaultScore));
}

function addCriteriaTemplateRow(label = "", defaultScore = 8.5) {
  const row = document.createElement("div");
  row.className = "dynamic-row criteria-template-row";
  row.innerHTML = `
    <input data-field="label" type="text" placeholder="Tên tiêu chí mặc định" value="${escapeAttribute(label)}" />
    <input data-field="score" type="number" min="0" max="10" step="0.1" value="${clampScore(defaultScore).toFixed(1)}" />
    <button type="button" data-action="remove-row">Xóa</button>
  `;
  row.querySelector("[data-action='remove-row']").addEventListener("click", () => {
    row.remove();
    saveCurrentCollectionMeta();
    syncPreviewConfig();
  });
  row.querySelectorAll("input").forEach((input) => {
    input.addEventListener("input", () => {
      saveCurrentCollectionMeta();
      syncPreviewConfig();
    });
  });
  els.criteriaTemplateList.appendChild(row);
}

function getCriteriaTemplatesFromForm() {
  return [...els.criteriaTemplateList.querySelectorAll(".dynamic-row")]
    .map((row) => ({
      label: row.querySelector("[data-field='label']").value.trim(),
      defaultScore: clampScore(row.querySelector("[data-field='score']").value)
    }))
    .filter((template) => template.label);
}

function clampScore(value) {
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue)) {
    return 8.5;
  }
  return Math.max(0, Math.min(10, numericValue));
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

function getDefaultProducts() {
  return [
    {
      rank: 1,
      name: "Apex Vision Pro",
      score: 9.8,
      badge: "Quán quân toàn diện",
      criteria: { "Thiết kế": 9.7, "Hiệu năng": 9.9, "Giá trị": 9.2, "Trải nghiệm": 9.8 },
      image: "",
      pros: ["Màn hình sắc nét hàng đầu", "Thiết kế titan cao cấp", "Trải nghiệm tổng thể hoàn thiện"],
      cons: ["Mức giá rất cao"],
      description: "Sản phẩm demo cho vị trí quán quân với hiệu ứng công bố mạnh nhất."
    },
    {
      rank: 2,
      name: "NovaBook Air X",
      score: 9.4,
      badge: "Á quân cân bằng",
      criteria: { "Thiết kế": 9.5, "Hiệu năng": 9.3, "Giá trị": 9.1, "Trải nghiệm": 9.4 },
      image: "",
      pros: ["Thân máy siêu nhẹ", "Pin dùng cả ngày", "Hoạt động êm"],
      cons: ["Ít cổng kết nối"],
      description: "Một lựa chọn demo cân bằng giữa hiệu năng, thiết kế và tính di động."
    },
    {
      rank: 3,
      name: "PulseBuds Max",
      score: 9.1,
      badge: "Âm thanh đáng mua",
      criteria: { "Thiết kế": 8.9, "Hiệu năng": 9.2, "Giá trị": 9.0, "Trải nghiệm": 9.1 },
      image: "",
      pros: ["Chống ồn tốt", "Đeo lâu thoải mái", "Âm thanh cân bằng"],
      cons: ["Hộp sạc hơi lớn"],
      description: "Sản phẩm demo giúp kiểm tra phần ưu nhược điểm và điểm số trong panel review."
    }
  ];
}

function createId() {
  return `collection-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function slugify(value) {
  return String(value || "bo-san-pham")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "bo-san-pham";
}

function setStatus(message) {
  els.statusText.textContent = message;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escapeAttribute(value) {
  return escapeHtml(value);
}
