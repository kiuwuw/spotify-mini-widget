const { invoke } = window.__TAURI__.core;
const { listen } = window.__TAURI__.event;
const { getCurrentWindow } = window.__TAURI__.window;

const appWindow = getCurrentWindow();

const widgetEl = document.getElementById("widget");
const meshBgEl = document.getElementById("meshBg");
const textureGlassLayer = document.getElementById("textureGlassLayer");
const exitFullscreenBtn = document.getElementById("exitFullscreenBtn");
const coverWrap = document.getElementById("coverWrap");
const ghostBanner = document.getElementById("ghostBanner");
const modeBadgeEl = document.getElementById("modeBadge");
const spotifyTrayBtn = document.getElementById("spotifyTrayBtn");

const notchPill = document.getElementById("notchPill");
const notchCover = document.getElementById("notchCover");
const notchCoverFallback = document.getElementById("notchCoverFallback");
const notchLyricEl = document.getElementById("notchLyric");
const notchLyricTextEl = document.getElementById("notchLyricText");
const notchSubEl = document.getElementById("notchSub");
const notchControls = document.getElementById("notchControls");
const notchPrevBtn = document.getElementById("notchPrevBtn");
const notchPlayBtn = document.getElementById("notchPlayBtn");
const notchPlayIcon = document.getElementById("notchPlayIcon");
const notchPauseIcon = document.getElementById("notchPauseIcon");
const notchNextBtn = document.getElementById("notchNextBtn");
const notchEq = document.getElementById("notchEq");
const notchProgressFill = document.getElementById("notchProgressFill");

const sleepBtn = document.getElementById("sleepBtn");
const sleepPopover = document.getElementById("sleepPopover");
const sleepCountdownBadge = document.getElementById("sleepCountdownBadge");
const sleepPresetBtns = document.querySelectorAll(".sleep-preset-btn");
const sleepCustomInput = document.getElementById("sleepCustomInput");
const sleepStartCustomBtn = document.getElementById("sleepStartCustomBtn");
const sleepPauseToggle = document.getElementById("sleepPauseToggle");
const sleepCancelBtn = document.getElementById("sleepCancelBtn");
const openShutdownAppBtn = document.getElementById("openShutdownAppBtn");

const muteBtn = document.getElementById("muteBtn");
const volOnIcon = document.getElementById("volOnIcon");
const volMuteIcon = document.getElementById("volMuteIcon");
const volumePopover = document.getElementById("volumePopover");
const volumeMuteToggleBtn = document.getElementById("volumeMuteToggleBtn");
const volumeSlider = document.getElementById("volumeSlider");
const volumeVal = document.getElementById("volumeVal");
const syncBtn = document.getElementById("syncBtn");
const syncPopover = document.getElementById("syncPopover");
const quickOffsetMinus = document.getElementById("quickOffsetMinus");
const quickOffsetVal = document.getElementById("quickOffsetVal");
const quickOffsetPlus = document.getElementById("quickOffsetPlus");
const quickCenterBtn = document.getElementById("quickCenterBtn");

const notchLockBtn = document.getElementById("notchLockBtn");
const unlockIcon = document.getElementById("unlockIcon");
const lockIcon = document.getElementById("lockIcon");

const queueBtn = document.getElementById("queueBtn");
const queuePanel = document.getElementById("queuePanel");
const queueAuthBox = document.getElementById("queueAuthBox");
const clientIdInput = document.getElementById("clientIdInput");
const connectQueueBtn = document.getElementById("connectQueueBtn");
const refreshQueueBtn = document.getElementById("refreshQueueBtn");
const queueList = document.getElementById("queueList");

const notchBtn = document.getElementById("notchBtn");
const ghostModeToggle = document.getElementById("ghostModeToggle");
const lyricsOnlyToggle = document.getElementById("lyricsOnlyToggle");
const pinBtn = document.getElementById("pinBtn");
const lyricsToggleBtn = document.getElementById("lyricsToggleBtn");
const settingsBtn = document.getElementById("settingsBtn");
const settingsPanel = document.getElementById("settingsPanel");
const resetSettingsBtn = document.getElementById("resetSettingsBtn");
const closeBtn = document.getElementById("closeBtn");

const langBtns = document.querySelectorAll(".lang-btn");
const styleBtns = document.querySelectorAll(".style-btn");
const colorPresetRow = document.getElementById("colorPresetRow");
const colorPresetBtns = document.querySelectorAll(".color-preset-btn");
const notchModeToggle = document.getElementById("notchModeToggle");
const shapeBtns = document.querySelectorAll(".shape-btn");
const triggerBtns = document.querySelectorAll(".trigger-btn");
const anchorBtns = document.querySelectorAll(".anchor-btn");
const notchSpringToggle = document.getElementById("notchSpringToggle");

const fontBtns = document.querySelectorAll(".font-btn");
const customFontInput = document.getElementById("customFontInput");
const fontSuggestions = document.getElementById("fontSuggestions");
const fontSizeSlider = document.getElementById("fontSizeSlider");
const fontSizeVal = document.getElementById("fontSizeVal");
const opacitySlider = document.getElementById("opacitySlider");
const opacityVal = document.getElementById("opacityVal");
const frostedBtns = document.querySelectorAll(".frosted-btn");
const linesBtns = document.querySelectorAll(".lines-btn");
const autoStartSpotifyToggle = document.getElementById("autoStartSpotifyToggle");
const autoScrollToggle = document.getElementById("autoScrollToggle");
const outlineToggle = document.getElementById("outlineToggle");
const dynamicColorToggle = document.getElementById("dynamicColorToggle");
const lockedColorBadge = document.getElementById("lockedColorBadge");
const swatchBtns = document.querySelectorAll(".swatch-btn");
const customColorPicker = document.getElementById("customColorPicker");

const offsetVal = document.getElementById("offsetVal");
const offsetMinusBtn = document.getElementById("offsetMinusBtn");
const offsetResetBtn = document.getElementById("offsetResetBtn");
const offsetPlusBtn = document.getElementById("offsetPlusBtn");

const appleAnimRow = document.getElementById("appleAnimRow");
const appleAnimToggle = document.getElementById("appleAnimToggle");
const spotifyAnimRow = document.getElementById("spotifyAnimRow");
const spotifyAnimToggle = document.getElementById("spotifyAnimToggle");

const coverImg = document.getElementById("coverImg");
const coverPlaceholder = document.getElementById("coverPlaceholder");
const trackTitleEl = document.getElementById("trackTitle");
const trackArtistEl = document.getElementById("trackArtist");

const prevBtn = document.getElementById("prevBtn");
const playPauseBtn = document.getElementById("playPauseBtn");
const playIcon = document.getElementById("playIcon");
const pauseIcon = document.getElementById("pauseIcon");
const nextBtn = document.getElementById("nextBtn");

const seekBar = document.getElementById("seekBar");
const currentTimeEl = document.getElementById("currentTime");
const totalTimeEl = document.getElementById("totalTime");

const lyricsSection = document.getElementById("lyricsSection");
const lyricsStatus = document.getElementById("lyricsStatus");
const lyricsList = document.getElementById("lyricsList");

const SETTINGS_KEY = "spotify_widget_settings_v4";
const BOUNDS_KEY = "spotify_widget_bounds_v1";

const DEFAULT_SETTINGS = {
  lang: "id",
  style: "spotify",
  colorPreset: "rainbow",
  notchMode: false,
  islandShape: "notch",
  notchTrigger: "hover",
  notchAnchor: "top-center",
  notchSpring: true,
  fontFamily: "SpotifySans",
  fontSize: 22,
  opacity: 72,
  frostedMode: "acrylic",
  lyricLines: "all",
  autoStartSpotify: false,
  autoScroll: true,
  showOutline: true,
  dynamicColor: true,
  lockedColor: "#121212",
  lyricOffsetMs: 0,
  appleAnim: true,
  spotifyAnim: true,
  lyricsOnly: false,
  spotifyClientId: "",
};

let settings = { ...DEFAULT_SETTINGS };
let isQueueOpen = false;
let isSettingsOpen = false;
let isSpotifyMuted = false;
let isFullscreen = false;

