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

  const QUOTES = [
    {
      start: 7.5,
      end: 17.5,
      chapter: "CHAPTER I \u00B7 DREAM",
      text: "The future belongs to those who believe in the beauty of their dreams.",
      author: "Eleanor Roosevelt",
      transition: "quote-enter-rise",
      palette: { a1: "#00f5d4", a2: "#00bbf9", a3: "#9b5de5" }
    },
    {
      start: 17.5,
      end: 27.5,
      chapter: "CHAPTER II \u00B7 COURAGE",
      text: "What lies behind us and what lies before us are tiny matters compared to what lies within us.",
      author: "Ralph Waldo Emerson",
      transition: "quote-enter-bloom",
      palette: { a1: "#ffd166", a2: "#ff4d94", a3: "#ff7b00" }
    },
    {
      start: 27.5,
      end: 37.5,
      chapter: "CHAPTER III \u00B7 CREATE",
      text: "The best way to predict the future is to create it.",
      author: "Peter Drucker",
      transition: "quote-enter-glide",
      palette: { a1: "#38bdf8", a2: "#818cf8", a3: "#f472b6" }
    },
    {
      start: 37.5,
      end: 47.0,
      chapter: "CHAPTER IV \u00B7 WONDER",
      text: "Tomorrow is the first blank page of a 365-page book. Write a good one.",
      author: "Brad Paisley",
      transition: "quote-enter-prism",
      palette: { a1: "#fcd34d", a2: "#fb7185", a3: "#a855f7" }
    }
  ];

  const INTRO_PALETTE = { a1: "#00f5d4", a2: "#7b2cbf", a3: "#ff4d94" };
  const BRIDGE_PALETTE = { a1: "#ffd166", a2: "#00f5d4", a3: "#f15bb5" };
  const FINALE_PALETTE = { a1: "#ffd166", a2: "#ff4d94", a3: "#00f5d4" };

  // 10 -> 1 Countdown themes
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

  const stageEl = document.getElementById("stage");
  const finaleClockEl = document.getElementById("finale-live-clock");
  const btnFinaleGame = document.getElementById("btn-finale-game");
  const btnFinaleReplay = document.getElementById("btn-finale-replay");
  const btnFinaleExport = document.getElementById("btn-finale-export");

  const hudEl = document.getElementById("hud");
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
  const btnExport = document.getElementById("btn-export");
  const btnLoop = document.getElementById("btn-loop");
  const btnFullscreen = document.getElementById("btn-fullscreen");

  // Embedded Game UI Elements
  const gameHud = document.getElementById("game-hud");
  const gameScoreEl = document.getElementById("game-score");
  const gameComboEl = document.getElementById("game-combo");
  const gameTimeEl = document.getElementById("game-time");
  const gameTipBanner = document.getElementById("game-tip-banner");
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

  // Export Modal & Recording Banner
  const exportModal = document.getElementById("export-modal");
  const exportFormatNote = document.getElementById("export-format-note");
  const btnCancelExport = document.getElementById("btn-cancel-export");
  const btnStartExport = document.getElementById("btn-start-export");
  const recBanner = document.getElementById("rec-banner");
  const recStatusText = document.getElementById("rec-status-text");
  const btnStopRec = document.getElementById("btn-stop-rec");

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
  let targetColors = {
    c1: hexToRgb(INTRO_PALETTE.a1),
    c2: hexToRgb(INTRO_PALETTE.a2),
    c3: hexToRgb(INTRO_PALETTE.a3)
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
    stars.length = 0;
    const starCount = Math.min(165, Math.floor((width * height) / 9200));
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
    const bokehCount = 34;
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
    const count = 64 + Math.floor(Math.random() * 30);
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

  function spawnConfettiBurst(count = 75) {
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

  function showQuote(index) {
    if (currentQuoteIndex === index) return;
    const isFirstQuote = currentQuoteIndex === -1;
    currentQuoteIndex = index;
    const q = QUOTES[index];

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
      const step = COUNTDOWN_STEPS[10 - num];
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
    applyPalette(FINALE_PALETTE);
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
            ? ["#ffd166", "#ff4d94", "#ffffff"]
            : ["#00f5d4", "#9b5de5", "#ffd166"]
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
        ? "2027 \u00B7 CELEBRATE"
        : `${formatMMSS(clampedSec)} / 01:00`;

    progressFillEl.style.width = `${Math.min(100, (t / SHOW_DURATION) * 100)}%`;

    if (t < 7.5) {
      if (currentSceneKey !== "intro") {
        applyPalette(INTRO_PALETTE);
        activateScene("intro");
      }
    } else if (t < 47.0) {
      activateScene("quote");
      const qIdx = QUOTES.findIndex((q) => t >= q.start && t < q.end);
      if (qIdx !== -1) {
        showQuote(qIdx);
      }
    } else if (t < COUNTDOWN_START) {
      if (currentSceneKey !== "bridge") {
        applyPalette(BRIDGE_PALETTE);
        activateScene("bridge");
        spawnShockwave(width * 0.5, height * 0.5, "#ffd166", Math.min(width, height) * 0.6);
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
    spawnShockwave(width * 0.5, height * 0.5, INTRO_PALETTE.a1, Math.min(width, height) * 0.4);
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

    const waves = [
      { color: currentColors.c1, amp: targetH * 0.09, yBase: targetH * 0.34, speed: 0.45, freq: 0.0022 * (1280 / targetW) },
      { color: currentColors.c2, amp: targetH * 0.11, yBase: targetH * 0.52, speed: -0.35, freq: 0.0018 * (1280 / targetW) },
      { color: currentColors.c3, amp: targetH * 0.08, yBase: targetH * 0.68, speed: 0.55, freq: 0.0026 * (1280 / targetW) }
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

    // 6. Render Active Scene Typography & Graphics in Full 1080p HD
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
      drawRoundedRectPath(c, W * 0.5 - 210, 218, 420, 48, 24);
      c.fillStyle = "rgba(255,255,255,0.09)";
      c.fill();
      c.strokeStyle = "rgba(255,255,255,0.24)";
      c.lineWidth = 1.5;
      c.stroke();
      c.font = `600 18px ${fontFamily}`;
      c.fillStyle = "rgba(255,255,255,0.92)";
      c.fillText("\u2022   NEW YEAR CELEBRATION", W * 0.5, 242);

      // 2026 -> 2027
      c.font = `300 112px ${fontFamily}`;
      c.fillStyle = "rgba(255,255,255,0.36)";
      c.fillText("2026", W * 0.5 - 280, 420);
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
      c.fillText("2027", W * 0.5 + 215, 424);
      c.shadowBlur = 0;

      // Headline
      c.font = `600 70px ${fontFamily}`;
      c.fillStyle = "#ffffff";
      c.fillText("A New Horizon Awaits", W * 0.5, 590);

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
      c.fillText("Sit back, relax, and step into an extraordinary year.", W * 0.5, 725);
      c.restore();
    }

    // --- ACTS 1-4: QUOTES (7.5 - 47.0s) ---
    else if (t < 47.0) {
      const q = QUOTES.find((item) => t >= item.start && t < item.end);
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
        drawRoundedRectPath(c, -215, -310, 430, 50, 25);
        c.fillStyle = "rgba(255,255,255,0.09)";
        c.fill();
        c.strokeStyle = rgbaStr(currentColors.c1, 0.55);
        c.lineWidth = 1.8;
        c.stroke();
        c.font = `700 20px ${fontFamily}`;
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
        c.font = `500 54px ${fontFamily}`;
        c.fillStyle = "#ffffff";
        const lines = wrapCanvasText(c, q.text, 1140);
        const lineH = 72;
        const startY = -10 - ((lines.length - 1) * lineH) / 2;
        lines.forEach((line, idx) => {
          c.fillText(line, 0, startY + idx * lineH);
        });

        // Accent Divider
        const qDiv = c.createLinearGradient(-70, 0, 70, 0);
        qDiv.addColorStop(0, rgbaStr(currentColors.c1, 1));
        qDiv.addColorStop(1, rgbaStr(currentColors.c3, 1));
        c.fillStyle = qDiv;
        c.fillRect(-70, 128, 140, 4);

        // Author
        c.font = `600 28px ${fontFamily}`;
        c.fillStyle = "rgba(255,255,255,0.84)";
        c.fillText(`\u2014  ${q.author.toUpperCase()}`, 0, 184);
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
      c.fillText("THE MOMENT HAS ARRIVED", W * 0.5, H * 0.5 - 76);

      c.font = `800 108px ${fontFamily}`;
      c.fillStyle = "#ffffff";
      c.shadowColor = "rgba(0,0,0,0.45)";
      c.shadowBlur = 32;
      c.fillText("Get Ready for 2027", W * 0.5, H * 0.5 + 22);
      c.restore();
    }

    // --- ACT 6: FINAL 10-SECOND COUNTDOWN (50.0 - 60.0s) ---
    else if (t < SHOW_DURATION) {
      const remaining = Math.max(0, SHOW_DURATION - t);
      const num = Math.min(10, Math.max(1, Math.ceil(remaining)));
      const frac = 1 - (remaining - Math.floor(remaining)); // 0 -> 1 each second
      const overallProg = (t - COUNTDOWN_START) / (SHOW_DURATION - COUNTDOWN_START);
      const step = COUNTDOWN_STEPS[10 - num];

      c.save();
      c.font = `700 26px ${fontFamily}`;
      c.fillStyle = "rgba(255,255,255,0.82)";
      c.fillText("COUNTING DOWN TO 2027", W * 0.5, 150);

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
      c.fillText(step.word.split("").join("  "), W * 0.5, H - 155);
      c.restore();
    }

    // --- ACT 7: GRAND FINALE + CREATED BY JEFFREY YAMBAO (60.0s+) ---
    else {
      const localT = t - SHOW_DURATION;
      const enter = easeOutCubic(localT / 1.1);
      const endFade = isRecording ? clamp01((EXPORT_TOTAL_DURATION - t) / 1.1) : 1;

      c.save();
      c.globalAlpha = enter * endFade;

      c.font = `700 26px ${fontFamily}`;
      c.fillStyle = "#ffd166";
      c.shadowColor = "rgba(255,209,102,0.55)";
      c.shadowBlur = 20;
      c.fillText("WELCOME TO THE FUTURE", W * 0.5, 195);
      c.shadowBlur = 0;

      c.font = `800 94px ${fontFamily}`;
      c.fillStyle = "#ffffff";
      c.shadowColor = "rgba(255,255,255,0.35)";
      c.shadowBlur = 32;
      c.fillText("H A P P Y   N E W   Y E A R", W * 0.5, 295);

      // Giant Prismatic Animated 2027
      const shift = (timeSec * 220) % 900;
      const yearGrad = c.createLinearGradient(W * 0.5 - 480 + shift * 0.35, 0, W * 0.5 + 480 + shift * 0.35, 0);
      yearGrad.addColorStop(0, "#ffd166");
      yearGrad.addColorStop(0.25, "#ff4d94");
      yearGrad.addColorStop(0.5, "#9b5de5");
      yearGrad.addColorStop(0.75, "#00f5d4");
      yearGrad.addColorStop(1, "#ffd166");
      const zoomScale = 0.72 + 0.28 * enter;
      c.save();
      c.translate(W * 0.5, 520);
      c.scale(zoomScale, zoomScale);
      c.font = `900 315px ${fontFamily}`;
      c.fillStyle = yearGrad;
      c.shadowColor = "rgba(255, 77, 148, 0.45)";
      c.shadowBlur = 50;
      c.fillText("2027", 0, 0);
      c.restore();

      // Closing Blessing
      c.font = `400 34px ${fontFamily}`;
      c.fillStyle = "rgba(255,255,255,0.92)";
      c.shadowColor = "rgba(0,0,0,0.6)";
      c.shadowBlur = 18;
      c.fillText("May your year shine with bold dreams, boundless joy, and unforgettable miles ahead.", W * 0.5, 735);
      c.shadowBlur = 0;

      // Glowing "Created by Jeffrey Yambao" Credit Badge (graceful reveal)
      const creditAlpha = easeOutCubic((localT - 0.55) / 1.0) * endFade;
      if (creditAlpha > 0.01) {
        c.save();
        c.globalAlpha = creditAlpha;
        const badgeW = 540;
        const badgeH = 68;
        const badgeX = W * 0.5 - badgeW * 0.5;
        const badgeY = 835;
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

        c.font = `600 28px ${fontFamily}`;
        c.fillStyle = "#ffffff";
        c.shadowColor = "rgba(255, 209, 102, 0.45)";
        c.shadowBlur = 18;
        c.fillText("\u2726   Created by Jeffrey Yambao   \u2726", W * 0.5, badgeY + badgeH * 0.5 + 1);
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

    if (game.active) {
      game.update(dt, width, height);
    } else if (isPlaying) {
      elapsed += dt;
      updateTimeline(elapsed);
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
    if (!game.active && finaleTriggered && isPlaying) {
      fireworkCooldown -= dt;
      if (fireworkCooldown <= 0) {
        launchFirework();
        if (Math.random() < 0.35) {
          setTimeout(() => launchFirework(), 190);
        }
        fireworkCooldown = 0.62 + Math.random() * 0.7;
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

    // 8. Draw Embedded 2027 Firework Frenzy Game Targets & Score Popups
    if (game.active) {
      game.draw(ctx, timeSec);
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
    activeMimeType = detectBestVideoMimeType();
    if (!activeMimeType) return;

    // Enable catchy music automatically for the video soundtrack
    await enableSound(true);

    // Restart from 0:00 cleanly
    restartShow();
    hudEl.classList.remove("visible");
    musicUnlockPill.classList.add("hidden");

    // Draw initial HD frame before starting recorder
    drawHDExportFrame(performance.now() * 0.001);

    const videoStream = recCanvas.captureStream(30);
    const audioStream = music.getAudioStream();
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
      const a = document.createElement("a");
      a.href = url;
      a.download = `Welcome-2027-Jeffrey-Yambao.${isMp4 ? "mp4" : "webm"}`;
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
    if (isRecording || game.active) return;
    hudEl.classList.add("visible");
    if (hudHideTimeout) clearTimeout(hudHideTimeout);
    hudHideTimeout = setTimeout(() => {
      if (isPlaying && !game.active) {
        hudEl.classList.remove("visible");
      }
    }, 4000);
  }

  // --------------------------------------------------------------------------
  // Embedded 2027 Game Mode Controls
  // --------------------------------------------------------------------------
  async function enterGameMode() {
    if (isRecording) stopVideoExport();
    closeExportModal();
    gameOverModal.classList.add("hidden");

    stageEl.classList.add("hidden");
    hudEl.classList.remove("visible");
    musicUnlockPill.classList.add("hidden");
    gameHud.classList.remove("hidden");
    gameTipBanner.textContent = "Tap neon rockets & golden 2027 stars \u00B7 Avoid red \u00D7";

    applyPalette(FINALE_PALETTE);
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

  window.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button") || e.target.closest(".modal-card")) return;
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
    if (!exportModal.classList.contains("hidden")) {
      if (e.key === "Escape") closeExportModal();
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
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      lastFrameTime = performance.now();
      requestWakeLock();
    }
  });

  // --------------------------------------------------------------------------
  // Boot (Supports ?mode=game for Direct-to-Game Facebook Links!)
  // --------------------------------------------------------------------------
  resizeCanvas();
  requestWakeLock();
  revealHud();
  updateTimeline(0);

  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get("mode") === "game") {
    enterGameMode();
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
