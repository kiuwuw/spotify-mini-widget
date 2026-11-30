const { invoke } = window.__TAURI__.core;
const { listen } = window.__TAURI__.event;
const { getCurrentWindow } = window.__TAURI__.window;

const appWindow = getCurrentWindow();

const widgetEl = document.getElementById("widget");
const meshBgEl = document.getElementById("meshBg");
const ghostBanner = document.getElementById("ghostBanner");
const modeBadgeEl = document.getElementById("modeBadge");

const notchPill = document.getElementById("notchPill");
const notchCover = document.getElementById("notchCover");
const notchCoverFallback = document.getElementById("notchCoverFallback");
const notchLyricEl = document.getElementById("notchLyric");
const notchSubEl = document.getElementById("notchSub");
const notchControls = document.getElementById("notchControls");
const notchPrevBtn = document.getElementById("notchPrevBtn");
const notchPlayBtn = document.getElementById("notchPlayBtn");
const notchPlayIcon = document.getElementById("notchPlayIcon");
const notchPauseIcon = document.getElementById("notchPauseIcon");
const notchNextBtn = document.getElementById("notchNextBtn");
const notchEq = document.getElementById("notchEq");

const queueBtn = document.getElementById("queueBtn");
const queuePopover = document.getElementById("queuePopover");
const queueAuthBox = document.getElementById("queueAuthBox");
const clientIdInput = document.getElementById("clientIdInput");
const connectQueueBtn = document.getElementById("connectQueueBtn");
const refreshQueueBtn = document.getElementById("refreshQueueBtn");
const queueList = document.getElementById("queueList");

const notchBtn = document.getElementById("notchBtn");
const ghostBtn = document.getElementById("ghostBtn");
const lyricsOnlyBtn = document.getElementById("lyricsOnlyBtn");
const pinBtn = document.getElementById("pinBtn");
const lyricsToggleBtn = document.getElementById("lyricsToggleBtn");
const settingsBtn = document.getElementById("settingsBtn");
const settingsPopover = document.getElementById("settingsPopover");
const resetSettingsBtn = document.getElementById("resetSettingsBtn");
const closeBtn = document.getElementById("closeBtn");

const styleBtns = document.querySelectorAll(".style-btn");
const notchModeToggle = document.getElementById("notchModeToggle");
const shapeBtns = document.querySelectorAll(".shape-btn");
const triggerBtns = document.querySelectorAll(".trigger-btn");
const anchorBtns = document.querySelectorAll(".anchor-btn");
const notchSpringToggle = document.getElementById("notchSpringToggle");

const fontBtns = document.querySelectorAll(".font-btn");
const customFontInput = document.getElementById("customFontInput");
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
  style: "spotify",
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
  styleBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.style === settings.style);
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
  offsetVal.textContent = `${settings.lyricOffsetMs > 0 ? "+" : ""}${offsetSec}s`;

  appleAnimToggle.checked = settings.appleAnim;
  spotifyAnimToggle.checked = settings.spotifyAnim;
  frostedBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.frosted === settings.frostedMode);
  });

  const isApple = settings.style === "apple";
  appleAnimRow.classList.toggle("hidden", !isApple);
  spotifyAnimRow.classList.toggle("hidden", isApple);

  widgetEl.classList.toggle("lyrics-only", settings.lyricsOnly);
  lyricsOnlyBtn.classList.toggle("active", settings.lyricsOnly);
}