const I18N = {
  id: {
    focusBtn: "Fokus",
    queueTitle: "Antrean Berikutnya",
    refreshBtn: "Refresh",
    queueAuthNote: 'Masukkan <b>Spotify Client ID</b> (Redirect URI: <code>http://127.0.0.1:43821/callback</code>) untuk lihat Queue:',
    connectQueueBtn: "Hubungkan Spotify Queue",
    settingsTitle: "Pengaturan Tampilan",
    resetBtn: "Reset",
    languageLabel: "Bahasa / Language",
    themeLabel: "Gaya Tampilan (Theme)",
    notchModeLabel: "Mode Notch / Dynamic Island",
    shapeLabel: "Bentuk",
    triggerLabel: "Pemicu Membesar",
    triggerHover: "Hover",
    triggerClick: "Klik",
    positionLabel: "Posisi Notch / Widget",
    posTopLeft: "Kiri Atas",
    posTopCenter: "Notch Tengah",
    posTopRight: "Kanan Atas",
    posBotLeft: "Taskbar Kiri",
    posBotRight: "Kanan Bawah",
    posFree: "Bebas",
    springLabel: "Animasi Spring Overshoot (Apple)",
    fontLabel: "Font Lirik",
    fontSizeLabel: "Ukuran Font Lirik",
    opacityLabel: "Opacity Background",
    frostedLabel: "Efek Frosted Glass",
    linesLabel: "Jumlah Baris Lirik",
    line1: "1 Baris",
    line2: "2 Baris",
    line3: "3 Baris",
    lineAll: "Bebas",
    autoStartLabel: "Auto-Start Spotify di Background",
    autoScrollLabel: "Auto-Scroll Sync Lirik",
    outlineLabel: "Pakai Outline (Border)",
    dynamicColorLabel: "Dynamic Album Color",
    lockColorLabel: "Kunci Warna Background",
    offsetLabel: "Sync Offset Lirik",
    appleAnimLabel: "Animasi Apple (Fade Kiri → Kanan)",
    spotifyAnimLabel: "Animasi Spotify (Ringan)",
    shortcutHint: "Shortcut: <b>Alt+Shift+L</b> Sembunyi/Muncul • <b>Alt+Shift+G</b> Ghost • <b>Alt+Shift+M</b> Mute",
    customFontPlaceholder: "Ketik nama font di PC (mis. Gotham, Arial)",
    autoColor: "Otomatis",
    sleepTitle: "Sleep & Shutdown",
    sleepStartBtn: "Mulai",
    sleepPauseSpotify: "Pause Spotify sebelum mati",
    sleepCancelBtn: "Batal",
    openShutdownApp: "Buka Shutdown Timer",
    sleepCustomPlaceholder: "Detik (mis. 120)",
    lyricsBtnLabel: "Lirik",
    ghostModeLabel: "Ghost Mode / Tembus Klik (Alt+Shift+G)",
    lyricsOnlyLabel: "Mode Lirik-Only (Hover untuk kontrol)",
    colorPresetLabel: "Template Gradient (Color)",
  },
  en: {
    focusBtn: "Center",
    queueTitle: "Up Next Queue",
    refreshBtn: "Refresh",
    queueAuthNote: 'Enter your <b>Spotify Client ID</b> (Redirect URI: <code>http://127.0.0.1:43821/callback</code>) to view Queue:',
    connectQueueBtn: "Connect Spotify Queue",
    settingsTitle: "Appearance Settings",
    resetBtn: "Reset",
    languageLabel: "Language / Bahasa",
    themeLabel: "Appearance Theme",
    notchModeLabel: "Notch / Dynamic Island Mode",
    shapeLabel: "Shape",
    triggerLabel: "Expand Trigger",
    triggerHover: "Hover",
    triggerClick: "Click",
    positionLabel: "Notch / Widget Position",
    posTopLeft: "Top Left",
    posTopCenter: "Top Center",
    posTopRight: "Top Right",
    posBotLeft: "Bottom Left",
    posBotRight: "Bottom Right",
    posFree: "Free",
    springLabel: "Spring Overshoot Animation (Apple)",
    fontLabel: "Lyric Font",
    fontSizeLabel: "Lyric Font Size",
    opacityLabel: "Background Opacity",
    frostedLabel: "Frosted Glass Effect",
    linesLabel: "Visible Lyric Lines",
    line1: "1 Line",
    line2: "2 Lines",
    line3: "3 Lines",
    lineAll: "Auto",
    autoStartLabel: "Auto-Start Spotify in Background",
    autoScrollLabel: "Auto-Scroll Synced Lyrics",
    outlineLabel: "Show Window Outline",
    dynamicColorLabel: "Dynamic Album Color",
    lockColorLabel: "Lock Background Color",
    offsetLabel: "Lyric Sync Offset",
    appleAnimLabel: "Apple Animation (Left → Right Sweep)",
    spotifyAnimLabel: "Spotify Animation (Subtle)",
    shortcutHint: "Shortcuts: <b>Alt+Shift+L</b> Show/Hide • <b>Alt+Shift+G</b> Ghost • <b>Alt+Shift+M</b> Mute",
    customFontPlaceholder: "Type installed PC font (e.g. Gotham, Arial)",
    autoColor: "Automatic",
    sleepTitle: "Sleep & Shutdown",
    sleepStartBtn: "Start",
    sleepPauseSpotify: "Pause Spotify before shutdown",
    sleepCancelBtn: "Cancel",
    openShutdownApp: "Open Shutdown Timer",
    sleepCustomPlaceholder: "Seconds (e.g. 120)",
    lyricsBtnLabel: "Lyrics",
    ghostModeLabel: "Ghost Mode / Click-Through (Alt+Shift+G)",
    lyricsOnlyLabel: "Lyrics-Only Mode (Hover for controls)",
    colorPresetLabel: "Gradient Preset (Color)",
  },
};

function applyLanguage() {
  const dict = I18N[settings.lang] || I18N.id;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (dict[key] !== undefined) {
      if (key === "queueAuthNote" || key === "shortcutHint") {
        el.innerHTML = dict[key];
      } else {
        el.textContent = dict[key];
      }
    }
  });
  if (customFontInput) customFontInput.placeholder = dict.customFontPlaceholder;
  if (sleepCustomInput) sleepCustomInput.placeholder = dict.sleepCustomPlaceholder;
  if (settings.dynamicColor && lockedColorBadge) {
    lockedColorBadge.textContent = dict.autoColor;
  }
  langBtns.forEach((b) => b.classList.toggle("active", b.dataset.lang === settings.lang));
}
let albumTint = { r: 18, g: 18, b: 18 };
let meshColors = {
  c1: "rgba(29, 185, 84, 0.35)",
  c2: "rgba(90, 60, 140, 0.35)",
  c3: "rgba(20, 20, 30, 0.45)",
};

let currentState = {
  connected: false,
  isPlaying: false,
  title: "",
  artist: "",
  album: "",
  positionMs: 0,
  durationMs: 0,
  thumbnailDataUrl: null,
};

let lastTrackKey = "";
let lastSyncTimestamp = performance.now();
let isSeeking = false;
let isPinned = true;
let isCompact = false;
let isGhost = false;
let isNotchExpanded = false;
let isNotchSideways = false;
let isNotchLocked = false;
let notchCollapseTimer = null;

let currentLyrics = { synced: false, lines: [], plainLines: [] };
let activeLyricIndex = -1;

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  const num = parseInt(clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      settings = { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
      if (settings.frostedMode === "webgl") {
        settings.frostedMode = "texture";
      }
    }
  } catch (_) {}
  syncSettingsUI();
  applyVisualSettings();
  if (settings.autoStartSpotify) {
    invoke("ensure_spotify_running").catch(() => {});
  }
  if (settings.notchMode) {
    collapseNotch(true);
  } else {
    restoreWindowBounds();
  }
}

function saveSettings() {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (_) {}
}

async function restoreWindowBounds() {
  try {
    const raw = localStorage.getItem(BOUNDS_KEY);
    if (raw) {
      const b = JSON.parse(raw);
      await invoke("restore_window_bounds", {
        x: b.x,
        y: b.y,
        width: b.width,
        height: b.height,
      });
    }
  } catch (_) {}
}

async function saveWindowBounds() {
  if (settings.notchMode) return;
  try {
    const [x, y, width, height] = await invoke("get_window_bounds");
    localStorage.setItem(BOUNDS_KEY, JSON.stringify({ x, y, width, height }));
  } catch (_) {}
}

function syncSettingsUI() {
  applyLanguage();
  colorPresetBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    settings.colorPreset = btn.dataset.preset;
    syncSettingsUI();
    applyVisualSettings();
    saveSettings();
  });
});

styleBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.style === settings.style);
  });
  if (colorPresetRow) {
    colorPresetRow.classList.toggle("hidden", settings.style !== "color");
  }
  colorPresetBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.preset === settings.colorPreset);
  });
  notchModeToggle.checked = settings.notchMode;
  notchBtn.classList.toggle("active", settings.notchMode);
  notchSpringToggle.checked = settings.notchSpring;
  shapeBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.shape === settings.islandShape);
  });
  triggerBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.trigger === settings.notchTrigger);
  });
  anchorBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.anchor === settings.notchAnchor);
  });
  widgetEl.dataset.anchor = settings.notchAnchor;
  widgetEl.dataset.shape = settings.islandShape;

  linesBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.lines === settings.lyricLines);
  });
  autoStartSpotifyToggle.checked = settings.autoStartSpotify;
  autoScrollToggle.checked = settings.autoScroll;
  outlineToggle.checked = settings.showOutline;
  clientIdInput.value = settings.spotifyClientId || "";

  fontBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.font.toLowerCase() === settings.fontFamily.toLowerCase());
  });
  customFontInput.value = settings.fontFamily === "SpotifySans" ? "" : settings.fontFamily;
  fontSizeSlider.value = String(settings.fontSize);
  fontSizeVal.textContent = `${settings.fontSize}px`;
  opacitySlider.value = String(settings.opacity);
  opacityVal.textContent = `${settings.opacity}%`;
  dynamicColorToggle.checked = settings.dynamicColor;
  customColorPicker.value = settings.lockedColor;
  lockedColorBadge.textContent = settings.dynamicColor ? "Otomatis" : settings.lockedColor.toUpperCase();

  swatchBtns.forEach((btn) => {
    btn.classList.toggle(
      "active",
      !settings.dynamicColor && btn.dataset.color.toLowerCase() === settings.lockedColor.toLowerCase()
    );
  });

  const offsetSec = (settings.lyricOffsetMs / 1000).toFixed(1);
  const offsetText = `${settings.lyricOffsetMs > 0 ? "+" : ""}${offsetSec}s`;
  offsetVal.textContent = offsetText;
  quickOffsetVal.textContent = offsetText;

  appleAnimToggle.checked = settings.appleAnim;
  spotifyAnimToggle.checked = settings.spotifyAnim;
  frostedBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.frosted === settings.frostedMode);
  });

  const isApple = settings.style === "apple";
  appleAnimRow.classList.toggle("hidden", !isApple);
  spotifyAnimRow.classList.toggle("hidden", isApple);

  widgetEl.classList.toggle("lyrics-only", settings.lyricsOnly);
  if (lyricsOnlyToggle) lyricsOnlyToggle.checked = settings.lyricsOnly;
  if (ghostModeToggle) ghostModeToggle.checked = isGhost;
}

