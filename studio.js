/* ==========================================================================
   Welcome 2027 — Video & Animation Studio Configuration Manager
   Handles custom texts, quotes, transitions, color themes, animation sliders,
   localStorage saving, JSON export/import, and shareable custom URLs.
   ========================================================================== */

(() => {
  "use strict";

  const STORAGE_KEY = "welcome2027_studio_config_v1";

  const THEME_PRESETS = {
    "cyber-aurora": {
      name: "Cyber Aurora",
      swatches: ["#00f5d4", "#7b2cbf", "#ff4d94"],
      intro: { a1: "#00f5d4", a2: "#7b2cbf", a3: "#ff4d94" },
      quotes: [
        { a1: "#00f5d4", a2: "#00bbf9", a3: "#9b5de5" },
        { a1: "#ffd166", a2: "#ff4d94", a3: "#ff7b00" },
        { a1: "#38bdf8", a2: "#818cf8", a3: "#f472b6" },
        { a1: "#fcd34d", a2: "#fb7185", a3: "#a855f7" }
      ],
      bridge: { a1: "#ffd166", a2: "#00f5d4", a3: "#f15bb5" },
      finale: { a1: "#ffd166", a2: "#ff4d94", a3: "#00f5d4" }
    },
    "royal-gold": {
      name: "Royal Gold",
      swatches: ["#ffd166", "#f59e0b", "#fef08a"],
      intro: { a1: "#ffd166", a2: "#b45309", a3: "#fde047" },
      quotes: [
        { a1: "#ffd166", a2: "#d97706", a3: "#fef08a" },
        { a1: "#fbbf24", a2: "#f97316", a3: "#fde68a" },
        { a1: "#fde047", a2: "#ca8a04", a3: "#fb923c" },
        { a1: "#fcd34d", a2: "#e11d48", a3: "#fef08a" }
      ],
      bridge: { a1: "#fef08a", a2: "#f59e0b", a3: "#ffd166" },
      finale: { a1: "#ffd166", a2: "#f97316", a3: "#fef08a" }
    },
    "neon-sunset": {
      name: "Neon Sunset",
      swatches: ["#ff4d94", "#ff7b00", "#a855f7"],
      intro: { a1: "#ff4d94", a2: "#ff7b00", a3: "#a855f7" },
      quotes: [
        { a1: "#fb7185", a2: "#f97316", a3: "#f43f5e" },
        { a1: "#f472b6", a2: "#a855f7", a3: "#fb923c" },
        { a1: "#ff4d94", a2: "#ec4899", a3: "#ffd166" },
        { a1: "#fb923c", a2: "#e879f9", a3: "#fb7185" }
      ],
      bridge: { a1: "#ffd166", a2: "#ff4d94", a3: "#a855f7" },
      finale: { a1: "#ff4d94", a2: "#ffd166", a3: "#c084fc" }
    },
    "emerald-galaxy": {
      name: "Emerald Galaxy",
      swatches: ["#34d399", "#00bbf9", "#4ade80"],
      intro: { a1: "#34d399", a2: "#0284c7", a3: "#22d3ee" },
      quotes: [
        { a1: "#00f5d4", a2: "#10b981", a3: "#38bdf8" },
        { a1: "#4ade80", a2: "#06b6d4", a3: "#818cf8" },
        { a1: "#22d3ee", a2: "#34d399", a3: "#a7f3d0" },
        { a1: "#38bdf8", a2: "#14b8a6", a3: "#fde047" }
      ],
      bridge: { a1: "#4ade80", a2: "#22d3ee", a3: "#00f5d4" },
      finale: { a1: "#00f5d4", a2: "#34d399", a3: "#38bdf8" }
    },
    "rainbow-prism": {
      name: "Rainbow Prism",
      swatches: ["#ff4d94", "#ffd166", "#00f5d4"],
      intro: { a1: "#ff4d94", a2: "#ffd166", a3: "#00f5d4" },
      quotes: [
        { a1: "#ff4d94", a2: "#f97316", a3: "#facc15" },
        { a1: "#4ade80", a2: "#00f5d4", a3: "#38bdf8" },
        { a1: "#6366f1", a2: "#a855f7", a3: "#ec4899" },
        { a1: "#facc15", a2: "#00f5d4", a3: "#ff4d94" }
      ],
      bridge: { a1: "#00f5d4", a2: "#ff4d94", a3: "#ffd166" },
      finale: { a1: "#ffd166", a2: "#ff4d94", a3: "#00f5d4" }
    }
  };

  const DEFAULT_CONFIG = {
    introBadge: "NEW YEAR CELEBRATION",
    oldYear: "2026",
    newYear: "2027",
    introHeadline: "A New Horizon Awaits",
    introSub: "Sit back, relax, and step into an extraordinary year.",
    quotes: [
      {
        chapter: "CHAPTER I \u00B7 DREAM",
        text: "The future belongs to those who believe in the beauty of their dreams.",
        author: "Eleanor Roosevelt",
        transition: "quote-enter-rise"
      },
      {
        chapter: "CHAPTER II \u00B7 COURAGE",
        text: "What lies behind us and what lies before us are tiny matters compared to what lies within us.",
        author: "Ralph Waldo Emerson",
        transition: "quote-enter-bloom"
      },
      {
        chapter: "CHAPTER III \u00B7 CREATE",
        text: "The best way to predict the future is to create it.",
        author: "Peter Drucker",
        transition: "quote-enter-glide"
      },
      {
        chapter: "CHAPTER IV \u00B7 WONDER",
        text: "Tomorrow is the first blank page of a 365-page book. Write a good one.",
        author: "Brad Paisley",
        transition: "quote-enter-prism"
      }
    ],
    bridgeKicker: "THE MOMENT HAS ARRIVED",
    bridgeTitle: "Get Ready for 2027",
    countdownLabel: "COUNTING DOWN TO 2027",
    countdownWords: [
      "DREAM", "BELIEVE", "CREATE", "EXPLORE", "LOVE",
      "GROW", "SHINE", "THRIVE", "INSPIRE", "IGNITE"
    ],
    finaleEyebrow: "WELCOME TO THE FUTURE",
    finaleTitle: "HAPPY NEW YEAR",
    finaleMessage: "May your year shine with bold dreams, boundless joy, and unforgettable miles ahead.",
    creatorName: "Jeffrey Yambao",
    themeId: "cyber-aurora",
    auroraSpeed: 1.0,
    particleDensity: 1.0,
    fireworksIntensity: 1.0,
    confettiEnabled: true,
    musicBpm: 124,
    exportWithMusic: true
  };

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function sanitizeConfig(raw) {
    const base = deepClone(DEFAULT_CONFIG);
    if (!raw || typeof raw !== "object") return base;

    const strKeys = [
      "introBadge", "oldYear", "newYear", "introHeadline", "introSub",
      "bridgeKicker", "bridgeTitle", "countdownLabel",
      "finaleEyebrow", "finaleTitle", "finaleMessage", "creatorName"
    ];
    strKeys.forEach((k) => {
      if (typeof raw[k] === "string" && raw[k].trim().length > 0) {
        base[k] = raw[k].trim().slice(0, 220);
      }
    });

    if (Array.isArray(raw.quotes) && raw.quotes.length === 4) {
      const validTrans = ["quote-enter-rise", "quote-enter-bloom", "quote-enter-glide", "quote-enter-prism"];
      base.quotes = raw.quotes.map((q, idx) => ({
        chapter: typeof q?.chapter === "string" && q.chapter.trim() ? q.chapter.trim().slice(0, 60) : base.quotes[idx].chapter,
        text: typeof q?.text === "string" && q.text.trim() ? q.text.trim().slice(0, 240) : base.quotes[idx].text,
        author: typeof q?.author === "string" && q.author.trim() ? q.author.trim().slice(0, 80) : base.quotes[idx].author,
        transition: validTrans.includes(q?.transition) ? q.transition : base.quotes[idx].transition
      }));
    }

    if (Array.isArray(raw.countdownWords) && raw.countdownWords.length > 0) {
      const words = raw.countdownWords
        .map((w) => String(w || "").trim().toUpperCase().slice(0, 18))
        .filter(Boolean);
      if (words.length > 0) {
        base.countdownWords = Array.from({ length: 10 }, (_, i) => words[i % words.length]);
      }
    }

    if (typeof raw.themeId === "string" && THEME_PRESETS[raw.themeId]) {
      base.themeId = raw.themeId;
    }

    if (Number.isFinite(Number(raw.auroraSpeed))) {
      base.auroraSpeed = Math.max(0.3, Math.min(2.5, Number(raw.auroraSpeed)));
    }
    if (Number.isFinite(Number(raw.particleDensity))) {
      base.particleDensity = Math.max(0.4, Math.min(2.0, Number(raw.particleDensity)));
    }
    if (Number.isFinite(Number(raw.fireworksIntensity))) {
      base.fireworksIntensity = Math.max(0.5, Math.min(2.0, Number(raw.fireworksIntensity)));
    }
    if (typeof raw.confettiEnabled === "boolean") {
      base.confettiEnabled = raw.confettiEnabled;
    }
    if (Number.isFinite(Number(raw.musicBpm))) {
      base.musicBpm = Math.max(100, Math.min(144, Math.round(Number(raw.musicBpm))));
    }
    if (typeof raw.exportWithMusic === "boolean") {
      base.exportWithMusic = raw.exportWithMusic;
    }

    return base;
  }

  function encodeUtf8Base64(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function decodeUtf8Base64(b64) {
    const padded = b64.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((b64.length + 3) % 4);
    const bin = atob(padded);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  class VideoStudioManager {
    constructor() {
      this.config = this.loadInitialConfig();
    }

    loadInitialConfig() {
      // 1. Check URL hash (#cfg=...) for shared custom projects
      try {
        const hash = window.location.hash || "";
        const match = hash.match(/cfg=([^&]+)/);
        if (match && match[1]) {
          const decoded = JSON.parse(decodeUtf8Base64(match[1]));
          return sanitizeConfig(decoded);
        }
      } catch (_) {
        // Ignore malformed share hash
      }

      // 2. Check localStorage saved project
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          return sanitizeConfig(JSON.parse(saved));
        }
      } catch (_) {
        // Ignore storage errors
      }

      return deepClone(DEFAULT_CONFIG);
    }

    getTheme() {
      return THEME_PRESETS[this.config.themeId] || THEME_PRESETS["cyber-aurora"];
    }

    updateConfig(partial) {
      this.config = sanitizeConfig({ ...this.config, ...partial });
      this.saveToStorage();
      return this.config;
    }

    saveToStorage() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.config));
        return true;
      } catch (_) {
        return false;
      }
    }

    resetDefaults() {
      this.config = deepClone(DEFAULT_CONFIG);
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (_) {
        // Ignore
      }
      if (window.location.hash.includes("cfg=")) {
        try {
          window.history.replaceState(null, "", window.location.pathname + window.location.search);
        } catch (_) {
          // Ignore
        }
      }
      return this.config;
    }

    buildShareableUrl() {
      const encoded = encodeUtf8Base64(JSON.stringify(this.config));
      const base = `${window.location.origin}${window.location.pathname}`;
      return `${base}#cfg=${encoded}`;
    }

    downloadProjectJson() {
      const blob = new Blob([JSON.stringify(this.config, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const safeName = (this.config.creatorName || "2027").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "");
      const a = document.createElement("a");
      a.href = url;
      a.download = `Welcome-${this.config.newYear}-${safeName || "Project"}.json`;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 1500);
    }

    importProjectJson(jsonText) {
      const parsed = JSON.parse(jsonText);
      this.config = sanitizeConfig(parsed);
      this.saveToStorage();
      return this.config;
    }
  }

  window.STUDIO_THEME_PRESETS = THEME_PRESETS;
  window.VideoStudioManager = VideoStudioManager;
})();