async function applyVisualSettings() {
  const root = document.documentElement.style;
  widgetEl.dataset.style = settings.style;
  widgetEl.dataset.anchor = settings.notchAnchor;
  widgetEl.dataset.shape = settings.islandShape;
  widgetEl.dataset.appleAnim = String(settings.appleAnim);
  widgetEl.dataset.spotifyAnim = String(settings.spotifyAnim);
  widgetEl.classList.toggle("no-outline", !settings.showOutline);

  const isApple = settings.style === "apple";
  modeBadgeEl.textContent = isApple ? "APPLE MUSIC" : "SPOTIFY";
  meshBgEl.classList.toggle("hidden", !isApple);

  root.setProperty("--lyric-font-family", `"${settings.fontFamily}", "SpotifySans", "Segoe UI", sans-serif`);
  root.setProperty("--lyric-font-size", `${settings.fontSize}px`);

  const tint = settings.dynamicColor ? albumTint : hexToRgb(settings.lockedColor);
  root.setProperty("--tint-r", String(tint.r));
  root.setProperty("--tint-g", String(tint.g));
  root.setProperty("--tint-b", String(tint.b));

  if (settings.dynamicColor) {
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
    : Math.max(0.12, alphaFloat * 0.72);
  root.setProperty("--bg-opacity", cssAlpha.toFixed(2));

  const dwmAlpha = Math.round(Math.min(240, Math.max(25, alphaFloat * 200)));
  await invoke("set_frosted_effect", {
    mode: settings.frostedMode,
    r: tint.r,
    g: tint.g,
    b: tint.b,
    alpha: dwmAlpha,
  }).catch(() => {});
}

// Notch / Dynamic Island Transitions (3-stage: Idle Pill -> Hover Sideways -> Click Full)
async function collapseNotch(immediate = false) {
  if (!settings.notchMode) return;
  clearTimeout(notchCollapseTimer);
  isNotchExpanded = false;
  isNotchSideways = false;
  widgetEl.classList.remove("notch-spring-expand", "notch-smooth-expand");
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
}

async function expandNotchSideways() {
  if (!settings.notchMode || isNotchExpanded || isNotchSideways) return;
  clearTimeout(notchCollapseTimer);
  isNotchSideways = true;
  notchControls.classList.remove("hidden");
  notchEq.classList.add("hidden");

  await invoke("set_notch_layout", {
    anchor: settings.notchAnchor,
    width: 380,
    height: 40,
    isExpanded: false,
    animate: true,
    spring: settings.notchSpring,
    islandShape: settings.islandShape,
  }).catch(() => {});
}

function getTargetExpandedHeight() {
  if (settings.lyricLines === "1") return settings.lyricsOnly ? 120 : 225;
  if (settings.lyricLines === "2") return settings.lyricsOnly ? 175 : 275;
  if (settings.lyricLines === "3") return settings.lyricsOnly ? 230 : 325;
  return settings.lyricsOnly ? 380 : 520;
}

async function expandNotch() {
  if (!settings.notchMode || isNotchExpanded) return;
  clearTimeout(notchCollapseTimer);
  isNotchExpanded = true;
  isNotchSideways = false;
  widgetEl.classList.remove("notch-collapsed");
  notchPill.classList.add("hidden");

  await invoke("set_notch_layout", {
    anchor: settings.notchAnchor,
    width: 400,
    height: getTargetExpandedHeight(),
    isExpanded: true,
    animate: true,
    spring: settings.notchSpring,
    islandShape: settings.islandShape,
  }).catch(() => {});
}

function scheduleNotchCollapse() {
  if (!settings.notchMode) return;
  if (!settingsPopover.classList.contains("hidden") || !queuePopover.classList.contains("hidden")) return;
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
    currentLyrics.lines.forEach((line, idx) => {
      const div = document.createElement("div");
      div.className = "lyric-line";
      div.textContent = line.text || "♪";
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

  // Update Notch pill active lyric line
  if (newIdx >= 0 && lines[newIdx]) {
    notchLyricEl.textContent = lines[newIdx].text || "♪";
  }

  const children = lyricsList.children;
  for (let i = 0; i < children.length; i++) {
    const el = children[i];
    el.classList.remove("active", "past", "hidden");

    if (settings.lyricLines === "1" && i !== newIdx) {
      el.classList.add("hidden");
    } else if (settings.lyricLines === "2" && (i < newIdx || i > newIdx + 1)) {
      el.classList.add("hidden");
    } else if (settings.lyricLines === "3" && (i < newIdx - 1 || i > newIdx + 1)) {
      el.classList.add("hidden");
    }

    if (i < newIdx) {
      el.classList.add("past");
    } else if (i === newIdx) {
      const nextTime = lines[i + 1]?.timeMs ?? (currentState.durationMs || lines[i].timeMs + 2800);
      const lineDurSec = Math.max(0.8, Math.min(8.0, (nextTime - lines[i].timeMs) / 1000));
      el.style.setProperty("--line-dur", `${lineDurSec.toFixed(2)}s`);
      el.classList.add("active");
      if (settings.autoScroll) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  }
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
      notchLyricEl.textContent = next.title || "Spotify";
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
    notchLyricEl.textContent = "Menunggu Spotify...";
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
  }
});

listen("ghost-mode-changed", (event) => {
  isGhost = Boolean(event.payload);
  ghostBtn.classList.toggle("active", isGhost);
  ghostBanner.classList.toggle("hidden", !isGhost);
  if (isGhost) {
    settingsPopover.classList.add("hidden");
    settingsBtn.classList.remove("active");
  }
});

setInterval(() => {
  if (!currentState.connected) return;

  const durationMs = currentState.durationMs;
  const posMs = getEffectivePositionMs();

  if (!isSeeking) {
    currentTimeEl.textContent = formatTime(posMs);
    totalTimeEl.textContent = formatTime(durationMs);
    const ratio = durationMs > 0 ? Math.min(1, Math.max(0, posMs / durationMs)) : 0;
    seekBar.value = Math.round(ratio * 1000);
  }

  updateActiveLyric(posMs);
}, 100);

setInterval(() => {
  if (!isCompact && !settings.notchMode) {
    saveWindowBounds();
  }
}, 2000);

// Notch Hover (sideways controls) & Click (open full) Events
notchPill.addEventListener("mouseenter", () => {
  if (settings.notchMode && settings.notchTrigger === "hover" && !isNotchExpanded) {
    expandNotchSideways();
  }
  clearTimeout(notchCollapseTimer);
});

widgetEl.addEventListener("mouseleave", () => {
  scheduleNotchCollapse();
});

notchPill.addEventListener("click", () => {
  if (settings.notchMode) {
    expandNotch();
  }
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

ghostBtn.addEventListener("click", async () => {
  await invoke("set_ghost_mode", { enabled: !isGhost });
});

lyricsOnlyBtn.addEventListener("click", () => {
  settings.lyricsOnly = !settings.lyricsOnly;
  if (settings.lyricsOnly && isCompact) {
    isCompact = false;
    lyricsToggleBtn.classList.add("active");
    lyricsSection.classList.remove("hidden");
    invoke("set_window_compact", { compact: false });
  }
  syncSettingsUI();
  saveSettings();
});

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
  await invoke("set_window_compact", { compact: isCompact });
});

settingsBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  queuePopover.classList.add("hidden");
  queueBtn.classList.remove("active");
  const open = settingsPopover.classList.toggle("hidden");
  settingsBtn.classList.toggle("active", !open);
});

queueBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  settingsPopover.classList.add("hidden");
  settingsBtn.classList.remove("active");
  const isNowHidden = queuePopover.classList.toggle("hidden");
  queueBtn.classList.toggle("active", !isNowHidden);
  if (!isNowHidden) {
    loadQueue();
  }
});

document.addEventListener("click", (e) => {
  if (!settingsPopover.contains(e.target) && !settingsBtn.contains(e.target)) {
    settingsPopover.classList.add("hidden");
    settingsBtn.classList.remove("active");
  }
  if (!queuePopover.contains(e.target) && !queueBtn.contains(e.target)) {
    queuePopover.classList.add("hidden");
    queueBtn.classList.remove("active");
  }
});

async function loadQueue() {
  queueList.innerHTML = `<div class="queue-note">Memuat antrean...</div>`;
  try {
    const tracks = await invoke("get_spotify_queue");
    queueAuthBox.classList.add("hidden");
    if (!tracks || tracks.length === 0) {
      queueList.innerHTML = `<div class="queue-note">Antrean kosong.</div>`;
      return;
    }
    queueList.innerHTML = "";
    tracks.forEach((t) => {
      const item = document.createElement("div");
      item.className = "queue-item";
      item.innerHTML = `
        ${t.coverUrl ? `<img src="${t.coverUrl}" alt="" />` : ""}
        <div class="queue-item-meta">
          <div class="queue-item-title">${t.title}</div>
          <div class="queue-item-artist">${t.artist}</div>
        </div>
      `;
      queueList.appendChild(item);
    });
  } catch (err) {
    queueAuthBox.classList.remove("hidden");
    queueList.innerHTML = "";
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

refreshQueueBtn.addEventListener("click", () => loadQueue());

// Settings Controls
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

customFontInput.addEventListener("input", () => {
  const val = customFontInput.value.trim();
  settings.fontFamily = val || "SpotifySans";
  fontBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.font.toLowerCase() === settings.fontFamily.toLowerCase());
  });
  applyVisualSettings();
  saveSettings();
});

fontSizeSlider.addEventListener("input", () => {
  settings.fontSize = parseInt(fontSizeSlider.value, 10);
  fontSizeVal.textContent = `${settings.fontSize}px`;
  document.documentElement.style.setProperty("--lyric-font-size", `${settings.fontSize}px`);
  saveSettings();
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
    syncSettingsUI();
    saveSettings();
    const prevIdx = activeLyricIndex;
    activeLyricIndex = -2;
    updateActiveLyric(getEffectivePositionMs());
    if (prevIdx >= 0) activeLyricIndex = prevIdx;
    if (!isCompact && (!settings.notchMode || isNotchExpanded)) {
      await invoke("set_notch_layout", {
        anchor: settings.notchAnchor,
        width: 400,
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

loadSettings();