async function applyVisualSettings() {
  const root = document.documentElement.style;
  widgetEl.dataset.style = settings.style;
  invoke("sync_tray_theme", { style: settings.style }).catch(() => {});
  widgetEl.dataset.colorPreset = settings.colorPreset || "rainbow";
  widgetEl.dataset.frosted = settings.frostedMode;
  widgetEl.dataset.anchor = settings.notchAnchor;
  widgetEl.dataset.lines = settings.lyricLines;
  widgetEl.dataset.shape = settings.islandShape;
  widgetEl.dataset.appleAnim = String(settings.appleAnim);
  widgetEl.dataset.spotifyAnim = String(settings.spotifyAnim);
  widgetEl.classList.toggle("no-outline", !settings.showOutline);

  const isApple = settings.style === "apple";
  const isBlue = settings.style === "blue";
  const isColor = settings.style === "color";
  const isYellowing = settings.style === "yellowing";
  modeBadgeEl.textContent = isApple
    ? "APPLE MUSIC"
    : isBlue
    ? "WINDOWS 11 MUSIC"
    : isColor
    ? "ALBUM COLOR"
    : isYellowing
    ? "YELLOWING"
    : "SPOTIFY";
  meshBgEl.classList.toggle("hidden", !(isApple || isBlue || isYellowing));

  root.setProperty("--lyric-font-family", `"${settings.fontFamily}", "SpotifySans", "Segoe UI", sans-serif`);
  root.setProperty("--lyric-font-size", `${settings.fontSize}px`);

  const baseTint = isBlue && settings.dynamicColor && albumTint.r === 18 && albumTint.g === 18 && albumTint.b === 18
    ? { r: 12, g: 24, b: 54 }
    : isYellowing && settings.dynamicColor && albumTint.r === 18 && albumTint.g === 18 && albumTint.b === 18
    ? { r: 52, g: 40, b: 8 }
    : settings.dynamicColor || isColor
    ? albumTint
    : hexToRgb(settings.lockedColor);
  const tint = baseTint;
  root.setProperty("--tint-r", String(tint.r));
  root.setProperty("--tint-g", String(tint.g));
  root.setProperty("--tint-b", String(tint.b));

  const hasAlbumTint = (settings.dynamicColor || isColor) && !(albumTint.r === 18 && albumTint.g === 18 && albumTint.b === 18);
  const albumBrightR = Math.min(255, Math.round(tint.r * 1.45 + 65));
  const albumBrightG = Math.min(255, Math.round(tint.g * 1.45 + 65));
  const albumBrightB = Math.min(255, Math.round(tint.b * 1.45 + 65));
  const albumAccentStr = hasAlbumTint ? `rgb(${albumBrightR}, ${albumBrightG}, ${albumBrightB})` : "#a855f7";
  root.setProperty("--album-accent", albumAccentStr);

  // Hover highlight color: follow album secondary/bright tint when Dynamic Color has album art, else theme accent
  const themeAccent = isApple ? "#fa2d48" : isBlue ? "#38bdf8" : isYellowing ? "#facc15" : isColor ? albumAccentStr : "#1db954";
  if (hasAlbumTint) {
    root.setProperty("--lyric-hover-color", albumAccentStr);
  } else {
    root.setProperty("--lyric-hover-color", themeAccent);
  }

  if (isBlue && !settings.dynamicColor) {
    root.setProperty("--mesh-c1", "rgba(56, 189, 248, 0.34)");
    root.setProperty("--mesh-c2", "rgba(59, 130, 246, 0.32)");
    root.setProperty("--mesh-c3", "rgba(15, 23, 42, 0.55)");
  } else if (isYellowing && !settings.dynamicColor) {
    root.setProperty("--mesh-c1", "rgba(250, 204, 21, 0.34)");
    root.setProperty("--mesh-c2", "rgba(234, 179, 8, 0.28)");
    root.setProperty("--mesh-c3", "rgba(40, 30, 8, 0.55)");
  } else if (settings.dynamicColor || isColor) {
    root.setProperty("--mesh-c1", meshColors.c1);
    root.setProperty("--mesh-c2", meshColors.c2);
    root.setProperty("--mesh-c3", meshColors.c3);
  } else {
    root.setProperty("--mesh-c1", `rgba(${tint.r}, ${tint.g}, ${tint.b}, 0.65)`);
    root.setProperty("--mesh-c2", `rgba(${Math.min(255, tint.r + 45)}, ${Math.min(255, tint.g + 30)}, ${Math.min(255, tint.b + 50)}, 0.45)`);
    root.setProperty("--mesh-c3", `rgba(12, 12, 18, 0.5)`);
  }

  const alphaFloat = settings.opacity / 100;
  const cssAlpha = settings.frostedMode === "off"
    ? alphaFloat
    : alphaFloat >= 0.99
    ? 1.0
    : Math.max(0.12, alphaFloat * 0.78);
  root.setProperty("--bg-opacity", cssAlpha.toFixed(2));
  if (textureGlassLayer) {
    textureGlassLayer.classList.toggle("hidden", settings.frostedMode !== "texture");
  }

  const dwmAlpha = Math.round(Math.min(245, Math.max(25, alphaFloat * 220)));
  await invoke("set_frosted_effect", {
    mode: settings.frostedMode,
    r: tint.r,
    g: tint.g,
    b: tint.b,
    alpha: dwmAlpha,
  }).catch(() => {});

  updateColorCycleState();
}

const COLOR_PRESETS = {
  rainbow: [
    [239, 68, 68],
    [245, 158, 11],
    [234, 179, 8],
    [34, 197, 94],
    [6, 182, 212],
    [59, 130, 246],
    [168, 85, 247],
    [236, 72, 153],
  ],
  sunset: [
    [225, 29, 72],
    [249, 115, 22],
    [250, 204, 21],
    [236, 72, 153],
    [147, 51, 234],
  ],
  cyber: [
    [6, 182, 212],
    [59, 130, 246],
    [139, 92, 246],
    [236, 72, 153],
  ],
  aurora: [
    [16, 185, 129],
    [20, 184, 166],
    [56, 189, 248],
    [99, 102, 241],
    [168, 85, 247],
  ],
};

let colorCycleTimer = null;
let colorCyclePhase = 0;

function updateColorCycleState() {
  const active = settings.style === "color";
  if (active && !colorCycleTimer) {
    colorCycleTimer = setInterval(() => {
      if (document.hidden || settings.style !== "color") return;
      const palette = COLOR_PRESETS[settings.colorPreset] || COLOR_PRESETS.rainbow;
      colorCyclePhase = (colorCyclePhase + 0.008) % palette.length;
      const i0 = Math.floor(colorCyclePhase);
      const i1 = (i0 + 1) % palette.length;
      const frac = colorCyclePhase - i0;
      const c0 = palette[i0];
      const c1 = palette[i1];
      const r = Math.round(c0[0] + (c1[0] - c0[0]) * frac);
      const g = Math.round(c0[1] + (c1[1] - c0[1]) * frac);
      const b = Math.round(c0[2] + (c1[2] - c0[2]) * frac);

      const root = document.documentElement.style;
      const accentStr = `rgb(${r}, ${g}, ${b})`;
      root.setProperty("--color-cycle", accentStr);
      root.setProperty("--lyric-hover-color", accentStr);
      root.setProperty("--tint-r", String(Math.round(r * 0.32)));
      root.setProperty("--tint-g", String(Math.round(g * 0.32)));
      root.setProperty("--tint-b", String(Math.round(b * 0.32)));
    }, 50);
  } else if (!active && colorCycleTimer) {
    clearInterval(colorCycleTimer);
    colorCycleTimer = null;
  }
}

// Notch / Dynamic Island Transitions (3-stage: Idle Pill -> Hover Sideways -> Click Full)
function updateNotchLockUI() {
  notchLockBtn.classList.toggle("hidden", !(settings.notchMode && isNotchExpanded));
  notchLockBtn.classList.toggle("locked", isNotchLocked);
  unlockIcon.classList.toggle("hidden", isNotchLocked);
  lockIcon.classList.toggle("hidden", !isNotchLocked);
}

async function collapseNotch(immediate = false) {
  if (!settings.notchMode) return;
  clearTimeout(notchCollapseTimer);
  isNotchExpanded = false;
  isNotchSideways = false;
  isNotchLocked = false;
  isQueueOpen = false;
  isSettingsOpen = false;
  queuePanel.classList.add("hidden");
  queueBtn.classList.remove("active");
  settingsPanel.classList.add("hidden");
  settingsBtn.classList.remove("active");
  updateNotchLockUI();
  widgetEl.classList.remove("notch-spring-expand", "notch-smooth-expand", "notch-resizing", "notch-content-reveal");
  widgetEl.classList.add("notch-collapsed");
  notchPill.classList.remove("hidden");
  notchControls.classList.add("hidden");
  notchEq.classList.remove("hidden");

  const pillW = settings.notchAnchor === "bottom-left" ? 285 : 265;
  await invoke("set_notch_layout", {
    anchor: settings.notchAnchor,
    width: pillW,
    height: 40,
    isExpanded: false,
    animate: !immediate,
    spring: settings.notchSpring,
    islandShape: settings.islandShape,
  }).catch(() => {});
  requestAnimationFrame(updateNotchMarquee);
}

async function expandNotchSideways() {
  if (!settings.notchMode || isNotchExpanded || isNotchSideways) return;
  clearTimeout(notchCollapseTimer);
  isNotchSideways = true;
  notchControls.classList.remove("hidden");
  notchEq.classList.add("hidden");
  triggerImpactFlash();

  await invoke("set_notch_layout", {
    anchor: settings.notchAnchor,
    width: 380,
    height: 40,
    isExpanded: false,
    animate: true,
    spring: settings.notchSpring,
    islandShape: settings.islandShape,
  }).catch(() => {});
  requestAnimationFrame(updateNotchMarquee);
}

function getTargetExpandedWidth() {
  return isQueueOpen || isSettingsOpen ? 660 : 400;
}

let lastAutoHeight = 0;

