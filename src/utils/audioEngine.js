import { birthdayConfig } from "../config/birthdayConfig";

/**
 * Dreamy Audio Engine
 * -------------------
 * - Never autoplays before user gesture.
 * - Tries optional custom MP3 first (checking audio MIME type safely).
 * - Falls back seamlessly to a built-in romantic Web Audio music box & warm pad.
 * - Synthesizes subtle magical SFX for gift opening, card flips, wishes & fireworks.
 */
class AudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.isMuted = false;
    this.isMusicPlaying = false;
    this.hasUserInteracted = false;

    this.customAudio = null;
    this.useCustomTrack = false;
    this.customTrackChecked = false;

    this.melodyTimer = null;
    this.melodyStep = 0;
    this.noiseBuffer = null;
  }

  ensureContext() {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 1;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = birthdayConfig.audio?.musicVolume ?? 0.42;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = birthdayConfig.audio?.sfxVolume ?? 0.55;
      this.sfxGain.connect(this.masterGain);

      this.createNoiseBuffer();
    }

    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  createNoiseBuffer() {
    if (!this.ctx) return;
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * 1.2;
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
  }

  async checkCustomTrack() {
    if (this.customTrackChecked) return this.useCustomTrack;
    this.customTrackChecked = true;

    const url = birthdayConfig.audio?.customMusicUrl;
    if (!url) return false;

    try {
      const response = await fetch(url, { method: "HEAD" });
      const contentType = response.headers.get("content-type") || "";
      if (response.ok && contentType.startsWith("audio/")) {
        const audio = new Audio(url);
        audio.loop = true;
        audio.volume = birthdayConfig.audio?.musicVolume ?? 0.42;
        this.customAudio = audio;
        this.useCustomTrack = true;
        return true;
      }
    } catch {
      // Gracefully fall back to synthesized music box
    }
    this.useCustomTrack = false;
    return false;
  }

  async startMusic() {
    this.hasUserInteracted = true;
    const ctx = this.ensureContext();
    if (this.isMuted || this.isMusicPlaying) return;

    this.isMusicPlaying = true;
    const hasCustom = await this.checkCustomTrack();

    if (!this.isMusicPlaying || this.isMuted) return;

    if (hasCustom && this.customAudio) {
      try {
        this.customAudio.volume = birthdayConfig.audio?.musicVolume ?? 0.42;
        await this.customAudio.play();
        return;
      } catch {
        this.useCustomTrack = false;
      }
    }

    if (ctx) {
      this.startBuiltInMusicBox();
    }
  }

  stopMusic() {
    this.isMusicPlaying = false;
    if (this.customAudio) {
      this.customAudio.pause();
    }
    if (this.melodyTimer) {
      clearInterval(this.melodyTimer);
      this.melodyTimer = null;
    }
  }

  async toggleMute() {
    this.hasUserInteracted = true;
    this.isMuted = !this.isMuted;

    const ctx = this.ensureContext();
    if (this.masterGain && ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.isMuted ? 0 : 1,
        ctx.currentTime,
        0.08
      );
    }

    if (this.isMuted) {
      this.stopMusic();
    } else {
      await this.startMusic();
    }

    return this.isMuted;
  }

  getMuted() {
    return this.isMuted;
  }

  /**
   * Built-in romantic music-box & warm pad sequence (F Major / D Minor)
   */
  startBuiltInMusicBox() {
    if (this.melodyTimer) clearInterval(this.melodyTimer);

    // Gentle dreamy arpeggio notes in Hz
    const melody = [
      { note: 523.25, pad: [174.61, 220.0, 261.63] }, // C5 over Fmaj
      { note: 659.25, pad: null }, // E5
      { note: 698.46, pad: null }, // F5
      { note: 587.33, pad: null }, // D5
      { note: 523.25, pad: [146.83, 220.0, 261.63] }, // C5 over Dm7
      { note: 440.0, pad: null }, // A4
      { note: 523.25, pad: null }, // C5
      { note: 587.33, pad: null }, // D5
      { note: 466.16, pad: [116.54, 174.61, 220.0] }, // Bb4 over Bbmaj7
      { note: 523.25, pad: null }, // C5
      { note: 587.33, pad: null }, // D5
      { note: 659.25, pad: null }, // E5
      { note: 523.25, pad: [130.81, 196.0, 246.94] }, // C5 over Cmaj7
      { note: 493.88, pad: null }, // B4
      { note: 392.0, pad: null }, // G4
      { note: 440.0, pad: null }, // A4
    ];

    const playStep = () => {
      if (!this.isMusicPlaying || this.isMuted || !this.ctx) return;
      const step = melody[this.melodyStep % melody.length];
      this.playMusicBoxNote(step.note, 0.11, 1.8);

      if (step.pad) {
        step.pad.forEach((freq) => this.playWarmPadNote(freq, 0.032, 3.1));
      }
      this.melodyStep++;
    };

    playStep();
    this.melodyTimer = setInterval(playStep, 760);
  }

  playMusicBoxNote(freq, volume = 0.1, duration = 1.4) {
    if (!this.ctx || !this.musicGain || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const shimmer = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    shimmer.type = "triangle";
    shimmer.frequency.setValueAtTime(freq * 2, now);

    const shimmerGain = this.ctx.createGain();
    shimmerGain.gain.setValueAtTime(0.18, now);
    shimmer.connect(shimmerGain);
    shimmerGain.connect(gain);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.musicGain);

    osc.start(now);
    shimmer.start(now);
    osc.stop(now + duration + 0.05);
    shimmer.stop(now + duration + 0.05);
  }

  playWarmPadNote(freq, volume = 0.03, duration = 3.0) {
    if (!this.ctx || !this.musicGain || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(620, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.8);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  playBellTone(freq, delay = 0, volume = 0.16, duration = 1.2) {
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    const start = this.ctx.currentTime + delay;

    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, start);

    overtone.type = "sine";
    overtone.frequency.setValueAtTime(freq * 2.5, start);

    const overGain = this.ctx.createGain();
    overGain.gain.setValueAtTime(0.12, start);
    overtone.connect(overGain);
    overGain.connect(gain);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(start);
    overtone.start(start);
    osc.stop(start + duration + 0.05);
    overtone.stop(start + duration + 0.05);
  }

  playGiftOpen() {
    if (this.isMuted) return;
    this.ensureContext();
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51];
    notes.forEach((f, idx) => {
      this.playBellTone(f, idx * 0.085, 0.14, 1.5);
    });
  }

  playCardTurn() {
    if (this.isMuted) return;
    this.ensureContext();
    this.playBellTone(698.46, 0, 0.075, 0.55);
    this.playBellTone(880.0, 0.05, 0.06, 0.65);
  }

  playFlowerBloom(step = 0) {
    if (this.isMuted) return;
    this.ensureContext();
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const base = scale[step % scale.length];
    this.playBellTone(base, 0, 0.09, 0.85);
    this.playBellTone(base * 1.25, 0.06, 0.06, 0.9);
  }

  playStoryChime() {
    if (this.isMuted) return;
    this.ensureContext();
    this.playBellTone(440.0, 0, 0.09, 1.4);
    this.playBellTone(554.37, 0.14, 0.09, 1.5);
    this.playBellTone(659.25, 0.28, 0.11, 1.7);
  }

  playButterflyCatch(count = 1) {
    if (this.isMuted) return;
    this.ensureContext();
    const notes = [659.25, 783.99, 880.0, 987.77, 1046.5, 1174.66];
    const f = notes[count % notes.length];
    this.playBellTone(f, 0, 0.11, 0.7);
    this.playBellTone(f * 1.5, 0.06, 0.07, 0.8);
  }

  playSuccessFanfare() {
    if (this.isMuted) return;
    this.ensureContext();
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      this.playBellTone(f, idx * 0.09, 0.12, 1.3);
    });
  }

  async checkVoiceNote() {
    const url = birthdayConfig.audio?.voiceRecordingUrl;
    if (!url) return null;
    try {
      const res = await fetch(url, { method: "HEAD" });
      const ct = res.headers.get("content-type") || "";
      if (res.ok && ct.startsWith("audio/")) {
        return url;
      }
    } catch {
      // Optional voice note absent
    }
    return null;
  }

  playCandleWish() {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    // Gentle candle blow-out breeze
    if (this.noiseBuffer) {
      const now = ctx.currentTime;
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(900, now);
      filter.frequency.exponentialRampToValueAtTime(280, now + 0.45);
      filter.Q.value = 1.4;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.16, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);

      noise.start(now);
      noise.stop(now + 0.55);
    }

    // Celebratory chord shimmer
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    fanfare.forEach((f, idx) => {
      this.playBellTone(f, 0.28 + idx * 0.09, 0.15, 1.8);
    });
  }

  playFireworkBurst() {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    if (this.noiseBuffer) {
      const now = ctx.currentTime;
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(180, now + 0.38);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);

      noise.start(now);
      noise.stop(now + 0.45);
    }

    // Sparkling high shimmer
    const sparkles = [1174.66, 1396.91, 1760.0, 2093.0];
    sparkles.forEach((f, i) => {
      this.playBellTone(f, 0.05 + i * 0.045, 0.055, 0.7);
    });
  }
}

export const audioEngine = new AudioEngine();
