"use client";

import { Howl } from "howler";
import { AUDIO_CONFIG, type SoundEffectId } from "@/data/audio";
import type { MusicMood } from "@/types/story";

/**
 * Dual-mode cinematic audio engine:
 * 1. Uses Howler.js when custom recordings are enabled in `AUDIO_CONFIG`.
 * 2. Automatically falls back to a warm procedural Web Audio felt-piano & SFX
 *    synthesizer so the entire experience has original nostalgic music and
 *    sound cues with zero missing audio files.
 *
 * Audio is strictly unlocked only after user interaction.
 */

const MOOD_PATTERNS: Record<MusicMood, { notes: number[]; tempoMs: number; gain: number; warmPad?: boolean }> = {
  // Original gentle piano motif (F major / D minor nostalgic warmth)
  opening: { notes: [261.63, 329.63, 392.0, 523.25, 440.0, 392.0, 329.63, 293.66], tempoMs: 920, gain: 0.16, warmPad: true },
  firstMeeting: { notes: [349.23, 440.0, 523.25, 659.25, 587.33, 523.25, 440.0, 392.0], tempoMs: 760, gain: 0.17, warmPad: true },
  happyChildhood: { notes: [392.0, 493.88, 587.33, 659.25, 587.33, 493.88, 440.0, 523.25], tempoMs: 520, gain: 0.15 },
  angelStage: { notes: [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 523.25, 440.0], tempoMs: 840, gain: 0.16, warmPad: true },
  playfulYoga: { notes: [329.63, 392.0, 523.25, 392.0, 440.0, 523.25, 587.33, 493.88], tempoMs: 460, gain: 0.14 },
  emotionalHome: { notes: [293.66, 349.23, 440.0, 329.63, 261.63, 349.23, 329.63, 220.0], tempoMs: 980, gain: 0.15, warmPad: true },
  annualCelebration: { notes: [392.0, 523.25, 659.25, 783.99, 659.25, 587.33, 523.25, 659.25], tempoMs: 480, gain: 0.17, warmPad: true },
  missing: { notes: [261.63, 311.13, 392.0, 293.66, 233.08, 293.66, 261.63, 196.0], tempoMs: 1120, gain: 0.13, warmPad: true },
  yearWaiting: { notes: [220.0, 261.63, 329.63, 261.63, 196.0, 246.94, 293.66, 220.0], tempoMs: 1380, gain: 0.11, warmPad: true },
  reunion: { notes: [349.23, 440.0, 523.25, 698.46, 659.25, 587.33, 523.25, 659.25], tempoMs: 740, gain: 0.18, warmPad: true },
  corridorChoice: { notes: [329.63, 392.0, 440.0, 523.25, 440.0, 392.0, 349.23, 392.0], tempoMs: 780, gain: 0.14 },
  fatherHelp: { notes: [261.63, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0, 523.25], tempoMs: 720, gain: 0.15, warmPad: true },
  // Returns to the original first-meeting melody, slightly warmer and fuller
  togetherAgain: { notes: [349.23, 440.0, 523.25, 659.25, 587.33, 523.25, 440.0, 523.25], tempoMs: 820, gain: 0.18, warmPad: true },
  // Phase 2 moods (continuing the same nostalgic main motif)
  classroomPlayful: { notes: [392.0, 440.0, 523.25, 587.33, 523.25, 440.0, 392.0, 493.88], tempoMs: 540, gain: 0.15 },
  bestFriendsList: { notes: [349.23, 440.0, 523.25, 698.46, 659.25, 523.25, 440.0, 392.0], tempoMs: 880, gain: 0.16, warmPad: true },
  monitorPlayful: { notes: [329.63, 392.0, 493.88, 523.25, 440.0, 392.0, 349.23, 392.0], tempoMs: 490, gain: 0.14 },
  peacemaker: { notes: [392.0, 493.88, 523.25, 493.88, 440.0, 392.0, 440.0, 523.25], tempoMs: 470, gain: 0.14 },
  mathsNotebook: { notes: [261.63, 329.63, 392.0, 440.0, 392.0, 329.63, 293.66, 329.63], tempoMs: 780, gain: 0.14, warmPad: true },
  residentialQuarters: { notes: [349.23, 440.0, 523.25, 587.33, 523.25, 440.0, 349.23, 329.63], tempoMs: 860, gain: 0.15, warmPad: true },
  whyDidntCall: { notes: [329.63, 392.0, 523.25, 659.25, 587.33, 523.25, 440.0, 392.0], tempoMs: 820, gain: 0.15, warmPad: true },
  thirdStandardEnding: { notes: [349.23, 440.0, 523.25, 659.25, 587.33, 523.25, 440.0, 349.23], tempoMs: 960, gain: 0.17, warmPad: true },
  // Phase 3 moods — gradual emotional shift from childhood warmth to longing & missed moment
  unexpectedSeparation: { notes: [349.23, 440.0, 523.25, 440.0, 293.66, 349.23, 329.63, 261.63], tempoMs: 940, gain: 0.14, warmPad: true },
  eveningMoment: { notes: [392.0, 440.0, 523.25, 587.33, 523.25, 440.0, 392.0, 349.23], tempoMs: 740, gain: 0.15, warmPad: true },
  searchingEyes: { notes: [349.23, 392.0, 440.0, 523.25, 440.0, 392.0, 349.23, 440.0], tempoMs: 620, gain: 0.14 },
  lastAnnualDay: { notes: [349.23, 440.0, 587.33, 523.25, 440.0, 392.0, 349.23, 293.66], tempoMs: 880, gain: 0.16, warmPad: true },
  newSchoolWorld: { notes: [261.63, 293.66, 349.23, 329.63, 220.0, 261.63, 293.66, 220.0], tempoMs: 1120, gain: 0.12, warmPad: true },
  unforgottenMemories: { notes: [293.66, 349.23, 440.0, 523.25, 440.0, 349.23, 329.63, 261.63], tempoMs: 1080, gain: 0.13, warmPad: true },
  yearOfHope: { notes: [261.63, 329.63, 392.0, 349.23, 293.66, 349.23, 329.63, 261.63], tempoMs: 1040, gain: 0.13, warmPad: true },
  soCloseYetSoFar: { notes: [293.66, 349.23, 440.0, 587.33, 523.25, 440.0, 329.63, 220.0], tempoMs: 1180, gain: 0.15, warmPad: true },
  // Exact Happy Birthday melody in warm F Major (played with custom waltz timing below)
  birthdaySong: {
    notes: [
      261.63, 261.63, 293.66, 261.63, 349.23, 329.63,
      261.63, 261.63, 293.66, 261.63, 392.0, 349.23,
      261.63, 261.63, 523.25, 440.0, 349.23, 329.63, 293.66,
      466.16, 466.16, 440.0, 349.23, 392.0, 349.23,
    ],
    tempoMs: 560,
    gain: 0.2,
    warmPad: true,
  },
  silence: { notes: [], tempoMs: 1200, gain: 0 },
};

class CinematicAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbBus: GainNode | null = null;
  private timer: number | null = null;
  private noteIndex = 0;
  private currentMood: MusicMood | null = null;
  private muted = false;
  private volume = 0.65;
  private unlocked = false;
  private currentHowl: Howl | null = null;
  private howlCache = new Map<string, Howl>();

  unlock() {
    if (typeof window === "undefined") return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
      this.masterGain.connect(this.ctx.destination);

      // Soft warm feedback-delay bus for a dreamy, modern ambient/lo-fi studio space
      this.reverbBus = this.ctx.createGain();
      this.reverbBus.gain.value = 0.34;
      const delayA = this.ctx.createDelay(1.0);
      delayA.delayTime.value = 0.38;
      const delayB = this.ctx.createDelay(1.0);
      delayB.delayTime.value = 0.56;
      const feedback = this.ctx.createGain();
      feedback.gain.value = 0.32;
      const tailFilter = this.ctx.createBiquadFilter();
      tailFilter.type = "lowpass";
      tailFilter.frequency.value = 1650;

      this.reverbBus.connect(delayA);
      delayA.connect(tailFilter);
      tailFilter.connect(feedback);
      feedback.connect(delayB);
      delayB.connect(tailFilter);
      tailFilter.connect(this.masterGain);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    this.unlocked = true;
    if (this.currentMood) {
      this.playMood(this.currentMood, true);
    }
  }

  setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.muted ? 0 : this.volume,
        this.ctx.currentTime,
        0.08
      );
    }
    if (this.currentHowl) {
      this.currentHowl.volume(this.muted ? 0 : this.volume * 0.8);
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    this.setVolume(this.volume);
  }

  playMood(mood: MusicMood, force = false) {
    if (!force && this.currentMood === mood) return;
    this.currentMood = mood;

    if (!this.unlocked) return;

    if (AUDIO_CONFIG.useExternalFiles) {
      const src = AUDIO_CONFIG.music[mood];
      if (this.currentHowl) {
        this.currentHowl.fade(this.currentHowl.volume(), 0, 700);
        const old = this.currentHowl;
        window.setTimeout(() => old.stop(), 750);
      }
      let next = this.howlCache.get(src);
      if (!next) {
        next = new Howl({ src: [src], loop: true, volume: 0, html5: true });
        this.howlCache.set(src, next);
      }
      this.currentHowl = next;
      next.play();
      next.fade(0, this.muted ? 0 : this.volume * 0.75, 900);
      return;
    }

    if (this.timer) {
      window.clearInterval(this.timer);
      window.clearTimeout(this.timer);
      this.timer = null;
    }

    const pattern = MOOD_PATTERNS[mood];
    if (!pattern.notes.length) {
      return;
    }
    this.noteIndex = 0;

    // Dedicated warm waltz-timed Happy Birthday song arrangement (F Major)
    if (mood === "birthdaySong") {
      const melody: Array<{ f: number; beats: number; bass?: number; pad?: number }> = [
        // Hap-py birth-day to you
        { f: 261.63, beats: 0.7 }, { f: 261.63, beats: 0.35 }, { f: 293.66, beats: 1.0, bass: 174.61, pad: 174.61 },
        { f: 261.63, beats: 1.0 }, { f: 349.23, beats: 1.0, bass: 174.61 }, { f: 329.63, beats: 2.0, bass: 130.81, pad: 130.81 },
        // Hap-py birth-day to you
        { f: 261.63, beats: 0.7 }, { f: 261.63, beats: 0.35 }, { f: 293.66, beats: 1.0, bass: 130.81 },
        { f: 261.63, beats: 1.0 }, { f: 392.0, beats: 1.0, bass: 196.0 }, { f: 349.23, beats: 2.0, bass: 174.61, pad: 174.61 },
        // Hap-py birth-day dear Sin-ga-rea
        { f: 261.63, beats: 0.7 }, { f: 261.63, beats: 0.35 }, { f: 523.25, beats: 1.0, bass: 174.61, pad: 220.0 },
        { f: 440.0, beats: 1.0 }, { f: 349.23, beats: 1.0, bass: 233.08, pad: 233.08 }, { f: 329.63, beats: 1.0 }, { f: 293.66, beats: 2.0, bass: 233.08 },
        // Hap-py birth-day to you
        { f: 466.16, beats: 0.7 }, { f: 466.16, beats: 0.35 }, { f: 440.0, beats: 1.0, bass: 174.61, pad: 174.61 },
        { f: 349.23, beats: 1.0 }, { f: 392.0, beats: 1.0, bass: 130.81 }, { f: 349.23, beats: 3.0, bass: 174.61, pad: 174.61 },
      ];
      const unitMs = 460;
      let idx = 0;

      const scheduleNext = () => {
        if (this.currentMood !== "birthdaySong") return;
        const item = melody[idx % melody.length];
        const durSec = (item.beats * unitMs) / 1000;
        if (this.ctx && this.masterGain && !this.muted) {
          this.playPianoNote(item.f, Math.max(0.55, durSec * 1.9), 0.22);
          // Delicate music-box octave shimmer for a magical birthday feel
          this.playPianoNote(item.f * 2.0, Math.max(0.4, durSec * 1.3), 0.06);
          if (item.bass) {
            this.playPianoNote(item.bass, durSec * 2.6, 0.12);
          }
          if (item.pad) {
            this.playWarmPad(item.pad, 3.6, 0.065);
          }
        }
        idx++;
        this.timer = window.setTimeout(scheduleNext, item.beats * unitMs);
      };

      scheduleNext();
      return;
    }

    const step = () => {
      if (!this.ctx || !this.masterGain || this.muted) return;
      const freq = pattern.notes[this.noteIndex % pattern.notes.length];
      const beatSec = pattern.tempoMs / 1000;

      // Soft modern Rhodes-style melody note
      this.playPianoNote(freq, beatSec * 2.8, pattern.gain * 0.85);

      // Gentle maj7 / add9 chord arpeggio voicing every 4 beats (pleasant contemporary feel)
      if (this.noteIndex % 4 === 0) {
        const chordRatios = [0.5, 0.75, 0.9375, 1.25]; // root(-1oct), 5th(-1oct), maj7, maj3
        chordRatios.forEach((ratio, idx) => {
          window.setTimeout(() => {
            if (!this.ctx || !this.masterGain || this.muted) return;
            this.playPianoNote(freq * ratio, beatSec * 4.4, pattern.gain * (idx === 0 ? 0.42 : 0.24));
          }, idx * 75);
        });
      }

      // Lush detuned ambient pad breathing underneath every phrase
      if (pattern.warmPad !== false && this.noteIndex % 8 === 0) {
        this.playWarmPad(freq * 0.5, beatSec * 8.2, pattern.gain * 0.24);
        this.playWarmPad(freq * 0.75, beatSec * 8.0, pattern.gain * 0.14);
      }

      // Subtle delicate sparkle harmonic on phrase peaks
      if (this.noteIndex % 8 === 3) {
        this.playPianoNote(freq * 2.0, beatSec * 2.6, pattern.gain * 0.18);
      }

      this.noteIndex++;
    };

    step();
    this.timer = window.setInterval(step, pattern.tempoMs);
  }

  private playPianoNote(freq: number, duration: number, peakGain: number) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    // Warm modern electric-piano / felt-Rhodes timbre (smooth sine + subtle chorus harmonic)
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const osc3 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc1.type = "sine";
    osc1.frequency.value = freq;
    osc2.type = "triangle";
    osc2.frequency.value = freq * 2.0;
    osc3.type = "sine";
    osc3.frequency.value = freq * 1.003; // subtle silky chorus detune

    const osc2Gain = this.ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.11, now);
    osc2Gain.gain.exponentialRampToValueAtTime(0.01, now + Math.min(0.65, duration * 0.4));

    const osc3Gain = this.ctx.createGain();
    osc3Gain.gain.value = 0.28;

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(520, now + duration);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peakGain, now + 0.045);
    env.gain.exponentialRampToValueAtTime(0.0006, now + duration);

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    osc3.connect(osc3Gain);
    osc3Gain.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);
    if (this.reverbBus) {
      env.connect(this.reverbBus);
    }

    osc1.start(now);
    osc2.start(now);
    osc3.start(now);
    osc1.stop(now + duration + 0.08);
    osc2.stop(now + duration + 0.08);
    osc3.stop(now + duration + 0.08);
  }

  private playWarmPad(freq: number, duration: number, peakGain: number) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const oscA = this.ctx.createOscillator();
    const oscB = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    // Dual softly detuned sine waves for a wide, soothing contemporary ambient pad
    oscA.type = "sine";
    oscA.frequency.value = freq;
    oscA.detune.value = -5;
    oscB.type = "sine";
    oscB.frequency.value = freq;
    oscB.detune.value = 5;

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(520, now);
    filter.frequency.linearRampToValueAtTime(760, now + duration * 0.4);
    filter.frequency.exponentialRampToValueAtTime(380, now + duration);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peakGain, now + 1.4);
    env.gain.exponentialRampToValueAtTime(0.0005, now + duration);

    oscA.connect(filter);
    oscB.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);
    if (this.reverbBus) {
      env.connect(this.reverbBus);
    }
    oscA.start(now);
    oscB.start(now);
    oscA.stop(now + duration + 0.15);
    oscB.stop(now + duration + 0.15);
  }

  playEffect(effect: SoundEffectId) {
    if (!this.unlocked || this.muted) return;

    if (AUDIO_CONFIG.useExternalFiles) {
      const src = AUDIO_CONFIG.effects[effect];
      const s = new Howl({ src: [src], volume: this.volume * 0.7 });
      s.play();
      return;
    }

    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    switch (effect) {
      case "chime":
      case "pageTurn": {
        [523.25, 659.25, 783.99].forEach((f, i) => {
          window.setTimeout(() => this.playPianoNote(f, 1.3, 0.14), i * 80);
        });
        break;
      }
      case "schoolBell": {
        for (let i = 0; i < 6; i++) {
          const t = now + i * 0.11;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = "sine";
          osc.frequency.value = i % 2 === 0 ? 1180 : 1240;
          g.gain.setValueAtTime(0.001, t);
          g.gain.linearRampToValueAtTime(0.09, t + 0.01);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
          osc.connect(g);
          g.connect(this.masterGain);
          osc.start(t);
          osc.stop(t + 0.14);
        }
        break;
      }
      case "heartbeat": {
        [0, 0.24].forEach((offset, idx) => {
          const t = now + offset;
          const osc = this.ctx!.createOscillator();
          const g = this.ctx!.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(idx === 0 ? 68 : 56, t);
          osc.frequency.exponentialRampToValueAtTime(34, t + 0.18);
          g.gain.setValueAtTime(0.001, t);
          g.gain.linearRampToValueAtTime(0.26, t + 0.025);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
          osc.connect(g);
          g.connect(this.masterGain!);
          osc.start(t);
          osc.stop(t + 0.24);
        });
        break;
      }
      case "curtain": {
        this.playNoiseBurst(0.9, 650, 0.08);
        break;
      }
      case "applause": {
        this.playNoiseBurst(1.6, 1400, 0.06);
        break;
      }
      case "birds": {
        [1850, 2240, 1980].forEach((f, i) => {
          const t = now + i * 0.22;
          const osc = this.ctx!.createOscillator();
          const g = this.ctx!.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(f, t);
          osc.frequency.exponentialRampToValueAtTime(f * 1.32, t + 0.11);
          g.gain.setValueAtTime(0.001, t);
          g.gain.linearRampToValueAtTime(0.035, t + 0.03);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
          osc.connect(g);
          g.connect(this.masterGain!);
          osc.start(t);
          osc.stop(t + 0.15);
        });
        break;
      }
      case "footsteps": {
        this.playNoiseBurst(0.08, 320, 0.08);
        break;
      }
      case "laughter": {
        [660, 784, 880].forEach((f, i) => {
          window.setTimeout(() => this.playPianoNote(f, 0.45, 0.11), i * 110);
        });
        break;
      }
      case "schoolBus": {
        this.playNoiseBurst(1.2, 160, 0.1);
        break;
      }
      case "rain": {
        this.playNoiseBurst(1.8, 2200, 0.04);
        break;
      }
      case "pencilWriting": {
        this.playNoiseBurst(0.28, 3200, 0.035);
        break;
      }
      case "outdoorAmbience": {
        this.playNoiseBurst(1.6, 950, 0.025);
        window.setTimeout(() => this.playEffect("birds"), 350);
        break;
      }
      case "rulerTap": {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(160, now + 0.09);
        g.gain.setValueAtTime(0.14, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.11);
        break;
      }
      case "churchBell": {
        [523.25, 659.25, 523.25].forEach((f, idx) => {
          const t = now + idx * 1.15;
          const osc = this.ctx!.createOscillator();
          const over = this.ctx!.createOscillator();
          const g = this.ctx!.createGain();
          osc.type = "sine";
          over.type = "sine";
          osc.frequency.value = f;
          over.frequency.value = f * 2.4;
          const og = this.ctx!.createGain();
          og.gain.value = 0.22;
          g.gain.setValueAtTime(0.001, t);
          g.gain.linearRampToValueAtTime(0.085, t + 0.04);
          g.gain.exponentialRampToValueAtTime(0.0005, t + 2.2);
          osc.connect(g);
          over.connect(og);
          og.connect(g);
          g.connect(this.masterGain!);
          osc.start(t);
          over.start(t);
          osc.stop(t + 2.3);
          over.stop(t + 2.3);
        });
        break;
      }
      case "passingCar": {
        // Gentle Doppler-like roadside car pass whoosh
        const bufferSize = Math.floor(this.ctx.sampleRate * 2.2);
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
        const src = this.ctx.createBufferSource();
        src.buffer = buffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(240, now);
        filter.frequency.linearRampToValueAtTime(620, now + 0.85);
        filter.frequency.exponentialRampToValueAtTime(160, now + 2.15);
        filter.Q.value = 1.6;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.11, now + 0.8);
        g.gain.exponentialRampToValueAtTime(0.001, now + 2.2);
        src.connect(filter);
        filter.connect(g);
        g.connect(this.masterGain);
        src.start(now);
        src.stop(now + 2.25);
        break;
      }
      case "fountainAmbience": {
        this.playNoiseBurst(2.0, 1800, 0.025);
        window.setTimeout(() => this.playEffect("birds"), 420);
        break;
      }
      case "playgroundAmbience": {
        this.playNoiseBurst(1.5, 1100, 0.028);
        window.setTimeout(() => this.playEffect("laughter"), 550);
        break;
      }
    }
  }

  private playNoiseBurst(duration: number, filterFreq: number, peakGain: number) {
    if (!this.ctx || !this.masterGain) return;
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = filterFreq;
    filter.Q.value = 1.1;

    const g = this.ctx.createGain();
    const now = this.ctx.currentTime;
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(peakGain, now + Math.min(0.25, duration * 0.3));
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    noise.start(now);
    noise.stop(now + duration + 0.02);
  }

  stop() {
    if (this.timer) {
      window.clearInterval(this.timer);
      window.clearTimeout(this.timer);
      this.timer = null;
    }
    if (this.currentHowl) {
      this.currentHowl.stop();
    }
  }
}

export const audioEngine = new CinematicAudioEngine();