function measureDynamicLyricsHeight() {
  const headerEl = document.querySelector(".topbar");
  const playerEl = document.getElementById("playerCard");
  const headerH = settings.lyricsOnly || !headerEl ? 0 : headerEl.offsetHeight;
  const playerH = settings.lyricsOnly || !playerEl ? 0 : playerEl.offsetHeight;

  let visibleH = 0;
  let visibleCount = 0;
  const children = lyricsList ? lyricsList.children : [];
  for (let i = 0; i < children.length; i++) {
    const el = children[i];
    if (!el.classList.contains("hidden") && el.offsetHeight > 0) {
      visibleH += el.offsetHeight;
      visibleCount++;
    }
  }
  if (visibleCount === 0) {
    if (settings.lyricLines === "1") return settings.lyricsOnly ? 110 : 255;
    if (settings.lyricLines === "2") return settings.lyricsOnly ? 165 : 315;
    return settings.lyricsOnly ? 220 : 375;
  }

  const gapsH = Math.max(0, visibleCount - 1) * 12;
  const paddingH = 54; // widget vertical padding + lyrics-list padding (10+18) + breathing room
  const total = headerH + playerH + visibleH + gapsH + paddingH;
  return Math.max(130, Math.min(560, Math.ceil(total)));
}

function getTargetExpandedHeight() {
  if (settings.lyricLines === "1" || settings.lyricLines === "2" || settings.lyricLines === "3") {
    return measureDynamicLyricsHeight();
  }
  return settings.lyricsOnly ? 380 : 520;
}

function autoResizeToLyricsContent() {
  if (
    isFullscreen ||
    isCompact ||
    isQueueOpen ||
    isSettingsOpen ||
    (settings.notchMode && !isNotchExpanded)
  ) {
    return;
  }
  if (settings.lyricLines !== "1" && settings.lyricLines !== "2" && settings.lyricLines !== "3") {
    return;
  }
  requestAnimationFrame(() => {
    const targetH = measureDynamicLyricsHeight();
    if (Math.abs(targetH - lastAutoHeight) < 6) return;
    lastAutoHeight = targetH;
    invoke("set_notch_layout", {
      anchor: settings.notchAnchor,
      width: getTargetExpandedWidth(),
      height: targetH,
      isExpanded: true,
      animate: true,
      spring: settings.notchSpring,
      islandShape: settings.islandShape,
    }).catch(() => {});
  });
}

let lastNotchExpandAt = 0;

async function expandNotch() {
  if (!settings.notchMode || isNotchExpanded) return;
  lastNotchExpandAt = performance.now();
  clearTimeout(notchCollapseTimer);
  isNotchExpanded = true;
  isNotchSideways = false;
  updateNotchLockUI();
  widgetEl.classList.remove("notch-collapsed");
  widgetEl.classList.add("notch-resizing");
  notchPill.classList.add("hidden");
  triggerImpactFlash();

  await invoke("set_notch_layout", {
    anchor: settings.notchAnchor,
    width: getTargetExpandedWidth(),
    height: getTargetExpandedHeight(),
    isExpanded: true,
    animate: true,
    spring: settings.notchSpring,
    islandShape: settings.islandShape,
  }).catch(() => {});

  widgetEl.classList.remove("notch-resizing");
  if (!isNotchExpanded) return;

  requestAnimationFrame(() => {
    const activeEl = lyricsList.querySelector(".lyric-line.active");
    if (activeEl) {
      reapplyActiveLyricAnimation(activeEl);
      if (settings.autoScroll) {
        smoothScrollLyricsTo(activeEl, 280);
      }
    }
    lastAutoHeight = 0;
    autoResizeToLyricsContent();
  });
}

function scheduleNotchCollapse() {
  if (!settings.notchMode || isFullscreen) return;
  if (isNotchExpanded && isNotchLocked) return;
  if (
    isSettingsOpen ||
    !syncPopover.classList.contains("hidden") ||
    !volumePopover.classList.contains("hidden") ||
    !sleepPopover.classList.contains("hidden")
  ) {
    return;
  }
  clearTimeout(notchCollapseTimer);
  const delay = isNotchExpanded ? 5000 : 380;
  notchCollapseTimer = setTimeout(() => {
    collapseNotch();
  }, delay);
}

function extractDominantTint(dataUrl) {
  if (!dataUrl) {
    albumTint = { r: 18, g: 18, b: 18 };
    meshColors = {
      c1: "rgba(29, 185, 84, 0.35)",
      c2: "rgba(90, 60, 140, 0.35)",
      c3: "rgba(20, 20, 30, 0.45)",
    };
    applyVisualSettings();
    return;
  }

  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 24;
    canvas.height = 24;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, 24, 24);
    const data = ctx.getImageData(0, 0, 24, 24).data;

    let rSum = 0, gSum = 0, bSum = 0, count = 0;
    const samples = [];
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      if (max > 35 && min < 220) {
        rSum += r;
        gSum += g;
        bSum += b;
        count++;
        if (samples.length < 30 && i % 24 === 0) {
          samples.push([r, g, b]);
        }
      }
    }

    if (count > 0) {
      const avgR = Math.round(rSum / count);
      const avgG = Math.round(gSum / count);
      const avgB = Math.round(bSum / count);
      albumTint = {
        r: Math.max(16, Math.round(avgR * 0.42)),
        g: Math.max(16, Math.round(avgG * 0.42)),
        b: Math.max(16, Math.round(avgB * 0.42)),
      };
      const s1 = samples[0] || [avgR, avgG, avgB];
      const s2 = samples[Math.floor(samples.length / 2)] || [avgG, avgB, avgR];
      const s3 = samples[samples.length - 1] || [avgB, avgR, avgG];
      meshColors = {
        c1: `rgba(${s1[0]}, ${s1[1]}, ${s1[2]}, 0.45)`,
        c2: `rgba(${s2[0]}, ${s2[1]}, ${s2[2]}, 0.42)`,
        c3: `rgba(${s3[0]}, ${s3[1]}, ${s3[2]}, 0.35)`,
      };
    } else {
      albumTint = { r: 24, g: 24, b: 24 };
    }
    applyVisualSettings();
  };
  img.src = dataUrl;
}

function formatTime(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function updatePlayPauseUI(playing) {
  widgetEl.dataset.playing = String(Boolean(playing));
  notchEq.classList.toggle("playing", playing);
  if (playing) {
    playIcon.classList.add("hidden");
    pauseIcon.classList.remove("hidden");
    notchPlayIcon.classList.add("hidden");
    notchPauseIcon.classList.remove("hidden");
  } else {
    playIcon.classList.remove("hidden");
    pauseIcon.classList.add("hidden");
    notchPlayIcon.classList.remove("hidden");
    notchPauseIcon.classList.add("hidden");
  }
}

function renderLyrics() {
  lyricsList.innerHTML = "";
  activeLyricIndex = -1;

  if (currentLyrics.synced && currentLyrics.lines.length > 0) {
    const dots = document.createElement("div");
    dots.id = "lyricIntroDots";
    dots.className = "lyric-dots hidden";
    dots.innerHTML = "<span></span><span></span><span></span>";
    lyricsList.appendChild(dots);

    currentLyrics.lines.forEach((line, idx) => {
      const div = document.createElement("div");
      div.className = "lyric-line";
      const text = line.text || "♪";
      div.textContent = text;
      div.dataset.rawText = text;
      div.dataset.index = idx;
      div.addEventListener("click", () => seekTo(line.timeMs));
      lyricsList.appendChild(div);
    });
  } else if (currentLyrics.plainLines && currentLyrics.plainLines.length > 0) {
    currentLyrics.plainLines.forEach((text) => {
      const div = document.createElement("div");
      div.className = "lyric-line";
      div.textContent = text || " ";
      lyricsList.appendChild(div);
    });
  } else {
    const empty = document.createElement("div");
    empty.className = "lyric-empty";
    empty.textContent = "Lirik tidak tersedia.";
    lyricsList.appendChild(empty);
  }
}

async function loadLyricsForTrack(state) {
  if (!state.title && !state.artist) return;
  lyricsStatus.textContent = "Mencari lirik...";
  lyricsStatus.classList.remove("hidden");
  try {
    const res = await invoke("fetch_lyrics", {
      artist: state.artist,
      title: state.title,
      album: state.album || "",
      durationMs: state.durationMs || 0,
    });
    currentLyrics = res;
    renderLyrics();
  } catch (_) {
    currentLyrics = { synced: false, lines: [], plainLines: ["Gagal memuat lirik."] };
    renderLyrics();
  } finally {
    lyricsStatus.classList.add("hidden");
  }
}

function splitIntoVisualRows(el, totalDurSec) {
  const raw = el.dataset.rawText ?? el.textContent;
  const words = raw.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1) {
    el.innerHTML = `<span class="lyric-row" style="--row-dur:${totalDurSec.toFixed(2)}s;--row-delay:0s">${raw}</span>`;
    return;
  }

  el.innerHTML = "";
  const wordSpans = words.map((w, idx) => {
    const s = document.createElement("span");
    s.textContent = idx < words.length - 1 ? `${w} ` : w;
    el.appendChild(s);
    return s;
  });

  const rows = [];
  let currentTop = null;
  let currentText = "";
  for (const ws of wordSpans) {
    const top = Math.round(ws.getBoundingClientRect().top);
    if (currentTop === null || Math.abs(top - currentTop) <= 4) {
      currentTop = top;
      currentText += ws.textContent;
    } else {
      rows.push(currentText.trimEnd());
      currentTop = top;
      currentText = ws.textContent;
    }
  }
  if (currentText.trim()) rows.push(currentText.trimEnd());

  if (rows.length <= 1) {
    el.innerHTML = `<span class="lyric-row" style="--row-dur:${totalDurSec.toFixed(2)}s;--row-delay:0s">${raw}</span>`;
    return;
  }

  const totalChars = rows.reduce((sum, r) => sum + Math.max(1, r.length), 0);
  let accDelay = 0;
  el.innerHTML = "";
  rows.forEach((rowText, idx) => {
    const rowDur = Math.max(0.25, totalDurSec * (Math.max(1, rowText.length) / totalChars));
    const span = document.createElement("span");
    span.className = "lyric-row";
    span.textContent = rowText;
    span.style.setProperty("--row-dur", `${rowDur.toFixed(2)}s`);
    span.style.setProperty("--row-delay", `${accDelay.toFixed(2)}s`);
    el.appendChild(span);
    if (idx < rows.length - 1) {
      el.appendChild(document.createElement("br"));
    }
    accDelay += rowDur;
  });
}

