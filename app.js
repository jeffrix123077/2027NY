/* ==========================================================================
   Welcome 2027 — 60-Second Choreographed Celebration Engine
   Created by Jeffrey Yambao
   Tesla Model 3 Landscape Browser + 1080p HD Facebook Video Exporter
   ========================================================================== */

(() => {
  "use strict";

  // --------------------------------------------------------------------------
  // Timeline Configuration (Total: 60.0 seconds + Fireworks Finale)
  // --------------------------------------------------------------------------
  const SHOW_DURATION = 60.0;
  const COUNTDOWN_START = 50.0;
  const EXPORT_TOTAL_DURATION = 72.0; // 60s show + 12s finale & credit for Facebook
  const LOOP_FINALE_WAIT = 18.0;

  // --------------------------------------------------------------------------
  // Studio Config Manager + Dynamic Timeline Helpers
  // --------------------------------------------------------------------------
  const studio = new window.VideoStudioManager();

  const QUOTE_TIMINGS = [
    { start: 7.5, end: 17.5 },
    { start: 17.5, end: 27.5 },
    { start: 27.5, end: 37.5 },
    { start: 37.5, end: 47.0 }
  ];

  function getIntroPalette() {
    return studio.getTheme().intro;
  }

  function getBridgePalette() {
    return studio.getTheme().bridge;
  }

  function getFinalePalette() {
    return studio.getTheme().finale;
  }

  function getDynamicQuotes() {
    const themeQuotes = studio.getTheme().quotes;
    return studio.config.quotes.map((q, idx) => ({
      start: QUOTE_TIMINGS[idx].start,
      end: QUOTE_TIMINGS[idx].end,
      chapter: q.chapter,
      text: q.text,
      author: q.author,
      transition: q.transition,
      palette: themeQuotes[idx] || themeQuotes[0]
    }));
  }

  // 10 -> 1 Countdown themes (words pulled dynamically from studio.config.countdownWords)
  const COUNTDOWN_STEPS = [
    { num: 10, word: "DREAM",   a1: "#00f5d4", a2: "#00bbf9", a3: "#9b5de5", freq: 392.0 },
    { num: 9,  word: "BELIEVE", a1: "#38bdf8", a2: "#6366f1", a3: "#ec4899", freq: 415.3 },
    { num: 8,  word: "CREATE",  a1: "#a855f7", a2: "#ec4899", a3: "#f43f5e", freq: 440.0 },
    { num: 7,  word: "EXPLORE", a1: "#f472b6", a2: "#fb7185", a3: "#f59e0b", freq: 466.16 },
    { num: 6,  word: "LOVE",    a1: "#fb7185", a2: "#f97316", a3: "#facc15", freq: 493.88 },
    { num: 5,  word: "GROW",    a1: "#f97316", a2: "#facc15", a3: "#4ade80", freq: 523.25 },
    { num: 4,  word: "SHINE",   a1: "#facc15", a2: "#34d399", a3: "#22d3ee", freq: 587.33 },
    { num: 3,  word: "THRIVE",  a1: "#34d399", a2: "#00f5d4", a3: "#38bdf8", freq: 659.25 },
    { num: 2,  word: "INSPIRE", a1: "#22d3ee", a2: "#a855f7", a3: "#ff4d94", freq: 739.99 },
    { num: 1,  word: "IGNITE",  a1: "#ffd166", a2: "#ff4d94", a3: "#00f5d4", freq: 880.0 }
  ];

  function getCountdownStep(num) {
    const idx = Math.max(0, Math.min(9, 10 - num));
    const base = COUNTDOWN_STEPS[idx];
    const customWords = studio.config.countdownWords;
    return {
      ...base,
      word: (customWords && customWords[idx]) ? customWords[idx] : base.word
    };
  }

  const RING_CIRCUMFERENCE = 2 * Math.PI * 114;

  // --------------------------------------------------------------------------
  // DOM Elements
  // --------------------------------------------------------------------------
  const rootStyle = document.documentElement.style;
  const canvas = document.getElementById("fx-canvas");
  const ctx = canvas.getContext("2d", { alpha: true });

  const scenes = {
    intro: document.getElementById("scene-intro"),
    quote: document.getElementById("scene-quote"),
    bridge: document.getElementById("scene-bridge"),
    countdown: document.getElementById("scene-countdown"),
    finale: document.getElementById("scene-finale")
  };

  const quoteFrame = document.querySelector(".quote-frame");
  const quoteChapterEl = document.getElementById("quote-chapter");
  const quoteTextEl = document.getElementById("quote-text");
  const quoteAuthorEl = document.getElementById("quote-author");

  const dialProgressEl = document.getElementById("dial-progress");
  const gradStop1 = document.getElementById("grad-stop-1");
  const gradStop2 = document.getElementById("grad-stop-2");
  const gradStop3 = document.getElementById("grad-stop-3");
  const countdownNumEl = document.getElementById("countdown-number");
  const countdownWordEl = document.getElementById("countdown-word");

  const introBadgeEl = document.getElementById("intro-badge-text");
  const introOldYearEl = document.getElementById("intro-old-year");
  const introNewYearEl = document.getElementById("intro-new-year");
  const introHeadlineEl = document.getElementById("intro-headline-text");
  const introSubEl = document.getElementById("intro-sub-text");
  const bridgeKickerEl = document.getElementById("bridge-kicker-text");
  const bridgeTitleEl = document.getElementById("bridge-title-text");
  const countdownLabelEl = document.getElementById("countdown-label-text");
  const finaleEyebrowEl = document.getElementById("finale-eyebrow-text");
  const finaleTitleEl = document.getElementById("finale-title-text");
  const finaleYearEl = document.getElementById("finale-year-text");
  const finaleMessageEl = document.getElementById("finale-message-text");
  const creatorNameEl = document.getElementById("creator-name-text");

  const stageEl = document.getElementById("stage");
  const finaleClockEl = document.getElementById("finale-live-clock");
  const btnFinaleGame = document.getElementById("btn-finale-game");
  const btnFinaleReplay = document.getElementById("btn-finale-replay");
  const btnFinaleStudio = document.getElementById("btn-finale-studio");
  const btnFinaleExport = document.getElementById("btn-finale-export");

  const hudEl = document.getElementById("hud");
  const hudBrandEl = document.getElementById("hud-brand");
  const hudTimerEl = document.getElementById("hud-timer");
  const progressFillEl = document.getElementById("progress-fill");
  const musicUnlockPill = document.getElementById("music-unlock-pill");

  const btnPlayGame = document.getElementById("btn-play-game");
  const btnPlayPause = document.getElementById("btn-play-pause");
  const iconPause = document.getElementById("icon-pause");
  const iconPlay = document.getElementById("icon-play");
  const btnRestart = document.getElementById("btn-restart");
  const btnSound = document.getElementById("btn-sound");
  const iconSoundOff = document.getElementById("icon-sound-off");
  const iconSoundOn = document.getElementById("icon-sound-on");
  const btnStudio = document.getElementById("btn-studio");
  const btnExport = document.getElementById("btn-export");
  const btnLoop = document.getElementById("btn-loop");
  const btnFullscreen = document.getElementById("btn-fullscreen");
  const btnTutorial = document.getElementById("btn-tutorial");
  const btnFinaleTutorial = document.getElementById("btn-finale-tutorial");

  // Studio Editor Modal Elements
  const studioModal = document.getElementById("studio-modal");
  const btnCloseStudio = document.getElementById("btn-close-studio");
  const studioTabs = Array.from(document.querySelectorAll(".studio-tab"));
  const studioPanels = Array.from(document.querySelectorAll(".studio-panel"));
  const studioPreviewBtns = Array.from(document.querySelectorAll("[data-preview-sec]"));
  const studioThemeCards = Array.from(document.querySelectorAll("[data-theme]"));
  const studioQuoteCards = Array.from(document.querySelectorAll(".studio-quote-card"));
  const edIntroBadge = document.getElementById("ed-intro-badge");
  const edOldYear = document.getElementById("ed-old-year");
  const edNewYear = document.getElementById("ed-new-year");
  const edIntroHeadline = document.getElementById("ed-intro-headline");
  const edIntroSub = document.getElementById("ed-intro-sub");
  const edBridgeKicker = document.getElementById("ed-bridge-kicker");
  const edBridgeTitle = document.getElementById("ed-bridge-title");
  const edCountdownLabel = document.getElementById("ed-countdown-label");
  const edCountdownWords = document.getElementById("ed-countdown-words");
  const edFinaleEyebrow = document.getElementById("ed-finale-eyebrow");
  const edFinaleTitle = document.getElementById("ed-finale-title");
  const edFinaleMessage = document.getElementById("ed-finale-message");
  const edCreatorName = document.getElementById("ed-creator-name");
  const edAuroraSpeed = document.getElementById("ed-aurora-speed");
  const edParticleDensity = document.getElementById("ed-particle-density");
  const edFireworksIntensity = document.getElementById("ed-fireworks-intensity");
  const edMusicBpm = document.getElementById("ed-music-bpm");
  const valAuroraSpeed = document.getElementById("val-aurora-speed");
  const valParticleDensity = document.getElementById("val-particle-density");
  const valFireworksIntensity = document.getElementById("val-fireworks-intensity");
  const valMusicBpm = document.getElementById("val-music-bpm");
  const edConfetti = document.getElementById("ed-confetti");
  const edExportMusic = document.getElementById("ed-export-music");
  const btnStudioCreateVideo = document.getElementById("btn-studio-create-video");
  const btnStudioCopyLink = document.getElementById("btn-studio-copy-link");
  const btnStudioDownloadJson = document.getElementById("btn-studio-download-json");
  const btnStudioImportJson = document.getElementById("btn-studio-import-json");
  const inputImportJson = document.getElementById("input-import-json");
  const btnStudioReset = document.getElementById("btn-studio-reset");
  const btnStudioSave = document.getElementById("btn-studio-save");
  const btnStudioApplyVideo = document.getElementById("btn-studio-apply-video");
  const toastPill = document.getElementById("toast-pill");

  // Tesla Model 3 (2023) Light Show UI Elements
  const btnLightShow = document.getElementById("btn-lightshow");
  const btnFinaleLightShow = document.getElementById("btn-finale-lightshow");
  const lightShowHud = document.getElementById("lightshow-hud");
  const lsTimerEl = document.getElementById("ls-timer");
  const btnLsPlayPause = document.getElementById("btn-ls-play-pause");
  const btnLsRestart = document.getElementById("btn-ls-restart");
  const btnLsCabinSync = document.getElementById("btn-ls-cabin-sync");
  const btnLsOpenUsb = document.getElementById("btn-ls-open-usb");
  const btnLsExit = document.getElementById("btn-ls-exit");
  const lightShowUsbModal = document.getElementById("lightshow-usb-modal");
  const btnCloseLsUsb = document.getElementById("btn-close-ls-usb");
  const lsSpecStrip = document.getElementById("ls-spec-strip");
  const lsOptClosures = document.getElementById("ls-opt-closures");
  const lsOptTrunk = document.getElementById("ls-opt-trunk");
  const btnLsDownloadZip = document.getElementById("btn-ls-download-zip");
  const btnLsDownloadFseq = document.getElementById("btn-ls-download-fseq");
  const btnLsDownloadWav = document.getElementById("btn-ls-download-wav");
  const lsExportStatus = document.getElementById("ls-export-status");

  const teslaShow = new window.TeslaModel3LightShow();
  let lightShowUsbOpen = false;
  let lightShowElapsed = 0;
  let lightShowPlaying = true;
  let lightShowLastCountdown = -1;
  let lightShowBridgeRiserFired = false;
  let lightShowFinaleFired = false;

  let studioOpen = false;
  let wasPlayingBeforeStudio = true;
  let selectedThemeDraft = studio.config.themeId;
  let toastTimer = null;

  // Embedded Game UI Elements
  const gameHud = document.getElementById("game-hud");
  const gameScoreEl = document.getElementById("game-score");
  const gameComboEl = document.getElementById("game-combo");
  const gameTimeEl = document.getElementById("game-time");
  const gameTipBanner = document.getElementById("game-tip-banner");
  const btnGameGuide = document.getElementById("btn-game-guide");
  const btnExitGame = document.getElementById("btn-exit-game");
  const gameOverModal = document.getElementById("game-over-modal");
  const gameOverRank = document.getElementById("game-over-rank");
  const gameOverScore = document.getElementById("game-over-score");
  const gameOverBest = document.getElementById("game-over-best");
  const gameOverCombo = document.getElementById("game-over-combo");
  const gameOverPopped = document.getElementById("game-over-popped");
  const btnCopyScore = document.getElementById("btn-copy-score");
  const btnGameAgain = document.getElementById("btn-game-again");
  const btnGameToShow = document.getElementById("btn-game-to-show");

  // Tutorial Modal Elements
  const tutorialModal = document.getElementById("tutorial-modal");
  const tutorialSlides = Array.from(document.querySelectorAll(".tutorial-slide"));
  const tutorialDots = Array.from(document.querySelectorAll(".tut-dot"));
  const tutorialCounter = document.getElementById("tutorial-step-counter");
  const btnCloseTutorial = document.getElementById("btn-close-tutorial");
  const btnTutPrev = document.getElementById("btn-tut-prev");
  const btnTutNext = document.getElementById("btn-tut-next");
  const btnTutStartShow = document.getElementById("btn-tut-start-show");
  const btnTutPlayGame = document.getElementById("btn-tut-play-game");

  // Export Modal & Recording Banner
  const exportModal = document.getElementById("export-modal");
  const exportFormatNote = document.getElementById("export-format-note");
  const btnCancelExport = document.getElementById("btn-cancel-export");
  const btnStartExport = document.getElementById("btn-start-export");
  const recBanner = document.getElementById("rec-banner");
  const recStatusText = document.getElementById("rec-status-text");
  const btnStopRec = document.getElementById("btn-stop-rec");

  const TUTORIAL_SEEN_KEY = "welcome2027_seen_tutorial_v1";
  let tutorialOpen = false;
  let tutorialSlideIndex = 0;
  let wasPlayingBeforeTutorial = true;

  // --------------------------------------------------------------------------
  // Music & Embedded Game Engine Instances
  // --------------------------------------------------------------------------
  const music = new window.NewYearMusicEngine();
  let lastShareText = "";
  const game = new window.FireworkFrenzyGame({
    onExplode: (x, y, palette) => explodeFirework(x, y, palette),
    onShockwave: (x, y, color, maxR) => spawnShockwave(x, y, color, maxR),
    onComboHit: (combo, isBonus) => music.playComboHit(combo, isBonus),
    onDudBuzz: () => music.playDudBuzz(),
    onHudUpdate: ({ score, combo, timeLeft, fever }) => {
      gameScoreEl.textContent = score.toLocaleString();
      const mult = Math.min(5, 1 + Math.floor(Math.max(0, combo - 1) / 3));
      gameComboEl.textContent = `x${mult}`;
      gameTimeEl.textContent = `${Math.ceil(timeLeft)}s`;
      gameTimeEl.classList.toggle("fever", fever);
      if (fever) {
        gameTipBanner.textContent = "FEVER TIME! Tap everything glowing!";
      }
    },
    onGameOver: ({ score, bestScore, maxCombo, popped, rank, shareText }) => {
      lastShareText = shareText;
      gameOverRank.textContent = `${rank.emoji} ${rank.title}`;
      gameOverScore.textContent = score.toLocaleString();
      gameOverBest.textContent = bestScore.toLocaleString();
      gameOverCombo.textContent = `x${Math.min(5, 1 + Math.floor((maxCombo - 1) / 3))} (${maxCombo})`;
      gameOverPopped.textContent = String(popped);
      btnCopyScore.textContent = "Copy Score for Facebook";
      gameOverModal.classList.remove("hidden");
      spawnConfettiBurst(60);
      music.playFinaleFanfare();
    }
  });

  // --------------------------------------------------------------------------
  // State
  // --------------------------------------------------------------------------
  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  let elapsed = 0;
  let isPlaying = true;
  let isLooping = false;
  let soundEnabled = false;

  let currentSceneKey = null;
  let currentQuoteIndex = -1;
  let lastCountdownNum = -1;
  let finaleTriggered = false;
  let quoteSwapTimer = null;

  let hudHideTimeout = null;
  let lastFrameTime = performance.now();
  let fireworkCooldown = 0;

  // Video Export State (1920x1080 HD Offscreen Compositor)
  let isRecording = false;
  let mediaRecorder = null;
  let recordedChunks = [];
  let activeMimeType = "";
  const REC_W = 1920;
  const REC_H = 1080;
  const recCanvas = document.createElement("canvas");
  recCanvas.width = REC_W;
  recCanvas.height = REC_H;
  const recCtx = recCanvas.getContext("2d", { alpha: false });

  // Color state for smooth canvas transitions
  const initialIntroPalette = getIntroPalette();
  let targetColors = {
    c1: hexToRgb(initialIntroPalette.a1),
    c2: hexToRgb(initialIntroPalette.a2),
    c3: hexToRgb(initialIntroPalette.a3)
  };
  let currentColors = {
    c1: { ...targetColors.c1 },
    c2: { ...targetColors.c2 },
    c3: { ...targetColors.c3 }
  };

  // --------------------------------------------------------------------------
  // Canvas Particle & Visual Effects Engine (Normalized-friendly for HD Export)
  // --------------------------------------------------------------------------
  const stars = [];
  const bokehs = [];
  const shockwaves = [];
  const rockets = [];
  const sparks = [];
  const confetti = [];

  function initCanvasEntities() {
    const density = studio.config.particleDensity || 1.0;
    stars.length = 0;
    const baseStars = Math.min(165, Math.floor((width * height) / 9200));
    const starCount = Math.max(40, Math.min(320, Math.round(baseStars * density)));
    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.7 + 0.45,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 1.8 + 0.6
      });
    }

    bokehs.length = 0;
    const bokehCount = Math.max(12, Math.min(72, Math.round(34 * density)));
    for (let i = 0; i < bokehCount; i++) {
      bokehs.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 26,
        vy: -Math.random() * 24 - 8,
        r: Math.random() * 18 + 6,
        alpha: Math.random() * 0.24 + 0.06,
        colorSlot: i % 3
      });
    }
  }

  function resizeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initCanvasEntities();
  }

  function spawnShockwave(x, y, colorHex, maxRadius) {
    shockwaves.push({
      x,
      y,
      r: 24,
      maxR: maxRadius || Math.min(width, height) * 0.55,
      color: colorHex,
      alpha: 0.9
    });
  }

  function spawnRingBurst(x, y, colors, count = 42, speedScale = 1) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16;
      const speed = (140 + Math.random() * 220) * speedScale;
      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1.0,
        decay: 0.75 + Math.random() * 0.55,
        size: Math.random() * 3.2 + 1.8,
        color: colors[i % colors.length],
        gravity: 95,
        drag: 0.965,
        trail: []
      });
    }
  }

  function launchFirework(targetX, targetY) {
    const x = targetX !== undefined ? targetX : width * (0.14 + Math.random() * 0.72);
    const y = targetY !== undefined ? targetY : height * (0.14 + Math.random() * 0.42);
    const palettes = [
      ["#ffd166", "#ff4d94", "#ffffff"],
      ["#00f5d4", "#00bbf9", "#ffffff"],
      ["#a855f7", "#f472b6", "#fde047"],
      ["#fb7185", "#f97316", "#fef08a"],
      ["#34d399", "#38bdf8", "#c084fc"]
    ];
    const palette = palettes[Math.floor(Math.random() * palettes.length)];

    rockets.push({
      x: x + (Math.random() - 0.5) * 90,
      y: height + 10,
      tx: x,
      ty: y,
      speed: 740 + Math.random() * 220,
      palette,
      trail: []
    });
  }

  function explodeFirework(x, y, palette) {
    const fwScale = studio.config.fireworksIntensity || 1.0;
    const count = Math.round((56 + Math.floor(Math.random() * 28)) * fwScale);
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 70 + Math.random() * 310;
      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1.0,
        decay: 0.52 + Math.random() * 0.45,
        size: Math.random() * 3.0 + 1.5,
        color: palette[i % palette.length],
        gravity: 165,
        drag: 0.962,
        trail: []
      });
    }
    spawnShockwave(x, y, palette[0], 170 + Math.random() * 80);
    music.playFireworkPop();
  }

  function spawnConfettiBurst(count = 75, force = false) {
    if (!force && !studio.config.confettiEnabled) return;
    const colors = ["#ffd166", "#ff4d94", "#00f5d4", "#9b5de5", "#38bdf8", "#ffffff"];
    for (let i = 0; i < count; i++) {
      confetti.push({
        x: Math.random() * width,
        y: -20 - Math.random() * height * 0.4,
        vx: (Math.random() - 0.5) * 70,
        vy: 65 + Math.random() * 110,
        w: 7 + Math.random() * 7,
        h: 4 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 6,
        color: colors[i % colors.length],
        alpha: 0.88
      });
    }
  }

  // --------------------------------------------------------------------------
  // Color & Math Utilities
  // --------------------------------------------------------------------------
  function hexToRgb(hex) {
    const clean = hex.replace("#", "");
    const num = parseInt(clean, 16);
    return {
      r: (num >> 16) & 255,
      g: (num >> 8) & 255,
      b: num & 255
    };
  }

  function lerpColor(curr, target, factor) {
    curr.r += (target.r - curr.r) * factor;
    curr.g += (target.g - curr.g) * factor;
    curr.b += (target.b - curr.b) * factor;
  }

  function rgbaStr(c, a) {
    return `rgba(${Math.round(c.r)}, ${Math.round(c.g)}, ${Math.round(c.b)}, ${a})`;
  }

  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - clamp01(t), 3);
  }

  function applyPalette(palette) {
    rootStyle.setProperty("--accent-1", palette.a1);
    rootStyle.setProperty("--accent-2", palette.a2);
    rootStyle.setProperty("--accent-3", palette.a3);

    gradStop1.setAttribute("stop-color", palette.a1);
    gradStop2.setAttribute("stop-color", palette.a2);
    gradStop3.setAttribute("stop-color", palette.a3);

    targetColors.c1 = hexToRgb(palette.a1);
    targetColors.c2 = hexToRgb(palette.a2);
    targetColors.c3 = hexToRgb(palette.a3);
  }

  // --------------------------------------------------------------------------
  // Scene & Timeline Choreography
  // --------------------------------------------------------------------------
  function activateScene(key) {
    if (currentSceneKey === key) return;
    Object.entries(scenes).forEach(([k, el]) => {
      if (k === key) {
        el.classList.remove("exiting");
        el.classList.add("active");
      } else if (el.classList.contains("active")) {
        el.classList.remove("active");
        el.classList.add("exiting");
      }
    });
    currentSceneKey = key;
  }

  function showQuote(index, forceRefresh = false) {
    if (!forceRefresh && currentQuoteIndex === index) return;
    const isFirstQuote = currentQuoteIndex === -1 || forceRefresh;
    currentQuoteIndex = index;
    const quotes = getDynamicQuotes();
    const q = quotes[index];
    if (!q) return;

    applyPalette(q.palette);

    const applyContent = () => {
      quoteChapterEl.textContent = q.chapter;
      quoteTextEl.textContent = q.text;
      quoteAuthorEl.textContent = `\u2014 ${q.author}`;

      quoteFrame.classList.remove(
        "quote-swap-out",
        "quote-enter-rise",
        "quote-enter-bloom",
        "quote-enter-glide",
        "quote-enter-prism"
      );
      void quoteFrame.offsetWidth;
      quoteFrame.classList.add(q.transition);

      spawnShockwave(width * 0.5, height * 0.5, q.palette.a1, Math.min(width, height) * 0.45);
    };

    if (quoteSwapTimer) {
      clearTimeout(quoteSwapTimer);
      quoteSwapTimer = null;
    }

    if (isFirstQuote) {
      applyContent();
    } else {
      quoteFrame.classList.add("quote-swap-out");
      quoteSwapTimer = setTimeout(applyContent, 360);
    }
  }

  function updateCountdown(t) {
    const remaining = Math.max(0, SHOW_DURATION - t);
    const num = Math.min(10, Math.max(1, Math.ceil(remaining)));
    const progress = (t - COUNTDOWN_START) / (SHOW_DURATION - COUNTDOWN_START);

    dialProgressEl.style.strokeDasharray = String(RING_CIRCUMFERENCE);
    dialProgressEl.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - Math.min(1, progress)));

    if (num !== lastCountdownNum) {
      lastCountdownNum = num;
      const step = getCountdownStep(num);
      applyPalette({ a1: step.a1, a2: step.a2, a3: step.a3 });

      countdownNumEl.textContent = String(step.num);
      countdownWordEl.textContent = step.word;

      countdownNumEl.classList.remove("pop");
      countdownWordEl.classList.remove("pop");
      void countdownNumEl.offsetWidth;
      countdownNumEl.classList.add("pop");
      countdownWordEl.classList.add("pop");

      spawnShockwave(width * 0.5, height * 0.5, step.a1, Math.min(width, height) * 0.52);
      spawnRingBurst(width * 0.5, height * 0.5, [step.a1, step.a2, step.a3, "#ffffff"], 34, 0.95);
      music.playCountdownChime(step.freq);

      if (num === 3) {
        music.playRiser(2.8);
      }
    }
  }

  function triggerFinale() {
    if (finaleTriggered) return;
    finaleTriggered = true;
    const fPal = getFinalePalette();
    applyPalette(fPal);
    activateScene("finale");

    const burstPoints = [
      [0.25, 0.3],
      [0.5, 0.24],
      [0.75, 0.3],
      [0.35, 0.42],
      [0.65, 0.42]
    ];
    burstPoints.forEach(([px, py], idx) => {
      setTimeout(() => {
        explodeFirework(
          width * px,
          height * py,
          idx % 2 === 0
            ? [fPal.a1, fPal.a2, "#ffffff"]
            : [fPal.a3, fPal.a2, fPal.a1]
        );
      }, idx * 180);
    });

    spawnConfettiBurst(85);
    music.playFinaleFanfare();
    updateLiveClock();
  }

  function formatMMSS(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  function updateTimeline(t) {
    music.setTransport(isPlaying, t);

    const clampedSec = Math.min(SHOW_DURATION, t);
    hudTimerEl.textContent =
      t >= SHOW_DURATION
        ? `${studio.config.newYear} \u00B7 CELEBRATE`
        : `${formatMMSS(clampedSec)} / 01:00`;

    progressFillEl.style.width = `${Math.min(100, (t / SHOW_DURATION) * 100)}%`;

    if (t < 7.5) {
      if (currentSceneKey !== "intro") {
        applyPalette(getIntroPalette());
        activateScene("intro");
      }
    } else if (t < 47.0) {
      activateScene("quote");
      const quotes = getDynamicQuotes();
      const qIdx = quotes.findIndex((q) => t >= q.start && t < q.end);
      if (qIdx !== -1) {
        showQuote(qIdx);
      }
    } else if (t < COUNTDOWN_START) {
      if (currentSceneKey !== "bridge") {
        const bPal = getBridgePalette();
        applyPalette(bPal);
        activateScene("bridge");
        spawnShockwave(width * 0.5, height * 0.5, bPal.a1, Math.min(width, height) * 0.6);
        music.playRiser(2.7);
      }
    } else if (t < SHOW_DURATION) {
      activateScene("countdown");
      updateCountdown(t);
    } else {
      triggerFinale();
      if (isRecording) {
        // Gentle audio fade-out in final 1.4 seconds of the 1:12 Facebook export
        if (t >= EXPORT_TOTAL_DURATION - 1.4) {
          const fadeLeft = clamp01((EXPORT_TOTAL_DURATION - t) / 1.4);
          music.setFadeMultiplier(fadeLeft);
        }
        recStatusText.textContent = `REC ${formatMMSS(t)} / ${formatMMSS(EXPORT_TOTAL_DURATION)} \u00B7 1080p HD`;
        if (t >= EXPORT_TOTAL_DURATION) {
          stopVideoExport();
        }
      } else if (isLooping && t >= SHOW_DURATION + LOOP_FINALE_WAIT) {
        restartShow();
      }
    }

    if (isRecording && t < SHOW_DURATION) {
      recStatusText.textContent = `REC ${formatMMSS(t)} / ${formatMMSS(EXPORT_TOTAL_DURATION)} \u00B7 1080p HD`;
    }
  }

  function restartShow() {
    elapsed = 0;
    currentSceneKey = null;
    currentQuoteIndex = -1;
    lastCountdownNum = -1;
    finaleTriggered = false;
    fireworkCooldown = 0;
    rockets.length = 0;
    confetti.length = 0;
    if (quoteSwapTimer) {
      clearTimeout(quoteSwapTimer);
      quoteSwapTimer = null;
    }
    isPlaying = true;
    music.resetPhase();
    syncPlayPauseUI();
    updateTimeline(0);
    spawnShockwave(width * 0.5, height * 0.5, getIntroPalette().a1, Math.min(width, height) * 0.4);
  }

  // --------------------------------------------------------------------------
  // Live Midnight Clock for New Year's Eve 2026 -> 2027
  // --------------------------------------------------------------------------
  function updateLiveClock() {
    if (!finaleClockEl) return;
    const now = new Date();
    const target2027 = new Date(2027, 0, 1, 0, 0, 0);
    const diffMs = target2027 - now;

    if (diffMs > 0 && diffMs < 86400000 * 3) {
      const totalSec = Math.floor(diffMs / 1000);
      const hrs = Math.floor(totalSec / 3600);
      const mins = Math.floor((totalSec % 3600) / 60);
      const secs = totalSec % 60;
      finaleClockEl.textContent = `REAL-TIME MIDNIGHT COUNTDOWN  \u00B7  ${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    } else {
      const timeStr = now.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      });
      finaleClockEl.textContent = `LOCAL TIME  \u00B7  ${timeStr}`;
    }
  }

  setInterval(() => {
    if (finaleTriggered) updateLiveClock();
  }, 1000);

  // --------------------------------------------------------------------------
  // Live Canvas Effects Rendering
  // --------------------------------------------------------------------------
  function drawAurora(targetCtx, targetW, targetH, timeSec) {
    targetCtx.save();
    targetCtx.globalCompositeOperation = "screen";
    const speedMult = studio.config.auroraSpeed || 1.0;

    const waves = [
      { color: currentColors.c1, amp: targetH * 0.09, yBase: targetH * 0.34, speed: 0.45 * speedMult, freq: 0.0022 * (1280 / targetW) },
      { color: currentColors.c2, amp: targetH * 0.11, yBase: targetH * 0.52, speed: -0.35 * speedMult, freq: 0.0018 * (1280 / targetW) },
      { color: currentColors.c3, amp: targetH * 0.08, yBase: targetH * 0.68, speed: 0.55 * speedMult, freq: 0.0026 * (1280 / targetW) }
    ];

    const stepX = Math.max(24, Math.floor(targetW / 38));

    for (let w = 0; w < waves.length; w++) {
      const wave = waves[w];
      targetCtx.beginPath();
      targetCtx.moveTo(0, targetH);
      for (let x = 0; x <= targetW + stepX; x += stepX) {
        const y =
          wave.yBase +
          Math.sin(x * wave.freq + timeSec * wave.speed + w * 1.4) * wave.amp +
          Math.cos(x * wave.freq * 0.6 - timeSec * wave.speed * 0.7) * (wave.amp * 0.45);
        targetCtx.lineTo(x, y);
      }
      targetCtx.lineTo(targetW, targetH);
      targetCtx.closePath();

      const grad = targetCtx.createLinearGradient(0, wave.yBase - wave.amp * 1.4, 0, wave.yBase + targetH * 0.32);
      grad.addColorStop(0, rgbaStr(wave.color, 0.0));
      grad.addColorStop(0.28, rgbaStr(wave.color, 0.13));
      grad.addColorStop(0.6, rgbaStr(wave.color, 0.045));
      grad.addColorStop(1, rgbaStr(wave.color, 0.0));

      targetCtx.fillStyle = grad;
      targetCtx.fill();
    }

    targetCtx.restore();
  }

  // --------------------------------------------------------------------------
  // 1080p HD Video Compositor for Facebook Export (Draws Everything Cleanly)
  // --------------------------------------------------------------------------
  function drawRoundedRectPath(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
  }

  function wrapCanvasText(c, text, maxWidth) {
    const words = text.split(" ");
    const lines = [];
    let current = "";
    for (let i = 0; i < words.length; i++) {
      const test = current ? `${current} ${words[i]}` : words[i];
      if (c.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = words[i];
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function drawHDExportFrame(timeSec) {
    const c = recCtx;
    const W = REC_W;
    const H = REC_H;
    const sx = W / Math.max(1, width);
    const sy = H / Math.max(1, height);
    const sAvg = (sx + sy) * 0.5;

    // 1. Deep Cosmic Background Gradient
    const bgGrad = c.createRadialGradient(W * 0.5, H * 0.45, 60, W * 0.5, H * 0.5, W * 0.72);
    bgGrad.addColorStop(0, "#0d1438");
    bgGrad.addColorStop(0.7, "#06091c");
    bgGrad.addColorStop(1, "#040611");
    c.fillStyle = bgGrad;
    c.fillRect(0, 0, W, H);

    // 2. Soft Ambient Color Orbs (matching CSS orbs)
    c.save();
    c.globalCompositeOperation = "screen";
    const orbs = [
      { x: W * (0.18 + 0.08 * Math.sin(timeSec * 0.28)), y: H * (0.2 + 0.08 * Math.cos(timeSec * 0.25)), r: 580, col: currentColors.c1, a: 0.26 },
      { x: W * (0.82 - 0.08 * Math.cos(timeSec * 0.22)), y: H * (0.82 - 0.08 * Math.sin(timeSec * 0.26)), r: 560, col: currentColors.c2, a: 0.28 },
      { x: W * (0.5 + 0.1 * Math.sin(timeSec * 0.34)), y: H * (0.48 - 0.07 * Math.cos(timeSec * 0.3)), r: 460, col: currentColors.c3, a: 0.2 }
    ];
    orbs.forEach((o) => {
      const g = c.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
      g.addColorStop(0, rgbaStr(o.col, o.a));
      g.addColorStop(0.5, rgbaStr(o.col, o.a * 0.35));
      g.addColorStop(1, rgbaStr(o.col, 0));
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
    });
    c.restore();

    // 3. Composite Live FX Layer (Aurora, Stars, Bokeh, Shockwaves, Rockets, Sparks, Confetti)
    c.drawImage(canvas, 0, 0, canvas.width, canvas.height, 0, 0, W, H);

    // 5. Subtle Vignette
    const vig = c.createRadialGradient(W * 0.5, H * 0.5, H * 0.35, W * 0.5, H * 0.5, W * 0.65);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(3,5,16,0.55)");
    c.fillStyle = vig;
    c.fillRect(0, 0, W, H);

    // 6. Render Active Scene Typography & Graphics in Full 1080p HD (Uses Studio Config!)
    const cfg = studio.config;
    const t = elapsed;
    const fontFamily = '"Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, Arial, sans-serif';
    c.textAlign = "center";
    c.textBaseline = "middle";

    // --- ACT 0: INTRO (0.0 - 7.5s) ---
    if (t < 7.5) {
      const alpha = Math.min(easeOutCubic(t / 1.1), easeOutCubic((7.5 - t) / 0.9));
      const yShift = (1 - easeOutCubic(t / 1.1)) * 32;
      c.save();
      c.globalAlpha = alpha;
      c.translate(0, yShift);

      // Eyebrow pill
      c.font = `600 18px ${fontFamily}`;
      const badgeLabel = `\u2022   ${cfg.introBadge.toUpperCase()}`;
      const badgeW = Math.max(360, Math.min(760, c.measureText(badgeLabel).width + 96));
      drawRoundedRectPath(c, W * 0.5 - badgeW * 0.5, 218, badgeW, 48, 24);
      c.fillStyle = "rgba(255,255,255,0.09)";
      c.fill();
      c.strokeStyle = "rgba(255,255,255,0.24)";
      c.lineWidth = 1.5;
      c.stroke();
      c.fillStyle = "rgba(255,255,255,0.92)";
      c.fillText(badgeLabel, W * 0.5, 242);

      // Old Year -> New Year
      c.font = `300 112px ${fontFamily}`;
      c.fillStyle = "rgba(255,255,255,0.36)";
      c.fillText(cfg.oldYear, W * 0.5 - 280, 420);
      c.strokeStyle = "rgba(255,255,255,0.3)";
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(W * 0.5 - 410, 420);
      c.lineTo(W * 0.5 - 150, 420);
      c.stroke();

      c.font = `600 72px ${fontFamily}`;
      c.fillStyle = rgbaStr(currentColors.c1, 0.92);
      c.fillText("\u2192", W * 0.5 - 70, 420);

      const yearGrad = c.createLinearGradient(W * 0.5 + 30, 340, W * 0.5 + 460, 490);
      yearGrad.addColorStop(0, "#ffffff");
      yearGrad.addColorStop(0.45, rgbaStr(currentColors.c1, 1));
      yearGrad.addColorStop(1, rgbaStr(currentColors.c3, 1));
      c.font = `900 176px ${fontFamily}`;
      c.fillStyle = yearGrad;
      c.shadowColor = rgbaStr(currentColors.c1, 0.45);
      c.shadowBlur = 38;
      c.fillText(cfg.newYear, W * 0.5 + 215, 424);
      c.shadowBlur = 0;

      // Headline
      c.font = `600 66px ${fontFamily}`;
      c.fillStyle = "#ffffff";
      c.fillText(cfg.introHeadline, W * 0.5, 590, W - 180);

      // Luminous divider
      const divGrad = c.createLinearGradient(W * 0.5 - 160, 0, W * 0.5 + 160, 0);
      divGrad.addColorStop(0, "transparent");
      divGrad.addColorStop(0.5, rgbaStr(currentColors.c1, 1));
      divGrad.addColorStop(1, "transparent");
      c.fillStyle = divGrad;
      c.fillRect(W * 0.5 - 160, 654, 320, 4);

      // Subheadline
      c.font = `400 32px ${fontFamily}`;
      c.fillStyle = "rgba(255,255,255,0.8)";
      const subLines = wrapCanvasText(c, cfg.introSub, 1380);
      subLines.slice(0, 2).forEach((line, idx) => {
        c.fillText(line, W * 0.5, 725 + idx * 44);
      });
      c.restore();
    }

    // --- ACTS 1-4: QUOTES (7.5 - 47.0s) ---
    else if (t < 47.0) {
      const quotes = getDynamicQuotes();
      const q = quotes.find((item) => t >= item.start && t < item.end);
      if (q) {
        const localT = t - q.start;
        const remainT = q.end - t;
        const fadeIn = easeOutCubic(localT / 1.0);
        const fadeOut = easeOutCubic(remainT / 0.85);
        const alpha = Math.min(fadeIn, fadeOut);
        const scale = 0.94 + 0.06 * fadeIn;
        const slideY = (1 - fadeIn) * 36;

        c.save();
        c.globalAlpha = alpha;
        c.translate(W * 0.5, H * 0.5 + slideY);
        c.scale(scale, scale);

        // Chapter Pill
        c.font = `700 20px ${fontFamily}`;
        const pillW = Math.max(380, Math.min(760, c.measureText(q.chapter).width + 96));
        drawRoundedRectPath(c, -pillW * 0.5, -310, pillW, 50, 25);
        c.fillStyle = "rgba(255,255,255,0.09)";
        c.fill();
        c.strokeStyle = rgbaStr(currentColors.c1, 0.55);
        c.lineWidth = 1.8;
        c.stroke();
        c.fillStyle = rgbaStr(currentColors.c1, 1);
        c.fillText(q.chapter, 0, -285);

        // Frosted Glass Quote Card
        drawRoundedRectPath(c, -660, -220, 1320, 470, 40);
        const cardGrad = c.createLinearGradient(-660, -220, 660, 250);
        cardGrad.addColorStop(0, "rgba(255,255,255,0.11)");
        cardGrad.addColorStop(1, "rgba(255,255,255,0.04)");
        c.fillStyle = cardGrad;
        c.fill();
        c.strokeStyle = "rgba(255,255,255,0.18)";
        c.lineWidth = 2;
        c.stroke();

        // Quote Mark
        c.font = `700 110px Georgia, serif`;
        c.fillStyle = rgbaStr(currentColors.c1, 0.9);
        c.fillText("\u201C", 0, -135);

        // Wrapped Quote Text
        c.font = `500 50px ${fontFamily}`;
        c.fillStyle = "#ffffff";
        const lines = wrapCanvasText(c, q.text, 1140).slice(0, 4);
        const lineH = 66;
        const startY = -12 - ((lines.length - 1) * lineH) / 2;
        lines.forEach((line, idx) => {
          c.fillText(line, 0, startY + idx * lineH);
        });

        // Accent Divider
        const qDiv = c.createLinearGradient(-70, 0, 70, 0);
        qDiv.addColorStop(0, rgbaStr(currentColors.c1, 1));
        qDiv.addColorStop(1, rgbaStr(currentColors.c3, 1));
        c.fillStyle = qDiv;
        c.fillRect(-70, 134, 140, 4);

        // Author
        c.font = `600 28px ${fontFamily}`;
        c.fillStyle = "rgba(255,255,255,0.84)";
        c.fillText(`\u2014  ${q.author.toUpperCase()}`, 0, 188, 1160);
        c.restore();
      }
    }

    // --- ACT 5: ANTICIPATION BRIDGE (47.0 - 50.0s) ---
    else if (t < COUNTDOWN_START) {
      const localT = t - 47.0;
      const alpha = Math.min(easeOutCubic(localT / 0.65), easeOutCubic((COUNTDOWN_START - t) / 0.45));
      c.save();
      c.globalAlpha = alpha;

      // Pulsing rings
      [0, 0.33, 0.66].forEach((offset, i) => {
        const p = (localT * 0.65 + offset) % 1;
        c.beginPath();
        c.arc(W * 0.5, H * 0.5, 160 + p * 360, 0, Math.PI * 2);
        c.strokeStyle = i === 0 ? rgbaStr(currentColors.c1, (1 - p) * 0.6) : rgbaStr(currentColors.c3, (1 - p) * 0.5);
        c.lineWidth = 3;
        c.stroke();
      });

      c.font = `700 28px ${fontFamily}`;
      c.fillStyle = rgbaStr(currentColors.c1, 1);
      c.fillText(cfg.bridgeKicker.toUpperCase(), W * 0.5, H * 0.5 - 76, W - 200);

      c.font = `800 104px ${fontFamily}`;
      c.fillStyle = "#ffffff";
      c.shadowColor = "rgba(0,0,0,0.45)";
      c.shadowBlur = 32;
      c.fillText(cfg.bridgeTitle, W * 0.5, H * 0.5 + 22, W - 180);
      c.restore();
    }

    // --- ACT 6: FINAL 10-SECOND COUNTDOWN (50.0 - 60.0s) ---
    else if (t < SHOW_DURATION) {
      const remaining = Math.max(0, SHOW_DURATION - t);
      const num = Math.min(10, Math.max(1, Math.ceil(remaining)));
      const frac = 1 - (remaining - Math.floor(remaining)); // 0 -> 1 each second
      const overallProg = (t - COUNTDOWN_START) / (SHOW_DURATION - COUNTDOWN_START);
      const step = getCountdownStep(num);

      c.save();
      c.font = `700 26px ${fontFamily}`;
      c.fillStyle = "rgba(255,255,255,0.82)";
      c.fillText(cfg.countdownLabel.toUpperCase(), W * 0.5, 150, W - 200);

      // Dial Track
      const dialR = 230;
      const dialY = H * 0.5 - 10;
      c.beginPath();
      c.arc(W * 0.5, dialY, dialR, 0, Math.PI * 2);
      c.fillStyle = "rgba(10, 14, 34, 0.45)";
      c.fill();
      c.strokeStyle = "rgba(255, 255, 255, 0.14)";
      c.lineWidth = 18;
      c.stroke();

      // Dial Glowing Progress Arc
      const arcGrad = c.createLinearGradient(W * 0.5 - dialR, dialY - dialR, W * 0.5 + dialR, dialY + dialR);
      arcGrad.addColorStop(0, step.a1);
      arcGrad.addColorStop(0.5, step.a2);
      arcGrad.addColorStop(1, step.a3);
      c.beginPath();
      c.arc(W * 0.5, dialY, dialR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp01(overallProg));
      c.strokeStyle = arcGrad;
      c.lineWidth = 22;
      c.lineCap = "round";
      c.shadowColor = step.a1;
      c.shadowBlur = 32;
      c.stroke();
      c.shadowBlur = 0;

      // Popping Countdown Number
      const popScale = 1 + Math.max(0, 1 - frac * 3.5) * 0.38;
      c.save();
      c.translate(W * 0.5, dialY + 12);
      c.scale(popScale, popScale);
      const numGrad = c.createLinearGradient(0, -130, 0, 130);
      numGrad.addColorStop(0, "#ffffff");
      numGrad.addColorStop(1, step.a1);
      c.font = `900 245px ${fontFamily}`;
      c.fillStyle = numGrad;
      c.shadowColor = step.a1;
      c.shadowBlur = 45;
      c.fillText(String(step.num), 0, 0);
      c.restore();

      // Inspiring Power Word
      c.font = `800 58px ${fontFamily}`;
      c.fillStyle = step.a1;
      c.shadowColor = step.a1;
      c.shadowBlur = 28;
      c.fillText(step.word.split("").join("  "), W * 0.5, H - 155, W - 200);
      c.restore();
    }

    // --- ACT 7: GRAND FINALE + CUSTOM CREATOR CREDIT (60.0s+) ---
    else {
      const localT = t - SHOW_DURATION;
      const enter = easeOutCubic(localT / 1.1);
      const endFade = isRecording ? clamp01((EXPORT_TOTAL_DURATION - t) / 1.1) : 1;

      c.save();
      c.globalAlpha = enter * endFade;

      c.font = `700 26px ${fontFamily}`;
      c.fillStyle = rgbaStr(currentColors.c1, 1);
      c.shadowColor = rgbaStr(currentColors.c1, 0.55);
      c.shadowBlur = 20;
      c.fillText(cfg.finaleEyebrow.toUpperCase(), W * 0.5, 195, W - 200);
      c.shadowBlur = 0;

      c.font = `800 90px ${fontFamily}`;
      c.fillStyle = "#ffffff";
      c.shadowColor = "rgba(255,255,255,0.35)";
      c.shadowBlur = 32;
      c.fillText(cfg.finaleTitle.toUpperCase(), W * 0.5, 295, W - 180);

      // Giant Prismatic Animated Year
      const shift = (timeSec * 220) % 900;
      const yearGrad = c.createLinearGradient(W * 0.5 - 480 + shift * 0.35, 0, W * 0.5 + 480 + shift * 0.35, 0);
      yearGrad.addColorStop(0, rgbaStr(currentColors.c1, 1));
      yearGrad.addColorStop(0.35, rgbaStr(currentColors.c2, 1));
      yearGrad.addColorStop(0.7, rgbaStr(currentColors.c3, 1));
      yearGrad.addColorStop(1, rgbaStr(currentColors.c1, 1));
      const zoomScale = 0.72 + 0.28 * enter;
      c.save();
      c.translate(W * 0.5, 515);
      c.scale(zoomScale, zoomScale);
      c.font = `900 315px ${fontFamily}`;
      c.fillStyle = yearGrad;
      c.shadowColor = rgbaStr(currentColors.c2, 0.45);
      c.shadowBlur = 50;
      c.fillText(cfg.newYear, 0, 0);
      c.restore();

      // Closing Blessing (Wrapped cleanly)
      c.font = `400 33px ${fontFamily}`;
      c.fillStyle = "rgba(255,255,255,0.92)";
      c.shadowColor = "rgba(0,0,0,0.6)";
      c.shadowBlur = 18;
      const msgLines = wrapCanvasText(c, cfg.finaleMessage, 1460).slice(0, 2);
      msgLines.forEach((line, idx) => {
        c.fillText(line, W * 0.5, 725 + idx * 44);
      });
      c.shadowBlur = 0;

      // Glowing Creator Credit Badge (graceful reveal)
      const creditAlpha = easeOutCubic((localT - 0.55) / 1.0) * endFade;
      if (creditAlpha > 0.01) {
        c.save();
        c.globalAlpha = creditAlpha;
        c.font = `600 28px ${fontFamily}`;
        const creditStr = `\u2726   Created by ${cfg.creatorName}   \u2726`;
        const badgeW = Math.max(460, Math.min(1100, c.measureText(creditStr).width + 96));
        const badgeH = 68;
        const badgeX = W * 0.5 - badgeW * 0.5;
        const badgeY = 845;
        drawRoundedRectPath(c, badgeX, badgeY, badgeW, badgeH, 34);
        const pillBg = c.createLinearGradient(badgeX, badgeY, badgeX + badgeW, badgeY);
        pillBg.addColorStop(0, "rgba(255, 209, 102, 0.16)");
        pillBg.addColorStop(0.5, "rgba(255, 77, 148, 0.16)");
        pillBg.addColorStop(1, "rgba(0, 245, 212, 0.16)");
        c.fillStyle = pillBg;
        c.fill();
        c.strokeStyle = "rgba(255, 209, 102, 0.55)";
        c.lineWidth = 2;
        c.stroke();

        c.fillStyle = "#ffffff";
        c.shadowColor = "rgba(255, 209, 102, 0.45)";
        c.shadowBlur = 18;
        c.fillText(creditStr, W * 0.5, badgeY + badgeH * 0.5 + 1);
        c.restore();
      }

      c.restore();
    }

    // 7. Subtle Luminous Progress Line at Bottom (0:00 - 1:00)
    if (t < SHOW_DURATION) {
      const progW = W * clamp01(t / SHOW_DURATION);
      const pGrad = c.createLinearGradient(0, 0, W, 0);
      pGrad.addColorStop(0, rgbaStr(currentColors.c1, 1));
      pGrad.addColorStop(0.5, rgbaStr(currentColors.c2, 1));
      pGrad.addColorStop(1, rgbaStr(currentColors.c3, 1));
      c.fillStyle = pGrad;
      c.fillRect(0, H - 6, progW, 6);
    }

    // Keep sAvg referenced cleanly for optional future scale tweaks
    void sAvg;
  }

  // --------------------------------------------------------------------------
  // Main 60fps Render Loop
  // --------------------------------------------------------------------------
  function renderFrame(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
    lastFrameTime = now;
    const timeSec = now * 0.001;

    if (!tutorialOpen && !studioOpen && !lightShowUsbOpen) {
      if (teslaShow.active) {
        if (lightShowPlaying) {
          lightShowElapsed += dt;
          if (lightShowElapsed >= teslaShow.durationSec) {
            lightShowElapsed = 0;
            lightShowLastCountdown = -1;
            lightShowBridgeRiserFired = false;
            lightShowFinaleFired = false;
            music.resetPhase();
          }
          updateLightShowTimeline(lightShowElapsed);
        }
      } else if (game.active) {
        game.update(dt, width, height);
      } else if (isPlaying) {
        elapsed += dt;
        updateTimeline(elapsed);
      }
    }

    const colorLerp = Math.min(1, dt * 2.2);
    lerpColor(currentColors.c1, targetColors.c1, colorLerp);
    lerpColor(currentColors.c2, targetColors.c2, colorLerp);
    lerpColor(currentColors.c3, targetColors.c3, colorLerp);

    ctx.clearRect(0, 0, width, height);

    // 1. Aurora Ribbons
    drawAurora(ctx, width, height, timeSec);

    // 2. Twinkling Starfield
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const alpha = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(timeSec * s.speed + s.phase));
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Drifting / Converging Bokeh Orbs
    const isBridge = elapsed >= 47.0 && elapsed < COUNTDOWN_START;
    const cx = width * 0.5;
    const cy = height * 0.5;
    const paletteArr = [currentColors.c1, currentColors.c2, currentColors.c3];

    for (let i = 0; i < bokehs.length; i++) {
      const b = bokehs[i];
      if (isBridge) {
        b.x += (cx - b.x) * dt * 1.45;
        b.y += (cy - b.y) * dt * 1.45;
      } else {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (b.y < -b.r * 2) {
          b.y = height + b.r * 2;
          b.x = Math.random() * width;
        }
        if (b.x < -b.r * 2) b.x = width + b.r * 2;
        if (b.x > width + b.r * 2) b.x = -b.r * 2;
      }

      const col = paletteArr[b.colorSlot];
      const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
      g.addColorStop(0, rgbaStr(col, b.alpha * 1.15));
      g.addColorStop(0.5, rgbaStr(col, b.alpha * 0.45));
      g.addColorStop(1, rgbaStr(col, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Radial Shockwaves
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.r += (sw.maxR - sw.r) * dt * 4.5 + 90 * dt;
      sw.alpha -= dt * 1.15;
      if (sw.alpha <= 0.01) {
        shockwaves.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = Math.max(0, sw.alpha * 0.65);
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 5. Finale Fireworks Spawner (paused during game mode so game targets stand out)
    if (!game.active && finaleTriggered && isPlaying && !studioOpen && !tutorialOpen) {
      fireworkCooldown -= dt;
      if (fireworkCooldown <= 0) {
        const fwScale = studio.config.fireworksIntensity || 1.0;
        launchFirework();
        if (Math.random() < Math.min(0.75, 0.35 * fwScale)) {
          setTimeout(() => launchFirework(), 190);
        }
        fireworkCooldown = (0.62 + Math.random() * 0.7) / fwScale;
      }
    }

    // Update & Draw Launching Rockets
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      const dx = r.tx - r.x;
      const dy = r.ty - r.y;
      const dist = Math.hypot(dx, dy);

      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 8) r.trail.shift();

      if (dist < r.speed * dt + 14) {
        explodeFirework(r.tx, r.ty, r.palette);
        rockets.splice(i, 1);
        continue;
      }

      r.x += (dx / dist) * r.speed * dt;
      r.y += (dy / dist) * r.speed * dt;

      ctx.save();
      ctx.strokeStyle = r.palette[0];
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      r.trail.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(r.x, r.y, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 6. Update & Draw Sparks
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > 5) p.trail.shift();

      p.vx *= Math.pow(p.drag, dt * 60);
      p.vy *= Math.pow(p.drag, dt * 60);
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= p.decay * dt;

      if (p.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }

      ctx.globalAlpha = Math.max(0, p.life);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = p.size * 0.75;
      if (p.trail.length > 1) {
        ctx.beginPath();
        ctx.moveTo(p.trail[0].x, p.trail[0].y);
        for (let j = 1; j < p.trail.length; j++) {
          ctx.lineTo(p.trail[j].x, p.trail[j].y);
        }
        ctx.stroke();
      }

      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.4 + p.life * 0.6), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 7. Update & Draw Confetti
    for (let i = confetti.length - 1; i >= 0; i--) {
      const cf = confetti[i];
      cf.x += cf.vx * dt + Math.sin(timeSec * 3 + i) * 18 * dt;
      cf.y += cf.vy * dt;
      cf.rot += cf.vRot * dt;

      if (cf.y > height + 30) {
        if (finaleTriggered) {
          cf.y = -18;
          cf.x = Math.random() * width;
        } else {
          confetti.splice(i, 1);
          continue;
        }
      }

      ctx.save();
      ctx.translate(cf.x, cf.y);
      ctx.rotate(cf.rot);
      ctx.globalAlpha = cf.alpha;
      ctx.fillStyle = cf.color;
      ctx.fillRect(-cf.w * 0.5, -cf.h * 0.5, cf.w, cf.h * (0.5 + 0.5 * Math.abs(Math.cos(cf.rot * 2))));
      ctx.restore();
    }

    // 8. Draw Embedded 2027 Firework Frenzy Game OR Tesla Model 3 (2023) Light Show
    if (game.active) {
      game.draw(ctx, timeSec);
    } else if (teslaShow.active) {
      const pal = getFinalePalette();
      teslaShow.drawVisualizer(ctx, width, height, lightShowElapsed, timeSec, {
        newYear: studio.config.newYear,
        creatorName: studio.config.creatorName,
        accent1: pal.a1,
        accent2: pal.a2,
        accent3: pal.a3
      });
    }

    // 9. If Exporting HD Video, composite full 1080p frame onto recording canvas
    if (isRecording) {
      drawHDExportFrame(timeSec);
    }

    requestAnimationFrame(renderFrame);
  }

  // --------------------------------------------------------------------------
  // Facebook 1080p HD Video Exporter (MediaRecorder: MP4 preferred -> WebM)
  // --------------------------------------------------------------------------
  function detectBestVideoMimeType() {
    if (typeof MediaRecorder === "undefined") return "";
    const candidates = [
      "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
      "video/mp4;codecs=avc1,mp4a.40.2",
      "video/mp4",
      "video/webm;codecs=vp9,opus",
      "video/webm;codecs=vp8,opus",
      "video/webm"
    ];
    for (const mime of candidates) {
      if (MediaRecorder.isTypeSupported(mime)) {
        return mime;
      }
    }
    return "";
  }

  function openExportModal() {
    const mime = detectBestVideoMimeType();
    if (!mime) {
      exportFormatNote.textContent = "Video recording is not supported in this browser. Please open in Chrome or Edge on desktop.";
      btnStartExport.disabled = true;
    } else {
      const ext = mime.includes("mp4") ? "MP4 (H.264 + AAC)" : "WebM (VP9/VP8 + Opus)";
      exportFormatNote.textContent = `Format: ${ext} \u00B7 1920\u00D71080 HD \u00B7 1:12 \u00B7 Ready for Facebook`;
      btnStartExport.disabled = false;
    }
    exportModal.classList.remove("hidden");
  }

  function closeExportModal() {
    exportModal.classList.add("hidden");
  }

  async function startVideoExport() {
    closeExportModal();
    if (studioOpen) closeStudio(false);
    if (game.active) exitGameMode(false);

    activeMimeType = detectBestVideoMimeType();
    if (!activeMimeType) {
      openExportModal();
      return;
    }

    // Enable or mute catchy music according to Studio setting
    const includeMusic = studio.config.exportWithMusic !== false;
    await enableSound(includeMusic);

    // Restart from 0:00 cleanly
    restartShow();
    hudEl.classList.remove("visible");
    musicUnlockPill.classList.add("hidden");

    // Draw initial HD frame before starting recorder
    drawHDExportFrame(performance.now() * 0.001);

    const videoStream = recCanvas.captureStream(30);
    const audioStream = includeMusic ? music.getAudioStream() : null;
    const combinedTracks = [...videoStream.getVideoTracks()];
    if (audioStream) {
      combinedTracks.push(...audioStream.getAudioTracks());
    }
    const combinedStream = new MediaStream(combinedTracks);

    recordedChunks = [];
    try {
      mediaRecorder = new MediaRecorder(combinedStream, {
        mimeType: activeMimeType,
        videoBitsPerSecond: 8_000_000,
        audioBitsPerSecond: 192_000
      });
    } catch (_) {
      mediaRecorder = new MediaRecorder(combinedStream);
    }

    mediaRecorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) {
        recordedChunks.push(ev.data);
      }
    };

    mediaRecorder.onstop = () => {
      const isMp4 = activeMimeType.includes("mp4");
      const blob = new Blob(recordedChunks, { type: activeMimeType || "video/webm" });
      const url = URL.createObjectURL(blob);
      const safeCreator = (studio.config.creatorName || "Creator")
        .replace(/[^a-z0-9]+/gi, "-")
        .replace(/^-|-$/g, "");
      const safeYear = (studio.config.newYear || "2027").replace(/[^a-z0-9]+/gi, "");
      const a = document.createElement("a");
      a.href = url;
      a.download = `Welcome-${safeYear}-${safeCreator || "Video"}.${isMp4 ? "mp4" : "webm"}`;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 2000);

      isRecording = false;
      music.setFadeMultiplier(1.0);
      recBanner.classList.add("hidden");
      revealHud();
      showToast("Facebook HD Video downloaded!");
    };

    isRecording = true;
    recBanner.classList.remove("hidden");
    mediaRecorder.start(250);
  }

  function stopVideoExport() {
    if (!isRecording) return;
    isRecording = false;
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
      mediaRecorder.stop();
    }
  }

  // --------------------------------------------------------------------------
  // Audio, HUD & Interactive Controls
  // --------------------------------------------------------------------------
  async function enableSound(flag) {
    soundEnabled = flag;
    if (flag) {
      await music.unlock();
      music.setEnabled(true);
      music.setTransport(isPlaying, elapsed);
      musicUnlockPill.classList.add("hidden");
    } else {
      music.setEnabled(false);
    }
    btnSound.setAttribute("aria-pressed", String(soundEnabled));
    btnSound.classList.toggle("active", soundEnabled);
    iconSoundOff.classList.toggle("hidden", soundEnabled);
    iconSoundOn.classList.toggle("hidden", !soundEnabled);
  }

  function revealHud() {
    if (isRecording || game.active || teslaShow.active) return;
    hudEl.classList.add("visible");
    if (hudHideTimeout) clearTimeout(hudHideTimeout);
    hudHideTimeout = setTimeout(() => {
      if (isPlaying && !game.active && !teslaShow.active) {
        hudEl.classList.remove("visible");
      }
    }, 4000);
  }

  // --------------------------------------------------------------------------
  // Embedded 2027 Game Mode Controls
  // --------------------------------------------------------------------------
  async function enterGameMode() {
    if (isRecording) stopVideoExport();
    if (studioOpen) closeStudio(false);
    if (teslaShow.active) exitLightShowMode(false);
    closeExportModal();
    gameOverModal.classList.add("hidden");

    stageEl.classList.add("hidden");
    hudEl.classList.remove("visible");
    musicUnlockPill.classList.add("hidden");
    gameHud.classList.remove("hidden");
    gameTipBanner.textContent = "Tap neon rockets & golden 2027 stars \u00B7 Avoid red \u00D7";

    applyPalette(getFinalePalette());
    music.setGameMode(true);
    await enableSound(true);
    music.setTransport(true, 60);
    game.start(width, height);
  }

  function exitGameMode(restartShowFlag = false) {
    game.stop();
    music.setGameMode(false);
    gameHud.classList.add("hidden");
    gameOverModal.classList.add("hidden");
    stageEl.classList.remove("hidden");

    if (restartShowFlag) {
      restartShow();
    } else {
      music.setTransport(isPlaying, elapsed);
    }
    revealHud();
  }

  async function copyGameScoreForFacebook() {
    if (!lastShareText) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(lastShareText);
      } else {
        const ta = document.createElement("textarea");
        ta.value = lastShareText;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      btnCopyScore.textContent = "Copied! Paste on Facebook \u2713";
    } catch (_) {
      btnCopyScore.textContent = "Copy failed — screenshot score!";
    }
  }

  function syncPlayPauseUI() {
    iconPause.classList.toggle("hidden", !isPlaying);
    iconPlay.classList.toggle("hidden", isPlaying);
  }

  function togglePlayPause() {
    isPlaying = !isPlaying;
    music.setTransport(isPlaying, elapsed);
    syncPlayPauseUI();
    if (!isPlaying) {
      hudEl.classList.add("visible");
      if (hudHideTimeout) clearTimeout(hudHideTimeout);
    } else {
      revealHud();
    }
  }

  function toggleLoop() {
    isLooping = !isLooping;
    btnLoop.setAttribute("aria-pressed", String(isLooping));
    btnLoop.classList.toggle("active", isLooping);
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      const target = document.documentElement;
      if (target.requestFullscreen) {
        target.requestFullscreen().catch(() => {});
      } else if (target.webkitRequestFullscreen) {
        target.webkitRequestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      }
    }
  }

  async function requestWakeLock() {
    try {
      if ("wakeLock" in navigator) {
        await navigator.wakeLock.request("screen");
      }
    } catch (_) {
      // Ignore if unsupported
    }
  }

  // Event Listeners
  musicUnlockPill.addEventListener("click", (e) => {
    e.stopPropagation();
    enableSound(true);
    revealHud();
  });

  btnPlayPause.addEventListener("click", (e) => {
    e.stopPropagation();
    togglePlayPause();
  });

  btnRestart.addEventListener("click", (e) => {
    e.stopPropagation();
    restartShow();
    revealHud();
  });

  btnFinaleReplay.addEventListener("click", (e) => {
    e.stopPropagation();
    restartShow();
    revealHud();
  });

  btnFinaleExport.addEventListener("click", (e) => {
    e.stopPropagation();
    openExportModal();
  });

  btnExport.addEventListener("click", (e) => {
    e.stopPropagation();
    openExportModal();
  });

  btnCancelExport.addEventListener("click", (e) => {
    e.stopPropagation();
    closeExportModal();
  });

  btnStartExport.addEventListener("click", (e) => {
    e.stopPropagation();
    startVideoExport();
  });

  btnStopRec.addEventListener("click", (e) => {
    e.stopPropagation();
    stopVideoExport();
  });

  btnPlayGame.addEventListener("click", (e) => {
    e.stopPropagation();
    enterGameMode();
  });

  btnFinaleGame.addEventListener("click", (e) => {
    e.stopPropagation();
    enterGameMode();
  });

  // --------------------------------------------------------------------------
  // Interactive Animated Tutorial Controller
  // --------------------------------------------------------------------------
  function renderTutorialSlide(idx) {
    tutorialSlideIndex = Math.max(0, Math.min(tutorialSlides.length - 1, idx));
    tutorialSlides.forEach((slide, i) => {
      slide.classList.toggle("active", i === tutorialSlideIndex);
    });
    tutorialDots.forEach((dot, i) => {
      dot.classList.toggle("active", i === tutorialSlideIndex);
    });
    tutorialCounter.textContent = `${tutorialSlideIndex + 1} / ${tutorialSlides.length}`;
    btnTutPrev.disabled = tutorialSlideIndex === 0;
    btnTutNext.textContent =
      tutorialSlideIndex === tutorialSlides.length - 1 ? "Done \u2713" : "Next \u2192";
  }

  function openTutorial(startSlide = 0) {
    if (isRecording) return;
    wasPlayingBeforeTutorial = isPlaying;
    tutorialOpen = true;
    isPlaying = false;
    music.setTransport(false, elapsed);
    renderTutorialSlide(startSlide);
    tutorialModal.classList.remove("hidden");
  }

  function closeTutorial(resumePlayback = true) {
    tutorialOpen = false;
    tutorialModal.classList.add("hidden");
    try {
      localStorage.setItem(TUTORIAL_SEEN_KEY, "1");
    } catch (_) {
      // Ignore storage errors
    }
    if (resumePlayback) {
      isPlaying = wasPlayingBeforeTutorial;
      syncPlayPauseUI();
      music.setTransport(isPlaying || game.active, elapsed);
      revealHud();
    }
  }

  btnTutorial.addEventListener("click", (e) => {
    e.stopPropagation();
    openTutorial(0);
  });

  btnFinaleTutorial.addEventListener("click", (e) => {
    e.stopPropagation();
    openTutorial(0);
  });

  btnGameGuide.addEventListener("click", (e) => {
    e.stopPropagation();
    openTutorial(1); // Jump directly to animated Game Guide slide
  });

  btnCloseTutorial.addEventListener("click", (e) => {
    e.stopPropagation();
    closeTutorial(true);
  });

  btnTutPrev.addEventListener("click", (e) => {
    e.stopPropagation();
    renderTutorialSlide(tutorialSlideIndex - 1);
  });

  btnTutNext.addEventListener("click", (e) => {
    e.stopPropagation();
    if (tutorialSlideIndex >= tutorialSlides.length - 1) {
      closeTutorial(true);
    } else {
      renderTutorialSlide(tutorialSlideIndex + 1);
    }
  });

  tutorialDots.forEach((dot) => {
    dot.addEventListener("click", (e) => {
      e.stopPropagation();
      const idx = parseInt(dot.getAttribute("data-goto") || "0", 10);
      renderTutorialSlide(idx);
    });
  });

  btnTutStartShow.addEventListener("click", async (e) => {
    e.stopPropagation();
    closeTutorial(false);
    if (game.active) {
      exitGameMode(true);
    } else {
      restartShow();
    }
    await enableSound(true);
    revealHud();
  });

  btnTutPlayGame.addEventListener("click", (e) => {
    e.stopPropagation();
    closeTutorial(false);
    enterGameMode();
  });

  btnExitGame.addEventListener("click", (e) => {
    e.stopPropagation();
    exitGameMode(false);
  });

  btnGameAgain.addEventListener("click", (e) => {
    e.stopPropagation();
    enterGameMode();
  });

  btnGameToShow.addEventListener("click", (e) => {
    e.stopPropagation();
    exitGameMode(true);
  });

  btnCopyScore.addEventListener("click", (e) => {
    e.stopPropagation();
    copyGameScoreForFacebook();
  });

  btnSound.addEventListener("click", (e) => {
    e.stopPropagation();
    enableSound(!soundEnabled);
    revealHud();
  });

  btnLoop.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleLoop();
    revealHud();
  });

  btnFullscreen.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleFullscreen();
    revealHud();
  });

  // --------------------------------------------------------------------------
  // Video & Animation Studio Editor Controller
  // --------------------------------------------------------------------------
  function showToast(msg) {
    if (!toastPill) return;
    toastPill.textContent = msg;
    toastPill.classList.remove("hidden");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastPill.classList.add("hidden");
    }, 2800);
  }

  function renderBridgeTitle(titleText, newYearStr) {
    if (!bridgeTitleEl) return;
    bridgeTitleEl.textContent = "";
    const idx = newYearStr ? titleText.indexOf(newYearStr) : -1;
    if (idx === -1) {
      bridgeTitleEl.textContent = titleText;
      return;
    }
    const before = titleText.slice(0, idx);
    const after = titleText.slice(idx + newYearStr.length);
    if (before) bridgeTitleEl.appendChild(document.createTextNode(before));
    const span = document.createElement("span");
    span.className = "gradient-text";
    span.textContent = newYearStr;
    bridgeTitleEl.appendChild(span);
    if (after) bridgeTitleEl.appendChild(document.createTextNode(after));
  }

  function applyStudioConfigToStage() {
    const cfg = studio.config;

    if (introBadgeEl) introBadgeEl.textContent = cfg.introBadge;
    if (introOldYearEl) introOldYearEl.textContent = cfg.oldYear;
    if (introNewYearEl) introNewYearEl.textContent = cfg.newYear;
    if (introHeadlineEl) introHeadlineEl.textContent = cfg.introHeadline;
    if (introSubEl) introSubEl.textContent = cfg.introSub;
    if (bridgeKickerEl) bridgeKickerEl.textContent = cfg.bridgeKicker;
    renderBridgeTitle(cfg.bridgeTitle, cfg.newYear);
    if (countdownLabelEl) countdownLabelEl.textContent = cfg.countdownLabel;
    if (finaleEyebrowEl) finaleEyebrowEl.textContent = cfg.finaleEyebrow;
    if (finaleTitleEl) finaleTitleEl.textContent = cfg.finaleTitle;
    if (finaleYearEl) {
      finaleYearEl.textContent = cfg.newYear;
      finaleYearEl.setAttribute("data-text", cfg.newYear);
    }
    if (finaleMessageEl) finaleMessageEl.textContent = cfg.finaleMessage;
    if (creatorNameEl) creatorNameEl.textContent = cfg.creatorName;
    if (hudBrandEl) hudBrandEl.textContent = cfg.newYear;

    document.title = `Welcome ${cfg.newYear} — Celebration & Firework Frenzy | ${cfg.creatorName}`;

    music.setTempo(cfg.musicBpm);
    teslaShow.configure({ bpm: cfg.musicBpm });
    initCanvasEntities();
    if (!cfg.confettiEnabled) {
      confetti.length = 0;
    }

    // Refresh active scene colors & content immediately
    if (currentSceneKey === "intro") {
      applyPalette(getIntroPalette());
    } else if (currentSceneKey === "quote" && currentQuoteIndex >= 0) {
      showQuote(currentQuoteIndex, true);
    } else if (currentSceneKey === "bridge") {
      applyPalette(getBridgePalette());
    } else if (currentSceneKey === "countdown" && lastCountdownNum >= 1) {
      const step = getCountdownStep(lastCountdownNum);
      countdownWordEl.textContent = step.word;
    } else if (currentSceneKey === "finale") {
      applyPalette(getFinalePalette());
    }
  }

  function updateSliderReadouts() {
    valAuroraSpeed.textContent = `${Number(edAuroraSpeed.value).toFixed(1)}x`;
    valParticleDensity.textContent = `${Number(edParticleDensity.value).toFixed(1)}x`;
    valFireworksIntensity.textContent = `${Number(edFireworksIntensity.value).toFixed(1)}x`;
    valMusicBpm.textContent = `${Math.round(Number(edMusicBpm.value))} BPM`;
  }

  function populateStudioForm() {
    const cfg = studio.config;
    edIntroBadge.value = cfg.introBadge;
    edOldYear.value = cfg.oldYear;
    edNewYear.value = cfg.newYear;
    edIntroHeadline.value = cfg.introHeadline;
    edIntroSub.value = cfg.introSub;
    edBridgeKicker.value = cfg.bridgeKicker;
    edBridgeTitle.value = cfg.bridgeTitle;
    edCountdownLabel.value = cfg.countdownLabel;
    edCountdownWords.value = cfg.countdownWords.join(", ");
    edFinaleEyebrow.value = cfg.finaleEyebrow;
    edFinaleTitle.value = cfg.finaleTitle;
    edFinaleMessage.value = cfg.finaleMessage;
    edCreatorName.value = cfg.creatorName;

    studioQuoteCards.forEach((card) => {
      const idx = parseInt(card.getAttribute("data-qidx") || "0", 10);
      const q = cfg.quotes[idx];
      if (!q) return;
      card.querySelector(".ed-q-chapter").value = q.chapter;
      card.querySelector(".ed-q-author").value = q.author;
      card.querySelector(".ed-q-text").value = q.text;
      card.querySelector(".ed-q-trans").value = q.transition;
    });

    selectedThemeDraft = cfg.themeId;
    studioThemeCards.forEach((card) => {
      card.classList.toggle("active", card.getAttribute("data-theme") === selectedThemeDraft);
    });

    edAuroraSpeed.value = String(cfg.auroraSpeed);
    edParticleDensity.value = String(cfg.particleDensity);
    edFireworksIntensity.value = String(cfg.fireworksIntensity);
    edMusicBpm.value = String(cfg.musicBpm);
    edConfetti.checked = Boolean(cfg.confettiEnabled);
    edExportMusic.checked = cfg.exportWithMusic !== false;
    updateSliderReadouts();
  }

  function readStudioFormAndSave(showSavedToast = true) {
    const quotes = studioQuoteCards.map((card) => ({
      chapter: card.querySelector(".ed-q-chapter").value,
      author: card.querySelector(".ed-q-author").value,
      text: card.querySelector(".ed-q-text").value,
      transition: card.querySelector(".ed-q-trans").value
    }));

    const words = edCountdownWords.value
      .split(",")
      .map((w) => w.trim())
      .filter(Boolean);

    studio.updateConfig({
      introBadge: edIntroBadge.value,
      oldYear: edOldYear.value,
      newYear: edNewYear.value,
      introHeadline: edIntroHeadline.value,
      introSub: edIntroSub.value,
      bridgeKicker: edBridgeKicker.value,
      bridgeTitle: edBridgeTitle.value,
      countdownLabel: edCountdownLabel.value,
      countdownWords: words,
      finaleEyebrow: edFinaleEyebrow.value,
      finaleTitle: edFinaleTitle.value,
      finaleMessage: edFinaleMessage.value,
      creatorName: edCreatorName.value,
      quotes,
      themeId: selectedThemeDraft,
      auroraSpeed: Number(edAuroraSpeed.value),
      particleDensity: Number(edParticleDensity.value),
      fireworksIntensity: Number(edFireworksIntensity.value),
      musicBpm: Number(edMusicBpm.value),
      confettiEnabled: edConfetti.checked,
      exportWithMusic: edExportMusic.checked
    });

    applyStudioConfigToStage();
    if (showSavedToast) {
      showToast("Saved! Your custom 2027 video settings are applied.");
    }
  }

  function openStudio(initialTab = "texts") {
    if (isRecording) return;
    if (tutorialOpen) closeTutorial(false);
    closeExportModal();
    wasPlayingBeforeStudio = isPlaying;
    studioOpen = true;
    isPlaying = false;
    music.setTransport(false, elapsed);
    populateStudioForm();
    activateStudioTab(initialTab);
    studioModal.classList.remove("hidden");
  }

  function closeStudio(resumePlayback = true) {
    studioOpen = false;
    studioModal.classList.add("hidden");
    if (resumePlayback) {
      isPlaying = wasPlayingBeforeStudio;
      syncPlayPauseUI();
      music.setTransport(isPlaying || game.active, elapsed);
      revealHud();
    }
  }

  function activateStudioTab(tabKey) {
    studioTabs.forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-tab") === tabKey);
    });
    studioPanels.forEach((panel) => {
      panel.classList.toggle("active", panel.getAttribute("data-panel") === tabKey);
    });
  }

  function jumpToPreview(sec) {
    readStudioFormAndSave(false);
    closeStudio(false);
    if (game.active) exitGameMode(false);

    elapsed = sec;
    currentSceneKey = null;
    currentQuoteIndex = -1;
    lastCountdownNum = -1;
    finaleTriggered = false;
    fireworkCooldown = 0;
    if (quoteSwapTimer) {
      clearTimeout(quoteSwapTimer);
      quoteSwapTimer = null;
    }

    isPlaying = true;
    syncPlayPauseUI();
    updateTimeline(elapsed);
    revealHud();
    showToast(`Previewing at ${formatMMSS(sec)}`);
  }

  async function copyCustomShareLink() {
    readStudioFormAndSave(false);
    const shareUrl = studio.buildShareableUrl();
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const ta = document.createElement("textarea");
        ta.value = shareUrl;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      showToast("Custom interactive link copied! Paste it on Facebook.");
    } catch (_) {
      showToast("Could not copy automatically — try saving JSON or recording video.");
    }
  }

  // Studio Event Listeners
  btnStudio.addEventListener("click", (e) => {
    e.stopPropagation();
    openStudio("texts");
  });

  btnFinaleStudio.addEventListener("click", (e) => {
    e.stopPropagation();
    openStudio("texts");
  });

  btnCloseStudio.addEventListener("click", (e) => {
    e.stopPropagation();
    closeStudio(true);
  });

  studioTabs.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      activateStudioTab(btn.getAttribute("data-tab") || "texts");
    });
  });

  studioPreviewBtns.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const sec = parseFloat(btn.getAttribute("data-preview-sec") || "0");
      jumpToPreview(sec);
    });
  });

  studioThemeCards.forEach((card) => {
    card.addEventListener("click", (e) => {
      e.stopPropagation();
      selectedThemeDraft = card.getAttribute("data-theme") || "cyber-aurora";
      studioThemeCards.forEach((c) => {
        c.classList.toggle("active", c === card);
      });
      const previewTheme = window.STUDIO_THEME_PRESETS[selectedThemeDraft];
      if (previewTheme) {
        applyPalette(previewTheme.intro);
      }
    });
  });

  [edAuroraSpeed, edParticleDensity, edFireworksIntensity, edMusicBpm].forEach((slider) => {
    slider.addEventListener("input", updateSliderReadouts);
  });

  btnStudioSave.addEventListener("click", (e) => {
    e.stopPropagation();
    readStudioFormAndSave(true);
    closeStudio(true);
  });

  btnStudioApplyVideo.addEventListener("click", (e) => {
    e.stopPropagation();
    readStudioFormAndSave(false);
    startVideoExport();
  });

  btnStudioCreateVideo.addEventListener("click", (e) => {
    e.stopPropagation();
    readStudioFormAndSave(false);
    startVideoExport();
  });

  btnStudioCopyLink.addEventListener("click", (e) => {
    e.stopPropagation();
    copyCustomShareLink();
  });

  btnStudioDownloadJson.addEventListener("click", (e) => {
    e.stopPropagation();
    readStudioFormAndSave(false);
    studio.downloadProjectJson();
    showToast("Project .JSON saved to Downloads!");
  });

  btnStudioImportJson.addEventListener("click", (e) => {
    e.stopPropagation();
    inputImportJson.value = "";
    inputImportJson.click();
  });

  inputImportJson.addEventListener("change", () => {
    const file = inputImportJson.files && inputImportJson.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        studio.importProjectJson(String(reader.result || ""));
        populateStudioForm();
        applyStudioConfigToStage();
        showToast("Project .JSON loaded & applied!");
      } catch (_) {
        showToast("Invalid .JSON project file.");
      }
    };
    reader.readAsText(file);
  });

  btnStudioReset.addEventListener("click", (e) => {
    e.stopPropagation();
    studio.resetDefaults();
    populateStudioForm();
    applyStudioConfigToStage();
    showToast("Restored original 2027 defaults.");
  });

  // --------------------------------------------------------------------------
  // Tesla Model 3 (2023) Light Show Mode & USB Exporter Controller
  // --------------------------------------------------------------------------
  function updateLightShowTimeline(t) {
    music.setTransport(lightShowPlaying, t);
    lsTimerEl.textContent = `${formatMMSS(t)} / ${formatMMSS(teslaShow.durationSec)}`;
    progressFillEl.style.width = `${Math.min(100, (t / teslaShow.durationSec) * 100)}%`;

    if (t >= 47.0 && !lightShowBridgeRiserFired) {
      lightShowBridgeRiserFired = true;
      applyPalette(getBridgePalette());
      music.playRiser(2.7);
    }

    if (t >= COUNTDOWN_START && t < SHOW_DURATION) {
      const remaining = Math.max(0, SHOW_DURATION - t);
      const num = Math.min(10, Math.max(1, Math.ceil(remaining)));
      if (num !== lightShowLastCountdown) {
        lightShowLastCountdown = num;
        const step = getCountdownStep(num);
        applyPalette({ a1: step.a1, a2: step.a2, a3: step.a3 });
        music.playCountdownChime(step.freq);
        if (num === 3) music.playRiser(2.8);
      }
    }

    if (t >= SHOW_DURATION && !lightShowFinaleFired) {
      lightShowFinaleFired = true;
      applyPalette(getFinalePalette());
      music.playFinaleFanfare();
      launchFirework(width * 0.22, height * 0.26);
      launchFirework(width * 0.78, height * 0.26);
      spawnConfettiBurst(60);
    }
  }

  function resetLightShowPlayback() {
    lightShowElapsed = 0;
    lightShowLastCountdown = -1;
    lightShowBridgeRiserFired = false;
    lightShowFinaleFired = false;
    lightShowPlaying = true;
    btnLsPlayPause.textContent = "Pause";
    music.resetPhase();
    applyPalette(getIntroPalette());
    updateLightShowTimeline(0);
  }

  async function enterLightShowMode() {
    if (isRecording) stopVideoExport();
    if (studioOpen) closeStudio(false);
    if (tutorialOpen) closeTutorial(false);
    if (game.active) exitGameMode(false);
    closeExportModal();

    teslaShow.configure({
      bpm: studio.config.musicBpm,
      includeClosures: lsOptClosures.checked,
      includeTrunk: lsOptTrunk.checked
    });
    teslaShow.active = true;

    stageEl.classList.add("hidden");
    hudEl.classList.remove("visible");
    musicUnlockPill.classList.add("hidden");
    lightShowHud.classList.remove("hidden");

    music.setGameMode(false);
    resetLightShowPlayback();
    const running = await music.unlock();
    if (running) {
      await enableSound(true);
      music.setTransport(true, 0);
    } else {
      musicUnlockPill.classList.remove("hidden");
    }
  }

  function exitLightShowMode(resumeRegularShow = true) {
    teslaShow.active = false;
    lightShowUsbOpen = false;
    lightShowHud.classList.add("hidden");
    lightShowUsbModal.classList.add("hidden");
    stageEl.classList.remove("hidden");
    if (resumeRegularShow) {
      music.setTransport(isPlaying, elapsed);
      revealHud();
    }
  }

  function refreshUsbSpecSummary() {
    teslaShow.configure({
      bpm: studio.config.musicBpm,
      includeClosures: lsOptClosures.checked,
      includeTrunk: lsOptTrunk.checked
    });
    const st = teslaShow.stats;
    lsSpecStrip.textContent = `FSEQ v2.0 Uncompressed \u00B7 ${st.channelCount} Channels \u00B7 ${st.stepTimeMs}ms (50fps) \u00B7 ${st.frameCount} Frames \u00B7 44.1kHz WAV \u00B7 Validated \u2713`;
    lsExportStatus.textContent = `Synced to ${studio.config.musicBpm} BPM \u00B7 ${st.transitionCount.toLocaleString()} light cues \u00B7 Model 3 (2023) ready.`;
  }

  function openLightShowUsbModal() {
    lightShowUsbOpen = true;
    music.setTransport(false, lightShowElapsed);
    refreshUsbSpecSummary();
    lightShowUsbModal.classList.remove("hidden");
  }

  function closeLightShowUsbModal() {
    lightShowUsbOpen = false;
    lightShowUsbModal.classList.add("hidden");
    if (teslaShow.active) {
      music.setTransport(lightShowPlaying, lightShowElapsed);
    }
  }

  function triggerBlobDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 2000);
  }

  async function handleDownloadUsbZip() {
    btnLsDownloadZip.disabled = true;
    btnLsDownloadFseq.disabled = true;
    btnLsDownloadWav.disabled = true;
    lsExportStatus.textContent = "Generating 44.1kHz Stereo WAV & Model 3 FSEQ v2.0 sequence...";
    try {
      refreshUsbSpecSummary();
      const fseqBytes = teslaShow.buildFseqBinary();
      const wavBlob = await music.renderTeslaWavBlob(teslaShow.durationSec);
      const wavBytes = new Uint8Array(await wavBlob.arrayBuffer());
      const zipBlob = teslaShow.buildUsbZipBlob(fseqBytes, wavBytes, {
        newYear: studio.config.newYear,
        creatorName: studio.config.creatorName
      });
      const safeYear = (studio.config.newYear || "2027").replace(/[^a-z0-9]+/gi, "");
      triggerBlobDownload(zipBlob, `Tesla-Model3-2023-LightShow-${safeYear}.zip`);
      lsExportStatus.textContent = "Downloaded! Unzip LightShow/ folder onto your USB drive root.";
      showToast("Tesla Model 3 USB LightShow ZIP downloaded!");
    } catch (err) {
      lsExportStatus.textContent = `Export failed: ${err && err.message ? err.message : "Browser unsupported"}`;
    } finally {
      btnLsDownloadZip.disabled = false;
      btnLsDownloadFseq.disabled = false;
      btnLsDownloadWav.disabled = false;
    }
  }

  function handleDownloadFseqOnly() {
    refreshUsbSpecSummary();
    triggerBlobDownload(teslaShow.buildFseqBlob(), "lightshow.fseq");
    lsExportStatus.textContent = "Downloaded lightshow.fseq! Place inside /LightShow/ on your USB drive.";
    showToast("Downloaded lightshow.fseq!");
  }

  async function handleDownloadWavOnly() {
    btnLsDownloadWav.disabled = true;
    lsExportStatus.textContent = "Rendering 44.1kHz 16-bit Stereo WAV for Tesla USB...";
    try {
      const wavBlob = await music.renderTeslaWavBlob(teslaShow.durationSec);
      triggerBlobDownload(wavBlob, "lightshow.wav");
      lsExportStatus.textContent = "Downloaded lightshow.wav (44.1kHz)! Place beside lightshow.fseq.";
      showToast("Downloaded lightshow.wav!");
    } catch (err) {
      lsExportStatus.textContent = `WAV export failed: ${err && err.message ? err.message : "Browser unsupported"}`;
    } finally {
      btnLsDownloadWav.disabled = false;
    }
  }

  // Tesla Light Show Event Listeners
  btnLightShow.addEventListener("click", (e) => {
    e.stopPropagation();
    enterLightShowMode();
  });

  btnFinaleLightShow.addEventListener("click", (e) => {
    e.stopPropagation();
    enterLightShowMode();
  });

  btnLsPlayPause.addEventListener("click", (e) => {
    e.stopPropagation();
    lightShowPlaying = !lightShowPlaying;
    btnLsPlayPause.textContent = lightShowPlaying ? "Pause" : "Play";
    music.setTransport(lightShowPlaying, lightShowElapsed);
  });

  btnLsRestart.addEventListener("click", (e) => {
    e.stopPropagation();
    resetLightShowPlayback();
    if (soundEnabled) music.setTransport(true, 0);
  });

  btnLsCabinSync.addEventListener("click", (e) => {
    e.stopPropagation();
    teslaShow.configure({ cabinSync: !teslaShow.cabinSync });
    btnLsCabinSync.classList.toggle("active", teslaShow.cabinSync);
    btnLsCabinSync.setAttribute("aria-pressed", String(teslaShow.cabinSync));
    btnLsCabinSync.textContent = `Cabin Sync: ${teslaShow.cabinSync ? "ON" : "OFF"}`;
  });

  btnLsOpenUsb.addEventListener("click", (e) => {
    e.stopPropagation();
    openLightShowUsbModal();
  });

  btnCloseLsUsb.addEventListener("click", (e) => {
    e.stopPropagation();
    closeLightShowUsbModal();
  });

  btnLsExit.addEventListener("click", (e) => {
    e.stopPropagation();
    exitLightShowMode(true);
  });

  lsOptClosures.addEventListener("change", () => {
    lsOptTrunk.disabled = !lsOptClosures.checked;
    refreshUsbSpecSummary();
  });

  lsOptTrunk.addEventListener("change", refreshUsbSpecSummary);

  btnLsDownloadZip.addEventListener("click", (e) => {
    e.stopPropagation();
    handleDownloadUsbZip();
  });

  btnLsDownloadFseq.addEventListener("click", (e) => {
    e.stopPropagation();
    handleDownloadFseqOnly();
  });

  btnLsDownloadWav.addEventListener("click", (e) => {
    e.stopPropagation();
    handleDownloadWavOnly();
  });

  window.addEventListener("pointerdown", (e) => {
    if (tutorialOpen || studioOpen || lightShowUsbOpen) return;
    if (e.target.closest("button") || e.target.closest(".modal-card") || e.target.closest("#lightshow-hud")) return;
    if (teslaShow.active) {
      if (!soundEnabled) {
        enableSound(true);
      }
      launchFirework(e.clientX, e.clientY);
      return;
    }
    if (game.active) {
      music.unlock();
      game.handleTap(e.clientX, e.clientY, width, height);
      return;
    }
    revealHud();
    if (finaleTriggered) {
      launchFirework(e.clientX, e.clientY);
    }
  });

  window.addEventListener("mousemove", revealHud, { passive: true });
  window.addEventListener("resize", resizeCanvas);

  window.addEventListener("keydown", (e) => {
    if (lightShowUsbOpen) {
      if (e.key === "Escape") closeLightShowUsbModal();
      return;
    }
    if (studioOpen) {
      if (e.key === "Escape") closeStudio(true);
      return;
    }
    if (tutorialOpen) {
      if (e.key === "Escape") closeTutorial(true);
      else if (e.key === "ArrowRight") renderTutorialSlide(tutorialSlideIndex + 1);
      else if (e.key === "ArrowLeft") renderTutorialSlide(tutorialSlideIndex - 1);
      return;
    }
    if (!exportModal.classList.contains("hidden")) {
      if (e.key === "Escape") closeExportModal();
      return;
    }
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/i.test(e.target.tagName)) {
      return;
    }
    if (teslaShow.active) {
      if (e.key === "Escape") exitLightShowMode(true);
      else if (e.code === "Space") {
        e.preventDefault();
        lightShowPlaying = !lightShowPlaying;
        btnLsPlayPause.textContent = lightShowPlaying ? "Pause" : "Play";
        music.setTransport(lightShowPlaying, lightShowElapsed);
      }
      return;
    }
    if (game.active) {
      if (e.key === "Escape") exitGameMode(false);
      return;
    }
    if (e.code === "Space") {
      e.preventDefault();
      togglePlayPause();
    } else if (e.key === "r" || e.key === "R") {
      restartShow();
    } else if (e.key === "f" || e.key === "F") {
      toggleFullscreen();
    } else if (e.key === "m" || e.key === "M") {
      enableSound(!soundEnabled);
    } else if (e.key === "l" || e.key === "L") {
      toggleLoop();
    } else if (e.key === "g" || e.key === "G") {
      enterGameMode();
    } else if (e.key === "e" || e.key === "E") {
      openStudio("texts");
    } else if (e.key === "t" || e.key === "T") {
      enterLightShowMode();
    } else if (e.key === "?" || e.key === "h" || e.key === "H") {
      openTutorial(0);
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      lastFrameTime = performance.now();
      requestWakeLock();
    }
  });

  // --------------------------------------------------------------------------
  // Boot (Supports ?mode=game, ?mode=guide, ?mode=studio, ?mode=lightshow, #cfg=...)
  // --------------------------------------------------------------------------
  resizeCanvas();
  applyStudioConfigToStage();
  requestWakeLock();
  revealHud();
  updateTimeline(0);

  const urlParams = new URLSearchParams(window.location.search);
  const modeParam = urlParams.get("mode");
  const hasSharedConfig = (window.location.hash || "").includes("cfg=");
  let hasSeenTutorial = false;
  try {
    hasSeenTutorial = localStorage.getItem(TUTORIAL_SEEN_KEY) === "1";
  } catch (_) {
    hasSeenTutorial = false;
  }

  if (modeParam === "game") {
    enterGameMode();
  } else if (modeParam === "lightshow") {
    enterLightShowMode();
  } else if (modeParam === "studio") {
    openStudio("texts");
  } else if (modeParam === "guide" || (!hasSeenTutorial && !hasSharedConfig)) {
    openTutorial(0);
  } else {
    // Attempt auto-start of music if browser permits; otherwise show tap pill
    music.unlock().then((running) => {
      if (running) {
        enableSound(true);
      } else {
        musicUnlockPill.classList.remove("hidden");
      }
    });
  }

  requestAnimationFrame(renderFrame);
})();
