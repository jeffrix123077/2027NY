/* ==========================================================================
   Welcome 2027 — Catchy Original Synth-Pop Soundtrack (Web Audio API)
   100% Royalty-Free, Zero External Files, Facebook-Safe, Recordable Stream
   ========================================================================== */

(() => {
  "use strict";

  const BPM = 124;
  const SIXTEENTH = 60 / BPM / 4; // ~0.12097s

  // MIDI note helper -> Hz
  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  // Euphoric 4-bar progression in C Major (Fmaj7 -> G6 -> Am7 -> Em7/G)
  const CHORDS = [
    { bass: 41, notes: [53, 57, 60, 64] }, // Fmaj7 (F2 | F3 A3 C4 E4)
    { bass: 43, notes: [55, 59, 62, 64] }, // G6    (G2 | G3 B3 D4 E4)
    { bass: 45, notes: [57, 60, 64, 67] }, // Am7   (A2 | A3 C4 E4 G4)
    { bass: 40, notes: [52, 55, 59, 62] }  // Em7   (E2 | E3 G3 B3 D4)
  ];

  // Catchy 16-step groove bass offsets (syncopated dance-pop bounce)
  // null = rest, 0 = root, 12 = octave up
  const BASS_PATTERN = [
    0, null, 0, null, null, 0, 12, null,
    0, null, 12, null, 0, null, 12, 0
  ];

  // Catchy uplifting pluck hook across 4 bars (64 sixteenth steps)
  // Designed to feel bright, optimistic, and singable
  const MELODY_QUOTES = [
    // Bar 0 (Fmaj7)
    72, null, 74, null, 76, null, null, 72,  79, null, 76, null, 74, null, 72, null,
    // Bar 1 (G6)
    74, null, 76, null, 79, null, null, 76,  74, null, 72, null, 71, null, 74, null,
    // Bar 2 (Am7)
    72, null, 76, null, 79, null, 81, null,  79, null, 76, null, 72, null, 74, null,
    // Bar 3 (Em7)
    76, null, 74, null, 72, null, 71, null,  74, null, 76, null, 79, null, null, null
  ];

  // High-energy triumphant anthem drop melody for Finale (1:00+)
  const MELODY_FINALE = [
    // Bar 0 (Fmaj7)
    81, null, 81, 84, null, 79, null, 76,  81, null, 84, null, 88, null, 84, null,
    // Bar 1 (G6)
    83, null, 83, 86, null, 83, null, 79,  83, null, 86, null, 91, null, 86, null,
    // Bar 2 (Am7)
    84, null, 84, 88, null, 84, null, 81,  84, null, 88, null, 91, null, 88, null,
    // Bar 3 (Em7 -> G uplift)
    86, null, 84, null, 83, null, 79, null, 83, null, 86, null, 88, 91, null, null
  ];

  // Sparkling intro arpeggio pattern (indices into chord.notes)
  const ARP_INDICES = [0, 1, 2, 3, 2, 1, 3, 2, 0, 2, 3, 2, 1, 3, 2, 1];

  class NewYearMusicEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.compressor = null;
      this.delayNode = null;
      this.delayFeedback = null;
      this.delayWet = null;
      this.streamDest = null;
      this.noiseBuffer = null;

      this.enabled = false;
      this.isPlaying = true;
      this.currentElapsed = 0;
      this.gameMode = false;

      this.schedulerTimer = null;
      this.nextStepTime = 0;
      this.stepIndex = 0;
      this.fadeMultiplier = 1.0;
    }

    setGameMode(active) {
      this.gameMode = Boolean(active);
    }

    initContext() {
      if (this.ctx) return true;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;

      this.ctx = new AudioCtx();

      // Master bus: Gain -> Compressor -> Speakers + MediaStreamDestination
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -14;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 6;
      this.compressor.attack.value = 0.005;
      this.compressor.release.value = 0.14;

      // Synced dotted-8th stereo-ish echo for lead & chimes
      this.delayNode = this.ctx.createDelay(1.0);
      this.delayNode.delayTime.value = SIXTEENTH * 3;
      this.delayFeedback = this.ctx.createGain();
      this.delayFeedback.gain.value = 0.28;
      this.delayWet = this.ctx.createGain();
      this.delayWet.gain.value = 0.24;

      const delayFilter = this.ctx.createBiquadFilter();
      delayFilter.type = "lowpass";
      delayFilter.frequency.value = 2800;

      this.delayNode.connect(delayFilter);
      delayFilter.connect(this.delayFeedback);
      this.delayFeedback.connect(this.delayNode);
      delayFilter.connect(this.delayWet);
      this.delayWet.connect(this.masterGain);

      this.masterGain.connect(this.compressor);
      this.compressor.connect(this.ctx.destination);

      // Audio stream destination for Video Export (MediaRecorder)
      if (typeof this.ctx.createMediaStreamDestination === "function") {
        this.streamDest = this.ctx.createMediaStreamDestination();
        this.compressor.connect(this.streamDest);
      }

      // Pre-generate 1 second of white noise for crisp hi-hats, claps & risers
      const sampleRate = this.ctx.sampleRate;
      this.noiseBuffer = this.ctx.createBuffer(1, sampleRate, sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < sampleRate; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      return true;
    }

    async unlock() {
      if (!this.initContext()) return false;
      if (this.ctx.state === "suspended") {
        try {
          await this.ctx.resume();
        } catch (_) {
          return false;
        }
      }
      return this.ctx.state === "running";
    }

    getAudioStream() {
      this.initContext();
      return this.streamDest ? this.streamDest.stream : null;
    }

    setEnabled(flag) {
      this.enabled = flag;
      if (!this.ctx) {
        if (flag) {
          this.initContext();
        } else {
          return;
        }
      }
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      if (flag) {
        this.ctx.resume().catch(() => {});
        this.masterGain.gain.setTargetAtTime(0.78 * this.fadeMultiplier, now, 0.06);
        this.startScheduler();
      } else {
        this.masterGain.gain.setTargetAtTime(0.0001, now, 0.06);
      }
    }

    setFadeMultiplier(mult) {
      this.fadeMultiplier = Math.max(0.0001, Math.min(1, mult));
      if (this.ctx && this.masterGain && this.enabled) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.setTargetAtTime(0.78 * this.fadeMultiplier, now, 0.08);
      }
    }

    setTransport(isPlaying, elapsedSec) {
      this.isPlaying = isPlaying;
      this.currentElapsed = elapsedSec;
      if (this.enabled && isPlaying) {
        this.startScheduler();
      }
    }

    resetPhase() {
      this.stepIndex = 0;
      this.fadeMultiplier = 1.0;
      if (this.ctx) {
        this.nextStepTime = this.ctx.currentTime + 0.05;
        if (this.enabled) {
          this.masterGain.gain.setTargetAtTime(0.78, this.ctx.currentTime, 0.05);
        }
      }
    }

    startScheduler() {
      if (this.schedulerTimer || !this.ctx) return;
      this.nextStepTime = this.ctx.currentTime + 0.05;
      this.schedulerTimer = setInterval(() => this.scheduleAhead(), 25);
    }

    scheduleAhead() {
      if (!this.ctx || !this.enabled || !this.isPlaying || this.ctx.state !== "running") {
        if (this.ctx) {
          this.nextStepTime = this.ctx.currentTime + 0.05;
        }
        return;
      }

      const lookAhead = 0.14;
      while (this.nextStepTime < this.ctx.currentTime + lookAhead) {
        const offset = Math.max(0, this.nextStepTime - this.ctx.currentTime);
        this.scheduleStep(this.stepIndex, this.nextStepTime, this.currentElapsed + offset);
        this.nextStepTime += SIXTEENTH;
        this.stepIndex++;
      }
    }

    scheduleStep(step, time, showSec) {
      const barInCycle = Math.floor(step / 16) % 4;
      const stepInBar = step % 16;
      const stepIn64 = step % 64;
      const chord = CHORDS[barInCycle];

      // Determine musical section from timeline (or lock into upbeat groove during Game Mode)
      const isIntro = !this.gameMode && showSec < 7.5;
      const isQuotes = !this.gameMode && showSec >= 7.5 && showSec < 47.0;
      const isBridge = !this.gameMode && showSec >= 47.0 && showSec < 50.0;
      const isCountdown = !this.gameMode && showSec >= 50.0 && showSec < 60.0;
      const isFinale = this.gameMode || showSec >= 60.0;

      // 1. Lush Warm Pad Chords (every bar downbeat)
      if (stepInBar === 0) {
        const padCutoff = isFinale ? 2100 : isQuotes ? 1350 : 950;
        const padVol = isFinale ? 0.16 : isCountdown ? 0.11 : 0.13;
        this.playPadChord(chord.notes, time, SIXTEENTH * 16.5, padVol, padCutoff);
      }

      // 2. Intro Sparkling Arpeggio (0:00 - 0:07.5) & Finale Shimmer Arp
      if (isIntro && stepInBar % 2 === 0) {
        const noteIdx = ARP_INDICES[stepInBar];
        const midi = chord.notes[noteIdx] + 12;
        this.playPluck(midiToFreq(midi), time, 0.28, 0.085, 2400);
      } else if (isFinale && stepInBar % 2 === 1) {
        const noteIdx = ARP_INDICES[stepInBar];
        const midi = chord.notes[noteIdx] + 24;
        this.playPluck(midiToFreq(midi), time, 0.18, 0.055, 4200);
      }

      // 3. Punchy Four-on-the-Floor Kick
      if ((isQuotes || isFinale) && stepInBar % 4 === 0) {
        this.playKick(time, isFinale ? 0.54 : 0.42);
      } else if (isCountdown && stepInBar % 4 === 0) {
        // Driving tension heartbeat kick during countdown
        this.playKick(time, 0.36);
      } else if (isIntro && stepInBar === 0) {
        // Soft intro pulse
        this.playKick(time, 0.22);
      }

      // 4. Crisp Clap/Snare on Beats 2 & 4
      if ((isQuotes || isFinale) && (stepInBar === 4 || stepInBar === 12)) {
        this.playClap(time, isFinale ? 0.24 : 0.16);
      }

      // 5. Bridge Accelerating Snare Roll (47.0 - 50.0) & Final 2s Riser Roll
      if (isBridge) {
        const progress = (showSec - 47.0) / 3.0;
        const shouldHit = progress < 0.5 ? stepInBar % 2 === 0 : true;
        if (shouldHit) {
          this.playClap(time, 0.08 + progress * 0.22);
        }
      } else if (isCountdown && showSec >= 57.5) {
        const progress = (showSec - 57.5) / 2.5;
        this.playClap(time, 0.07 + progress * 0.25);
      }

      // 6. Sparkling Hi-Hats
      if (isQuotes || isFinale) {
        if (stepInBar % 4 === 2) {
          this.playHiHat(time, true, isFinale ? 0.13 : 0.09);
        } else if (isFinale && stepInBar % 2 === 1) {
          this.playHiHat(time, false, 0.055);
        }
      } else if (isCountdown && stepInBar % 2 === 0) {
        this.playHiHat(time, false, 0.06);
      }

      // 7. Catchy Bouncy Synth Bass
      if (isQuotes || isFinale) {
        const bassOffset = BASS_PATTERN[stepInBar];
        if (bassOffset !== null) {
          const freq = midiToFreq(chord.bass + bassOffset);
          this.playBass(freq, time, SIXTEENTH * 1.4, isFinale ? 0.28 : 0.22);
        }
      } else if (isCountdown && stepInBar % 2 === 0) {
        // Driving 8th-note suspense bass during countdown
        const riseOffset = showSec > 56 ? 2 : 0;
        const freq = midiToFreq(45 + riseOffset);
        this.playBass(freq, time, SIXTEENTH * 1.2, 0.2);
      }

      // 8. Catchy Melodic Hook (Quotes & Euphoric Finale Drop)
      if (isQuotes) {
        const note = MELODY_QUOTES[stepIn64];
        if (note !== null) {
          this.playPluck(midiToFreq(note), time, 0.32, 0.145, 3400);
        }
      } else if (isFinale) {
        const note = MELODY_FINALE[stepIn64];
        if (note !== null) {
          this.playSuperLead(midiToFreq(note), time, 0.34, 0.16);
        }
      }
    }

    // ------------------------------------------------------------------------
    // Synthesized Instruments
    // ------------------------------------------------------------------------
    playKick(time, vol) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(155, time);
      osc.frequency.exponentialRampToValueAtTime(42, time + 0.11);

      gain.gain.setValueAtTime(vol, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(time);
      osc.stop(time + 0.24);
    }

    playClap(time, vol) {
      if (!this.noiseBuffer) return;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1650, time);
      filter.Q.value = 1.4;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(vol, time + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.14);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start(time);
      src.stop(time + 0.16);
    }

    playHiHat(time, isOpen, vol) {
      if (!this.noiseBuffer) return;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.setValueAtTime(7600, time);

      const dur = isOpen ? 0.11 : 0.04;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(vol, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start(time);
      src.stop(time + dur + 0.02);
    }

    playBass(freq, time, dur, vol) {
      const osc = this.ctx.createOscillator();
      const sub = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(freq, time);
      sub.type = "sine";
      sub.frequency.setValueAtTime(freq, time);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1100, time);
      filter.frequency.exponentialRampToValueAtTime(220, time + dur);
      filter.Q.value = 3.0;

      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(vol, time + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

      osc.connect(filter);
      sub.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(time);
      sub.start(time);
      osc.stop(time + dur + 0.03);
      sub.stop(time + dur + 0.03);
    }

    playPadChord(midiNotes, time, dur, vol, cutoff) {
      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(cutoff, time);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(vol / midiNotes.length, time + 0.25);
      gain.gain.setValueAtTime(vol / midiNotes.length, time + dur - 0.35);
      gain.gain.exponentialRampToValueAtTime(0.0008, time + dur);

      filter.connect(gain);
      gain.connect(this.masterGain);

      midiNotes.forEach((m) => {
        const osc = this.ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(midiToFreq(m), time);
        osc.detune.value = (Math.random() - 0.5) * 10;
        osc.connect(filter);
        osc.start(time);
        osc.stop(time + dur + 0.05);
      });
    }

    playPluck(freq, time, dur, vol, cutoff) {
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc1.type = "triangle";
      osc1.frequency.setValueAtTime(freq, time);
      osc2.type = "sawtooth";
      osc2.frequency.setValueAtTime(freq, time);
      osc2.detune.value = 6;

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(cutoff, time);
      filter.frequency.exponentialRampToValueAtTime(600, time + dur);

      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(vol, time + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0008, time + dur);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      gain.connect(this.delayNode);

      osc1.start(time);
      osc2.start(time);
      osc1.stop(time + dur + 0.04);
      osc2.stop(time + dur + 0.04);
    }

    playSuperLead(freq, time, dur, vol) {
      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(4800, time);
      filter.frequency.exponentialRampToValueAtTime(1400, time + dur);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(vol, time + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0008, time + dur);

      filter.connect(gain);
      gain.connect(this.masterGain);
      gain.connect(this.delayNode);

      [-9, 0, 9].forEach((detune) => {
        const osc = this.ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(freq, time);
        osc.detune.value = detune;
        osc.connect(filter);
        osc.start(time);
        osc.stop(time + dur + 0.04);
      });
    }

    // ------------------------------------------------------------------------
    // Event SFX (Synced Chimes, Riser Sweep, Celebration Fanfare)
    // ------------------------------------------------------------------------
    playCountdownChime(freq) {
      if (!this.enabled || !this.ctx || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      this.playPluck(freq, now, 0.55, 0.22, 5500);
      this.playPluck(freq * 2, now, 0.35, 0.09, 6500);
    }

    playRiser(durationSec = 2.6) {
      if (!this.enabled || !this.ctx || this.ctx.state !== "running" || !this.noiseBuffer) return;
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(300, now);
      filter.frequency.exponentialRampToValueAtTime(4200, now + durationSec);
      filter.Q.value = 3.2;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.16, now + durationSec * 0.92);
      gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start(now);
      src.stop(now + durationSec + 0.05);
    }

    playFinaleFanfare() {
      if (!this.enabled || !this.ctx || this.ctx.state !== "running") return;
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
      notes.forEach((f, idx) => {
        const t = this.ctx.currentTime + idx * 0.085;
        this.playSuperLead(f, t, 0.85, 0.14);
      });
    }

    playFireworkPop() {
      if (!this.enabled || !this.ctx || this.ctx.state !== "running" || !this.noiseBuffer) return;
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(220, now + 0.25);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start(now);
      src.stop(now + 0.3);
    }

    playComboHit(combo, isBonus = false) {
      if (!this.enabled || !this.ctx || this.ctx.state !== "running") return;
      // Ascending C-major pentatonic scale climbing with combo
      const scale = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96];
      const idx = Math.min(scale.length - 1, Math.max(0, combo - 1));
      const freq = midiToFreq(scale[idx]);
      const now = this.ctx.currentTime;
      this.playPluck(freq, now, 0.32, isBonus ? 0.22 : 0.16, 6200);
      if (isBonus) {
        this.playPluck(freq * 1.5, now + 0.05, 0.4, 0.15, 6800);
      }
    }

    playDudBuzz() {
      if (!this.enabled || !this.ctx || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(68, now + 0.22);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.27);
    }
  }

  window.NewYearMusicEngine = NewYearMusicEngine;
})();