let lyricsScrollRaf = null;

function smoothScrollLyricsTo(el, durationMs = 540) {
  if (!el || !lyricsList) return;
  if (lyricsScrollRaf) {
    cancelAnimationFrame(lyricsScrollRaf);
    lyricsScrollRaf = null;
  }
  const containerRect = lyricsList.getBoundingClientRect();
  const elRect = el.getBoundingClientRect();
  const currentTop = lyricsList.scrollTop;
  const targetTop = Math.max(
    0,
    currentTop + (elRect.top - containerRect.top) - (lyricsList.clientHeight - elRect.height) / 2
  );
  const delta = targetTop - currentTop;
  if (Math.abs(delta) < 1) return;

  const startTime = performance.now();
  function step(now) {
    const t = Math.min(1, (now - startTime) / durationMs);
    // Smooth Apple-like cubic-bezier ease-out glide
    const eased = 1 - Math.pow(1 - t, 3);
    lyricsList.scrollTop = currentTop + delta * eased;
    if (t < 1) {
      lyricsScrollRaf = requestAnimationFrame(step);
    } else {
      lyricsScrollRaf = null;
    }
  }
  lyricsScrollRaf = requestAnimationFrame(step);
}

function updateNotchMarquee() {
  if (!notchLyricEl || !notchLyricTextEl) return;
  notchLyricTextEl.classList.remove("marquee-active");
  const overflow = notchLyricTextEl.scrollWidth - notchLyricEl.clientWidth;
  if (overflow > 4) {
    const dist = -(overflow + 10);
    const dur = Math.max(2.2, Math.min(6.5, overflow / 30 + 1.2));
    notchLyricTextEl.style.setProperty("--marquee-dist", `${dist}px`);
    notchLyricTextEl.style.setProperty("--marquee-dur", `${dur.toFixed(2)}s`);
    void notchLyricTextEl.offsetWidth;
    notchLyricTextEl.classList.add("marquee-active");
  }
}

function setNotchLyricText(text) {
  if (!notchLyricTextEl) return;
  const next = text || "♪";
  if (notchLyricTextEl.textContent === next) return;
  notchLyricTextEl.textContent = next;
  requestAnimationFrame(updateNotchMarquee);
}

function splitIntoYellowChars(el, totalDurSec) {
  const raw = el.dataset.rawText ?? el.textContent;
  const chars = Array.from(raw);
  if (chars.length === 0) return;

  const sweepDur = Math.max(0.5, totalDurSec * 0.85);
  const step = sweepDur / Math.max(1, chars.length);
  el.innerHTML = "";
  chars.forEach((ch, idx) => {
    const span = document.createElement("span");
    span.className = "yellow-char";
    span.textContent = ch;
    span.style.setProperty("--char-delay", `${(idx * step).toFixed(3)}s`);
    el.appendChild(span);
  });
}

function updateActiveLyric(posMs) {
  if (!currentLyrics.synced || currentLyrics.lines.length === 0) return;

  const adjustedPos = Math.max(0, posMs + settings.lyricOffsetMs);
  let newIdx = -1;
  const lines = currentLyrics.lines;
  for (let i = 0; i < lines.length; i++) {
    if (adjustedPos >= lines[i].timeMs) {
      newIdx = i;
    } else {
      break;
    }
  }

  if (newIdx === activeLyricIndex) return;
  activeLyricIndex = newIdx;

  const introDots = document.getElementById("lyricIntroDots");
  if (introDots) {
    introDots.classList.toggle("hidden", !(newIdx < 0 && (isFullscreen || settings.style === "apple")));
  }

  // Update Notch pill active lyric line
  if (newIdx >= 0 && lines[newIdx]) {
    setNotchLyricText(lines[newIdx].text || "♪");
  }

  const children = lyricsList.children;
  for (let i = 0; i < children.length; i++) {
    const el = children[i];
    if (el.id === "lyricIntroDots") continue;
    const lineIdx = parseInt(el.dataset.index, 10);
    if (isNaN(lineIdx)) continue;
    const wasActive = el.classList.contains("active");
    el.classList.remove("active", "past", "hidden");

    if (settings.lyricLines === "1" && lineIdx !== newIdx) {
      el.classList.add("hidden");
    } else if (settings.lyricLines === "2" && (lineIdx < newIdx || lineIdx > newIdx + 1)) {
      el.classList.add("hidden");
    } else if (settings.lyricLines === "3" && (lineIdx < newIdx - 1 || lineIdx > newIdx + 1)) {
      el.classList.add("hidden");
    }

    if (lineIdx < newIdx) {
      if (wasActive && el.dataset.rawText && (el.querySelector(".lyric-row") || el.querySelector(".yellow-char"))) {
        el.textContent = el.dataset.rawText;
      }
      el.classList.add("past");
    } else if (lineIdx === newIdx) {
      const nextTime = lines[lineIdx + 1]?.timeMs ?? (currentState.durationMs || lines[lineIdx].timeMs + 2800);
      const lineDurSec = Math.max(0.8, Math.min(8.0, (nextTime - lines[lineIdx].timeMs) / 1000));
      el.style.setProperty("--line-dur", `${lineDurSec.toFixed(2)}s`);
      el.classList.add("active");
      if (settings.style === "apple" && settings.appleAnim) {
        splitIntoVisualRows(el, lineDurSec);
      } else if (settings.style === "yellowing") {
        splitIntoYellowChars(el, lineDurSec);
      }
      if (settings.autoScroll) {
        smoothScrollLyricsTo(el, 580);
      }
    } else if (wasActive && el.dataset.rawText && (el.querySelector(".lyric-row") || el.querySelector(".yellow-char"))) {
      el.textContent = el.dataset.rawText;
    }
  }
  autoResizeToLyricsContent();
}

async function seekTo(ms) {
  const clamped = Math.max(0, Math.min(ms, currentState.durationMs || ms));
  await invoke("control_playback", { action: "seek", positionMs: Math.floor(clamped) });
  currentState.positionMs = clamped;
  lastSyncTimestamp = performance.now();
  updateActiveLyric(clamped);
}

function getEffectivePositionMs() {
  if (!currentState.isPlaying) {
    return currentState.positionMs;
  }
  const elapsed = performance.now() - lastSyncTimestamp;
  return Math.min(
    currentState.positionMs + elapsed,
    currentState.durationMs || currentState.positionMs + elapsed
  );
}

listen("player-state", async (event) => {
  const next = event.payload;
  const trackKey = `${next.artist}::${next.title}`;

  currentState = next;
  lastSyncTimestamp = performance.now();
  updatePlayPauseUI(next.isPlaying);

  if (next.connected) {
    trackTitleEl.textContent = next.title || "Unknown Title";
    trackArtistEl.textContent = next.artist || "Unknown Artist";
    notchSubEl.textContent = `${next.title || ""} • ${next.artist || ""}`;
    if (activeLyricIndex < 0) {
      setNotchLyricText(next.title || "Spotify");
    }

    if (next.thumbnailDataUrl) {
      coverImg.src = next.thumbnailDataUrl;
      coverImg.classList.remove("hidden");
      coverPlaceholder.classList.add("hidden");

      notchCover.src = next.thumbnailDataUrl;
      notchCover.classList.remove("hidden");
      notchCoverFallback.classList.add("hidden");
    } else {
      coverImg.classList.add("hidden");
      coverPlaceholder.classList.remove("hidden");
      notchCover.classList.add("hidden");
      notchCoverFallback.classList.remove("hidden");
    }
  } else {
    trackTitleEl.textContent = "Menunggu Spotify...";
    trackArtistEl.textContent = "Putar lagu di Spotify Desktop";
    setNotchLyricText("Menunggu Spotify...");
    notchSubEl.textContent = "Putar lagu di Spotify";
    coverImg.classList.add("hidden");
    coverPlaceholder.classList.remove("hidden");
    notchCover.classList.add("hidden");
    notchCoverFallback.classList.remove("hidden");
  }

  if (trackKey !== lastTrackKey && (next.title || next.artist)) {
    lastTrackKey = trackKey;
    extractDominantTint(next.thumbnailDataUrl);
    loadLyricsForTrack(next);
    if (isQueueOpen) {
      loadQueue();
    }
  }
});

function updateMuteUI(muted) {
  isSpotifyMuted = Boolean(muted);
  muteBtn.classList.toggle("active", isSpotifyMuted);
  volOnIcon.classList.toggle("hidden", isSpotifyMuted);
  volMuteIcon.classList.toggle("hidden", !isSpotifyMuted);
  if (volumeMuteToggleBtn) {
    volumeMuteToggleBtn.classList.toggle("active", isSpotifyMuted);
    volumeMuteToggleBtn.textContent = isSpotifyMuted ? "Unmute" : "Mute";
  }
  muteBtn.title = isSpotifyMuted
    ? "Volume / Unmute Spotify (Alt+Shift+M)"
    : "Volume / Mute Spotify (Alt+Shift+M)";
}

listen("spotify-mute-changed", (event) => {
  updateMuteUI(event.payload);
});

listen("ghost-mode-changed", (event) => {
  isGhost = Boolean(event.payload);
  if (ghostModeToggle) ghostModeToggle.checked = isGhost;
  ghostBanner.classList.toggle("hidden", !isGhost);
  if (isGhost) {
    isSettingsOpen = false;
    settingsPanel.classList.add("hidden");
    settingsBtn.classList.remove("active");
  }
});

setInterval(() => {
  if (!currentState.connected) return;

  const durationMs = currentState.durationMs;
  const posMs = getEffectivePositionMs();

  if (!isSeeking) {
    currentTimeEl.textContent = formatTime(posMs);
    totalTimeEl.textContent = isFullscreen
      ? `-${formatTime(Math.max(0, durationMs - posMs))}`
      : formatTime(durationMs);
    const ratio = durationMs > 0 ? Math.min(1, Math.max(0, posMs / durationMs)) : 0;
    seekBar.value = Math.round(ratio * 1000);
    if (notchProgressFill) {
      notchProgressFill.style.width = `${(ratio * 100).toFixed(2)}%`;
    }
  }

  updateActiveLyric(posMs);
}, 100);

