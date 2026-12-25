/**
 * Studio-grade zero-dependency Web Audio API procedural sound & adaptive music engine:
 * - Master DynamicsCompressor glue bus + lush stereo dotted-eighth delay send
 * - Adaptive 6-city 16-step electronic/raga/synthwave soundtrack scaling with speed, combo, Overdrive & Sonic Zone
 * - Dynamic ambient beds (per-jet turbine signature, slipstream wind, rain storm, sandstorm, crosswind)
 * - Pressurized Cockpit Mode canopy lowpass muffler + crisp hydraulic toggle & radar alert ticks
 * - Backwards-compatible punchy arcade SFX + UI clicks + Game Over / Launch stingers
 */

export interface AmbientState {
  context: 'menu' | 'hangar' | 'playing' | 'paused' | 'gameover' | 'replay';
  speedRatio: number;
  overdrive: boolean;
  sonicZone: boolean;
  combo: number;
  cockpit: boolean;
  weather: string; // 'clear' | 'crosswind' | 'storm' | 'sandstorm' | 'meteors'
  craftId?: string;
}

interface CityMusicProfile {
  bpm: number;
  pentatonic: number[];
  bassSeq: number[];
  arpSeq: number[];
  leadSeq: number[];
  padChords: number[][];
  kickPattern: number[];
  snarePattern: number[];
  hatPattern: number[];
  style: 'tokyo' | 'newyork' | 'london' | 'india' | 'dubai' | 'paris';
}

