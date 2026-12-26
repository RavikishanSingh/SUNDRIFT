/**
 * Studio-grade zero-dependency Web Audio API procedural sound & adaptive music engine:
 * - Procedural stereo lush hall Convolution Reverb (ConvolverNode pink-filtered IR)
 * - Master DynamicsCompressor glue + sidechain kick pumping on pads/bass
 * - Tempo-synced dotted-8th stereo delay send
 * - 6 unique 4-bar evolving city soundtracks (detuned Juno-style pads, plucked FM arps, punchy gated snares, sub kicks,tabla, soaring detuned leads)
 * - Stereo-panned Doppler Close-Call fly-bys, Mach Sonic Boom crack, hydraulic landings, crystalline 3-harmonic shards, per-jet turbines, weather beds & cockpit canopy filtering
 */

export interface AmbientState {
  context: 'menu' | 'hangar' | 'playing' | 'paused' | 'gameover' | 'replay';
  speedRatio: number;
  overdrive: boolean;
  sonicZone: boolean;
  combo: number;
  cockpit: boolean;
  weather: string;
  craftId?: string;
}

interface CityMusicProfile {
  bpm: number;
  pentatonic: number[];
  barRoots: number[]; // 4-bar musical progression multipliers relative to bar 0!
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
    barRoots: [1.0, 0.7937, 0.8909, 0.7492], // C minor -> Ab -> Bb -> G (classic synthwave emotional lift!)
    bassSeq: [65.41, 65.41, 130.81, 65.41, 65.41, 130.81, 65.41, 130.81, 65.41, 65.41, 130.81, 65.41, 77.78, 65.41, 98.0, 65.41],
    arpSeq: [261.63, 311.13, 392.0, 523.25, 392.0, 311.13, 415.3, 392.0, 261.63, 311.13, 523.25, 587.33, 523.25, 392.0, 311.13, 293.66],
    leadSeq: [523.25, 0, 0, 622.25, 0, 587.33, 523.25, 0, 415.3, 0, 0, 392.0, 0, 523.25, 587.33, 0],
    padChords: [
      [130.81, 155.56, 196.0, 293.66], // Cm9 lush!
      [103.83, 155.56, 196.0, 246.94], // Abmaj7
      [116.54, 155.56, 174.61, 233.08], // Bb6
      [98.0, 146.83, 196.0, 233.08], // Gm7
    ],
    kickPattern: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
    snarePattern: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
    hatPattern: [0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 1],
    style: 'tokyo',
  },
  india: {
    bpm: 118,
    pentatonic: [261.63, 277.18, 329.63, 349.23, 392.0, 415.3, 523.25, 554.37, 659.25],
    barRoots: [1.0, 1.0, 1.0595, 1.0],
    bassSeq: [65.41, 0, 65.41, 98.0, 65.41, 0, 69.3, 65.41, 65.41, 0, 98.0, 103.83, 98.0, 0, 69.3, 65.41],
    arpSeq: [261.63, 277.18, 329.63, 392.0, 349.23, 329.63, 277.18, 261.63, 329.63, 392.0, 415.3, 523.25, 415.3, 392.0, 349.23, 329.63],
    leadSeq: [523.25, 0, 554.37, 523.25, 0, 415.3, 392.0, 0, 349.23, 0, 329.63, 0, 277.18, 329.63, 392.0, 0],
    padChords: [
      [130.81, 196.0, 261.63, 329.63],
      [130.81, 174.61, 207.65, 261.63],
      [130.81, 164.81, 196.0, 277.18],
      [130.81, 138.59, 196.0, 261.63],
    ],
    kickPattern: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0],
    snarePattern: [0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 1],
    hatPattern: [1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0],
    style: 'india',
  },
  dubai: {
    bpm: 128,
    pentatonic: [261.63, 277.18, 329.63, 349.23, 392.0, 466.16, 523.25, 554.37, 659.25],
    barRoots: [1.0, 1.0595, 1.2599, 1.1225],
    bassSeq: [65.41, 130.81, 65.41, 130.81, 65.41, 130.81, 65.41, 130.81, 65.41, 130.81, 65.41, 130.81, 98.0, 196.0, 69.3, 65.41],
    arpSeq: [261.63, 329.63, 392.0, 466.16, 392.0, 329.63, 277.18, 261.63, 329.63, 392.0, 523.25, 554.37, 523.25, 392.0, 329.63, 277.18],
    leadSeq: [523.25, 0, 554.37, 0, 659.25, 554.37, 0, 523.25, 466.16, 0, 392.0, 0, 329.63, 0, 392.0, 0],
    padChords: [
      [130.81, 164.81, 196.0, 233.08],
      [138.59, 174.61, 207.65, 261.63],
      [116.54, 146.83, 196.0, 261.63],
      [98.0, 130.81, 164.81, 233.08],
    ],
    kickPattern: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0],
    snarePattern: [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0],
    hatPattern: [0, 1, 1, 0, 0, 1, 1, 1, 0, 1, 1, 0, 0, 1, 1, 1],
    style: 'dubai',
  },
  paris: {
    bpm: 112,
    pentatonic: [261.63, 293.66, 329.63, 369.99, 392.0, 440.0, 493.88, 523.25, 659.25],
    barRoots: [1.0, 0.8909, 1.1225, 0.9439],
    bassSeq: [87.31, 0, 87.31, 0, 87.31, 0, 174.61, 0, 87.31, 0, 87.31, 0, 82.41, 0, 73.42, 0],
    arpSeq: [261.63, 329.63, 369.99, 493.88, 440.0, 392.0, 329.63, 293.66, 261.63, 369.99, 440.0, 523.25, 493.88, 392.0, 369.99, 329.63],
    leadSeq: [0, 0, 659.25, 0, 0, 493.88, 0, 440.0, 0, 0, 392.0, 0, 369.99, 0, 493.88, 0],
    padChords: [
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [146.83, 196.0, 246.94, 293.66], // G6
      [164.81, 220.0, 261.63, 329.63], // Am7
      [130.81, 185.0, 246.94, 293.66], // Cmaj7#11 Lydian!
    ],
    kickPattern: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0],
    snarePattern: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hatPattern: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1],
    style: 'paris',
  },
  london: {
    bpm: 126,
    pentatonic: [261.63, 293.66, 311.13, 349.23, 392.0, 440.0, 466.16, 523.25, 622.25],
    barRoots: [1.0, 0.8909, 0.7937, 0.7492],
    bassSeq: [65.41, 0, 0, 77.78, 0, 65.41, 87.31, 0, 98.0, 0, 0, 87.31, 0, 77.78, 73.42, 0],
    arpSeq: [261.63, 311.13, 392.0, 440.0, 392.0, 349.23, 311.13, 293.66, 261.63, 349.23, 392.0, 466.16, 440.0, 392.0, 311.13, 293.66],
    leadSeq: [0, 0, 523.25, 0, 0, 466.16, 0, 440.0, 0, 392.0, 0, 0, 349.23, 0, 311.13, 0],
    padChords: [
      [130.81, 155.56, 196.0, 220.0],
      [116.54, 146.83, 196.0, 233.08],
      [130.81, 174.61, 220.0, 261.63],
      [98.0, 146.83, 174.61, 233.08],
    ],
    kickPattern: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 0, 0],
    snarePattern: [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1],
    hatPattern: [0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 1],
    style: 'london',
  },
  newyork: {
    bpm: 122,
    pentatonic: [261.63, 311.13, 349.23, 392.0, 466.16, 523.25, 622.25, 698.46, 783.99],
    barRoots: [1.0, 0.8909, 0.7937, 0.9439],
    bassSeq: [65.41, 65.41, 0, 65.41, 65.41, 0, 130.81, 65.41, 65.41, 65.41, 0, 65.41, 98.0, 0, 77.78, 65.41],
    arpSeq: [261.63, 311.13, 349.23, 392.0, 466.16, 392.0, 349.23, 311.13, 261.63, 392.0, 466.16, 523.25, 466.16, 392.0, 311.13, 261.63],
    leadSeq: [523.25, 0, 622.25, 0, 698.46, 0, 523.25, 0, 466.16, 0, 392.0, 0, 523.25, 0, 622.25, 0],
    padChords: [
      [130.81, 155.56, 196.0, 233.08],
      [116.54, 155.56, 233.08, 293.66],
      [130.81, 174.61, 207.65, 261.63],
      [98.0, 146.83, 196.0, 261.63],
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
  private musicDuckGain: GainNode | null = null;
  private musicFilter: BiquadFilterNode | null = null;
  private sidechainGain: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private delaySend: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private reverbSend: GainNode | null = null;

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
  private barIndex = 0;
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
    this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.72 * this.sfxVolume, this.ctx.currentTime, 0.04);
    if (this.musicBus) {
      this.musicBus.gain.setTargetAtTime(this.musicEnabled ? 0.68 : 0, this.ctx.currentTime, 0.08);
    }
  }

  /** Synthesizes a lush stereo hall Impulse Response for procedural Convolution Reverb! */
  private buildImpulseResponse(ctx: AudioContext, duration = 1.9, decay = 2.8): AudioBuffer {
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * duration);
    const impulse = ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const channel = impulse.getChannelData(ch);
      let last = 0;
      for (let i = 0; i < length; i++) {
        // One-pole lowpass softens harsh white noise into warm silky concert-hall tail
        const white = Math.random() * 2 - 1;
        last = last * 0.72 + white * 0.28;
        const env = Math.pow(1 - i / length, decay);
        // Subtle 18ms pre-delay bloom for clarity
        const pre = i < rate * 0.018 ? i / (rate * 0.018) : 1;
        channel[i] = last * env * pre;
      }
    }
    return impulse;
  }

  private duckMusic(amount = 0.55, releaseSec = 0.45): void {
    if (!this.ctx || !this.musicDuckGain) return;
    const now = this.ctx.currentTime;
    this.musicDuckGain.gain.cancelScheduledValues(now);
    this.musicDuckGain.gain.setTargetAtTime(amount, now, 0.015);
    this.musicDuckGain.gain.setTargetAtTime(1.0, now + 0.06, releaseSec);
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

    // Broadcast-style gentle glue compressor + limiter
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 20;
    comp.ratio.value = 4.2;
    comp.attack.value = 0.008;
    comp.release.value = 0.14;

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : 0.72 * this.sfxVolume;
    comp.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);

    // Stereo Lush Hall Reverb Bus (lighter 0.9s IR on mobile CPUs, 1.65s on desktop!)
    const isMobile =
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: none) and (pointer: coarse), (max-width: 860px)').matches;
    const convolver = this.ctx.createConvolver();
    convolver.buffer = this.buildImpulseResponse(this.ctx, isMobile ? 0.9 : 1.65, isMobile ? 3.2 : 2.9);
    const reverbReturn = this.ctx.createGain();
    reverbReturn.gain.value = 0.36;
    const reverbTone = this.ctx.createBiquadFilter();
    reverbTone.type = 'lowpass';
    reverbTone.frequency.value = 4200;
    this.reverbSend = this.ctx.createGain();
    this.reverbSend.gain.value = 1.0;
    this.reverbSend.connect(convolver);
    convolver.connect(reverbTone);
    reverbTone.connect(reverbReturn);
    reverbReturn.connect(comp);

    // Tempo-synced Dotted-Eighth Echo Delay Bus (feeds softly into reverb too!)
    this.delayNode = this.ctx.createDelay(0.6);
    this.delayNode.delayTime.value = 0.24;
    const delayFb = this.ctx.createGain();
    delayFb.gain.value = 0.34;
    const delayFilter = this.ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.value = 2600;
    this.delaySend = this.ctx.createGain();
    this.delaySend.gain.value = 0.26;
    this.delaySend.connect(this.delayNode);
    this.delayNode.connect(delayFilter);
    delayFilter.connect(delayFb);
    delayFb.connect(this.delayNode);
    delayFilter.connect(comp);
    delayFilter.connect(this.reverbSend);

    // Music bus -> Sidechain Pump (for pads/bass) -> Filter -> Music Duck -> Music Volume -> Comp
    this.musicFilter = this.ctx.createBiquadFilter();
    this.musicFilter.type = 'lowpass';
    this.musicFilter.frequency.value = 2200;
    this.musicFilter.Q.value = 1.0;

    this.sidechainGain = this.ctx.createGain();
    this.sidechainGain.gain.value = 1.0;
    this.sidechainGain.connect(this.musicFilter);

    this.musicDuckGain = this.ctx.createGain();
    this.musicDuckGain.gain.value = 1.0;

    this.musicBus = this.ctx.createGain();
    this.musicBus.gain.value = this.musicEnabled ? 0.68 : 0;

    this.musicFilter.connect(this.musicDuckGain);
    this.musicDuckGain.connect(this.musicBus);
    this.musicBus.connect(comp);

    // Crisp SFX Bus
    this.sfxBus = this.ctx.createGain();
    this.sfxBus.gain.value = 1.05;
    this.sfxBus.connect(comp);

    // Smooth noise buffer
    const sampleRate = this.ctx.sampleRate;
    const len = Math.floor(sampleRate * 1.4);
    this.noiseBuffer = this.ctx.createBuffer(1, len, sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    // Layered Jet Turbine Engine
    this.engineFilter = this.ctx.createBiquadFilter();
    this.engineFilter.type = 'lowpass';
    this.engineFilter.frequency.value = 240;
    this.engineFilter.Q.value = 1.9;
    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.value = 0;

    this.humOsc = this.ctx.createOscillator();
    this.humOsc.type = 'sawtooth';
    this.humOsc.frequency.value = 66;
    this.humSubOsc = this.ctx.createOscillator();
    this.humSubOsc.type = 'sine';
    this.humSubOsc.frequency.value = 33;
    this.turbineOsc = this.ctx.createOscillator();
    this.turbineOsc.type = 'triangle';
    this.turbineOsc.frequency.value = 270;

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

    // Continuous slipstream wind & weather bed
    this.weatherSrc = this.ctx.createBufferSource();
    this.weatherSrc.buffer = this.noiseBuffer;
    this.weatherSrc.loop = true;
    this.weatherFilter = this.ctx.createBiquadFilter();
    this.weatherFilter.type = 'bandpass';
    this.weatherFilter.frequency.value = 720;
    this.weatherFilter.Q.value = 0.6;
    this.weatherGain = this.ctx.createGain();
    this.weatherGain.gain.value = 0;
    this.weatherSrc.connect(this.weatherFilter);
    this.weatherFilter.connect(this.weatherGain);
    this.weatherGain.connect(comp);
    this.weatherSrc.start(now);

    this.unlocked = true;
  }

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

    // Per-jet acoustic turbine personality
    let baseFreq = 64;
    let turbMul = 4.2;
    if (st.craftId === 'titan') {
      baseFreq = 44;
      turbMul = 2.6;
    } else if (st.craftId === 'zephyr') {
      baseFreq = 82;
      turbMul = 5.4;
    } else if (st.craftId === 'solaris') {
      baseFreq = 72;
      turbMul = 3.5;
    } else if (st.craftId === 'apex') {
      baseFreq = 56;
      turbMul = 4.8;
    }

    const engGain = isPlaying || isReplay ? (st.overdrive || st.sonicZone ? 0.13 : 0.058 + st.speedRatio * 0.04) : 0.0;
    this.engineGain.gain.setTargetAtTime(engGain, now, 0.08);
    const engFreq = baseFreq + st.speedRatio * 56 + comboNorm * 12 + (st.overdrive || st.sonicZone ? 28 : 0);
    this.humOsc.frequency.setTargetAtTime(engFreq, now, 0.07);
    this.humSubOsc.frequency.setTargetAtTime(engFreq * 0.5, now, 0.07);
    this.turbineOsc.frequency.setTargetAtTime(engFreq * turbMul, now, 0.08);
    const cutoff = st.cockpit
      ? 175 + st.speedRatio * 170 + (st.overdrive ? 150 : 0)
      : 280 + st.speedRatio * 340 + comboNorm * 240 + (st.overdrive ? 360 : 0);
    this.engineFilter.frequency.setTargetAtTime(cutoff, now, 0.08);

    // Slipstream wind & dynamic weather beds
    if (this.weatherGain && this.weatherFilter) {
      let wGain = 0;
      let wFreq = 720;
      let wQ = 0.6;
      if (isPlaying || isReplay) {
        if (st.weather === 'storm') {
          wGain = st.cockpit ? 0.06 : 0.11;
          wFreq = st.cockpit ? 880 : 2200;
          wQ = 0.45;
        } else if (st.weather === 'sandstorm') {
          wGain = st.cockpit ? 0.068 : 0.11;
          wFreq = 420;
          wQ = 1.1;
        } else if (st.weather === 'crosswind') {
          wGain = 0.075;
          wFreq = 680 + Math.sin(now * 2.2) * 190;
          wQ = 1.85;
        } else {
          wGain = (st.cockpit ? 0.012 : 0.026) + st.speedRatio * (st.overdrive ? 0.05 : 0.03);
          wFreq = st.cockpit ? 420 : 880 + st.speedRatio * 680;
          wQ = 0.55;
        }
      }
      this.weatherGain.gain.setTargetAtTime(wGain, now, 0.14);
      this.weatherFilter.frequency.setTargetAtTime(wFreq, now, 0.16);
      this.weatherFilter.Q.setTargetAtTime(wQ, now, 0.16);
    }

    const targetMusicGain = !this.musicEnabled
      ? 0
      : isPaused || st.context === 'gameover'
        ? 0.25
        : isMenu
          ? 0.46
          : 0.72;
    this.musicBus.gain.setTargetAtTime(targetMusicGain, now, 0.12);

    const targetMusicCutoff = isPaused
      ? 480
      : st.context === 'gameover'
        ? 540
        : isMenu
          ? 1450
          : st.cockpit
            ? 2800 + (st.overdrive || st.sonicZone ? 1800 : st.speedRatio * 900)
            : 3400 + (st.overdrive || st.sonicZone ? 4000 : st.speedRatio * 2200 + comboNorm * 1100);
    this.musicFilter.frequency.setTargetAtTime(targetMusicCutoff, now, 0.12);

    if (this.muted || !this.musicEnabled) return;

    const energy =
      st.overdrive || st.sonicZone ? 3 : isPlaying && (st.speedRatio > 0.3 || st.combo >= 3) ? 2 : isPlaying || isReplay ? 1 : 0;

    const bpmMul = st.overdrive || st.sonicZone ? 1.07 : 1.0 + st.speedRatio * 0.04;
    const stepSec = 60 / (this.profile.bpm * bpmMul) / 4;

    if (this.delayNode) {
      this.delayNode.delayTime.setTargetAtTime(stepSec * 3, now, 0.15);
    }

    // Lush 4-bar evolving Juno-style detuned pad chords (plays serenely even on Menu/Hangar!)
    this.padTimer -= dt;
    if (this.padTimer <= 0 && !isPaused) {
      this.padTimer = stepSec * 16;
      const chord = this.profile.padChords[this.barIndex % this.profile.padChords.length];
      this.playLushPad(chord, stepSec * 15.5, isMenu ? 0.068 : 0.056 + energy * 0.01);
      this.barIndex++;
    }

    if (isPaused || st.context === 'gameover') return;

    this.stepAccum += dt;
    if (this.stepAccum >= stepSec) {
      this.stepAccum = Math.min(this.stepAccum - stepSec, stepSec);
      const step = this.stepIndex % 16;
      const rootMul = this.profile.barRoots[Math.floor(this.stepIndex / 16) % this.profile.barRoots.length];
      this.stepIndex++;

      if (isMenu) {
        if (step % 4 === 0) {
          this.playPluckArp(this.profile.arpSeq[step] * rootMul, 0.042, stepSec * 3.8, true);
        }
        return;
      }

      // Layer 1+: Punchy sub-click Kick + sidechain duck pump on pads/bass!
      if (this.profile.kickPattern[step]) {
        this.playKick(energy >= 2 ? 0.28 : 0.19);
        if (this.sidechainGain) {
          this.sidechainGain.gain.cancelScheduledValues(now);
          this.sidechainGain.gain.setValueAtTime(0.42, now);
          this.sidechainGain.gain.linearRampToValueAtTime(1.0, now + stepSec * 2.8);
        }
      }

      const bassF = this.profile.bassSeq[step];
      if (bassF > 0) {
        this.playBassNote(bassF * rootMul, stepSec * 0.9, energy >= 2);
      }

      // Layer 1+: Glossy decaying plucked synthwave arp!
      if (step % 2 === 0 || energy >= 2) {
        const arpF = this.profile.arpSeq[step] * rootMul;
        this.playPluckArp(arpF, energy >= 3 ? 0.088 : 0.058, stepSec * 1.45, step % 4 === 0);
      }

      // Layer 2+: Layered gated clap-snare (or India tabla) + swung hi-hats!
      if (energy >= 2 && this.profile.snarePattern[step]) {
        this.playSnare(this.profile.style === 'india');
      }
      if (energy >= 2 && (this.profile.hatPattern[step] || (energy >= 3 && step % 2 === 1))) {
        const accent = step % 4 === 2 ? 0.042 : 0.024;
        this.playHat(energy >= 3 && step % 2 === 1 ? 0.022 : accent, step === 14);
      }

      // Layer 3 (Overdrive / Sonic Zone): Detuned soaring synth lead + stereo shimmer!
      if (energy >= 3) {
        const leadF = this.profile.leadSeq[step];
        if (leadF > 0) this.playLeadNote(leadF * rootMul, stepSec * 2.2);
      }
    }

    if (this.alertCooldown > 0) this.alertCooldown -= dt;
  }

  // --- Studio-Quality Procedural Instruments ---

  /** Detuned dual-oscillator Juno-style warm analog chord pad routed through stereo reverb! */
  private playLushPad(freqs: number[], dur: number, gainPeak: number): void {
    if (!this.ctx || !this.sidechainGain) return;
    const now = this.ctx.currentTime;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(680, now);
    filter.frequency.linearRampToValueAtTime(1450, now + dur * 0.45);
    filter.frequency.linearRampToValueAtTime(720, now + dur);

    const bus = this.ctx.createGain();
    bus.gain.setValueAtTime(0.0001, now);
    bus.gain.linearRampToValueAtTime(gainPeak, now + 0.35);
    bus.gain.setValueAtTime(gainPeak * 0.9, now + Math.max(0.45, dur - 0.55));
    bus.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.4);

    filter.connect(bus);
    bus.connect(this.sidechainGain);
    if (this.reverbSend) bus.connect(this.reverbSend);

    freqs.forEach((f) => {
      if (!this.ctx) return;
      for (const detune of [-7, 7]) {
        const osc = this.ctx.createOscillator();
        osc.type = this.profile.style === 'paris' || this.profile.style === 'tokyo' ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(f, now);
        osc.detune.value = detune;
        osc.connect(filter);
        osc.start(now);
        osc.stop(now + dur + 0.45);
      }
    });
  }

  /** Punchy club Kick with click transient + deep sub body. */
  private playKick(vol: number): void {
    if (!this.ctx || !this.musicFilter) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.055);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.16);
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
    osc.connect(g);
    g.connect(this.musicFilter);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  /** Gated dual-layer modern synthwave snare/clap OR warm pitched tabla slap for India! */
  private playSnare(isTabla: boolean): void {
    if (!this.ctx || !this.musicFilter) return;
    const now = this.ctx.currentTime;
    if (isTabla) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(360, now);
      osc.frequency.exponentialRampToValueAtTime(205, now + 0.09);
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      osc.connect(g);
      g.connect(this.musicFilter);
      if (this.reverbSend) g.connect(this.reverbSend);
      osc.start(now);
      osc.stop(now + 0.14);
      return;
    }
    // Snare body thump
    const body = this.ctx.createOscillator();
    const bg = this.ctx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(195, now);
    body.frequency.exponentialRampToValueAtTime(95, now + 0.08);
    bg.gain.setValueAtTime(0.11, now);
    bg.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    body.connect(bg);
    bg.connect(this.musicFilter);
    body.start(now);
    body.stop(now + 0.11);

    // Gated crisp clap noise bloom into lush reverb
    if (!this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 1950;
    f.Q.value = 0.65;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.1, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    src.connect(f);
    f.connect(g);
    g.connect(this.musicFilter);
    if (this.reverbSend) g.connect(this.reverbSend);
    src.start(now);
    src.stop(now + 0.15);
  }

  private playHat(vol: number, open: boolean): void {
    if (!this.ctx || !this.musicFilter || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 7200;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + (open ? 0.11 : 0.045));
    src.connect(f);
    f.connect(g);
    g.connect(this.musicFilter);
    src.start(now);
    src.stop(now + (open ? 0.12 : 0.05));
  }

  private playBassNote(freq: number, dur: number, punchy: boolean): void {
    if (!this.ctx || !this.sidechainGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = punchy ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    const sub = this.ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq * 0.5, now);

    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(punchy ? 820 : 340, now);
    f.frequency.exponentialRampToValueAtTime(140, now + dur);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(punchy ? 0.14 : 0.1, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(f);
    sub.connect(f);
    f.connect(g);
    g.connect(this.sidechainGain);
    osc.start(now);
    sub.start(now);
    osc.stop(now + dur + 0.02);
    sub.stop(now + dur + 0.02);
  }

  /** Glossy plucked FM-style synthwave arp with decaying resonant lowpass filter! */
  private playPluckArp(freq: number, vol: number, dur: number, sendDelay: boolean): void {
    if (!this.ctx || !this.musicFilter) return;
    const now = this.ctx.currentTime;
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.Q.value = 1.6;
    f.frequency.setValueAtTime(2800, now);
    f.frequency.exponentialRampToValueAtTime(480, now + dur);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    for (const det of [-5, 5]) {
      const osc = this.ctx.createOscillator();
      osc.type = this.profile.style === 'paris' ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.value = det;
      osc.connect(f);
      osc.start(now);
      osc.stop(now + dur + 0.03);
    }

    f.connect(g);
    g.connect(this.musicFilter);
    if (sendDelay && this.delaySend) g.connect(this.delaySend);
    if (this.reverbSend) g.connect(this.reverbSend);
  }

  /** Soaring detuned dual-oscillator Overdrive lead synth. */
  private playLeadNote(freq: number, dur: number): void {
    if (!this.ctx || !this.musicFilter) return;
    const now = this.ctx.currentTime;
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(3400, now);
    f.frequency.exponentialRampToValueAtTime(1100, now + dur);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.085, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    for (const det of [-8, 8]) {
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.value = det;
      osc.connect(f);
      osc.start(now);
      osc.stop(now + dur + 0.04);
    }
    f.connect(g);
    g.connect(this.musicFilter);
    if (this.delaySend) g.connect(this.delaySend);
    if (this.reverbSend) g.connect(this.reverbSend);
  }

  // --- Upgraded Studio UI & Cockpit SFX ---

  public playUiClick(): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1080, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.04);
    g.gain.setValueAtTime(0.075, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.048);
    osc.connect(g);
    g.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.052);
  }

  /** Crisp musical countdown ticks (3, 2, 1) and soaring launch chord on GO (0)! */
  public playCountdownTick(step: 3 | 2 | 1 | 0): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    const now = this.ctx.currentTime;
    if (step === 0) {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        if (!this.ctx || !this.sfxBus) return;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + i * 0.025);
        g.gain.setValueAtTime(0.001, now + i * 0.025);
        g.gain.linearRampToValueAtTime(0.14, now + i * 0.025 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
        osc.connect(g);
        g.connect(this.sfxBus);
        if (this.reverbSend) g.connect(this.reverbSend);
        osc.start(now + i * 0.025);
        osc.stop(now + 0.52);
      });
      return;
    }
    const freq = step === 3 ? 440 : step === 2 ? 523.25 : 659.25;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(g);
    g.connect(this.sfxBus);
    if (this.reverbSend) g.connect(this.reverbSend);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  public playCockpitToggle(entering: boolean): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(entering ? 300 : 640, now);
    osc.frequency.exponentialRampToValueAtTime(entering ? 760 : 260, now + 0.14);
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
      f.frequency.setValueAtTime(entering ? 1600 : 750, now);
      f.frequency.exponentialRampToValueAtTime(entering ? 380 : 2000, now + 0.19);
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.08, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
      src.connect(f);
      f.connect(ng);
      ng.connect(this.sfxBus);
      src.start(now);
      src.stop(now + 0.22);
    }
  }

  /** Clean subtle dual-tone aerospace avionics radar ping! */
  public playCockpitAlert(): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted || this.alertCooldown > 0) return;
    this.alertCooldown = 0.78;
    const now = this.ctx.currentTime;
    [1320, 1760].forEach((f, i) => {
      if (!this.ctx || !this.sfxBus) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.06);
      g.gain.setValueAtTime(0.048, now + i * 0.06);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.068);
      osc.connect(g);
      g.connect(this.sfxBus);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.075);
    });
  }

  public playRouteGate(kind: 'safe' | 'shards' | 'fast'): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    const now = this.ctx.currentTime;
    const notes = kind === 'fast' ? [523.25, 659.25, 1046.5] : kind === 'shards' ? [440, 554.37, 659.25] : [392, 493.88];
    notes.forEach((f, i) => {
      if (!this.ctx || !this.sfxBus) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.04);
      g.gain.setValueAtTime(0.001, now + i * 0.04);
      g.gain.linearRampToValueAtTime(0.11, now + i * 0.04 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.28);
      osc.connect(g);
      g.connect(this.sfxBus);
      if (this.reverbSend) g.connect(this.reverbSend);
      osc.start(now + i * 0.04);
      osc.stop(now + i * 0.04 + 0.3);
    });
  }

  // --- Studio-Crafted Gameplay SFX ---

  public playBiomeShift(): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    const now = this.ctx.currentTime;
    [293.66, 440.0, 587.33, 880.0].forEach((f, i) => {
      if (!this.ctx || !this.sfxBus) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f * 0.94, now + i * 0.06);
      osc.frequency.exponentialRampToValueAtTime(f, now + 0.85);
      gain.gain.setValueAtTime(0.0001, now + i * 0.06);
      gain.gain.linearRampToValueAtTime(0.065, now + i * 0.06 + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.05);
      osc.connect(gain);
      gain.connect(this.sfxBus);
      if (this.reverbSend) gain.connect(this.reverbSend);
      osc.start(now + i * 0.06);
      osc.stop(now + 1.08);
    });
  }

  /** Stereo-panned crisp jet turbine lateral whoosh! */
  public playLaneShift(dir: number): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(dir > 0 ? 580 : 480, now);
    filter.frequency.exponentialRampToValueAtTime(dir > 0 ? 1480 : 1120, now + 0.09);
    filter.Q.value = 1.4;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.13, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    src.connect(filter);
    filter.connect(gain);
    if (typeof this.ctx.createStereoPanner === 'function') {
      const pan = this.ctx.createStereoPanner();
      pan.pan.setValueAtTime(dir * -0.25, now);
      pan.pan.linearRampToValueAtTime(dir * 0.45, now + 0.1);
      gain.connect(pan);
      pan.connect(this.sfxBus);
    } else {
      gain.connect(this.sfxBus);
    }
    src.start(now);
    src.stop(now + 0.13);
  }

  /** Rising jet-lift thruster jump (noise + harmonic sweep). */
  public playJump(): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(590, now + 0.16);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.16, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(g);
    g.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.24);
    if (this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const f = this.ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.setValueAtTime(420, now);
      f.frequency.exponentialRampToValueAtTime(2100, now + 0.16);
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.09, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      src.connect(f);
      f.connect(ng);
      ng.connect(this.sfxBus);
      src.start(now);
      src.stop(now + 0.19);
    }
  }

  /** Grounded hydraulic landing thump + metallic chassis click. */
  public playLand(hard: boolean): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(hard ? 165 : 120, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + (hard ? 0.16 : 0.1));
    gain.gain.setValueAtTime(hard ? 0.26 : 0.13, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (hard ? 0.18 : 0.11));
    osc.connect(gain);
    gain.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  /** Low-pass air-brake duck dive swoosh. */
  public playDuck(): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(380, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.14);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain);
    gain.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.16);
    if (this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const f = this.ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.setValueAtTime(1800, now);
      f.frequency.exponentialRampToValueAtTime(320, now + 0.14);
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.08, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      src.connect(f);
      f.connect(ng);
      ng.connect(this.sfxBus);
      src.start(now);
      src.stop(now + 0.16);
    }
  }

  /** Crystalline 3-harmonic sparkle bell routed into reverb + sky echo! */
  public playShard(comboStep: number): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    const now = this.ctx.currentTime;
    const note = this.profile.pentatonic[comboStep % this.profile.pentatonic.length];
    [2, 3, 4].forEach((mul, i) => {
      if (!this.ctx || !this.sfxBus) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = i === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(note * mul, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(i === 0 ? 0.11 : 0.045, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28 - i * 0.05);
      osc.connect(gain);
      gain.connect(this.sfxBus);
      if (this.reverbSend) gain.connect(this.reverbSend);
      if (i === 0 && this.delaySend) gain.connect(this.delaySend);
      osc.start(now);
      osc.stop(now + 0.3);
    });
  }

  public playBoostPad(): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    const now = this.ctx.currentTime;
    [261.63, 392.0, 523.25, 659.25].forEach((f, i) => {
      if (!this.ctx || !this.sfxBus) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(800, now);
      filter.frequency.exponentialRampToValueAtTime(4200, now + 0.36);
      osc.frequency.setValueAtTime(f, now + i * 0.038);
      osc.frequency.exponentialRampToValueAtTime(f * 1.48, now + 0.44);
      gain.gain.setValueAtTime(0.001, now + i * 0.038);
      gain.gain.linearRampToValueAtTime(0.068, now + i * 0.038 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxBus);
      if (this.reverbSend) gain.connect(this.reverbSend);
      osc.start(now + i * 0.038);
      osc.stop(now + 0.5);
    });
  }

  public playOverdriveStart(): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    this.duckMusic(0.55, 0.45);
    const now = this.ctx.currentTime;
    // Huge cinematic sub-drop + wide chord lift!
    const sub = this.ctx.createOscillator();
    const sg = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(140, now);
    sub.frequency.exponentialRampToValueAtTime(36, now + 0.55);
    sg.gain.setValueAtTime(0.28, now);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
    sub.connect(sg);
    sg.connect(this.sfxBus);
    sub.start(now);
    sub.stop(now + 0.6);

    [261.63, 392.0, 523.25, 659.25].forEach((f, i) => {
      if (!this.ctx || !this.sfxBus) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      const filt = this.ctx.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(600, now);
      filt.frequency.exponentialRampToValueAtTime(3800, now + 0.45);
      osc.frequency.setValueAtTime(f * 0.85, now + i * 0.028);
      osc.frequency.exponentialRampToValueAtTime(f * 1.25, now + 0.56);
      gain.gain.setValueAtTime(0.001, now + i * 0.028);
      gain.gain.linearRampToValueAtTime(0.075, now + i * 0.028 + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
      osc.connect(filt);
      filt.connect(gain);
      gain.connect(this.sfxBus);
      if (this.reverbSend) gain.connect(this.reverbSend);
      if (this.delaySend) gain.connect(this.delaySend);
      osc.start(now + i * 0.028);
      osc.stop(now + 0.76);
    });
  }

  public playPowerUp(): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      if (!this.ctx || !this.sfxBus) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.048);
      gain.gain.setValueAtTime(0.001, now + i * 0.048);
      gain.gain.linearRampToValueAtTime(0.13, now + i * 0.048 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.048 + 0.3);
      osc.connect(gain);
      gain.connect(this.sfxBus);
      if (this.reverbSend) gain.connect(this.reverbSend);
      if (this.delaySend) gain.connect(this.delaySend);
      osc.start(now + i * 0.048);
      osc.stop(now + i * 0.048 + 0.34);
    });
  }

  public playSkyRing(): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    const now = this.ctx.currentTime;
    const p = this.profile.pentatonic;
    [p[0] * 2, p[2] * 2, p[4] * 2, p[6] * 2].forEach((f, i) => {
      if (!this.ctx || !this.sfxBus) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.036);
      gain.gain.setValueAtTime(0.001, now + i * 0.036);
      gain.gain.linearRampToValueAtTime(0.14, now + i * 0.036 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.036 + 0.38);
      osc.connect(gain);
      gain.connect(this.sfxBus);
      if (this.reverbSend) gain.connect(this.reverbSend);
      if (this.delaySend) gain.connect(this.delaySend);
      osc.start(now + i * 0.036);
      osc.stop(now + i * 0.036 + 0.42);
    });
  }

  /** Authentic Mach Sonic Boom crack + earth-shaking sub-bass tail! */
  public playSonicBoom(): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    this.duckMusic(0.5, 0.38);
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 0.42);
    gain.gain.setValueAtTime(0.36, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
    osc.connect(gain);
    gain.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.48);
    if (this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const f = this.ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.setValueAtTime(5200, now);
      f.frequency.exponentialRampToValueAtTime(180, now + 0.44);
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.28, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      src.connect(f);
      f.connect(ng);
      ng.connect(this.sfxBus);
      if (this.reverbSend) ng.connect(this.reverbSend);
      src.start(now);
      src.stop(now + 0.5);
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
    filter.frequency.setValueAtTime(340, now);
    filter.frequency.exponentialRampToValueAtTime(58, now + 1.35);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.32, now + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.45);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxBus);
    if (this.reverbSend) gain.connect(this.reverbSend);
    src.start(now);
    src.stop(now + 1.5);
  }

  public playChainMilestone(step: number): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    const now = this.ctx.currentTime;
    const root = Math.min(2.0, 1 + step * 0.14);
    const p = this.profile.pentatonic;
    [p[1] * root, p[3] * root, p[5] * root, p[7] * root].forEach((f, i) => {
      if (!this.ctx || !this.sfxBus) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.04);
      gain.gain.setValueAtTime(0.001, now + i * 0.04);
      gain.gain.linearRampToValueAtTime(0.14, now + i * 0.04 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.34);
      osc.connect(gain);
      gain.connect(this.sfxBus);
      if (this.reverbSend) gain.connect(this.reverbSend);
      if (this.delaySend) gain.connect(this.delaySend);
      osc.start(now + i * 0.04);
      osc.stop(now + i * 0.04 + 0.38);
    });
  }

  public playEject(): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    this.duckMusic(0.35, 0.7);
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(720, now + 0.18);
    osc.frequency.exponentialRampToValueAtTime(72, now + 0.56);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2600, now);
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxBus);
    if (this.reverbSend) gain.connect(this.reverbSend);
    osc.start(now);
    osc.stop(now + 0.6);
  }

  public playPerfectTier(): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    const now = this.ctx.currentTime;
    const p = this.profile.pentatonic;
    [p[0] * 2, p[2] * 2, p[4] * 2, p[0] * 4].forEach((f, i) => {
      if (!this.ctx || !this.sfxBus) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.035);
      gain.gain.setValueAtTime(0.001, now + i * 0.035);
      gain.gain.linearRampToValueAtTime(0.1, now + i * 0.035 + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.035 + 0.56);
      osc.connect(gain);
      gain.connect(this.sfxBus);
      if (this.reverbSend) gain.connect(this.reverbSend);
      if (this.delaySend) gain.connect(this.delaySend);
      osc.start(now + i * 0.035);
      osc.stop(now + i * 0.035 + 0.6);
    });
  }

  /** Thrilling Doppler stereo jet fly-by WHOOSH + crystalline sting on Close Call! */
  public playNearMiss(): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.exponentialRampToValueAtTime(1560, now + 0.09);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(this.sfxBus);
    if (this.reverbSend) gain.connect(this.reverbSend);
    osc.start(now);
    osc.stop(now + 0.2);

    if (this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const f = this.ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.setValueAtTime(2400, now);
      f.frequency.exponentialRampToValueAtTime(380, now + 0.22);
      f.Q.value = 1.8;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.001, now);
      ng.gain.linearRampToValueAtTime(0.2, now + 0.04);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      src.connect(f);
      f.connect(ng);
      if (typeof this.ctx.createStereoPanner === 'function') {
        const pan = this.ctx.createStereoPanner();
        pan.pan.setValueAtTime(-0.65, now);
        pan.pan.linearRampToValueAtTime(0.65, now + 0.22);
        ng.connect(pan);
        pan.connect(this.sfxBus);
      } else {
        ng.connect(this.sfxBus);
      }
      src.start(now);
      src.stop(now + 0.26);
    }
  }

  public playSmash(): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const og = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.2);
    og.gain.setValueAtTime(0.36, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(og);
    og.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.24);

    if (this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1550;
      filter.Q.value = 0.7;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.28, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      src.connect(filter);
      filter.connect(ng);
      ng.connect(this.sfxBus);
      if (this.reverbSend) ng.connect(this.reverbSend);
      src.start(now);
      src.stop(now + 0.21);
    }
  }

  public playShieldBreak(): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    this.duckMusic(0.5, 0.4);
    const now = this.ctx.currentTime;
    [1046.5, 1567.98, 2093.0].forEach((f, i) => {
      if (!this.ctx || !this.sfxBus) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.02);
      osc.frequency.exponentialRampToValueAtTime(f * 0.32, now + 0.42);
      gain.gain.setValueAtTime(0.14, now + i * 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
      osc.connect(gain);
      gain.connect(this.sfxBus);
      if (this.reverbSend) gain.connect(this.reverbSend);
      osc.start(now + i * 0.02);
      osc.stop(now + 0.46);
    });
  }

  public playCrash(): void {
    if (!this.unlocked || !this.ctx || !this.sfxBus || this.muted) return;
    this.duckMusic(0.22, 0.9);
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const og = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(170, now);
    osc.frequency.exponentialRampToValueAtTime(24, now + 0.72);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1100, now);
    filter.frequency.exponentialRampToValueAtTime(95, now + 0.68);
    og.gain.setValueAtTime(0.36, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
    osc.connect(filter);
    filter.connect(og);
    og.connect(this.sfxBus);
    if (this.reverbSend) og.connect(this.reverbSend);
    osc.start(now);
    osc.stop(now + 0.78);

    if (this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.32, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
      src.connect(ng);
      ng.connect(this.sfxBus);
      if (this.reverbSend) ng.connect(this.reverbSend);
      src.start(now);
      src.stop(now + 0.48);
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