setInterval(() => {
  if (!isCompact && !settings.notchMode) {
    saveWindowBounds();
  }
}, 2000);

function triggerImpactFlash() {
  widgetEl.classList.remove("impact-flash");
  void widgetEl.offsetWidth;
  widgetEl.classList.add("impact-flash");
}

// Notch Hover (sideways controls) & Click (open full) Events
widgetEl.addEventListener("mouseenter", () => {
  clearTimeout(notchCollapseTimer);
});

widgetEl.addEventListener("mouseleave", () => {
  scheduleNotchCollapse();
});

notchPill.addEventListener("mouseenter", () => {
  if (settings.notchMode && settings.notchTrigger === "hover" && !isNotchExpanded) {
    expandNotchSideways();
  }
  clearTimeout(notchCollapseTimer);
});

appWindow.onFocusChanged(({ payload: focused }) => {
  if (!focused && settings.notchMode && isNotchExpanded && !isNotchLocked && !isFullscreen) {
    collapseNotch();
  }
});

notchPill.addEventListener("click", (e) => {
  e.stopPropagation();
  if (settings.notchMode && !isNotchExpanded) {
    expandNotch();
  }
});

notchPill.addEventListener("dblclick", (e) => {
  e.stopPropagation();
  e.preventDefault();
});

notchPrevBtn.addEventListener("click", async (e) => {
  e.stopPropagation();
  await invoke("control_playback", { action: "prev", positionMs: null }).catch(() => {});
});

notchPlayBtn.addEventListener("click", async (e) => {
  e.stopPropagation();
  await invoke("control_playback", { action: "toggle", positionMs: null }).catch(() => {});
});

notchNextBtn.addEventListener("click", async (e) => {
  e.stopPropagation();
  await invoke("control_playback", { action: "next", positionMs: null }).catch(() => {});
});

function reapplyActiveLyricAnimation(activeEl) {
  if (!activeEl) return;
  const dur = parseFloat(activeEl.style.getPropertyValue("--line-dur")) || 2.4;
  if (settings.style === "apple" && settings.appleAnim) {
    splitIntoVisualRows(activeEl, dur);
  } else if (settings.style === "yellowing") {
    splitIntoYellowChars(activeEl, dur);
  } else if (activeEl.dataset.rawText) {
    activeEl.textContent = activeEl.dataset.rawText;
  }
}

async function enterFullscreen() {
  if (isFullscreen) return;
  clearTimeout(notchCollapseTimer);
  isFullscreen = true;

  sleepPopover.classList.add("hidden");
  volumePopover.classList.add("hidden");
  syncPopover.classList.add("hidden");
  isQueueOpen = false;
  isSettingsOpen = false;
  queuePanel.classList.add("hidden");
  queueBtn.classList.remove("active");
  settingsPanel.classList.add("hidden");
  settingsBtn.classList.remove("active");

  if (isCompact) {
    isCompact = false;
    lyricsToggleBtn.classList.add("active");
    lyricsSection.classList.remove("hidden");
  }

  widgetEl.classList.remove("notch-collapsed", "lyrics-only");
  notchPill.classList.add("hidden");
  widgetEl.classList.add("fullscreen-mode");
  exitFullscreenBtn.classList.remove("hidden");

  await applyVisualSettings();
  await invoke("set_fullscreen_mode", { fullscreen: true }).catch(() => {});

  setTimeout(() => {
    const activeEl = lyricsList.querySelector(".lyric-line.active");
    if (activeEl) {
      reapplyActiveLyricAnimation(activeEl);
      smoothScrollLyricsTo(activeEl, 420);
    }
  }, 120);
}

async function exitFullscreen() {
  if (!isFullscreen) return;
  isFullscreen = false;

  widgetEl.classList.remove("fullscreen-mode");
  exitFullscreenBtn.classList.add("hidden");
  await invoke("set_fullscreen_mode", { fullscreen: false }).catch(() => {});
  await applyVisualSettings();

  if (settings.notchMode) {
    isNotchExpanded = true;
    await invoke("set_notch_layout", {
      anchor: settings.notchAnchor,
      width: getTargetExpandedWidth(),
      height: getTargetExpandedHeight(),
      isExpanded: true,
      animate: false,
      spring: settings.notchSpring,
      islandShape: settings.islandShape,
    }).catch(() => {});
  } else {
    await restoreWindowBounds();
  }

  setTimeout(() => {
    const activeEl = lyricsList.querySelector(".lyric-line.active");
    if (activeEl) {
      reapplyActiveLyricAnimation(activeEl);
      smoothScrollLyricsTo(activeEl, 420);
    }
  }, 120);
}

function toggleFullscreen() {
  if (isFullscreen) {
    exitFullscreen();
  } else {
    enterFullscreen();
  }
}

widgetEl.addEventListener("dblclick", (e) => {
  if (
    e.target.closest(
      "button, input, label, select, a, .lyric-line, .queue-item, .font-suggestion-item, .settings-panel, .queue-panel, .sleep-popover, .sync-popover, .notch-pill"
    )
  ) {
    return;
  }
  e.stopPropagation();
  toggleFullscreen();
});

if (exitFullscreenBtn) {
  exitFullscreenBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    exitFullscreen();
  });
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && isFullscreen) {
    exitFullscreen();
  }
});

// Playback Controls
playPauseBtn.addEventListener("click", async () => {
  await invoke("control_playback", { action: "toggle", positionMs: null }).catch(() => {});
});

prevBtn.addEventListener("click", async () => {
  await invoke("control_playback", { action: "prev", positionMs: null }).catch(() => {});
});

nextBtn.addEventListener("click", async () => {
  await invoke("control_playback", { action: "next", positionMs: null }).catch(() => {});
});

seekBar.addEventListener("input", () => {
  isSeeking = true;
  const targetMs = (parseInt(seekBar.value, 10) / 1000) * currentState.durationMs;
  currentTimeEl.textContent = formatTime(targetMs);
});

seekBar.addEventListener("change", async () => {
  const targetMs = (parseInt(seekBar.value, 10) / 1000) * currentState.durationMs;
  await seekTo(targetMs);
  isSeeking = false;
});

// Topbar Actions
notchBtn.addEventListener("click", async () => {
  if (!settings.notchMode) {
    settings.notchMode = true;
    syncSettingsUI();
    saveSettings();
    await collapseNotch();
  } else if (isNotchExpanded) {
    await collapseNotch();
  } else {
    settings.notchMode = false;
    isNotchExpanded = false;
    widgetEl.classList.remove("notch-collapsed", "notch-spring-expand", "notch-smooth-expand");
    notchPill.classList.add("hidden");
    syncSettingsUI();
    saveSettings();
    await invoke("set_notch_layout", {
      anchor: settings.notchAnchor,
      width: 400,
      height: 540,
      isExpanded: true,
    }).catch(() => {});
  }
});

if (ghostModeToggle) {
  ghostModeToggle.addEventListener("change", async () => {
    await invoke("set_ghost_mode", { enabled: ghostModeToggle.checked });
  });
}

if (lyricsOnlyToggle) {
  lyricsOnlyToggle.addEventListener("change", () => {
    settings.lyricsOnly = lyricsOnlyToggle.checked;
    if (settings.lyricsOnly && isCompact) {
      isCompact = false;
      lyricsToggleBtn.classList.add("active");
      lyricsSection.classList.remove("hidden");
      invoke("set_window_compact", { compact: false });
    }
    syncSettingsUI();
    saveSettings();
  });
}

pinBtn.addEventListener("click", async () => {
  isPinned = !isPinned;
  pinBtn.classList.toggle("active", isPinned);
  pinBtn.title = isPinned ? "Always on Top (Aktif)" : "Always on Top (Nonaktif)";
  await invoke("set_always_on_top", { onTop: isPinned });
});

lyricsToggleBtn.addEventListener("click", async () => {
  isCompact = !isCompact;
  if (isCompact && settings.lyricsOnly) {
    settings.lyricsOnly = false;
    syncSettingsUI();
    saveSettings();
  }
  lyricsToggleBtn.classList.toggle("active", !isCompact);
  lyricsSection.classList.toggle("hidden", isCompact);
  const volOpen = !volumePopover.classList.contains("hidden");
  await invoke("set_window_compact", {
    compact: isCompact,
    extraHeight: volOpen ? 40 : 0,
  });
});

let sleepRemainingSecs = 0;
let sleepTimerInterval = null;
let sleepPausedOnce = false;

function formatSleepCountdown(secs) {
  if (secs <= 0) return "Off";
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  if (h > 0) {
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function updateSleepUI() {
  const active = sleepRemainingSecs > 0;
  sleepBtn.classList.toggle("active", active);
  const label = formatSleepCountdown(sleepRemainingSecs);
  sleepCountdownBadge.textContent = label;
  sleepBtn.title = active
    ? `Sleep & Shutdown (${label})`
    : "Sleep & Shutdown Timer";
}

async function startSleepShutdown(seconds) {
  const secs = Math.max(5, Math.round(seconds));
  try {
    await invoke("schedule_sleep_shutdown", { seconds: secs });
    sleepRemainingSecs = secs;
    sleepPausedOnce = false;
    updateSleepUI();
    clearInterval(sleepTimerInterval);
    sleepTimerInterval = setInterval(async () => {
      sleepRemainingSecs = Math.max(0, sleepRemainingSecs - 1);
      updateSleepUI();
      if (sleepRemainingSecs <= 3 && sleepPauseToggle.checked && !sleepPausedOnce) {
        sleepPausedOnce = true;
        await invoke("control_playback", { action: "pause", positionMs: null }).catch(() => {});
      }
      if (sleepRemainingSecs <= 0) {
        clearInterval(sleepTimerInterval);
        sleepTimerInterval = null;
      }
    }, 1000);
  } catch (err) {
    console.warn("Sleep shutdown error:", err);
  }
}

sleepBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  volumePopover.classList.add("hidden");
  syncPopover.classList.add("hidden");
  sleepPopover.classList.toggle("hidden");
});

sleepPresetBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const secs = parseInt(btn.dataset.secs, 10);
    if (secs >= 5) startSleepShutdown(secs);
  });
});

sleepStartCustomBtn.addEventListener("click", () => {
  const secs = parseInt(sleepCustomInput.value, 10);
  if (!isNaN(secs) && secs >= 5) {
    startSleepShutdown(secs);
  }
});

sleepCancelBtn.addEventListener("click", async () => {
  clearInterval(sleepTimerInterval);
  sleepTimerInterval = null;
  sleepRemainingSecs = 0;
  updateSleepUI();
  await invoke("cancel_sleep_shutdown").catch(() => {});
});

openShutdownAppBtn.addEventListener("click", async () => {
  await invoke("open_shutdown_timer_app").catch((err) => {
    console.warn("Open shutdown-timer error:", err);
  });
  sleepPopover.classList.add("hidden");
});

muteBtn.addEventListener("click", async (e) => {
  e.stopPropagation();
  sleepPopover.classList.add("hidden");
  syncPopover.classList.add("hidden");
  const isNowHidden = volumePopover.classList.toggle("hidden");
  muteBtn.classList.toggle("active", !isNowHidden || isSpotifyMuted);
  if (isCompact) {
    await invoke("set_window_compact", {
      compact: true,
      extraHeight: isNowHidden ? 0 : 40,
    }).catch(() => {});
  }
  if (!isNowHidden) {
    try {
      const [vol, muted] = await invoke("get_spotify_volume");
      volumeSlider.value = vol;
      volumeVal.textContent = `${vol}%`;
      updateMuteUI(muted);
    } catch (_) {}
  }
});

volumeMuteToggleBtn.addEventListener("click", async () => {
  try {
    const muted = await invoke("toggle_spotify_mute");
    updateMuteUI(muted);
  } catch (err) {
    console.warn("Mute error:", err);
  }
});

volumeSlider.addEventListener("input", async () => {
  const val = parseInt(volumeSlider.value, 10);
  volumeVal.textContent = `${val}%`;
  try {
    await invoke("set_spotify_volume", { volume: val });
    if (val > 0 && isSpotifyMuted) {
      updateMuteUI(false);
    }
  } catch (_) {}
});

settingsBtn.addEventListener("click", async (e) => {
  e.stopPropagation();
  syncPopover.classList.add("hidden");
  isQueueOpen = false;
  queuePanel.classList.add("hidden");
  queueBtn.classList.remove("active");

  isSettingsOpen = !isSettingsOpen;
  settingsPanel.classList.toggle("hidden", !isSettingsOpen);
  settingsBtn.classList.toggle("active", isSettingsOpen);

  if (isSettingsOpen) {
    clearTimeout(notchCollapseTimer);
    if (isCompact) {
      isCompact = false;
      lyricsToggleBtn.classList.add("active");
      lyricsSection.classList.remove("hidden");
    }
    if (settings.notchMode && !isNotchExpanded) {
      await expandNotch();
    } else {
      await invoke("set_notch_layout", {
        anchor: settings.notchAnchor,
        width: getTargetExpandedWidth(),
        height: getTargetExpandedHeight(),
        isExpanded: true,
        animate: true,
        spring: settings.notchSpring,
        islandShape: settings.islandShape,
      }).catch(() => {});
    }
  } else {
    if (!settings.notchMode || isNotchExpanded) {
      await invoke("set_notch_layout", {
        anchor: settings.notchAnchor,
        width: getTargetExpandedWidth(),
        height: getTargetExpandedHeight(),
        isExpanded: true,
        animate: true,
        spring: settings.notchSpring,
        islandShape: settings.islandShape,
      }).catch(() => {});
    }
  }
});

syncBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  sleepPopover.classList.add("hidden");
  volumePopover.classList.add("hidden");
  syncPopover.classList.toggle("hidden");
});

quickOffsetMinus.addEventListener("click", () => {
  settings.lyricOffsetMs = Math.max(-5000, settings.lyricOffsetMs - 200);
  syncSettingsUI();
  saveSettings();
});

quickOffsetVal.addEventListener("click", () => {
  settings.lyricOffsetMs = 0;
  syncSettingsUI();
  saveSettings();
});

quickOffsetPlus.addEventListener("click", () => {
  settings.lyricOffsetMs = Math.min(5000, settings.lyricOffsetMs + 200);
  syncSettingsUI();
  saveSettings();
});

quickCenterBtn.addEventListener("click", () => {
  const activeEl = lyricsList.querySelector(".lyric-line.active");
  if (activeEl) {
    smoothScrollLyricsTo(activeEl, 480);
  }
  syncPopover.classList.add("hidden");
});

notchLockBtn.addEventListener("click", () => {
  isNotchLocked = !isNotchLocked;
  updateNotchLockUI();
  if (isNotchLocked) {
    clearTimeout(notchCollapseTimer);
  }
});

queueBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  isSettingsOpen = false;
  settingsPanel.classList.add("hidden");
  settingsBtn.classList.remove("active");
  syncPopover.classList.add("hidden");

  isQueueOpen = !isQueueOpen;
  queuePanel.classList.toggle("hidden", !isQueueOpen);
  queueBtn.classList.toggle("active", isQueueOpen);

  if (isQueueOpen) {
    if (isCompact) {
      isCompact = false;
      lyricsToggleBtn.classList.add("active");
      lyricsSection.classList.remove("hidden");
    }
    if (settings.notchMode && !isNotchExpanded) {
      expandNotch();
    } else {
      invoke("set_notch_layout", {
        anchor: settings.notchAnchor,
        width: getTargetExpandedWidth(),
        height: getTargetExpandedHeight(),
        isExpanded: true,
        animate: true,
        spring: settings.notchSpring,
        islandShape: settings.islandShape,
      }).catch(() => {});
    }
    loadQueue(false);
  } else {
    if (!settings.notchMode || isNotchExpanded) {
      invoke("set_notch_layout", {
        anchor: settings.notchAnchor,
        width: getTargetExpandedWidth(),
        height: getTargetExpandedHeight(),
        isExpanded: true,
        animate: true,
        spring: settings.notchSpring,
        islandShape: settings.islandShape,
      }).catch(() => {});
    }
  }
});

document.addEventListener("click", (e) => {
  if (!syncPopover.contains(e.target) && !syncBtn.contains(e.target)) {
    syncPopover.classList.add("hidden");
  }
  if (!sleepPopover.contains(e.target) && !sleepBtn.contains(e.target)) {
    sleepPopover.classList.add("hidden");
  }
});

langBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    settings.lang = btn.dataset.lang;
    syncSettingsUI();
    saveSettings();
  });
});

let cachedQueueTracks = null;
let cachedQueueTime = 0;
let cachedQueueTrackKey = "";
let isQueueFetching = false;

function renderQueueTracks(tracks) {
  queueAuthBox.classList.add("hidden");
  if (!tracks || tracks.length === 0) {
    queueList.innerHTML = `<div class="queue-note">Antrean kosong.</div>`;
    return;
  }
  const frag = document.createDocumentFragment();
  tracks.forEach((t) => {
    const item = document.createElement("div");
    item.className = "queue-item";
    item.innerHTML = `
      ${t.coverUrl ? `<img src="${t.coverUrl}" loading="lazy" alt="" />` : ""}
      <div class="queue-item-meta">
        <div class="queue-item-title">${t.title}</div>
        <div class="queue-item-artist">${t.artist}</div>
      </div>
    `;
    frag.appendChild(item);
  });
  queueList.innerHTML = "";
  queueList.appendChild(frag);
}

async function loadQueue(force = false) {
  const trackKey = `${currentState.artist || ""}::${currentState.title || ""}`;
  const isFresh =
    !force &&
    cachedQueueTracks !== null &&
    cachedQueueTrackKey === trackKey &&
    Date.now() - cachedQueueTime < 15000;

  if (isFresh) {
    if (queueList.children.length === 0) {
      renderQueueTracks(cachedQueueTracks);
    }
    return;
  }

  if (isQueueFetching) return;
  isQueueFetching = true;

  if (queueList.children.length === 0 || force) {
    queueList.innerHTML = `<div class="queue-note">Memuat antrean...</div>`;
  }

  try {
    const tracks = await invoke("get_spotify_queue");
    cachedQueueTracks = tracks || [];
    cachedQueueTime = Date.now();
    cachedQueueTrackKey = trackKey;
    renderQueueTracks(cachedQueueTracks);
  } catch (err) {
    const msg = String(err || "");
    if (msg.includes("NOT_CONNECTED") || msg.includes("TOKEN_EXPIRED")) {
      cachedQueueTracks = null;
      queueAuthBox.classList.remove("hidden");
      queueList.innerHTML = "";
    } else if (!cachedQueueTracks) {
      queueAuthBox.classList.add("hidden");
      queueList.innerHTML = `<div class="queue-note">Gagal memuat antrean. Coba Refresh lagi.</div>`;
    }
  } finally {
    isQueueFetching = false;
  }
}

connectQueueBtn.addEventListener("click", async () => {
  const cid = clientIdInput.value.trim();
  if (!cid) return;
  settings.spotifyClientId = cid;
  saveSettings();
  connectQueueBtn.textContent = "Menunggu Login Browser...";
  try {
    await invoke("connect_spotify_queue", { clientId: cid });
    connectQueueBtn.textContent = "Terhubung!";
    await loadQueue();
  } catch (err) {
    connectQueueBtn.textContent = "Hubungkan Spotify Queue";
    queueList.innerHTML = `<div class="queue-note" style="color:#ff6b6b">${err}</div>`;
  }
});

refreshQueueBtn.addEventListener("click", () => loadQueue(true));

// Settings Controls
colorPresetBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    settings.colorPreset = btn.dataset.preset;
    syncSettingsUI();
    applyVisualSettings();
    saveSettings();
  });
});

styleBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    settings.style = btn.dataset.style;
    syncSettingsUI();
    applyVisualSettings();
    saveSettings();
  });
});

