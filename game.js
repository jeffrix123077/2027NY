/* ==========================================================================
   Welcome 2027 — Embedded Interactive Game: "2027 Firework Frenzy"
   Created by Jeffrey Yambao
   Touchscreen-first for Tesla Model 3 & Facebook In-App Mobile Browser
   ========================================================================== */

(() => {
  "use strict";

  const GAME_DURATION = 30.0;
  const BEST_SCORE_KEY = "welcome2027_best_score_v1";

  const ROCKET_PALETTES = [
    { main: "#00f5d4", glow: "#00bbf9", burst: ["#00f5d4", "#00bbf9", "#ffffff"] },
    { main: "#ff4d94", glow: "#f472b6", burst: ["#ff4d94", "#ffd166", "#ffffff"] },
    { main: "#a855f7", glow: "#818cf8", burst: ["#a855f7", "#38bdf8", "#f472b6"] },
    { main: "#34d399", glow: "#22d3ee", burst: ["#34d399", "#facc15", "#ffffff"] },
    { main: "#fb7185", glow: "#f97316", burst: ["#fb7185", "#f97316", "#fde047"] }
  ];

  class FireworkFrenzyGame {
    constructor(hooks) {
      this.hooks = hooks; // { onExplode, onShockwave, onComboHit, onDudBuzz, onHudUpdate, onGameOver }
      this.active = false;
      this.running = false;
      this.timeLeft = GAME_DURATION;
      this.score = 0;
      this.bestScore = this.loadBestScore();
      this.combo = 0;
      this.maxCombo = 0;
      this.popped = 0;
      this.spawnTimer = 0;
      this.feverNotified = false;

      this.targets = [];
      this.popups = [];
    }

    loadBestScore() {
      try {
        const val = parseInt(localStorage.getItem(BEST_SCORE_KEY) || "0", 10);
        return Number.isFinite(val) && val > 0 ? val : 0;
      } catch (_) {
        return 0;
      }
    }

    saveBestScore(val) {
      try {
        localStorage.setItem(BEST_SCORE_KEY, String(val));
      } catch (_) {
        // Ignore storage restrictions in private/in-app browsers
      }
    }

    start(width, height) {
      this.active = true;
      this.running = true;
      this.timeLeft = GAME_DURATION;
      this.score = 0;
      this.combo = 0;
      this.maxCombo = 0;
      this.popped = 0;
      this.spawnTimer = 0.2;
      this.feverNotified = false;
      this.targets.length = 0;
      this.popups.length = 0;

      // Spawn 3 inviting starter targets right away
      this.spawnTarget(width, height, "rocket");
      this.spawnTarget(width, height, "rocket");
      this.spawnTarget(width, height, "star2027");

      this.emitHud();
    }

    stop() {
      this.active = false;
      this.running = false;
      this.targets.length = 0;
      this.popups.length = 0;
    }

    emitHud() {
      if (this.hooks.onHudUpdate) {
        this.hooks.onHudUpdate({
          score: this.score,
          bestScore: this.bestScore,
          combo: this.combo,
          timeLeft: this.timeLeft,
          fever: this.timeLeft <= 8.0 && this.running
        });
      }
    }

    getRank(score) {
      if (score >= 6000) return { title: "2027 SUPERNOVA LEGEND", emoji: "\uD83D\uDC51" };
      if (score >= 4000) return { title: "GALAXY FIREWORK MASTER", emoji: "\uD83C\uDF86" };
      if (score >= 2500) return { title: "AURORA STAR CHAMPION", emoji: "\u2728" };
      if (score >= 1200) return { title: "MIDNIGHT SPARK PRO", emoji: "\uD83C\uDF89" };
      return { title: "2027 CELEBRATION STARTER", emoji: "\uD83C\uDF1F" };
    }

    getFacebookShareText() {
      const rank = this.getRank(this.score);
      return `${rank.emoji} I scored ${this.score.toLocaleString()} pts (Max Combo x${Math.max(1, this.maxCombo)}) in Jeffrey Yambao's 2027 Firework Frenzy! Rank: ${rank.title}. Can you beat my score? \uD83C\uDF86\u2728`;
    }

    spawnTarget(width, height, forcedKind) {
      const elapsedGame = GAME_DURATION - this.timeLeft;
      const isFever = this.timeLeft <= 8.0;
      let kind = forcedKind;

      if (!kind) {
        const roll = Math.random();
        if (roll < (isFever ? 0.14 : 0.08)) {
          kind = "supernova";
        } else if (roll < (isFever ? 0.36 : 0.24)) {
          kind = "star2027";
        } else if (elapsedGame > 4.5 && !isFever && roll > 0.86) {
          kind = "dud";
        } else {
          kind = "rocket";
        }
      }

      const marginX = Math.max(54, width * 0.1);
      const x = marginX + Math.random() * Math.max(60, width - marginX * 2);
      const baseRadius = Math.max(28, Math.min(44, Math.min(width, height) * 0.055));

      let radius = baseRadius;
      let vy = -(height * (0.48 + Math.random() * 0.26));
      let gravity = height * 0.34;
      let palette = ROCKET_PALETTES[Math.floor(Math.random() * ROCKET_PALETTES.length)];

      if (kind === "star2027") {
        radius = baseRadius * 1.18;
        vy = -(height * (0.54 + Math.random() * 0.2));
      } else if (kind === "supernova") {
        radius = baseRadius * 1.22;
        vy = -(height * (0.58 + Math.random() * 0.18));
      } else if (kind === "dud") {
        radius = baseRadius * 0.96;
        vy = -(height * (0.45 + Math.random() * 0.18));
      }

      // Gentle horizontal drift toward center so targets stay nicely on screen
      const vx = (width * 0.5 - x) * (0.14 + Math.random() * 0.22);

      this.targets.push({
        kind,
        x,
        y: height + radius + 10,
        vx,
        vy,
        gravity,
        r: radius,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 3.2,
        palette,
        trail: [],
        bornAt: performance.now()
      });
    }

    addPopup(x, y, text, color, scale = 1) {
      this.popups.push({
        x,
        y,
        text,
        color,
        scale,
        life: 1.0,
        vy: -78
      });
    }

    handleTap(clientX, clientY, width, height) {
      if (!this.active || !this.running) return false;

      // Search top-most targets first with generous touch padding (+24px)
      let hitIndex = -1;
      let bestDist = Infinity;
      for (let i = this.targets.length - 1; i >= 0; i--) {
        const t = this.targets[i];
        const dist = Math.hypot(clientX - t.x, clientY - t.y);
        const hitRadius = t.r + 26;
        if (dist <= hitRadius && dist < bestDist) {
          bestDist = dist;
          hitIndex = i;
        }
      }

      if (hitIndex === -1) {
        // Missed tap breaks combo softly without harsh penalty
        if (this.combo > 0) {
          this.combo = 0;
          this.emitHud();
        }
        return false;
      }

      const target = this.targets.splice(hitIndex, 1)[0];

      if (target.kind === "dud") {
        this.score = Math.max(0, this.score - 75);
        this.combo = 0;
        this.addPopup(target.x, target.y, "-75 OOPS!", "#ff4d6d", 1.15);
        if (this.hooks.onShockwave) {
          this.hooks.onShockwave(target.x, target.y, "#ff4d6d", 160);
        }
        if (this.hooks.onDudBuzz) {
          this.hooks.onDudBuzz();
        }
        this.emitHud();
        return true;
      }

      // Good Target Hit!
      this.combo += 1;
      this.popped += 1;
      if (this.combo > this.maxCombo) this.maxCombo = this.combo;
      const mult = Math.min(5, 1 + Math.floor((this.combo - 1) / 3));

      if (target.kind === "rocket") {
        const pts = 100 * mult;
        this.score += pts;
        const label = mult > 1 ? `+${pts}  x${mult}!` : `+${pts}`;
        this.addPopup(target.x, target.y, label, target.palette.main, mult > 2 ? 1.18 : 1.0);
        if (this.hooks.onExplode) {
          this.hooks.onExplode(target.x, target.y, target.palette.burst);
        }
        if (this.hooks.onComboHit) {
          this.hooks.onComboHit(this.combo, false);
        }
      } else if (target.kind === "star2027") {
        const pts = 200 * mult;
        this.score += pts;
        this.addPopup(target.x, target.y, `2027 STAR +${pts}!`, "#ffd166", 1.32);
        if (this.hooks.onExplode) {
          this.hooks.onExplode(target.x, target.y, ["#ffd166", "#ffffff", "#ff4d94"]);
        }
        if (this.hooks.onShockwave) {
          this.hooks.onShockwave(target.x, target.y, "#ffd166", 260);
        }
        if (this.hooks.onComboHit) {
          this.hooks.onComboHit(this.combo + 2, true);
        }
      } else if (target.kind === "supernova") {
        let bonusPts = 300 * mult;
        // Chain-pop every non-dud target currently on screen!
        let chained = 0;
        for (let i = this.targets.length - 1; i >= 0; i--) {
          const other = this.targets[i];
          if (other.kind !== "dud") {
            this.targets.splice(i, 1);
            chained++;
            this.popped++;
            bonusPts += 120;
            if (this.hooks.onExplode) {
              this.hooks.onExplode(other.x, other.y, other.palette.burst);
            }
          }
        }
        this.score += bonusPts;
        const label = chained > 0 ? `SUPERNOVA! +${bonusPts}` : `SUPERNOVA +${bonusPts}!`;
        this.addPopup(target.x, target.y, label, "#00f5d4", 1.45);
        if (this.hooks.onExplode) {
          this.hooks.onExplode(target.x, target.y, ["#00f5d4", "#ffd166", "#ff4d94", "#a855f7"]);
        }
        if (this.hooks.onShockwave) {
          this.hooks.onShockwave(target.x, target.y, "#00f5d4", Math.min(width, height) * 0.55);
        }
        if (this.hooks.onComboHit) {
          this.hooks.onComboHit(this.combo + 4, true);
        }
      }

      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        this.saveBestScore(this.bestScore);
      }

      this.emitHud();
      return true;
    }

    update(dt, width, height) {
      if (!this.active) return;

      if (this.running) {
        this.timeLeft = Math.max(0, this.timeLeft - dt);

        if (this.timeLeft <= 8.0 && !this.feverNotified) {
          this.feverNotified = true;
          this.addPopup(width * 0.5, height * 0.36, "FEVER TIME!", "#ffd166", 1.6);
          if (this.hooks.onShockwave) {
            this.hooks.onShockwave(width * 0.5, height * 0.5, "#ffd166", Math.min(width, height) * 0.5);
          }
        }

        // Dynamic spawn cadence
        this.spawnTimer -= dt;
        if (this.spawnTimer <= 0) {
          const isFever = this.timeLeft <= 8.0;
          const elapsedGame = GAME_DURATION - this.timeLeft;
          this.spawnTarget(width, height);
          if (isFever && Math.random() < 0.45) {
            this.spawnTarget(width, height);
          }
          if (isFever) {
            this.spawnTimer = 0.34 + Math.random() * 0.16;
          } else if (elapsedGame > 10) {
            this.spawnTimer = 0.48 + Math.random() * 0.22;
          } else {
            this.spawnTimer = 0.62 + Math.random() * 0.24;
          }
        }

        // Finish round at 0.0
        if (this.timeLeft <= 0) {
          this.running = false;
          // Pop remaining good targets in a celebratory finish!
          this.targets.forEach((t) => {
            if (t.kind !== "dud" && this.hooks.onExplode) {
              this.hooks.onExplode(t.x, t.y, t.palette.burst);
            }
          });
          this.targets.length = 0;

          if (this.score > this.bestScore) {
            this.bestScore = this.score;
            this.saveBestScore(this.bestScore);
          }

          this.emitHud();
          if (this.hooks.onGameOver) {
            this.hooks.onGameOver({
              score: this.score,
              bestScore: this.bestScore,
              maxCombo: Math.max(1, this.maxCombo),
              popped: this.popped,
              rank: this.getRank(this.score),
              shareText: this.getFacebookShareText()
            });
          }
        } else {
          this.emitHud();
        }
      }

      // Update active targets
      for (let i = this.targets.length - 1; i >= 0; i--) {
        const t = this.targets[i];
        t.trail.push({ x: t.x, y: t.y });
        if (t.trail.length > 9) t.trail.shift();

        t.vy += t.gravity * dt;
        t.x += t.vx * dt;
        t.y += t.vy * dt;
        t.rot += t.vRot * dt;

        // Bounce gently off side walls
        if (t.x < t.r + 12) {
          t.x = t.r + 12;
          t.vx = Math.abs(t.vx);
        } else if (t.x > width - t.r - 12) {
          t.x = width - t.r - 12;
          t.vx = -Math.abs(t.vx);
        }

        // Remove once fallen back below bottom
        if (t.vy > 0 && t.y > height + t.r + 60) {
          this.targets.splice(i, 1);
        }
      }

      // Update floating popups
      for (let i = this.popups.length - 1; i >= 0; i--) {
        const p = this.popups[i];
        p.y += p.vy * dt;
        p.vy *= 0.94;
        p.life -= dt * 1.15;
        if (p.life <= 0) {
          this.popups.splice(i, 1);
        }
      }
    }

    drawStarShape(ctx, cx, cy, spikes, outerR, innerR) {
      let rot = (Math.PI / 2) * 3;
      const step = Math.PI / spikes;
      ctx.beginPath();
      ctx.moveTo(cx, cy - outerR);
      for (let i = 0; i < spikes; i++) {
        ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
        rot += step;
        ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
        rot += step;
      }
      ctx.closePath();
    }

    draw(ctx, timeSec) {
      if (!this.active) return;

      // Draw targets
      for (let i = 0; i < this.targets.length; i++) {
        const t = this.targets[i];

        // Comet trail
        if (t.trail.length > 1) {
          ctx.save();
          ctx.strokeStyle =
            t.kind === "dud"
              ? "rgba(255, 77, 109, 0.4)"
              : t.kind === "star2027"
                ? "rgba(255, 209, 102, 0.55)"
                : t.kind === "supernova"
                  ? "rgba(0, 245, 212, 0.65)"
                  : t.palette.main;
          ctx.globalAlpha = 0.5;
          ctx.lineWidth = t.r * 0.34;
          ctx.lineCap = "round";
          ctx.beginPath();
          t.trail.forEach((pt, idx) => {
            if (idx === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          });
          ctx.stroke();
          ctx.restore();
        }

        ctx.save();
        ctx.translate(t.x, t.y);

        if (t.kind === "rocket") {
          // Outer neon halo
          const halo = ctx.createRadialGradient(0, 0, t.r * 0.2, 0, 0, t.r * 1.45);
          halo.addColorStop(0, t.palette.main);
          halo.addColorStop(0.6, t.palette.glow);
          halo.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(0, 0, t.r * 1.45, 0, Math.PI * 2);
          ctx.fill();

          // Crisp glossy core
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(0, 0, t.r * 0.52, 0, Math.PI * 2);
          ctx.fill();

          // Outer tap ring
          ctx.strokeStyle = "rgba(255,255,255,0.8)";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, t.r * 0.88, 0, Math.PI * 2);
          ctx.stroke();
        } else if (t.kind === "star2027") {
          ctx.save();
          ctx.rotate(t.rot * 0.45);
          ctx.shadowColor = "#ffd166";
          ctx.shadowBlur = 28;
          this.drawStarShape(ctx, 0, 0, 5, t.r * 1.22, t.r * 0.62);
          const starGrad = ctx.createLinearGradient(-t.r, -t.r, t.r, t.r);
          starGrad.addColorStop(0, "#fffbeb");
          starGrad.addColorStop(0.5, "#ffd166");
          starGrad.addColorStop(1, "#f97316");
          ctx.fillStyle = starGrad;
          ctx.fill();
          ctx.lineWidth = 2.5;
          ctx.strokeStyle = "#ffffff";
          ctx.stroke();
          ctx.restore();

          ctx.font = `800 ${Math.round(t.r * 0.48)}px "Segoe UI", Arial, sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillStyle = "#1b102c";
          ctx.fillText("2027", 0, 1);
        } else if (t.kind === "supernova") {
          const pulse = 1 + 0.12 * Math.sin(timeSec * 10);
          ctx.scale(pulse, pulse);
          const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, t.r * 1.45);
          grad.addColorStop(0, "#ffffff");
          grad.addColorStop(0.35, "#00f5d4");
          grad.addColorStop(0.65, "#ff4d94");
          grad.addColorStop(1, "rgba(155, 93, 229, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, t.r * 1.45, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, 0, t.r * 0.85, 0, Math.PI * 2);
          ctx.stroke();

          ctx.font = `900 ${Math.round(t.r * 0.56)}px "Segoe UI", Arial, sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillStyle = "#081226";
          ctx.fillText("\u2726", 0, 1);
        } else if (t.kind === "dud") {
          ctx.shadowColor = "#ff2a55";
          ctx.shadowBlur = 18;
          ctx.fillStyle = "rgba(45, 8, 22, 0.9)";
          ctx.strokeStyle = "#ff4d6d";
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(0, 0, t.r * 0.86, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.font = `800 ${Math.round(t.r * 0.72)}px "Segoe UI", Arial, sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillStyle = "#ff4d6d";
          ctx.fillText("\u2715", 0, 1);
        }

        ctx.restore();
      }

      // Draw floating score popups
      for (let i = 0; i < this.popups.length; i++) {
        const p = this.popups[i];
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
        ctx.translate(p.x, p.y);
        const popScale = p.scale * (0.9 + (1 - p.life) * 0.25);
        ctx.scale(popScale, popScale);
        ctx.font = '800 30px "Segoe UI", -apple-system, Roboto, Arial, sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 18;
        ctx.fillStyle = p.color;
        ctx.fillText(p.text, 0, 0);
        ctx.restore();
      }
    }
  }

  window.FireworkFrenzyGame = FireworkFrenzyGame;
})();
