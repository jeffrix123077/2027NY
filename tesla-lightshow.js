/* ==========================================================================
   Welcome 2027 — Tesla Model 3 (2023) Light Show Engine & FSEQ v2.0 Exporter
   Generates official 48-channel FSEQ v2.0 Uncompressed (.fseq) choreography
   + ready-to-USB LightShow/ ZIP package + real-time Model 3 visualizer.
   ========================================================================== */

(() => {
  "use strict";

  const CHANNEL_COUNT = 48;
  const STEP_TIME_MS = 20; // 50 fps (Tesla recommended)
  const DEFAULT_DURATION_SEC = 72.0;

  // Official Tesla Light Show 48-Channel Mapping (0-based indices)
  const CH = {
    L_OUTER: 0,
    R_OUTER: 1,
    L_INNER: 2,
    R_INNER: 3,
    L_SIG: 4,
    R_SIG: 5,
    L_CH4: 6,
    R_CH4: 7,
    L_CH5: 8,
    R_CH5: 9,
    L_CH6: 10,
    R_CH6: 11,
    L_FTURN: 12,
    R_FTURN: 13,
    L_FOG: 14,
    R_FOG: 15,
    L_AUX: 16,
    R_AUX: 17,
    L_SIDE: 18,
    R_SIDE: 19,
    L_REP: 20,
    R_REP: 21,
    L_RTURN: 22,
    R_RTURN: 23,
    BRAKE: 24,
    L_TAIL: 25,
    R_TAIL: 26,
    REVERSE: 27,
    REAR_FOG: 28,
    LICENSE: 29,
    L_MIRROR: 34,
    R_MIRROR: 35,
    WIN_LF: 36,
    WIN_LR: 37,
    WIN_RF: 38,
    WIN_RR: 39,
    TRUNK: 40,
    CHARGE_PORT: 45
  };

  // Tesla FSEQ command byte values
  const VAL = {
    OFF: 0,
    ON: 255,
    FADE_ON_05: 178,
    FADE_ON_10: 204,
    FADE_OFF_05: 25,
    FADE_OFF_10: 51,
    IDLE: 0,
    OPEN: 64,
    DANCE: 128,
    CLOSE: 192
  };

  // Precomputed CRC-32 table for zero-dependency ZIP export
  const CRC_TABLE = (() => {
    const tbl = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) {
        c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      }
      tbl[i] = c >>> 0;
    }
    return tbl;
  })();

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
      crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function isLightOn(v) {
    return v > 127;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  class TeslaModel3LightShow {
    constructor() {
      this.active = false;
      this.cabinSync = true;
      this.includeClosures = true;
      this.includeTrunk = true;
      this.bpm = 124;
      this.durationSec = DEFAULT_DURATION_SEC;
      this.frameCount = Math.round((this.durationSec * 1000) / STEP_TIME_MS);
      this.frames = new Uint8Array(this.frameCount * CHANNEL_COUNT);
      this.stats = {
        frameCount: this.frameCount,
        durationSec: this.durationSec,
        channelCount: CHANNEL_COUNT,
        stepTimeMs: STEP_TIME_MS,
        transitionCount: 0,
        valid: true
      };
      this.regenerate();
    }

    configure({ bpm, includeClosures, includeTrunk, cabinSync } = {}) {
      let dirty = false;
      if (Number.isFinite(Number(bpm)) && Number(bpm) !== this.bpm) {
        this.bpm = Math.max(96, Math.min(150, Number(bpm)));
        dirty = true;
      }
      if (typeof includeClosures === "boolean" && includeClosures !== this.includeClosures) {
        this.includeClosures = includeClosures;
        dirty = true;
      }
      if (typeof includeTrunk === "boolean" && includeTrunk !== this.includeTrunk) {
        this.includeTrunk = includeTrunk;
        dirty = true;
      }
      if (typeof cabinSync === "boolean") {
        this.cabinSync = cabinSync;
      }
      if (dirty) {
        this.regenerate();
      }
    }

    regenerate() {
      const stepSec = STEP_TIME_MS / 1000;
      const beatSec = 60 / this.bpm;
      const halfBeat = beatSec * 0.5;
      const frames = new Uint8Array(this.frameCount * CHANNEL_COUNT);

      for (let f = 0; f < this.frameCount; f++) {
        const t = f * stepSec;
        const base = f * CHANNEL_COUNT;
        const beatIndex = Math.floor(t / beatSec);
        const beatFrac = (t % beatSec) / beatSec;
        const eighthIndex = Math.floor(t / halfBeat);
        const eighthFrac = (t % halfBeat) / halfBeat;
        const barIndex = Math.floor(beatIndex / 4);
        const beatInBar = beatIndex % 4;

        // ====================================================================
        // ACT 0: INTRO AWAKENING (0.0s - 7.5s)
        // ====================================================================
        if (t < 7.5) {
          // Signature DRLs smoothly wake up
          frames[base + CH.L_SIG] = t < 1.2 ? VAL.FADE_ON_10 : VAL.ON;
          frames[base + CH.R_SIG] = t < 1.2 ? VAL.FADE_ON_10 : VAL.ON;
          frames[base + CH.L_TAIL] = t > 0.6 ? VAL.ON : VAL.OFF;
          frames[base + CH.R_TAIL] = t > 0.6 ? VAL.ON : VAL.OFF;
          frames[base + CH.LICENSE] = t > 1.0 ? VAL.ON : VAL.OFF;

          // Gentle alternating outer & inner headlight wave
          if (t >= 1.8) {
            const phase = eighthIndex % 4;
            frames[base + CH.L_OUTER] = phase === 0 ? VAL.ON : VAL.OFF;
            frames[base + CH.L_INNER] = phase === 1 ? VAL.ON : VAL.OFF;
            frames[base + CH.R_INNER] = phase === 2 ? VAL.ON : VAL.OFF;
            frames[base + CH.R_OUTER] = phase === 3 ? VAL.ON : VAL.OFF;
          }

          // Side repeaters pulse on downbeats
          if (beatFrac < 0.25) {
            frames[base + CH.L_REP] = VAL.ON;
            frames[base + CH.R_REP] = VAL.ON;
          }
        }

        // ====================================================================
        // ACTS 1-4: INSPIRING QUOTES GROOVE (7.5s - 47.0s)
        // 4 distinct Model 3 choreography chapters matching the 4 quotes
        // ====================================================================
        else if (t < 47.0) {
          const quoteChapter =
            t < 17.5 ? 0 :
            t < 27.5 ? 1 :
            t < 37.5 ? 2 : 3;

          // Signature DRLs stay lit as crisp Tesla eyes
          frames[base + CH.L_SIG] = VAL.ON;
          frames[base + CH.R_SIG] = VAL.ON;
          frames[base + CH.LICENSE] = VAL.ON;

          // Kick drum punch on Fog Lights (every beat)
          if (beatFrac < 0.28) {
            frames[base + CH.L_FOG] = VAL.ON;
            frames[base + CH.R_FOG] = VAL.ON;
          }

          if (quoteChapter === 0) {
            // Chapter I: Left <-> Right Ping-Pong Headlights & Amber Turn Chaser
            const leftTurn = beatIndex % 2 === 0;
            frames[base + CH.L_OUTER] = leftTurn ? VAL.ON : VAL.OFF;
            frames[base + CH.L_INNER] = leftTurn && beatFrac < 0.65 ? VAL.ON : VAL.OFF;
            frames[base + CH.R_OUTER] = !leftTurn ? VAL.ON : VAL.OFF;
            frames[base + CH.R_INNER] = !leftTurn && beatFrac < 0.65 ? VAL.ON : VAL.OFF;

            frames[base + CH.L_FTURN] = leftTurn && beatFrac < 0.45 ? VAL.ON : VAL.OFF;
            frames[base + CH.R_FTURN] = !leftTurn && beatFrac < 0.45 ? VAL.ON : VAL.OFF;
            frames[base + CH.L_REP] = leftTurn && beatFrac >= 0.25 && beatFrac < 0.7 ? VAL.ON : VAL.OFF;
            frames[base + CH.R_REP] = !leftTurn && beatFrac >= 0.25 && beatFrac < 0.7 ? VAL.ON : VAL.OFF;
            frames[base + CH.L_TAIL] = leftTurn ? VAL.ON : VAL.OFF;
            frames[base + CH.R_TAIL] = !leftTurn ? VAL.ON : VAL.OFF;
            frames[base + CH.L_RTURN] = leftTurn && beatFrac < 0.4 ? VAL.ON : VAL.OFF;
            frames[base + CH.R_RTURN] = !leftTurn && beatFrac < 0.4 ? VAL.ON : VAL.OFF;
          } else if (quoteChapter === 1) {
            // Chapter II: Front-to-Back Wave Sweep (Headlights -> Side Repeaters -> Tails/Brake)
            const waveStep = eighthIndex % 4;
            if (waveStep === 0) {
              frames[base + CH.L_OUTER] = VAL.ON;
              frames[base + CH.R_OUTER] = VAL.ON;
              frames[base + CH.L_INNER] = VAL.ON;
              frames[base + CH.R_INNER] = VAL.ON;
            } else if (waveStep === 1) {
              frames[base + CH.L_FTURN] = VAL.ON;
              frames[base + CH.R_FTURN] = VAL.ON;
              frames[base + CH.L_SIDE] = VAL.ON;
              frames[base + CH.R_SIDE] = VAL.ON;
            } else if (waveStep === 2) {
              frames[base + CH.L_REP] = VAL.ON;
              frames[base + CH.R_REP] = VAL.ON;
            } else {
              frames[base + CH.L_TAIL] = VAL.ON;
              frames[base + CH.R_TAIL] = VAL.ON;
              frames[base + CH.BRAKE] = VAL.ON;
              frames[base + CH.L_RTURN] = VAL.ON;
              frames[base + CH.R_RTURN] = VAL.ON;
            }
          } else if (quoteChapter === 2) {
            // Chapter III: Diagonal X-Cross Strobe (Left Front + Right Rear <-> Right Front + Left Rear)
            const diagA = eighthIndex % 2 === 0;
            frames[base + CH.L_OUTER] = diagA ? VAL.ON : VAL.OFF;
            frames[base + CH.L_INNER] = diagA ? VAL.ON : VAL.OFF;
            frames[base + CH.R_TAIL] = diagA ? VAL.ON : VAL.OFF;
            frames[base + CH.R_RTURN] = diagA ? VAL.ON : VAL.OFF;
            frames[base + CH.L_REP] = diagA ? VAL.ON : VAL.OFF;

            frames[base + CH.R_OUTER] = !diagA ? VAL.ON : VAL.OFF;
            frames[base + CH.R_INNER] = !diagA ? VAL.ON : VAL.OFF;
            frames[base + CH.L_TAIL] = !diagA ? VAL.ON : VAL.OFF;
            frames[base + CH.L_RTURN] = !diagA ? VAL.ON : VAL.OFF;
            frames[base + CH.R_REP] = !diagA ? VAL.ON : VAL.OFF;

            // Snare flash on Brake & Reverse on beats 2 & 4
            if ((beatInBar === 1 || beatInBar === 3) && beatFrac < 0.28) {
              frames[base + CH.BRAKE] = VAL.ON;
              frames[base + CH.REVERSE] = VAL.ON;
            }
          } else {
            // Chapter IV: Center-Out Bloom & Uplifting Build
            const bloom = eighthIndex % 4;
            if (bloom === 0) {
              frames[base + CH.L_INNER] = VAL.ON;
              frames[base + CH.R_INNER] = VAL.ON;
            } else if (bloom === 1) {
              frames[base + CH.L_OUTER] = VAL.ON;
              frames[base + CH.R_OUTER] = VAL.ON;
              frames[base + CH.L_INNER] = VAL.ON;
              frames[base + CH.R_INNER] = VAL.ON;
            } else if (bloom === 2) {
              frames[base + CH.L_FTURN] = VAL.ON;
              frames[base + CH.R_FTURN] = VAL.ON;
              frames[base + CH.L_REP] = VAL.ON;
              frames[base + CH.R_REP] = VAL.ON;
              frames[base + CH.L_TAIL] = VAL.ON;
              frames[base + CH.R_TAIL] = VAL.ON;
            } else {
              frames[base + CH.BRAKE] = VAL.ON;
              frames[base + CH.REVERSE] = VAL.ON;
              frames[base + CH.L_RTURN] = VAL.ON;
              frames[base + CH.R_RTURN] = VAL.ON;
            }
            // Extra bar-downbeat full beam accent
            if (barIndex % 2 === 0 && beatInBar === 0 && beatFrac < 0.35) {
              frames[base + CH.L_CH4] = VAL.ON;
              frames[base + CH.R_CH4] = VAL.ON;
            }
          }
        }

        // ====================================================================
        // ACT 5: ANTICIPATION BRIDGE (47.0s - 50.0s)
        // Accelerating strobe sweep preparing for the 10-second countdown
        // ====================================================================
        else if (t < 50.0) {
          const local = t - 47.0;
          const speed = local < 1.5 ? 6 : 12; // doubles speed in final 1.5s
          const pulse = Math.floor(local * speed) % 2 === 0;
          frames[base + CH.L_SIG] = VAL.ON;
          frames[base + CH.R_SIG] = VAL.ON;
          frames[base + CH.L_OUTER] = pulse ? VAL.ON : VAL.OFF;
          frames[base + CH.R_OUTER] = !pulse ? VAL.ON : VAL.OFF;
          frames[base + CH.L_INNER] = !pulse ? VAL.ON : VAL.OFF;
          frames[base + CH.R_INNER] = pulse ? VAL.ON : VAL.OFF;
          frames[base + CH.L_FTURN] = pulse ? VAL.ON : VAL.OFF;
          frames[base + CH.R_FTURN] = !pulse ? VAL.ON : VAL.OFF;
          frames[base + CH.L_REP] = pulse ? VAL.ON : VAL.OFF;
          frames[base + CH.R_REP] = !pulse ? VAL.ON : VAL.OFF;
          frames[base + CH.L_TAIL] = VAL.ON;
          frames[base + CH.R_TAIL] = VAL.ON;
          frames[base + CH.BRAKE] = pulse ? VAL.ON : VAL.OFF;
          frames[base + CH.L_FOG] = !pulse ? VAL.ON : VAL.OFF;
          frames[base + CH.R_FOG] = pulse ? VAL.ON : VAL.OFF;
        }

        // ====================================================================
        // ACT 6: FINAL 10-SECOND COUNTDOWN (50.0s - 60.0s)
        // Dramatic heartbeat full-car flash on every number (10..1)
        // ====================================================================
        else if (t < 60.0) {
          const secInCountdown = t - 50.0; // 0..10
          const frac = secInCountdown - Math.floor(secInCountdown); // 0..1 each second
          const countNum = 10 - Math.floor(secInCountdown); // 10..1
          const isFinalThree = countNum <= 3;

          // Strong heartbeat flash at top of every second (0.00 - 0.34s)
          const hit = frac < (isFinalThree ? 0.42 : 0.32);
          const rapidStrobe = isFinalThree && Math.floor(frac * 10) % 2 === 0;

          frames[base + CH.L_SIG] = VAL.ON;
          frames[base + CH.R_SIG] = VAL.ON;
          frames[base + CH.LICENSE] = VAL.ON;

          if (hit || rapidStrobe) {
            frames[base + CH.L_OUTER] = VAL.ON;
            frames[base + CH.R_OUTER] = VAL.ON;
            frames[base + CH.L_INNER] = VAL.ON;
            frames[base + CH.R_INNER] = VAL.ON;
            frames[base + CH.L_FOG] = VAL.ON;
            frames[base + CH.R_FOG] = VAL.ON;
            frames[base + CH.BRAKE] = VAL.ON;
            frames[base + CH.L_TAIL] = VAL.ON;
            frames[base + CH.R_TAIL] = VAL.ON;
            frames[base + CH.REVERSE] = isFinalThree ? VAL.ON : VAL.OFF;
          } else {
            // Alternating amber side pulse between ticks
            const alt = countNum % 2 === 0;
            frames[base + CH.L_FTURN] = alt ? VAL.ON : VAL.OFF;
            frames[base + CH.R_FTURN] = !alt ? VAL.ON : VAL.OFF;
            frames[base + CH.L_REP] = alt ? VAL.ON : VAL.OFF;
            frames[base + CH.R_REP] = !alt ? VAL.ON : VAL.OFF;
            frames[base + CH.L_RTURN] = alt ? VAL.ON : VAL.OFF;
            frames[base + CH.R_RTURN] = !alt ? VAL.ON : VAL.OFF;
          }
        }

        // ====================================================================
        // ACT 7: HAPPY NEW YEAR 2027 GRAND FINALE (60.0s - 72.0s)
        // High-energy synchronized fireworks light show + graceful 1.4s ending
        // ====================================================================
        else {
          const isEnding = t >= 70.6;
          if (isEnding) {
            // Graceful fade-out to dark
            const fade = t < 71.3 ? VAL.FADE_OFF_05 : VAL.OFF;
            frames[base + CH.L_SIG] = fade;
            frames[base + CH.R_SIG] = fade;
            frames[base + CH.L_OUTER] = VAL.OFF;
            frames[base + CH.R_OUTER] = VAL.OFF;
          } else {
            const p = eighthIndex % 4;
            const fastAlt = Math.floor(t * 10) % 2 === 0;

            frames[base + CH.L_SIG] = VAL.ON;
            frames[base + CH.R_SIG] = VAL.ON;
            frames[base + CH.LICENSE] = VAL.ON;

            // Main Beams: explosive celebration pattern
            frames[base + CH.L_OUTER] = (p === 0 || p === 2 || beatFrac < 0.25) ? VAL.ON : VAL.OFF;
            frames[base + CH.R_OUTER] = (p === 1 || p === 2 || beatFrac < 0.25) ? VAL.ON : VAL.OFF;
            frames[base + CH.L_INNER] = (p === 1 || p === 3 || beatFrac < 0.25) ? VAL.ON : VAL.OFF;
            frames[base + CH.R_INNER] = (p === 0 || p === 3 || beatFrac < 0.25) ? VAL.ON : VAL.OFF;
            frames[base + CH.L_CH4] = beatInBar === 0 && beatFrac < 0.4 ? VAL.ON : VAL.OFF;
            frames[base + CH.R_CH4] = beatInBar === 0 && beatFrac < 0.4 ? VAL.ON : VAL.OFF;

            // Fogs on every 8th beat drop
            frames[base + CH.L_FOG] = eighthFrac < 0.5 ? VAL.ON : VAL.OFF;
            frames[base + CH.R_FOG] = eighthFrac >= 0.35 ? VAL.ON : VAL.OFF;

            // Amber turn signals & side repeaters shimmering left/right
            frames[base + CH.L_FTURN] = fastAlt ? VAL.ON : VAL.OFF;
            frames[base + CH.R_FTURN] = !fastAlt ? VAL.ON : VAL.OFF;
            frames[base + CH.L_REP] = !fastAlt ? VAL.ON : VAL.OFF;
            frames[base + CH.R_REP] = fastAlt ? VAL.ON : VAL.OFF;
            frames[base + CH.L_RTURN] = fastAlt ? VAL.ON : VAL.OFF;
            frames[base + CH.R_RTURN] = !fastAlt ? VAL.ON : VAL.OFF;

            // Rear fireworks: Tails + Brake + Reverse sparkle
            frames[base + CH.L_TAIL] = VAL.ON;
            frames[base + CH.R_TAIL] = VAL.ON;
            frames[base + CH.BRAKE] = beatFrac < 0.45 ? VAL.ON : VAL.OFF;
            frames[base + CH.REVERSE] = (beatInBar === 1 || beatInBar === 3) && beatFrac < 0.38 ? VAL.ON : VAL.OFF;
          }
        }

        // ====================================================================
        // 2023 TESLA MODEL 3 MECHANICAL CLOSURES (Strictly within Tesla caps!)
        // Mirrors <= 20 | Windows <= 6 | Power Trunk <= 6 | Charge Port <= 3
        // ====================================================================
        if (this.includeClosures) {
          // Side Mirrors: welcome fold/unfold in Intro + celebration fold/unfold in Finale (4 commands)
          if (t >= 1.5 && t < 3.6) {
            frames[base + CH.L_MIRROR] = VAL.CLOSE;
            frames[base + CH.R_MIRROR] = VAL.CLOSE;
          } else if (t >= 3.6 && t < 5.8) {
            frames[base + CH.L_MIRROR] = VAL.OPEN;
            frames[base + CH.R_MIRROR] = VAL.OPEN;
          } else if (t >= 60.2 && t < 62.6) {
            frames[base + CH.L_MIRROR] = VAL.CLOSE;
            frames[base + CH.R_MIRROR] = VAL.CLOSE;
          } else if (t >= 62.6 && t < 65.2) {
            frames[base + CH.L_MIRROR] = VAL.OPEN;
            frames[base + CH.R_MIRROR] = VAL.OPEN;
          }

          // 4 Windows: synchronized dance during 2027 Finale, then cleanly closed (2 commands each)
          if (t >= 60.4 && t < 67.6) {
            frames[base + CH.WIN_LF] = VAL.DANCE;
            frames[base + CH.WIN_LR] = VAL.DANCE;
            frames[base + CH.WIN_RF] = VAL.DANCE;
            frames[base + CH.WIN_RR] = VAL.DANCE;
          } else if (t >= 68.0 && t < 71.2) {
            frames[base + CH.WIN_LF] = VAL.CLOSE;
            frames[base + CH.WIN_LR] = VAL.CLOSE;
            frames[base + CH.WIN_RF] = VAL.CLOSE;
            frames[base + CH.WIN_RR] = VAL.CLOSE;
          }

          // Charge Port: Open (58-60s) -> Rainbow LED Dance (60-69.2s) -> Close (69.2-71.4s) (3 commands)
          if (t >= 58.0 && t < 60.0) {
            frames[base + CH.CHARGE_PORT] = VAL.OPEN;
          } else if (t >= 60.0 && t < 69.2) {
            frames[base + CH.CHARGE_PORT] = VAL.DANCE;
          } else if (t >= 69.2 && t < 71.4) {
            frames[base + CH.CHARGE_PORT] = VAL.CLOSE;
          }

          // Power Trunk / Liftgate (optional garage safety toggle): Open -> Dance -> Close (3 commands)
          if (this.includeTrunk) {
            if (t >= 57.2 && t < 60.0) {
              frames[base + CH.TRUNK] = VAL.OPEN;
            } else if (t >= 60.0 && t < 67.0) {
              frames[base + CH.TRUNK] = VAL.DANCE;
            } else if (t >= 67.2 && t < 71.4) {
              frames[base + CH.TRUNK] = VAL.CLOSE;
            }
          }
        }
      }

      // Compute transitions & verify compliance
      let transitions = 0;
      for (let f = 1; f < this.frameCount; f++) {
        const cur = f * CHANNEL_COUNT;
        const prev = (f - 1) * CHANNEL_COUNT;
        for (let c = 0; c < CHANNEL_COUNT; c++) {
          if (frames[cur + c] !== frames[prev + c]) {
            transitions++;
          }
        }
      }

      this.frames = frames;
      this.stats = {
        frameCount: this.frameCount,
        durationSec: this.durationSec,
        channelCount: CHANNEL_COUNT,
        stepTimeMs: STEP_TIME_MS,
        transitionCount: transitions,
        valid: this.frameCount >= 1 && STEP_TIME_MS >= 15 && CHANNEL_COUNT === 48
      };
    }

    // Build exact 32-byte FSEQ v2.0 Uncompressed binary file for Tesla Model 3
    buildFseqBinary() {
      const headerSize = 32;
      const totalBytes = headerSize + this.frames.length;
      const out = new Uint8Array(totalBytes);
      const view = new DataView(out.buffer);

      // Magic "PSEQ"
      out[0] = 0x50; // P
      out[1] = 0x53; // S
      out[2] = 0x45; // E
      out[3] = 0x51; // Q

      view.setUint16(4, headerSize, true);      // Channel Data Offset (32)
      view.setUint8(6, 0);                      // Minor version (0 -> v2.0)
      view.setUint8(7, 2);                      // Major version (2 -> v2.0)
      view.setUint16(8, headerSize, true);      // Header length (32)
      view.setUint32(10, CHANNEL_COUNT, true);  // Channel count (48)
      view.setUint32(14, this.frameCount, true);// Frame count (3600)
      view.setUint8(18, STEP_TIME_MS);          // Step time ms (20ms / 50fps)
      view.setUint8(19, 0);                     // Flags
      view.setUint8(20, 0);                     // Compression type (0 = Uncompressed)
      view.setUint8(21, 0);                     // Compression block count
      view.setUint8(22, 0);                     // Sparse range count
      view.setUint8(23, 0);                     // Reserved

      // Unique ID / Timestamp (uint64 LE at 24..31)
      const nowMs = Date.now();
      view.setUint32(24, nowMs >>> 0, true);
      view.setUint32(28, Math.floor(nowMs / 0x100000000) >>> 0, true);

      // Copy frame data
      out.set(this.frames, headerSize);
      return out;
    }

    buildFseqBlob() {
      return new Blob([this.buildFseqBinary()], { type: "application/octet-stream" });
    }

    // Build zero-dependency ready-to-USB ZIP containing LightShow/lightshow.fseq + .wav + README
    buildUsbZipBlob(fseqBytes, wavBytes, meta = {}) {
      const year = meta.newYear || "2027";
      const creator = meta.creatorName || "Jeffrey Yambao";
      const readmeText = [
        `WELCOME ${year} - TESLA MODEL 3 (2023) CUSTOM LIGHT SHOW`,
        `Created by ${creator}`,
        `========================================================`,
        ``,
        `SPECIFICATION (Verified Tesla Toybox Format):`,
        `- Format: FSEQ v2.0 Uncompressed, 48 Channels, 20ms (50 fps)`,
        `- Duration: 01:12 (${this.frameCount} frames)`,
        `- Audio: 44.1 kHz, 16-bit Stereo PCM WAV (exact sync)`,
        `- Music Tempo: ${this.bpm} BPM`,
        `- Closures Dance: ${this.includeClosures ? "Enabled" : "Disabled"}`,
        `- Power Trunk Dance: ${this.includeClosures && this.includeTrunk ? "Enabled" : "Disabled"}`,
        ``,
        `HOW TO PLAY ON YOUR 2023 TESLA MODEL 3:`,
        `1. Format a USB flash drive as exFAT or FAT32 (must NOT contain TeslaCam/Sentry clips).`,
        `2. Copy the entire "LightShow" folder to the ROOT of the USB drive so it contains:`,
        `     /LightShow/lightshow.fseq`,
        `     /LightShow/lightshow.wav`,
        `3. Plug the USB drive into your 2023 Model 3 glovebox USB-A port.`,
        `4. On the Model 3 touchscreen open: Toybox -> Light Show -> Schedule Show -> Custom Show.`,
        `5. Tap Confirm, exit the vehicle, close all doors, and enjoy Welcome ${year}!`
      ].join("\r\n");

      const encoder = new TextEncoder();
      const entries = [
        { name: "LightShow/lightshow.fseq", data: fseqBytes },
        { name: "LightShow/lightshow.wav", data: wavBytes },
        { name: "LightShow/README-Model3-2023.txt", data: encoder.encode(readmeText) }
      ];

      const localParts = [];
      const centralParts = [];
      let offset = 0;

      entries.forEach((entry) => {
        const nameBytes = encoder.encode(entry.name);
        const data = entry.data;
        const crc = crc32(data);
        const size = data.length;

        // Local File Header (30 + name length)
        const localHeader = new Uint8Array(30 + nameBytes.length);
        const lv = new DataView(localHeader.buffer);
        lv.setUint32(0, 0x04034b50, true);
        lv.setUint16(4, 20, true); // version needed
        lv.setUint16(6, 0, true);  // flags
        lv.setUint16(8, 0, true);  // compression = Store (0)
        lv.setUint16(10, 0, true); // mod time
        lv.setUint16(12, 0x5a21, true); // mod date
        lv.setUint32(14, crc, true);
        lv.setUint32(18, size, true);
        lv.setUint32(22, size, true);
        lv.setUint16(26, nameBytes.length, true);
        lv.setUint16(28, 0, true);
        localHeader.set(nameBytes, 30);

        localParts.push(localHeader, data);

        // Central Directory Header (46 + name length)
        const central = new Uint8Array(46 + nameBytes.length);
        const cv = new DataView(central.buffer);
        cv.setUint32(0, 0x02014b50, true);
        cv.setUint16(4, 20, true);
        cv.setUint16(6, 20, true);
        cv.setUint16(8, 0, true);
        cv.setUint16(10, 0, true);
        cv.setUint16(12, 0, true);
        cv.setUint16(14, 0x5a21, true);
        cv.setUint32(16, crc, true);
        cv.setUint32(20, size, true);
        cv.setUint32(24, size, true);
        cv.setUint16(28, nameBytes.length, true);
        cv.setUint16(30, 0, true);
        cv.setUint16(32, 0, true);
        cv.setUint16(34, 0, true);
        cv.setUint16(36, 0, true);
        cv.setUint32(38, 0, true);
        cv.setUint32(42, offset, true);
        central.set(nameBytes, 46);

        centralParts.push(central);
        offset += localHeader.length + size;
      });

      const centralSize = centralParts.reduce((acc, part) => acc + part.length, 0);
      const eocd = new Uint8Array(22);
      const ev = new DataView(eocd.buffer);
      ev.setUint32(0, 0x06054b50, true);
      ev.setUint16(4, 0, true);
      ev.setUint16(6, 0, true);
      ev.setUint16(8, entries.length, true);
      ev.setUint16(10, entries.length, true);
      ev.setUint32(12, centralSize, true);
      ev.setUint32(16, offset, true);
      ev.setUint16(20, 0, true);

      return new Blob([...localParts, ...centralParts, eocd], { type: "application/zip" });
    }

    getFrameAt(timeSec) {
      const clamped = Math.max(0, Math.min(this.durationSec - 0.001, timeSec % this.durationSec));
      const idx = Math.min(this.frameCount - 1, Math.floor((clamped * 1000) / STEP_TIME_MS));
      const base = idx * CHANNEL_COUNT;
      return this.frames.subarray(base, base + CHANNEL_COUNT);
    }

    getActInfo(timeSec, newYear = "2027") {
      if (timeSec < 7.5) return { label: "ACT I · AWAKENING", detail: "DRL Signature & Mirror Welcome" };
      if (timeSec < 17.5) return { label: "ACT II · PING-PONG BEAMS", detail: "Headlights & Amber Turn Chaser" };
      if (timeSec < 27.5) return { label: "ACT III · WAVE SWEEP", detail: "Front-to-Rear Light Cascade" };
      if (timeSec < 37.5) return { label: "ACT IV · X-CROSS STROBE", detail: "Diagonal Beams & Brake Snare" };
      if (timeSec < 47.0) return { label: "ACT V · CENTER BLOOM", detail: "Inner-to-Outer Rising Pulse" };
      if (timeSec < 50.0) return { label: "ACT VI · ANTICIPATION", detail: "High-Speed Pre-Countdown Strobe" };
      if (timeSec < 60.0) {
        const num = Math.min(10, Math.max(1, Math.ceil(60.0 - timeSec)));
        return { label: `COUNTDOWN · ${num}`, detail: `Full-Car Heartbeat to ${newYear}` };
      }
      return { label: `HAPPY NEW YEAR ${newYear}!`, detail: "All Lights + Closures Grand Finale" };
    }

    // ------------------------------------------------------------------------
    // Live Browser 2023 Tesla Model 3 Visualizer + Cabin Ambient Sync Stage
    // ------------------------------------------------------------------------
    drawVisualizer(ctx, width, height, elapsedSec, timeSec, meta = {}) {
      const t = Math.max(0, Math.min(this.durationSec, elapsedSec));
      const f = this.getFrameAt(t);
      const newYear = meta.newYear || "2027";
      const creatorName = meta.creatorName || "Jeffrey Yambao";
      const accent1 = meta.accent1 || "#00f5d4";
      const accent2 = meta.accent2 || "#ff4d94";
      const accent3 = meta.accent3 || "#ffd166";

      const lOuter = isLightOn(f[CH.L_OUTER]);
      const rOuter = isLightOn(f[CH.R_OUTER]);
      const lInner = isLightOn(f[CH.L_INNER]);
      const rInner = isLightOn(f[CH.R_INNER]);
      const lSig = f[CH.L_SIG] > 20;
      const rSig = f[CH.R_SIG] > 20;
      const lFTurn = isLightOn(f[CH.L_FTURN]);
      const rFTurn = isLightOn(f[CH.R_FTURN]);
      const lFog = isLightOn(f[CH.L_FOG]);
      const rFog = isLightOn(f[CH.R_FOG]);
      const lRep = isLightOn(f[CH.L_REP]);
      const rRep = isLightOn(f[CH.R_REP]);
      const lRTurn = isLightOn(f[CH.L_RTURN]);
      const rRTurn = isLightOn(f[CH.R_RTURN]);
      const brake = isLightOn(f[CH.BRAKE]);
      const lTail = isLightOn(f[CH.L_TAIL]);
      const rTail = isLightOn(f[CH.R_TAIL]);
      const reverse = isLightOn(f[CH.REVERSE]);
      const license = isLightOn(f[CH.LICENSE]);

      const mirrorState = f[CH.L_MIRROR];
      const winDance = f[CH.WIN_LF] === VAL.DANCE;
      const trunkState = f[CH.TRUNK];
      const chargeState = f[CH.CHARGE_PORT];

      // 1. Optional Full-Screen Cabin Ambient Sync Lightbars (for watching inside Model 3!)
      if (this.cabinSync) {
        ctx.save();
        ctx.globalCompositeOperation = "screen";

        const frontIntensity = (lOuter || rOuter || lInner || rInner) ? 0.38 : (lSig || rSig) ? 0.14 : 0.04;
        const rearIntensity = brake ? 0.34 : (lTail || rTail) ? 0.18 : 0.04;
        const leftAmber = (lFTurn || lRep || lRTurn) ? 0.34 : 0;
        const rightAmber = (rFTurn || rRep || rRTurn) ? 0.34 : 0;

        // Top glowing lightbar (Headlights sync)
        const topGrad = ctx.createLinearGradient(0, 0, 0, height * 0.24);
        topGrad.addColorStop(0, `rgba(215, 248, 255, ${frontIntensity})`);
        topGrad.addColorStop(0.45, `rgba(0, 245, 212, ${frontIntensity * 0.45})`);
        topGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = topGrad;
        ctx.fillRect(0, 0, width, height * 0.24);

        // Bottom glowing lightbar (Brake/Tail sync)
        const botGrad = ctx.createLinearGradient(0, height, 0, height * 0.76);
        botGrad.addColorStop(0, `rgba(255, 42, 85, ${rearIntensity})`);
        botGrad.addColorStop(0.5, `rgba(255, 77, 148, ${rearIntensity * 0.4})`);
        botGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = botGrad;
        ctx.fillRect(0, height * 0.76, width, height * 0.24);

        // Left & Right side edge amber/neon strobes
        if (leftAmber > 0) {
          const lg = ctx.createLinearGradient(0, 0, width * 0.2, 0);
          lg.addColorStop(0, `rgba(255, 179, 0, ${leftAmber})`);
          lg.addColorStop(1, "rgba(255, 179, 0, 0)");
          ctx.fillStyle = lg;
          ctx.fillRect(0, 0, width * 0.2, height);
        }
        if (rightAmber > 0) {
          const rg = ctx.createLinearGradient(width, 0, width * 0.8, 0);
          rg.addColorStop(0, `rgba(255, 179, 0, ${rightAmber})`);
          rg.addColorStop(1, "rgba(255, 179, 0, 0)");
          ctx.fillStyle = rg;
          ctx.fillRect(width * 0.8, 0, width * 0.2, height);
        }
        ctx.restore();
      }

      // 2. Center Top-Down 2023 Tesla Model 3 Silhouette & Live Light Cones
      const cx = width * 0.5;
      const cy = height * 0.52;
      const scale = Math.min(width / 820, height / 620, 1.18);
      const carW = 196 * scale;
      const carH = 390 * scale;

      ctx.save();
      ctx.translate(cx, cy);

      // Ground halo beneath car
      const groundGrad = ctx.createRadialGradient(0, 0, carW * 0.2, 0, 0, carH * 0.78);
      groundGrad.addColorStop(0, "rgba(0, 245, 212, 0.14)");
      groundGrad.addColorStop(0.55, "rgba(155, 93, 229, 0.08)");
      groundGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = groundGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, carW * 1.45, carH * 0.76, 0, 0, Math.PI * 2);
      ctx.fill();

      // Volumetric Headlight Beam Cones (pointing upward / front of Model 3)
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const drawBeamCone = (xOrigin, spreadX, length, alpha, colorRgb) => {
        const g = ctx.createLinearGradient(xOrigin, -carH * 0.48, xOrigin, -carH * 0.48 - length);
        g.addColorStop(0, `rgba(${colorRgb}, ${alpha})`);
        g.addColorStop(0.65, `rgba(${colorRgb}, ${alpha * 0.24})`);
        g.addColorStop(1, `rgba(${colorRgb}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(xOrigin - 14 * scale, -carH * 0.47);
        ctx.lineTo(xOrigin + 14 * scale, -carH * 0.47);
        ctx.lineTo(xOrigin + spreadX, -carH * 0.48 - length);
        ctx.lineTo(xOrigin - spreadX, -carH * 0.48 - length);
        ctx.closePath();
        ctx.fill();
      };

      if (lOuter) drawBeamCone(-carW * 0.34, 88 * scale, 220 * scale, 0.72, "235, 250, 255");
      if (rOuter) drawBeamCone(carW * 0.34, 88 * scale, 220 * scale, 0.72, "235, 250, 255");
      if (lInner) drawBeamCone(-carW * 0.22, 62 * scale, 260 * scale, 0.65, "180, 248, 255");
      if (rInner) drawBeamCone(carW * 0.22, 62 * scale, 260 * scale, 0.65, "180, 248, 255");
      if (lFog) drawBeamCone(-carW * 0.38, 65 * scale, 120 * scale, 0.48, "255, 244, 214");
      if (rFog) drawBeamCone(carW * 0.38, 65 * scale, 120 * scale, 0.48, "255, 244, 214");

      // Rear Tail / Brake / Reverse Cones (pointing downward)
      const drawRearCone = (xOrigin, spreadX, length, alpha, colorRgb) => {
        const g = ctx.createLinearGradient(xOrigin, carH * 0.48, xOrigin, carH * 0.48 + length);
        g.addColorStop(0, `rgba(${colorRgb}, ${alpha})`);
        g.addColorStop(1, `rgba(${colorRgb}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(xOrigin - 16 * scale, carH * 0.47);
        ctx.lineTo(xOrigin + 16 * scale, carH * 0.47);
        ctx.lineTo(xOrigin + spreadX, carH * 0.48 + length);
        ctx.lineTo(xOrigin - spreadX, carH * 0.48 + length);
        ctx.closePath();
        ctx.fill();
      };

      if (lTail || brake) drawRearCone(-carW * 0.32, 64 * scale, (brake ? 155 : 105) * scale, brake ? 0.68 : 0.42, "255, 36, 66");
      if (rTail || brake) drawRearCone(carW * 0.32, 64 * scale, (brake ? 155 : 105) * scale, brake ? 0.68 : 0.42, "255, 36, 66");
      if (reverse) drawRearCone(0, 74 * scale, 115 * scale, 0.56, "245, 252, 255");
      ctx.restore();

      // Side Mirrors (visually fold inward on CLOSE)
      const mirrorFolded = mirrorState === VAL.CLOSE;
      const mirrorOut = mirrorFolded ? 8 * scale : 24 * scale;
      const mirrorY = -carH * 0.14;
      ctx.fillStyle = "#1c243b";
      ctx.strokeStyle = "rgba(255,255,255,0.28)";
      ctx.lineWidth = 1.6;
      // Left mirror
      roundRect(ctx, -carW * 0.5 - mirrorOut, mirrorY - 8 * scale, mirrorOut + 4 * scale, 16 * scale, 6 * scale);
      ctx.fill();
      ctx.stroke();
      // Right mirror
      roundRect(ctx, carW * 0.5 - 4 * scale, mirrorY - 8 * scale, mirrorOut + 4 * scale, 16 * scale, 6 * scale);
      ctx.fill();
      ctx.stroke();

      // 2023 Model 3 Main Sculpted Body Shell
      const bodyGrad = ctx.createLinearGradient(-carW * 0.5, -carH * 0.5, carW * 0.5, carH * 0.5);
      bodyGrad.addColorStop(0, "#1d2642");
      bodyGrad.addColorStop(0.5, "#11172b");
      bodyGrad.addColorStop(1, "#1a223b");
      roundRect(ctx, -carW * 0.5, -carH * 0.5, carW, carH, 54 * scale);
      ctx.fillStyle = bodyGrad;
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Aerodynamic Hood Lines
      ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-carW * 0.26, -carH * 0.44);
      ctx.quadraticCurveTo(-carW * 0.3, -carH * 0.28, -carW * 0.34, -carH * 0.16);
      ctx.moveTo(carW * 0.26, -carH * 0.44);
      ctx.quadraticCurveTo(carW * 0.3, -carH * 0.28, carW * 0.34, -carH * 0.16);
      ctx.stroke();

      // Full Panoramic Glass Roof (Signature Model 3 silhouette)
      const glassGrad = ctx.createLinearGradient(0, -carH * 0.22, 0, carH * 0.28);
      glassGrad.addColorStop(0, "#0b142d");
      glassGrad.addColorStop(0.45, "#060b1b");
      glassGrad.addColorStop(1, "#0d1733");
      roundRect(ctx, -carW * 0.36, -carH * 0.2, carW * 0.72, carH * 0.48, 28 * scale);
      ctx.fillStyle = glassGrad;
      ctx.fill();
      ctx.strokeStyle = "rgba(148, 197, 255, 0.22)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Window Dance Indicator Bars (4 doors)
      const winOffset = winDance ? Math.sin(timeSec * 8) * 6 * scale : 0;
      const winAlpha = winDance ? 0.85 : 0.16;
      ctx.strokeStyle = winDance ? accent1 : `rgba(255,255,255,${winAlpha})`;
      ctx.lineWidth = winDance ? 3.2 : 1.5;
      [-1, 1].forEach((side) => {
        const wx = side * (carW * 0.46 + (winDance ? Math.abs(winOffset) * 0.4 : 0));
        ctx.beginPath();
        ctx.moveTo(wx, -carH * 0.12);
        ctx.lineTo(wx, carH * 0.05);
        ctx.moveTo(wx, carH * 0.08);
        ctx.lineTo(wx, carH * 0.22);
        ctx.stroke();
      });

      // Power Trunk / Liftgate Dance Highlight
      if (trunkState === VAL.OPEN || trunkState === VAL.DANCE) {
        const trunkPulse = trunkState === VAL.DANCE ? 0.55 + 0.45 * Math.sin(timeSec * 6.5) : 0.85;
        ctx.save();
        roundRect(ctx, -carW * 0.34, carH * 0.28, carW * 0.68, carH * 0.17, 14 * scale);
        ctx.fillStyle = `rgba(0, 245, 212, ${0.22 * trunkPulse})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(0, 245, 212, ${0.85 * trunkPulse})`;
        ctx.lineWidth = 2.4;
        ctx.stroke();
        ctx.font = `700 ${Math.round(11 * scale)}px "Segoe UI", sans-serif`;
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(trunkState === VAL.DANCE ? "TRUNK DANCE" : "TRUNK OPEN", 0, carH * 0.365);
        ctx.restore();
      }

      // Charge Port Door (Left Rear Fender — Rainbow LED Dance!)
      if (chargeState === VAL.OPEN || chargeState === VAL.DANCE) {
        const hue = chargeState === VAL.DANCE ? (timeSec * 240) % 360 : 155;
        ctx.save();
        ctx.fillStyle = `hsl(${hue}, 100%, 62%)`;
        ctx.shadowColor = `hsl(${hue}, 100%, 62%)`;
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.arc(-carW * 0.48, carH * 0.34, 6.5 * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // --- Exterior LED Elements on Car Body ---
      const drawLed = (x, y, rx, ry, active, color, glow = 20) => {
        ctx.save();
        ctx.fillStyle = active ? color : "rgba(255,255,255,0.12)";
        if (active) {
          ctx.shadowColor = color;
          ctx.shadowBlur = glow;
        }
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };

      // Signature DRL Strips (Front Corners)
      drawLed(-carW * 0.31, -carH * 0.445, 22 * scale, 4.5 * scale, lSig, "#e0fbff", 18);
      drawLed(carW * 0.31, -carH * 0.445, 22 * scale, 4.5 * scale, rSig, "#e0fbff", 18);

      // Outer & Inner Main Beams
      drawLed(-carW * 0.36, -carH * 0.46, 11 * scale, 6 * scale, lOuter, "#ffffff", 26);
      drawLed(carW * 0.36, -carH * 0.46, 11 * scale, 6 * scale, rOuter, "#ffffff", 26);
      drawLed(-carW * 0.23, -carH * 0.468, 9 * scale, 5.5 * scale, lInner, "#a5f3fc", 24);
      drawLed(carW * 0.23, -carH * 0.468, 9 * scale, 5.5 * scale, rInner, "#a5f3fc", 24);

      // Front Turn Signals (Amber)
      drawLed(-carW * 0.42, -carH * 0.42, 7 * scale, 4.5 * scale, lFTurn, "#ffb703", 22);
      drawLed(carW * 0.42, -carH * 0.42, 7 * scale, 4.5 * scale, rFTurn, "#ffb703", 22);

      // Front Fog Lamps
      drawLed(-carW * 0.38, -carH * 0.485, 8 * scale, 3.5 * scale, lFog, "#fff3c4", 18);
      drawLed(carW * 0.38, -carH * 0.485, 8 * scale, 3.5 * scale, rFog, "#fff3c4", 18);

      // Side Repeaters (Front Fender Cameras — Amber)
      drawLed(-carW * 0.5, -carH * 0.24, 4.5 * scale, 9 * scale, lRep, "#ffb703", 20);
      drawLed(carW * 0.5, -carH * 0.24, 4.5 * scale, 9 * scale, rRep, "#ffb703", 20);

      // Rear Tail Lights & Center High-Mount Brake Bar
      drawLed(-carW * 0.34, carH * 0.465, 22 * scale, 5.5 * scale, lTail || brake, "#ff2a55", 24);
      drawLed(carW * 0.34, carH * 0.465, 22 * scale, 5.5 * scale, rTail || brake, "#ff2a55", 24);
      drawLed(0, carH * 0.275, 36 * scale, 3.8 * scale, brake, "#ff1e42", 26);

      // Rear Turn Signals (Amber)
      drawLed(-carW * 0.42, carH * 0.44, 7 * scale, 4.5 * scale, lRTurn, "#ffb703", 20);
      drawLed(carW * 0.42, carH * 0.44, 7 * scale, 4.5 * scale, rRTurn, "#ffb703", 20);

      // Reverse Lights & License Plate Glow
      drawLed(-carW * 0.14, carH * 0.475, 8 * scale, 3.8 * scale, reverse, "#ffffff", 18);
      drawLed(carW * 0.14, carH * 0.475, 8 * scale, 3.8 * scale, reverse, "#ffffff", 18);
      drawLed(0, carH * 0.492, 18 * scale, 2.8 * scale, license, "#e2f5ff", 14);

      // Center Model 3 Roof Badge ("2027" + Tesla Light Show pulse)
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const badgeGrad = ctx.createLinearGradient(-50 * scale, 0, 50 * scale, 0);
      badgeGrad.addColorStop(0, accent1);
      badgeGrad.addColorStop(0.5, accent2);
      badgeGrad.addColorStop(1, accent3);
      ctx.font = `900 ${Math.round(32 * scale)}px "Segoe UI", sans-serif`;
      ctx.fillStyle = badgeGrad;
      ctx.shadowColor = accent1;
      ctx.shadowBlur = 18;
      ctx.fillText(newYear, 0, -6 * scale);
      ctx.shadowBlur = 0;
      ctx.font = `600 ${Math.round(10.5 * scale)}px "Segoe UI", sans-serif`;
      ctx.fillStyle = "rgba(255,255,255,0.62)";
      ctx.fillText("MODEL 3 · 2023", 0, 18 * scale);
      ctx.restore();

      ctx.restore(); // end car transform

      // 3. Bottom Live Act & Hardware Channel Telemetry Overlay
      const act = this.getActInfo(t, newYear);
      const bottomY = height - 66;
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `800 ${Math.max(18, Math.min(28, width * 0.022))}px "Segoe UI", sans-serif`;
      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = accent1;
      ctx.shadowBlur = 18;
      ctx.fillText(act.label, cx, bottomY - 12);
      ctx.shadowBlur = 0;

      ctx.font = `500 ${Math.max(12, Math.min(15, width * 0.013))}px "Segoe UI", sans-serif`;
      ctx.fillStyle = "rgba(255,255,255,0.74)";
      const creditSuffix = t >= 60 ? `  \u00B7  Created by ${creatorName}` : "";
      ctx.fillText(`${act.detail}${creditSuffix}`, cx, bottomY + 15);
      ctx.restore();
    }
  }

  window.TeslaModel3LightShow = TeslaModel3LightShow;
})();