notchModeToggle.addEventListener("change", async () => {
  settings.notchMode = notchModeToggle.checked;
  syncSettingsUI();
  saveSettings();
  if (settings.notchMode) {
    await collapseNotch();
  } else {
    isNotchExpanded = false;
    widgetEl.classList.remove("notch-collapsed", "notch-spring-expand", "notch-smooth-expand");
    notchPill.classList.add("hidden");
    await invoke("set_notch_layout", {
      anchor: settings.notchAnchor,
      width: 400,
      height: 540,
      isExpanded: true,
    }).catch(() => {});
  }
});

shapeBtns.forEach((btn) => {
  btn.addEventListener("click", async () => {
    settings.islandShape = btn.dataset.shape;
    syncSettingsUI();
    applyVisualSettings();
    saveSettings();
    if (settings.notchMode && !isNotchExpanded) {
      await collapseNotch(true);
    }
  });
});

triggerBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    settings.notchTrigger = btn.dataset.trigger;
    syncSettingsUI();
    saveSettings();
  });
});

anchorBtns.forEach((btn) => {
  btn.addEventListener("click", async () => {
    settings.notchAnchor = btn.dataset.anchor;
    syncSettingsUI();
    saveSettings();
    const w = settings.notchMode && !isNotchExpanded ? (settings.notchAnchor === "bottom-left" ? 285 : 270) : 400;
    const h = settings.notchMode && !isNotchExpanded ? 40 : 540;
    await invoke("set_notch_layout", {
      anchor: settings.notchAnchor,
      width: w,
      height: h,
      isExpanded: !settings.notchMode || isNotchExpanded,
    }).catch(() => {});
  });
});

notchSpringToggle.addEventListener("change", () => {
  settings.notchSpring = notchSpringToggle.checked;
  saveSettings();
});

fontBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    settings.fontFamily = btn.dataset.font;
    syncSettingsUI();
    applyVisualSettings();
    saveSettings();
  });
});

let cachedSystemFonts = null;

async function ensureSystemFontsLoaded() {
  if (cachedSystemFonts) return cachedSystemFonts;
  try {
    cachedSystemFonts = await invoke("get_system_fonts");
  } catch (_) {
    cachedSystemFonts = [];
  }
  return cachedSystemFonts;
}

async function renderFontSuggestions(query) {
  if (!fontSuggestions) return;
  const fonts = await ensureSystemFontsLoaded();
  const q = (query || "").trim().toLowerCase();

  let matches;
  if (!q) {
    matches = fonts;
  } else {
    const starts = [];
    const contains = [];
    for (const f of fonts) {
      const fl = f.toLowerCase();
      if (fl.startsWith(q)) {
        starts.push(f);
      } else if (fl.includes(q)) {
        contains.push(f);
      }
    }
    matches = [...starts, ...contains];
  }

  if (matches.length === 0) {
    fontSuggestions.classList.add("hidden");
    fontSuggestions.innerHTML = "";
    return;
  }

  fontSuggestions.innerHTML = "";
  const curFontLower = (settings.fontFamily || "").toLowerCase();
  const frag = document.createDocumentFragment();
  matches.slice(0, 50).forEach((f) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "font-suggestion-item";
    if (f.toLowerCase() === curFontLower) {
      btn.classList.add("active");
    }
    btn.textContent = f;
    btn.style.fontFamily = `"${f}", sans-serif`;
    btn.addEventListener("mousedown", (e) => {
      e.preventDefault();
      customFontInput.value = f;
      settings.fontFamily = f;
      fontBtns.forEach((b) => {
        b.classList.toggle("active", b.dataset.font.toLowerCase() === f.toLowerCase());
      });
      applyVisualSettings();
      saveSettings();
      fontSuggestions.classList.add("hidden");
      fontSuggestions.innerHTML = "";
    });
    frag.appendChild(btn);
  });
  fontSuggestions.appendChild(frag);
  fontSuggestions.classList.remove("hidden");
}

customFontInput.addEventListener("focus", () => {
  renderFontSuggestions(customFontInput.value);
});

customFontInput.addEventListener("blur", () => {
  setTimeout(() => {
    if (fontSuggestions) {
      fontSuggestions.classList.add("hidden");
      fontSuggestions.innerHTML = "";
    }
  }, 150);
});

let fontInputTimer = null;
customFontInput.addEventListener("input", () => {
  const val = customFontInput.value.trim();
  settings.fontFamily = val || "SpotifySans";
  fontBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.font.toLowerCase() === settings.fontFamily.toLowerCase());
  });
  renderFontSuggestions(val);
  clearTimeout(fontInputTimer);
  fontInputTimer = setTimeout(() => {
    applyVisualSettings();
    saveSettings();
  }, 120);
});

fontSizeSlider.addEventListener("input", () => {
  settings.fontSize = parseInt(fontSizeSlider.value, 10);
  fontSizeVal.textContent = `${settings.fontSize}px`;
  document.documentElement.style.setProperty("--lyric-font-size", `${settings.fontSize}px`);
  saveSettings();
  autoResizeToLyricsContent();
});

opacitySlider.addEventListener("input", () => {
  settings.opacity = parseInt(opacitySlider.value, 10);
  opacityVal.textContent = `${settings.opacity}%`;
  applyVisualSettings();
  saveSettings();
});

frostedBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    settings.frostedMode = btn.dataset.frosted;
    syncSettingsUI();
    applyVisualSettings();
    saveSettings();
  });
});

linesBtns.forEach((btn) => {
  btn.addEventListener("click", async () => {
    settings.lyricLines = btn.dataset.lines;
    widgetEl.dataset.lines = settings.lyricLines;
    syncSettingsUI();
    saveSettings();
    const prevIdx = activeLyricIndex;
    activeLyricIndex = -2;
    updateActiveLyric(getEffectivePositionMs());
    if (prevIdx >= 0) activeLyricIndex = prevIdx;
    if (!isCompact && (!settings.notchMode || isNotchExpanded)) {
      await invoke("set_notch_layout", {
        anchor: settings.notchAnchor,
        width: getTargetExpandedWidth(),
        height: getTargetExpandedHeight(),
        isExpanded: true,
        animate: true,
        spring: settings.notchSpring,
        islandShape: settings.islandShape,
      }).catch(() => {});
    }
  });
});

autoStartSpotifyToggle.addEventListener("change", () => {
  settings.autoStartSpotify = autoStartSpotifyToggle.checked;
  saveSettings();
  if (settings.autoStartSpotify) {
    invoke("ensure_spotify_running").catch(() => {});
  }
});

autoScrollToggle.addEventListener("change", () => {
  settings.autoScroll = autoScrollToggle.checked;
  saveSettings();
});

outlineToggle.addEventListener("change", () => {
  settings.showOutline = outlineToggle.checked;
  applyVisualSettings();
  saveSettings();
});

dynamicColorToggle.addEventListener("change", () => {
  settings.dynamicColor = dynamicColorToggle.checked;
  syncSettingsUI();
  applyVisualSettings();
  saveSettings();
});

swatchBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    settings.dynamicColor = false;
    settings.lockedColor = btn.dataset.color;
    syncSettingsUI();
    applyVisualSettings();
    saveSettings();
  });
});

customColorPicker.addEventListener("input", () => {
  settings.dynamicColor = false;
  settings.lockedColor = customColorPicker.value;
  syncSettingsUI();
  applyVisualSettings();
  saveSettings();
});

offsetMinusBtn.addEventListener("click", () => {
  settings.lyricOffsetMs = Math.max(-5000, settings.lyricOffsetMs - 200);
  syncSettingsUI();
  saveSettings();
});

offsetResetBtn.addEventListener("click", () => {
  settings.lyricOffsetMs = 0;
  syncSettingsUI();
  saveSettings();
});

offsetPlusBtn.addEventListener("click", () => {
  settings.lyricOffsetMs = Math.min(5000, settings.lyricOffsetMs + 200);
  syncSettingsUI();
  saveSettings();
});

appleAnimToggle.addEventListener("change", () => {
  settings.appleAnim = appleAnimToggle.checked;
  applyVisualSettings();
  saveSettings();
});

spotifyAnimToggle.addEventListener("change", () => {
  settings.spotifyAnim = spotifyAnimToggle.checked;
  applyVisualSettings();
  saveSettings();
});

resetSettingsBtn.addEventListener("click", () => {
  settings = { ...DEFAULT_SETTINGS };
  widgetEl.classList.remove("notch-collapsed", "notch-spring-expand", "notch-smooth-expand");
  notchPill.classList.add("hidden");
  syncSettingsUI();
  applyVisualSettings();
  saveSettings();
});

closeBtn.addEventListener("click", async () => {
  await saveWindowBounds();
  await appWindow.close();
});

function updateSpotifyTrayUI(hidden) {
  if (!spotifyTrayBtn) return;
  spotifyTrayBtn.classList.toggle("active", Boolean(hidden));
  spotifyTrayBtn.title = hidden
    ? "Tampilkan Spotify Desktop dari Tray"
    : "Kirim Spotify Desktop ke Tray";
}

if (spotifyTrayBtn) {
  spotifyTrayBtn.addEventListener("click", async (e) => {
    e.stopPropagation();
    try {
      const hidden = await invoke("toggle_spotify_to_tray");
      updateSpotifyTrayUI(hidden);
    } catch (_) {}
  });
}

listen("spotify-tray-changed", (event) => {
  updateSpotifyTrayUI(Boolean(event.payload));
});

listen("tray-set-style", (event) => {
  const style = event.payload;
  if (!style) return;
  settings.style = style;
  syncSettingsUI();
  applyVisualSettings();
  saveSettings();
  const activeEl = lyricsList.querySelector(".lyric-line.active");
  if (activeEl) reapplyActiveLyricAnimation(activeEl);
});

loadSettings();
invoke("get_spotify_mute").then(updateMuteUI).catch(() => {});
invoke("get_spotify_tray_state").then(updateSpotifyTrayUI).catch(() => {});