const CITY_PROFILES: Record<string, CityMusicProfile> = {
  tokyo: {
    bpm: 124,
    pentatonic: [261.63, 293.66, 311.13, 392.0, 415.3, 523.25, 587.33, 622.25, 783.99],
    bassSeq: [65.41, 65.41, 130.81, 65.41, 77.78, 77.78, 155.56, 77.78, 69.3, 69.3, 138.59, 69.3, 98.0, 98.0, 82.41, 98.0],
    arpSeq: [261.63, 311.13, 392.0, 523.25, 415.3, 392.0, 311.13, 293.66, 261.63, 392.0, 415.3, 587.33, 523.25, 392.0, 311.13, 261.63],
    leadSeq: [0, 0, 523.25, 0, 622.25, 0, 587.33, 523.25, 0, 0, 415.3, 0, 392.0, 0, 523.25, 0],
    padChords: [
      [130.81, 155.56, 196.0],
      [103.83, 155.56, 196.0],
      [116.54, 155.56, 233.08],
      [98.0, 146.83, 196.0],
    ],
    kickPattern: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
    snarePattern: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
    hatPattern: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 1],
    style: 'tokyo',
  },
  india: {
    bpm: 118,
    pentatonic: [261.63, 277.18, 329.63, 349.23, 392.0, 415.3, 523.25, 554.37, 659.25],
    bassSeq: [65.41, 0, 65.41, 98.0, 65.41, 0, 69.3, 65.41, 65.41, 0, 98.0, 103.83, 98.0, 0, 69.3, 65.41],
    arpSeq: [261.63, 277.18, 329.63, 392.0, 349.23, 329.63, 277.18, 261.63, 329.63, 392.0, 415.3, 523.25, 415.3, 392.0, 349.23, 329.63],
    leadSeq: [523.25, 0, 554.37, 523.25, 0, 415.3, 392.0, 0, 349.23, 0, 329.63, 0, 277.18, 329.63, 392.0, 0],
    padChords: [
      [130.81, 196.0, 261.63],
      [130.81, 174.61, 207.65],
      [130.81, 164.81, 196.0],
      [130.81, 138.59, 196.0],
    ],
    kickPattern: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0],
    snarePattern: [0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 1],
    hatPattern: [1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0],
    style: 'india',
  },
  dubai: {
    bpm: 128,
    pentatonic: [261.63, 277.18, 329.63, 349.23, 392.0, 466.16, 523.25, 554.37, 659.25],
    bassSeq: [65.41, 130.81, 65.41, 130.81, 69.3, 138.59, 69.3, 138.59, 82.41, 164.81, 82.41, 164.81, 98.0, 196.0, 92.5, 69.3],
    arpSeq: [261.63, 329.63, 392.0, 466.16, 392.0, 329.63, 277.18, 261.63, 329.63, 392.0, 523.25, 554.37, 523.25, 392.0, 329.63, 277.18],
    leadSeq: [523.25, 0, 554.37, 0, 659.25, 554.37, 0, 523.25, 466.16, 0, 392.0, 0, 329.63, 0, 392.0, 0],
    padChords: [
      [130.81, 164.81, 196.0],
      [138.59, 174.61, 207.65],
      [116.54, 146.83, 196.0],
      [98.0, 130.81, 164.81],
    ],
    kickPattern: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0],
    snarePattern: [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0],
    hatPattern: [0, 1, 1, 0, 0, 1, 1, 1, 0, 1, 1, 0, 0, 1, 1, 1],
    style: 'dubai',
  },
  paris: {
    bpm: 112,
    pentatonic: [261.63, 293.66, 329.63, 369.99, 392.0, 440.0, 493.88, 523.25, 659.25],
    bassSeq: [87.31, 0, 87.31, 0, 98.0, 0, 98.0, 0, 110.0, 0, 110.0, 0, 82.41, 0, 73.42, 0],
    arpSeq: [261.63, 329.63, 369.99, 493.88, 440.0, 392.0, 329.63, 293.66, 261.63, 369.99, 440.0, 523.25, 493.88, 392.0, 369.99, 329.63],
    leadSeq: [0, 0, 659.25, 0, 0, 493.88, 0, 440.0, 0, 0, 392.0, 0, 369.99, 0, 493.88, 0],
    padChords: [
      [174.61, 220.0, 261.63, 329.63],
      [146.83, 196.0, 246.94, 293.66],
      [164.81, 220.0, 261.63, 329.63],
      [130.81, 185.0, 246.94, 293.66],
    ],
    kickPattern: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0],
    snarePattern: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hatPattern: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1],
    style: 'paris',
  },
  london: {
    bpm: 126,
    pentatonic: [261.63, 293.66, 311.13, 349.23, 392.0, 440.0, 466.16, 523.25, 622.25],
    bassSeq: [65.41, 0, 0, 77.78, 0, 65.41, 87.31, 0, 98.0, 0, 0, 87.31, 0, 77.78, 73.42, 0],
    arpSeq: [261.63, 311.13, 392.0, 440.0, 392.0, 349.23, 311.13, 293.66, 261.63, 349.23, 392.0, 466.16, 440.0, 392.0, 311.13, 293.66],
    leadSeq: [0, 0, 523.25, 0, 0, 466.16, 0, 440.0, 0, 392.0, 0, 0, 349.23, 0, 311.13, 0],
    padChords: [
      [130.81, 155.56, 220.0],
      [116.54, 146.83, 196.0],
      [130.81, 174.61, 220.0],
      [98.0, 146.83, 174.61],
    ],
    kickPattern: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 0, 0],
    snarePattern: [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1],
    hatPattern: [0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 1],
    style: 'london',
  },
  newyork: {
    bpm: 122,
    pentatonic: [261.63, 311.13, 349.23, 392.0, 466.16, 523.25, 622.25, 698.46, 783.99],
    bassSeq: [65.41, 65.41, 0, 65.41, 77.78, 0, 87.31, 87.31, 98.0, 98.0, 0, 98.0, 87.31, 0, 77.78, 65.41],
    arpSeq: [261.63, 311.13, 349.23, 392.0, 466.16, 392.0, 349.23, 311.13, 261.63, 392.0, 466.16, 523.25, 466.16, 392.0, 311.13, 261.63],
    leadSeq: [523.25, 0, 622.25, 0, 698.46, 0, 523.25, 0, 466.16, 0, 392.0, 0, 523.25, 0, 622.25, 0],
    padChords: [
      [130.81, 155.56, 196.0],
      [116.54, 155.56, 233.08],
      [130.81, 174.61, 207.65],
      [98.0, 146.83, 196.0],
    ],
    kickPattern: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0],
    snarePattern: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hatPattern: [1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1],
    style: 'newyork',
  },
};

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private musicFilter: BiquadFilterNode | null = null;
  private sfxBus: GainNode | null = null;
  private delaySend: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private delayFb: GainNode | null = null;

  // Continuous engine + wind/weather beds
  private engineFilter: BiquadFilterNode | null = null;
  private engineGain: GainNode | null = null;
  private humOsc: OscillatorNode | null = null;
  private humSubOsc: OscillatorNode | null = null;
  private turbineOsc: OscillatorNode | null = null;
  private weatherSrc: AudioBufferSourceNode | null = null;
  private weatherFilter: BiquadFilterNode | null = null;
  private weatherGain: GainNode | null = null;

  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;
  private musicEnabled = true;
  private sfxVolume = 0.85;
  private unlocked = false;

  private profile: CityMusicProfile = CITY_PROFILES.tokyo;
  private stepAccum = 0;
  private stepIndex = 0;
  private padTimer = 0;
  private padIndex = 0;
  private alertCooldown = 0;

  constructor(initialMuted = false, initialMusic = true, initialVolume = 0.85) {
    this.muted = initialMuted;
    this.musicEnabled = initialMusic;
    this.sfxVolume = initialVolume;
  }

  public setCityScale(theme: string): void {
    this.profile = CITY_PROFILES[theme] ?? CITY_PROFILES.newyork;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setSettings(muted: boolean, musicEnabled: boolean, sfxVolume: number): void {
    this.muted = muted;
    this.musicEnabled = musicEnabled;
    this.sfxVolume = Math.max(0, Math.min(1, sfxVolume));
    this.syncMasterGain();
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    this.syncMasterGain();
    return this.muted;
  }

  private syncMasterGain(): void {
    if (!this.masterGain || !this.ctx) return;
    const target = this.muted ? 0 : 0.62 * this.sfxVolume;
    this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.04);
    if (this.musicBus) {
      this.musicBus.gain.setTargetAtTime(this.musicEnabled ? 0.56 : 0, this.ctx.currentTime, 0.08);
    }
  }

  public unlock(): void {
    if (this.unlocked) {
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return;
    }
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    const now = this.ctx.currentTime;

    // Master limiter/compressor glue for punchy, distortion-free mix on phone & headphones!
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 18;
    comp.ratio.value = 4.5;
    comp.attack.value = 0.008;
    comp.release.value = 0.16;

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : 0.62 * this.sfxVolume;
    comp.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);

    // Music bus with dynamic lowpass filter (muffles gently on Menu/Pause/Cockpit!)
    this.musicFilter = this.ctx.createBiquadFilter();
    this.musicFilter.type = 'lowpass';
    this.musicFilter.frequency.value = 1800;
    this.musicFilter.Q.value = 0.9;

    this.musicBus = this.ctx.createGain();
    this.musicBus.gain.value = this.musicEnabled ? 0.56 : 0;
    this.musicFilter.connect(this.musicBus);
    this.musicBus.connect(comp);

    // SFX bus
    this.sfxBus = this.ctx.createGain();
    this.sfxBus.gain.value = 1.0;
    this.sfxBus.connect(comp);

    // Lush sky-canyon feedback delay send
    this.delayNode = this.ctx.createDelay(0.6);
    this.delayNode.delayTime.value = 0.24;
    this.delayFb = this.ctx.createGain();
    this.delayFb.gain.value = 0.34;
    const delayFilter = this.ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.value = 2400;
    this.delaySend = this.ctx.createGain();
    this.delaySend.gain.value = 0.26;
    this.delaySend.connect(this.delayNode);
    this.delayNode.connect(delayFilter);
    delayFilter.connect(this.delayFb);
    this.delayFb.connect(this.delayNode);
    delayFilter.connect(comp);

    // Pre-generate 1.2s stereo-ready noise buffer
    const sampleRate = this.ctx.sampleRate;
    const len = Math.floor(sampleRate * 1.2);
    this.noiseBuffer = this.ctx.createBuffer(1, len, sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    // Multi-layered jet engine (sub hum + main hover core + high whine turbine)
    this.engineFilter = this.ctx.createBiquadFilter();
    this.engineFilter.type = 'lowpass';
    this.engineFilter.frequency.value = 220;
    this.engineFilter.Q.value = 1.8;

    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.value = 0;

    this.humOsc = this.ctx.createOscillator();
    this.humOsc.type = 'sawtooth';
    this.humOsc.frequency.value = 68;

    this.humSubOsc = this.ctx.createOscillator();
    this.humSubOsc.type = 'sine';
    this.humSubOsc.frequency.value = 34;

    this.turbineOsc = this.ctx.createOscillator();
    this.turbineOsc.type = 'triangle';
    this.turbineOsc.frequency.value = 280;

    const turbGain = this.ctx.createGain();
    turbGain.gain.value = 0.14;

    this.humOsc.connect(this.engineFilter);
    this.humSubOsc.connect(this.engineFilter);
    this.turbineOsc.connect(turbGain);
    turbGain.connect(this.engineFilter);
    this.engineFilter.connect(this.engineGain);
    this.engineGain.connect(comp);

    this.humOsc.start(now);
    this.humSubOsc.start(now);
    this.turbineOsc.start(now);

    // Continuous slipstream wind / rain / sandstorm bed
    this.weatherSrc = this.ctx.createBufferSource();
    this.weatherSrc.buffer = this.noiseBuffer;
    this.weatherSrc.loop = true;
    this.weatherFilter = this.ctx.createBiquadFilter();
    this.weatherFilter.type = 'bandpass';
    this.weatherFilter.frequency.value = 650;
    this.weatherFilter.Q.value = 0.6;
    this.weatherGain = this.ctx.createGain();
    this.weatherGain.gain.value = 0;
    this.weatherSrc.connect(this.weatherFilter);
    this.weatherFilter.connect(this.weatherGain);
    this.weatherGain.connect(comp);
    this.weatherSrc.start(now);

    this.unlocked = true;
  }

  /**
   * Drives continuous engine pitch, per-jet timbre, canopy muffler, weather bed & 16-step adaptive soundtrack!
   * Supports both legacy 5-arg call and rich AmbientState object.
   */
  public updateAmbient(
    dt: number,
    activeOrState: boolean | AmbientState,
    speedRatio = 0,
    overdrive = false,
    combo = 1,
  ): void {
    if (!this.unlocked || !this.ctx || !this.engineGain || !this.humOsc || !this.humSubOsc || !this.turbineOsc || !this.engineFilter || !this.musicFilter || !this.musicBus) {
      return;
    }

    const st: AmbientState =
      typeof activeOrState === 'boolean'
        ? {
            context: activeOrState ? 'playing' : 'menu',
            speedRatio,
            overdrive,
            sonicZone: false,
            combo,
            cockpit: false,
            weather: 'clear',
          }
        : activeOrState;

    const now = this.ctx.currentTime;
    const isPlaying = st.context === 'playing';
    const isReplay = st.context === 'replay';
    const isMenu = st.context === 'menu' || st.context === 'hangar';
    const isPaused = st.context === 'paused';
    const comboNorm = Math.min(1, Math.max(0, (st.combo - 1) / 7));

    // Per-craft turbine pitch/timbre personality!
    let baseFreq = 66;
    let turbMul = 4.2;
    if (st.craftId === 'titan') {
      baseFreq = 46;
      turbMul = 2.6;
    } else if (st.craftId === 'zephyr') {
      baseFreq = 82;
      turbMul = 5.4;
    } else if (st.craftId === 'solaris') {
      baseFreq = 72;
      turbMul = 3.5;
    } else if (st.craftId === 'apex') {
      baseFreq = 58;
      turbMul = 4.8;
    }

    // Engine hum & cockpit canopy muffler
    const engGain = isPlaying || isReplay ? (st.overdrive || st.sonicZone ? 0.14 : 0.065 + st.speedRatio * 0.045) : 0.0;
    this.engineGain.gain.setTargetAtTime(engGain, now, 0.08);
    const engFreq = baseFreq + st.speedRatio * 54 + comboNorm * 12 + (st.overdrive || st.sonicZone ? 26 : 0);
    this.humOsc.frequency.setTargetAtTime(engFreq, now, 0.07);
    this.humSubOsc.frequency.setTargetAtTime(engFreq * 0.5, now, 0.07);
    this.turbineOsc.frequency.setTargetAtTime(engFreq * turbMul, now, 0.08);
    const cutoff = st.cockpit
      ? 190 + st.speedRatio * 180 + (st.overdrive ? 160 : 0)
      : 280 + st.speedRatio * 340 + comboNorm * 240 + (st.overdrive ? 380 : 0);
    this.engineFilter.frequency.setTargetAtTime(cutoff, now, 0.08);

    // Continuous slipstream wind & weather ambient noise bed
    if (this.weatherGain && this.weatherFilter) {
      let wGain = 0;
      let wFreq = 700;
      let wQ = 0.6;
      if (isPlaying || isReplay) {
        if (st.weather === 'storm') {
          wGain = st.cockpit ? 0.065 : 0.11;
          wFreq = st.cockpit ? 900 : 2100;
          wQ = 0.45;
        } else if (st.weather === 'sandstorm') {
          wGain = st.cockpit ? 0.07 : 0.11;
          wFreq = 420;
          wQ = 1.1;
        } else if (st.weather === 'crosswind') {
          wGain = 0.075;
          wFreq = 680 + Math.sin(now * 2.2) * 180;
          wQ = 1.8;
        } else {
          wGain = (st.cockpit ? 0.015 : 0.028) + st.speedRatio * (st.overdrive ? 0.055 : 0.032);
          wFreq = st.cockpit ? 420 : 880 + st.speedRatio * 620;
          wQ = 0.55;
        }
      }
      this.weatherGain.gain.setTargetAtTime(wGain, now, 0.14);
      this.weatherFilter.frequency.setTargetAtTime(wFreq, now, 0.16);
      this.weatherFilter.Q.setTargetAtTime(wQ, now, 0.16);
    }

    // Dynamic music filter & volume envelope across every game state
    const targetMusicGain = !this.musicEnabled
      ? 0
      : isPaused || st.context === 'gameover'
        ? 0.24
        : isMenu
          ? 0.4
          : 0.62;
    this.musicBus.gain.setTargetAtTime(targetMusicGain, now, 0.12);

    const targetMusicCutoff = isPaused
      ? 460
      : st.context === 'gameover'
        ? 520
        : isMenu
          ? 1100
          : st.cockpit
            ? 2400 + (st.overdrive || st.sonicZone ? 1600 : st.speedRatio * 850)
            : 2800 + (st.overdrive || st.sonicZone ? 3200 : st.speedRatio * 1800 + comboNorm * 1000);
    this.musicFilter.frequency.setTargetAtTime(targetMusicCutoff, now, 0.12);

    if (this.muted || !this.musicEnabled) return;

    // 16-step adaptive city soundtrack sequencer!
    const energy =
      st.overdrive || st.sonicZone ? 3 : isPlaying && (st.speedRatio > 0.34 || st.combo >= 3) ? 2 : isPlaying || isReplay ? 1 : 0;

    const bpmMul = st.overdrive || st.sonicZone ? 1.07 : 1.0 + st.speedRatio * 0.04;
    const stepSec = 60 / (this.profile.bpm * bpmMul) / 4; // 16th note

    // Sync sky-echo delay time musically to dotted 8th note!
    if (this.delayNode) {
      this.delayNode.delayTime.setTargetAtTime(stepSec * 3, now, 0.15);
    }

    // Soft atmospheric sky pad chord every 16 steps (1 full bar) — plays gently even in Menu & Hangar!
    this.padTimer -= dt;
    if (this.padTimer <= 0 && !isPaused) {
      this.padTimer = stepSec * 16;
      const chord = this.profile.padChords[this.padIndex % this.profile.padChords.length];
      this.playPadChord(chord, stepSec * 15.5, isMenu ? 0.055 : 0.042 + energy * 0.008);
      this.padIndex++;
    }

    if (isPaused || st.context === 'gameover') return;

    this.stepAccum += dt;
    if (this.stepAccum >= stepSec) {
      this.stepAccum = Math.min(this.stepAccum - stepSec, stepSec);
      const step = this.stepIndex % 16;
      this.stepIndex++;

      if (isMenu) {
        // Gentle sparkling ambient menu chimes on select steps
        if (step % 4 === 0) {
          this.playArpPluck(this.profile.arpSeq[step], 0.036, 0.42, true);
        }
        return;
      }

      // Layer 1+: Kick & warm sub bass
      if (this.profile.kickPattern[step]) {
        this.playKick(energy >= 2 ? 0.24 : 0.16);
      }
      const bassF = this.profile.bassSeq[step];
      if (bassF > 0) {
        this.playBassNote(bassF, stepSec * 0.85, energy >= 2);
      }

      // Layer 1+: Signature city arp pulse
      if (step % 2 === 0 || energy >= 2) {
        const arpF = this.profile.arpSeq[step];
        this.playArpPluck(arpF, energy >= 3 ? 0.068 : 0.044, stepSec * 1.4, step % 4 === 0);
      }

      // Layer 2+: Crisp snare / tabla slap + hi-hats
      if (energy >= 2 && this.profile.snarePattern[step]) {
        this.playSnare(this.profile.style === 'india');
      }
      if (energy >= 2 && (this.profile.hatPattern[step] || (energy >= 3 && step % 2 === 1))) {
        this.playHat(energy >= 3 && step % 2 === 1 ? 0.022 : 0.032);
      }

      // Layer 3 (Overdrive / Sonic Zone): Euphoric melodic lead!
      if (energy >= 3) {
        const leadF = this.profile.leadSeq[step];
        if (leadF > 0) this.playLeadNote(leadF, stepSec * 1.9);
      }
    }

    if (this.alertCooldown > 0) this.alertCooldown -= dt;
  }

  // --- Procedural Musical Instruments ---

  private playPadChord(freqs: number[], dur: number, gainPeak: number): void {
    if (!this.ctx || !this.musicFilter) return;
    const now = this.ctx.currentTime;
    freqs.forEach((f) => {
      if (!this.ctx || !this.musicFilter) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = this.profile.style === 'paris' || this.profile.style === 'tokyo' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.35);
      gain.gain.setValueAtTime(gainPeak * 0.85, now + Math.max(0.4, dur - 0.5));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.35);
      osc.connect(gain);
      gain.connect(this.musicFilter);
      osc.start(now);
      osc.stop(now + dur + 0.4);
    });
  }

  private playKick(vol: number): void {
    if (!this.ctx || !this.musicFilter) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(g);
    g.connect(this.musicFilter);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  private playSnare(isTabla: boolean): void {
    if (!this.ctx || !this.musicFilter) return;
    const now = this.ctx.currentTime;
    if (isTabla) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(215, now + 0.08);
      g.gain.setValueAtTime(0.11, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(g);
      g.connect(this.musicFilter);
      osc.start(now);
      osc.stop(now + 0.12);
      return;
    }
    if (!this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 1850;
    f.Q.value = 0.7;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    src.connect(f);
    f.connect(g);
    g.connect(this.musicFilter);
    src.start(now);
    src.stop(now + 0.12);
  }

  private playHat(vol: number): void {
    if (!this.ctx || !this.musicFilter || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 6400;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    src.connect(f);
    f.connect(g);
    g.connect(this.musicFilter);
    src.start(now);
    src.stop(now + 0.05);
  }

  private playBassNote(freq: number, dur: number, punchy: boolean): void {
    if (!this.ctx || !this.musicFilter) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = punchy ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(punchy ? 560 : 280, now);
    f.frequency.exponentialRampToValueAtTime(140, now + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(punchy ? 0.1 : 0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(f);
    f.connect(g);
    g.connect(this.musicFilter);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  private playArpPluck(freq: number, vol: number, dur: number, sendDelay: boolean): void {
    if (!this.ctx || !this.musicFilter) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = this.profile.style === 'dubai' || this.profile.style === 'india' ? 'sawtooth' : 'triangle';
    const g = this.ctx.createGain();
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(this.musicFilter);
    if (sendDelay && this.delaySend) g.connect(this.delaySend);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  private playLeadNote(freq: number, dur: number): void {
    if (!this.ctx || !this.musicFilter) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    const g = this.ctx.createGain();
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.085, now + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(this.musicFilter);
    if (this.delaySend) g.connect(this.delaySend);
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  // --- New UI, Hangar & Cockpit SFX ---

  public playUiClick(): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.045);
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(g);
    g.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  public playCockpitToggle(entering: boolean): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(entering ? 320 : 620, now);
    osc.frequency.exponentialRampToValueAtTime(entering ? 680 : 280, now + 0.14);
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(g);
    g.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.17);
    if (this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const f = this.ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.setValueAtTime(entering ? 1400 : 800, now);
      f.frequency.exponentialRampToValueAtTime(entering ? 420 : 1900, now + 0.18);
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.06, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      src.connect(f);
      f.connect(ng);
      ng.connect(this.sfxBus);
      src.start(now);
      src.stop(now + 0.22);
    }
  }

  public playCockpitAlert(): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted || this.alertCooldown > 0) return;
    this.alertCooldown = 0.72;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1480, now);
    g.gain.setValueAtTime(0.055, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    osc.connect(g);
    g.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public playRouteGate(kind: 'safe' | 'shards' | 'fast'): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    const now = this.ctx.currentTime;
    const notes =
      kind === 'fast'
        ? [523.25, 659.25, 1046.5]
        : kind === 'shards'
          ? [440, 554.37, 659.25]
          : [392, 493.88];
    notes.forEach((f, i) => {
      if (!this.ctx || !this.sfxBus) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.045);
      g.gain.setValueAtTime(0.001, now + i * 0.045);
      g.gain.linearRampToValueAtTime(0.11, now + i * 0.045 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.045 + 0.25);
      osc.connect(g);
      g.connect(this.sfxBus);
      if (this.delaySend) g.connect(this.delaySend);
      osc.start(now + i * 0.045);
      osc.stop(now + i * 0.045 + 0.28);
    });
  }

  // --- Gameplay SFX (upgraded mix routed cleanly through sfxBus + delaySend!) ---

  public playBiomeShift(): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    const now = this.ctx.currentTime;
    const chord = [293.66, 440.0, 587.33];
    chord.forEach((f, i) => {
      if (!this.ctx || !this.sfxBus) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f * 0.9, now + i * 0.06);
      osc.frequency.exponentialRampToValueAtTime(f * 1.12, now + 0.72);
      gain.gain.setValueAtTime(0.0001, now + i * 0.06);
      gain.gain.linearRampToValueAtTime(0.07, now + i * 0.06 + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
      osc.connect(gain);
      gain.connect(this.sfxBus);
      if (this.delaySend) gain.connect(this.delaySend);
      osc.start(now + i * 0.06);
      osc.stop(now + 0.88);
    });
  }

  public playLaneShift(dir: number): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(dir > 0 ? 640 : 520, now);
    filter.frequency.exponentialRampToValueAtTime(dir > 0 ? 1250 : 980, now + 0.09);
    filter.Q.value = 1.6;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxBus);
    src.start(now);
    src.stop(now + 0.12);
  }

  public playJump(): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(560, now + 0.14);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.17, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    osc.connect(gain);
    gain.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  public playLand(hard: boolean): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(hard ? 145 : 112, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + (hard ? 0.14 : 0.09));
    gain.gain.setValueAtTime(hard ? 0.24 : 0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (hard ? 0.16 : 0.1));
    osc.connect(gain);
    gain.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  public playDuck(): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.12);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain);
    gain.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  public playShard(comboStep: number): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    const now = this.ctx.currentTime;
    const note = this.profile.pentatonic[comboStep % this.profile.pentatonic.length];
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(note * 2, now);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(note * 3, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(this.sfxBus);
    if (this.delaySend) gain.connect(this.delaySend);
    osc.start(now);
    osc2.start(now);
    osc.stop(now + 0.24);
    osc2.stop(now + 0.24);
  }

  public playBoostPad(): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    const now = this.ctx.currentTime;
    const notes = [392, 523.25, 659.25];
    notes.forEach((f, i) => {
      if (!this.ctx || !this.sfxBus) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900, now);
      filter.frequency.exponentialRampToValueAtTime(3800, now + 0.35);
      osc.frequency.setValueAtTime(f, now + i * 0.045);
      osc.frequency.exponentialRampToValueAtTime(f * 1.45, now + 0.42);
      gain.gain.setValueAtTime(0.001, now + i * 0.045);
      gain.gain.linearRampToValueAtTime(0.085, now + i * 0.045 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxBus);
      osc.start(now + i * 0.045);
      osc.stop(now + 0.48);
    });
  }

  public playOverdriveStart(): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    const now = this.ctx.currentTime;
    const chord = [261.63, 392.0, 523.25, 659.25];
    chord.forEach((f, i) => {
      if (!this.ctx || !this.sfxBus) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f * 0.85, now + i * 0.03);
      osc.frequency.exponentialRampToValueAtTime(f * 1.35, now + 0.55);
      gain.gain.setValueAtTime(0.001, now + i * 0.03);
      gain.gain.linearRampToValueAtTime(0.12, now + i * 0.03 + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
      osc.connect(gain);
      gain.connect(this.sfxBus);
      if (this.delaySend) gain.connect(this.delaySend);
      osc.start(now + i * 0.03);
      osc.stop(now + 0.68);
    });
  }

  public playPowerUp(): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    const now = this.ctx.currentTime;
    const seq = [523.25, 659.25, 783.99, 1046.5];
    seq.forEach((f, i) => {
      if (!this.ctx || !this.sfxBus) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.055);
      gain.gain.setValueAtTime(0.001, now + i * 0.055);
      gain.gain.linearRampToValueAtTime(0.14, now + i * 0.055 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.25);
      osc.connect(gain);
      gain.connect(this.sfxBus);
      if (this.delaySend) gain.connect(this.delaySend);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.28);
    });
  }

  public playSkyRing(): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    const now = this.ctx.currentTime;
    const p = this.profile.pentatonic;
    const notes = [p[0] * 2, p[2] * 2, p[4] * 2, p[5] * 2];
    notes.forEach((f, i) => {
      if (!this.ctx || !this.sfxBus) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.04);
      gain.gain.setValueAtTime(0.001, now + i * 0.04);
      gain.gain.linearRampToValueAtTime(0.13, now + i * 0.04 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.28);
      osc.connect(gain);
      gain.connect(this.sfxBus);
      if (this.delaySend) gain.connect(this.delaySend);
      osc.start(now + i * 0.04);
      osc.stop(now + i * 0.04 + 0.3);
    });
  }

  public playSonicBoom(): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(175, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.32);
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    osc.connect(gain);
    gain.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.38);
    if (this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const f = this.ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.setValueAtTime(2800, now);
      f.frequency.exponentialRampToValueAtTime(220, now + 0.32);
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.18, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      src.connect(f);
      f.connect(ng);
      ng.connect(this.sfxBus);
      src.start(now);
      src.stop(now + 0.36);
    }
  }

  public playThunder(): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(260, now);
    filter.frequency.exponentialRampToValueAtTime(64, now + 1.05);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.28, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxBus);
    src.start(now);
    src.stop(now + 1.18);
  }

  public playChainMilestone(step: number): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    const now = this.ctx.currentTime;
    const root = Math.min(2.0, 1 + step * 0.14);
    const p = this.profile.pentatonic;
    [p[1] * root, p[3] * root, p[5] * root].forEach((f, i) => {
      if (!this.ctx || !this.sfxBus) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.045);
      gain.gain.setValueAtTime(0.001, now + i * 0.045);
      gain.gain.linearRampToValueAtTime(0.14, now + i * 0.045 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.045 + 0.24);
      osc.connect(gain);
      gain.connect(this.sfxBus);
      if (this.delaySend) gain.connect(this.delaySend);
      osc.start(now + i * 0.045);
      osc.stop(now + i * 0.045 + 0.26);
    });
  }

  public playEject(): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.2);
    osc.frequency.exponentialRampToValueAtTime(86, now + 0.48);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, now);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxBus);
    if (this.delaySend) gain.connect(this.delaySend);
    osc.start(now);
    osc.stop(now + 0.52);
  }

  public playPerfectTier(): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    const now = this.ctx.currentTime;
    const p = this.profile.pentatonic;
    [p[0] * 2, p[2] * 2, p[4] * 2].forEach((f) => {
      if (!this.ctx || !this.sfxBus) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.1, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
      osc.connect(gain);
      gain.connect(this.sfxBus);
      if (this.delaySend) gain.connect(this.delaySend);
      osc.start(now);
      osc.stop(now + 0.48);
    });
  }

  public playNearMiss(): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(1420, now + 0.09);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  public playSmash(): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const og = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(185, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.18);
    og.gain.setValueAtTime(0.32, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(og);
    og.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.21);

    if (this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1400;
      filter.Q.value = 0.8;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.26, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      src.connect(filter);
      filter.connect(ng);
      ng.connect(this.sfxBus);
      src.start(now);
      src.stop(now + 0.18);
    }
  }

  public playShieldBreak(): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    const now = this.ctx.currentTime;
    [980, 1480, 1960].forEach((f, i) => {
      if (!this.ctx || !this.sfxBus) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.02);
      osc.frequency.exponentialRampToValueAtTime(f * 0.35, now + 0.36);
      gain.gain.setValueAtTime(0.14, now + i * 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      osc.connect(gain);
      gain.connect(this.sfxBus);
      osc.start(now + i * 0.02);
      osc.stop(now + 0.4);
    });
  }

  public playCrash(): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    const now = this.ctx.currentTime;
    // Dramatic impact + decelerating synth tape-stop tail
    const osc = this.ctx.createOscillator();
    const og = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.62);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(980, now);
    filter.frequency.exponentialRampToValueAtTime(110, now + 0.58);
    og.gain.setValueAtTime(0.32, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
    osc.connect(filter);
    filter.connect(og);
    og.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.68);

    if (this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.28, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      src.connect(ng);
      ng.connect(this.sfxBus);
      src.start(now);
      src.stop(now + 0.38);
    }
  }

  public dispose(): void {
    try {
      this.humOsc?.stop();
      this.humSubOsc?.stop();
      this.turbineOsc?.stop();
      this.weatherSrc?.stop();
      void this.ctx?.close();
    } catch {
      // ignore cleanup errors
    }
    this.ctx = null;
    this.unlocked = false;
  }
}
