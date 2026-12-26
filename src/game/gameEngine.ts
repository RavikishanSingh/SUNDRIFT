import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { SoundEngine } from './audio';
import { ACHIEVEMENTS, FLIGHT_CONTRACTS, getDailyChallenge } from './achievements';
import { BIOMES, CITY_BIOMES, cloneBiome, copyBiome, sampleBiomePalette } from './biomes';
import { ParticlePool } from './particles';
import { IncomingChallenge } from './shareCard';
import {
  createNextChallenge,
  getCraftDef,
  getLiveryDef,
  getModeDef,
  getTrailDef,
  GhostSample,
  loadGhostPath,
  persistSave,
  saveGhostPath,
} from './storage';
import { createGameTextures, GameTextures } from './textures';
import {
  AppPage,
  CameraViewMode,
  computeMedal,
  CONFIG,
  CraftId,
  GameMode,
  GraphicsQuality,
  HazardAlertKind,
  HudSnapshot,
  LiveryId,
  MedalTier,
  PlayerSave,
  ReplayCameraMode,
  ToastEvent,
  ToastKind,
  TrackModeId,
  TrailId,
  TutorialStep,
  UPGRADE_COSTS,
  WeatherEventId,
  WorldPopupEvent,
} from './types';
import { CityMaterials, createCityMaterials } from './world/cityProps';
import { GliderEffects } from './world/contrails';
import { worldCurveUniforms } from './world/curveShader';
import { SkyIBLBuilder } from './world/envLighting';
import {
  buildGhostShip,
  buildHangarPad,
  buildPlayerGlider,
  createSharedMaterials,
  PlayerGliderRig,
  SharedMaterials,
} from './world/props';
import { buildBossDrone, BossDroneRig } from './world/bossDrone';
import { buildCockpitRig, CockpitRig } from './world/cockpit';
import { SkyAndWater } from './world/skyAndWater';
import { TrackManager } from './world/trackManager';

interface ReplayFrame {
  t: number;
  x: number;
  y: number;
  z: number;
  bank: number;
  pitch: number;
  duck: boolean;
  speedKmh: number;
  overdrive: boolean;
  shield: boolean;
  score: number;
}

export interface EngineCallbacks {
  onHudUpdate: (snap: HudSnapshot) => void;
  onToast: (toast: ToastEvent) => void;
  onWorldPopup?: (popup: WorldPopupEvent) => void;
  onSaveChanged: (save: PlayerSave) => void;
  onRunStarted?: () => void;
}

export class GameEngine {
  private readonly canvas: HTMLCanvasElement;
  private readonly callbacks: EngineCallbacks;
  public readonly audio: SoundEngine;
  public save: PlayerSave;

  private readonly renderer: THREE.WebGLRenderer;
  private readonly composer: EffectComposer;
  private readonly bloomPass: UnrealBloomPass;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly fog: THREE.FogExp2;
  private readonly pmrem: THREE.PMREMGenerator;
  private readonly skyIBL = new SkyIBLBuilder();
  private composerTarget: THREE.WebGLRenderTarget | null = null;

  private readonly sunLight: THREE.DirectionalLight;
  private readonly hemiLight: THREE.HemisphereLight;
  private readonly rimLight: THREE.DirectionalLight;

  private readonly textures: GameTextures;
  private readonly mats: SharedMaterials;
  private readonly cityMats: CityMaterials;
  private readonly skyAndWater: SkyAndWater;
  private readonly track: TrackManager;
  private readonly glider: PlayerGliderRig;
  private readonly cockpit: CockpitRig;
  private readonly bossRig: BossDroneRig;
  private readonly ghostRig: ReturnType<typeof buildGhostShip>;
  private readonly effects: GliderEffects;
  private readonly hangarPad: ReturnType<typeof buildHangarPad>;
  private readonly particles: ParticlePool;

  private ghostPlayback: GhostSample[] = [];
  private ghostRecord: GhostSample[] = [];
  private ghostCursor = 0;
  private nextGhostDist = 12;
  private sonicBoomPlayed = false;
  private incomingChallenge: IncomingChallenge | null = null;
  private prismHue = 0;
  private readonly tmpTrailColor = new THREE.Color();
  private readonly todTargetTop = new THREE.Color();
  private readonly todTargetMid = new THREE.Color();
  private readonly todTargetHor = new THREE.Color();
  private readonly todTargetFog = new THREE.Color();
  private readonly todTargetSun = new THREE.Color();
  private readonly todTargetHemi = new THREE.Color();

  private readonly currentBiome = cloneBiome(BIOMES[0]);
  private lastBiomeName = BIOMES[0].name;
  private lastBiomeProgress01 = 0;
  private nextBiomeName = BIOMES[1].name;

  private rafId = 0;
  private lastTime = 0;
  private elapsed = 0;
  private hudAccum = 0;
  private trailAccum = 0;
  private sparkAccum = 0;
  private nextToastId = 1;
  private nextPopupId = 1;

  // Navigation & Game state
  private page: AppPage = 'home';
  private previewCraft: CraftId = 'valkyrie';
  private mode: GameMode = 'menu';
  private score = 0;
  private isNewBest = false;
  private lastMedal: MedalTier = 'none';
  private distance = 0;
  private shards = 0;
  private combo = 1;
  private comboTimer = 0;
  private maxCombo = 1;
  private nearMisses = 0;
  private smashed = 0;

  // Player kinematics
  private lane = 1;
  private playerX = 0;
  private playerY: number = CONFIG.HOVER_HEIGHT;
  private playerZ = 0;
  private velY = 0;
  private groundY = 0;
  private isGrounded = true;
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private laneBufferDir: -1 | 0 | 1 = 0;
  private laneBufferTimer = 0;
  private duckTimer = 0;
  private duckCooldown = 0;
  private boostCooldown = 0;
  private gameOverLockTimer = 0;
  private lastNearMissZ = 9999;
  private currentSpeed: number = CONFIG.BASE_SPEED;
  private padBoostTimer = 0;
  private latVelSmooth = 0;
  private perfMomentum = 0; // 0..1 dynamic skill-based speed factor

  // Interactive First-Time Tutorial state
  private tutorialActive = false;
  private tutorialStep: TutorialStep = 'none';
  private tutorialSteerDone = false;
  private tutorialJumpDone = false;
  private tutorialDuckDone = false;
  private tutorialBoostDone = false;

  // Power-ups & Boost
  private boostEnergy = 0.25;
  private overdriveTimer = 0;
  private shieldTimer = 0;
  private magnetTimer = 0;
  private invulnTimer = 0;
  private autoShieldCooldown = 0;

  // Juice, Launch Swoop & Camera
  private camShake = 0;
  private camRoll = 0;
  private launchSwoopTimer = 0;
  private camPos = new THREE.Vector3(0, 5.2, 11.5);
  private camLook = new THREE.Vector3(0, 3.2, -18);
  private hitstopTimer = 0;
  private flashAlpha = 0;
  private flashColor = '#ffffff';
  private crashSpin = 0;

  // Phase 1: First-Person Cockpit, Dynamic Weather Events & Cinematic Replay
  private viewMode: CameraViewMode = 'chase';
  private hazardAlert: HazardAlertKind = 'none';
  private weatherEvent: WeatherEventId = 'clear';
  private weatherDir: -1 | 0 | 1 = 0;
  private weatherTimer = 0;
  private nextWeatherCooldown = 16;
  private weatherCycleIdx = 0;
  private lightningCooldown = 2.8;
  private readonly weatherMistColor = new THREE.Color();
  private replayFrames: ReplayFrame[] = [];
  private replaySampleAccum = 0;
  private replayRunTime = 0;
  private replayElapsed = 0;
  private replayCamera: ReplayCameraMode = 'chase';
  private replaySlowMo = false;
  private replayHighlightTime: number | null = null;
  private replaySpeedKmh = 0;
  private replayScore = 0;

  // Phase 2: Signature Mechanics (Energy Chain, Sonic Zones, Perfect Flight, Emergency Eject, Contracts)
  private energyChain = 0;
  private energyChainTimer = 0;
  private maxEnergyChain = 0;
  private sonicZoneActive = false;
  private sonicZonesCleared = 0;
  private perfectStreak = 0;
  private perfectTier = 0;
  private maxPerfectTier = 0;
  private ejectReady = true;
  private ejectUsed = false;
  private shieldHitsThisRun = 0;
  private ringsPassedThisRun = 0;
  private contractsClearedThisRun = 0;

  // Phase 3: Curved Skyway Aero Drift + Rival Boss Drone Encounters (100% Zero-DB!)
  private driftActive = false;
  private driftDir: -1 | 0 | 1 = 0;
  private driftCharge = 0;
  private driftTimer = 0;
  private nextDriftDist = 260;
  private curveBendSmooth = 0;

  private bossActive = false;
  private bossWave = 0;
  private bossPhase: 'enter' | 'telegraph' | 'fire' | 'recover' = 'enter';
  private bossPhaseTimer = 0;
  private bossPhaseDuration = 1.35;
  private bossTargetLane = 1;
  private nextBossScore = 150000;

  // Launch countdown (3..2..1..GO!) & mobile popup throttle
  private countdownTimer = 0;
  private lastCountdownStep = 4;
  private countdownText = '';
  private lastPopupAt = 0;

  // Interactive 360° 2-axis Hangar orbit controls (front-3/4 HERO facing camera!)
  private hangarYaw = 2.42;
  private hangarYawTarget: number | null = null;
  private hangarInterior = false;
  private hangarLookYaw = 0;
  private hangarLookPitch = 0;
  private hangarYawVel = 0;
  private hangarPitch = 0.24;
  private hangarPitchTarget = 0.24;
  private hangarZoom = 8.4;
  private hangarZoomTarget = 8.4;
  private hangarDragging = false;
  private hangarLastX = 0;
  private hangarLastY = 0;
  private hangarIdleTimer = 2.0;
  private lastEngineTint: 'cruise' | 'boost' | 'overdrive' = 'cruise';

  private autopilotCooldown = 0;

  private readonly tmpVec = new THREE.Vector3();
  private readonly tmpVel = new THREE.Vector3();
  private readonly tmpLook = new THREE.Vector3();
  private readonly tmpTargetPos = new THREE.Vector3();
  private readonly tmpLeftTip = new THREE.Vector3();
  private readonly tmpRightTip = new THREE.Vector3();
  private readonly tmpProj = new THREE.Vector3();

  // Cached viewport metrics & adaptive FPS governor (avoids layout reads inside 60fps loop)
  private vpW = Math.max(1, window.innerWidth);
  private vpH = Math.max(1, window.innerHeight);
  private isTouchUI = window.matchMedia('(hover: none) and (pointer: coarse), (max-width: 860px)').matches;
  private emaFrameMs = 16.6;
  private lowFpsTimer = 0;
  private autoPerfFallback = false;

  constructor(
    canvas: HTMLCanvasElement,
    audio: SoundEngine,
    save: PlayerSave,
    callbacks: EngineCallbacks,
  ) {
    this.canvas = canvas;
    this.audio = audio;
    this.save = save;
    this.callbacks = callbacks;

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    const initDpr = Math.min(window.devicePixelRatio || 1, this.isTouchUI ? 1.0 : 1.5);
    this.renderer.setPixelRatio(initDpr);
    this.renderer.setSize(this.vpW, this.vpH, false);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.fog = new THREE.FogExp2(this.currentBiome.fogColor.getHex(), this.currentBiome.fogDensity);
    this.scene.fog = this.fog;

    // Dynamic procedural sky-dome IBL reflecting the active city, sun, TOD & Hangar softboxes
    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = this.skyIBL.sync(
      this.pmrem,
      this.currentBiome,
      new THREE.Vector3(0.35, 0.34, -0.87).normalize(),
      false,
    );
    this.scene.environmentIntensity = 0.58;

    this.camera = new THREE.PerspectiveCamera(60, this.vpW / this.vpH, 0.08, 760);
    this.scene.add(this.camera);

    // WebGL2 MSAA render target on desktop only; mobile uses fast direct hardware rendering!
    if (this.renderer.capabilities.isWebGL2) {
      const maxSamples = this.renderer.capabilities.maxSamples || 0;
      const samples = this.isTouchUI ? 0 : Math.min(maxSamples, 4);
      this.composerTarget = new THREE.WebGLRenderTarget(
        Math.max(1, Math.floor(this.vpW * initDpr)),
        Math.max(1, Math.floor(this.vpH * initDpr)),
        {
          type: THREE.HalfFloatType,
          samples,
        },
      );
      this.composer = new EffectComposer(this.renderer, this.composerTarget);
    } else {
      this.composer = new EffectComposer(this.renderer);
    }
    this.composer.setPixelRatio(initDpr);
    this.composer.setSize(this.vpW, this.vpH);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(Math.max(1, Math.floor(this.vpW / 2)), Math.max(1, Math.floor(this.vpH / 2))),
      0.24,
      0.42,
      0.88,
    );
    this.composer.addPass(this.bloomPass);
    const filmGradePass = new ShaderPass({
      uniforms: {
        tDiffuse: { value: null },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D tDiffuse;
        varying vec2 vUv;
        void main() {
          vec4 tex = texture2D(tDiffuse, vUv);
          vec3 col = max(tex.rgb, vec3(0.0));

          // Gentle filmic S-curve contrast lift (rich depth, crisp sunlit midtones)
          col = pow(col, vec3(1.06));

          // Subtle warm highlight / cool cobalt shadow split-tone
          float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
          vec3 cool = vec3(0.97, 0.99, 1.04);
          vec3 warm = vec3(1.035, 1.01, 0.965);
          col *= mix(cool, warm, smoothstep(0.18, 0.85, lum));

          // Subtle vibrance boost lifting muted tones without clipping neon
          float mx = max(col.r, max(col.g, col.b));
          float mn = min(col.r, min(col.g, col.b));
          float sat = mx - mn;
          col = mix(vec3(lum), col, 1.0 + (1.0 - clamp(sat, 0.0, 1.0)) * 0.14);

          // Whisper-soft optical edge vignette
          vec2 d = vUv - 0.5;
          float vig = 1.0 - smoothstep(0.46, 0.96, length(d)) * 0.15;
          col *= vig;

          // Sub-pixel anti-banding dither for silky smooth sky gradients
          float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
          col += n * 0.0022;

          gl_FragColor = vec4(col, tex.a);
        }
      `,
    });
    this.composer.addPass(filmGradePass);
    this.composer.addPass(new OutputPass());

    // Three-point stylized daylight lighting rig
    this.hemiLight = new THREE.HemisphereLight(
      this.currentBiome.hemiSky,
      this.currentBiome.hemiGround,
      1.26,
    );
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(this.currentBiome.sunColor, this.currentBiome.sunIntensity);
    this.sunLight.castShadow = true;
    // Tight 1024px frustum yields crisp gameplay shadows at 1/4th the GPU cost of 2048px wide
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 175;
    const d = 28;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.04;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.rimLight = new THREE.DirectionalLight(this.currentBiome.rimColor, 1.12);
    this.rimLight.position.set(-24, 22, 34);
    this.scene.add(this.rimLight);

    // World modules
    this.textures = createGameTextures();
    this.mats = createSharedMaterials(this.textures);
    this.cityMats = createCityMaterials(this.textures);
    this.skyAndWater = new SkyAndWater(this.currentBiome);
    this.skyAndWater.setGodRaysEnabled(save.settings.graphics === 'ultra');
    this.skyAndWater.setWeatherEnabled(save.settings.weatherEnabled);
    this.scene.add(this.skyAndWater.group);

    this.track = new TrackManager(this.mats, this.cityMats);
    this.scene.add(this.track.group);

    this.previewCraft = save.selectedCraft;
    this.glider = buildPlayerGlider(
      save.selectedCraft,
      getLiveryDef(save.selectedLivery),
      this.mats,
    );
    this.scene.add(this.glider.root);
    this.scene.add(this.glider.shadowBlob);

    this.cockpit = buildCockpitRig(save.selectedCraft, getLiveryDef(save.selectedLivery));
    this.camera.add(this.cockpit.group);

    this.bossRig = buildBossDrone();
    this.scene.add(this.bossRig.group);
    this.scene.add(this.bossRig.beamGroup);

    this.ghostRig = buildGhostShip();
    this.scene.add(this.ghostRig.mesh);

    this.audio.setCityScale(getModeDef(save.selectedMode).theme);

    this.effects = new GliderEffects();
    this.scene.add(this.effects.group);

    this.hangarPad = buildHangarPad(this.textures.hangarDeck);
    this.hangarPad.group.visible = false;
    this.scene.add(this.hangarPad.group);

    this.particles = new ParticlePool();
    this.scene.add(this.particles.group);

    this.bindHangarOrbitControls();
    this.enterMenu('home');

    window.addEventListener('resize', this.handleResize);
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  private bindHangarOrbitControls(): void {
    this.canvas.addEventListener('pointerdown', this.onCanvasPointerDown);
    window.addEventListener('pointermove', this.onCanvasPointerMove);
    window.addEventListener('pointerup', this.onCanvasPointerUp);
    this.canvas.addEventListener('wheel', this.onCanvasWheel, { passive: true });
  }

  private readonly onCanvasPointerDown = (e: PointerEvent): void => {
    if (this.mode !== 'menu' || this.page !== 'hangar') return;
    this.hangarDragging = true;
    this.hangarLastX = e.clientX;
    this.hangarLastY = e.clientY;
    this.hangarYawVel = 0;
    this.hangarYawTarget = null;
    this.hangarIdleTimer = 0;
  };

  private readonly onCanvasPointerMove = (e: PointerEvent): void => {
    if (!this.hangarDragging || this.mode !== 'menu' || this.page !== 'hangar') return;
    const dx = e.clientX - this.hangarLastX;
    const dy = e.clientY - this.hangarLastY;
    this.hangarLastX = e.clientX;
    this.hangarLastY = e.clientY;
    if (this.hangarInterior) {
      this.hangarLookYaw = THREE.MathUtils.clamp(this.hangarLookYaw + dx * 0.004, -0.36, 0.36);
      this.hangarLookPitch = THREE.MathUtils.clamp(this.hangarLookPitch - dy * 0.003, -0.18, 0.22);
    } else {
      this.hangarYaw -= dx * 0.011;
      this.hangarYawVel = -dx * 0.011 * 18;
      this.hangarPitchTarget = THREE.MathUtils.clamp(this.hangarPitchTarget + dy * 0.006, 0.02, 1.05);
    }
    this.hangarIdleTimer = 0;
  };

  private readonly onCanvasPointerUp = (): void => {
    this.hangarDragging = false;
  };

  private readonly onCanvasWheel = (e: WheelEvent): void => {
    if (this.mode !== 'menu' || this.page !== 'hangar') return;
    this.hangarZoomTarget = THREE.MathUtils.clamp(this.hangarZoomTarget + e.deltaY * 0.005, 4.8, 12.2);
    this.hangarIdleTimer = 0;
  };

  public setHangarCameraPreset(preset: 'hero' | 'cockpit' | 'top' | 'rear'): void {
    this.hangarYawVel = 0;
    this.hangarIdleTimer = 0;
    if (preset === 'cockpit') {
      this.hangarInterior = true;
      this.hangarLookYaw = 0;
      this.hangarLookPitch = 0;
      return;
    }
    this.hangarInterior = false;
    if (preset === 'hero') {
      this.hangarYawTarget = 2.42;
      this.hangarPitchTarget = 0.24;
      this.hangarZoomTarget = 8.4;
    } else if (preset === 'top') {
      this.hangarYawTarget = Math.PI;
      this.hangarPitchTarget = 1.05;
      this.hangarZoomTarget = 9.4;
    } else {
      this.hangarYawTarget = 0.44;
      this.hangarPitchTarget = 0.18;
      this.hangarZoomTarget = 7.2;
    }
  }

  private readonly handleResize = (): void => {
    this.vpW = Math.max(1, window.innerWidth);
    this.vpH = Math.max(1, window.innerHeight);
    this.isTouchUI = window.matchMedia('(hover: none) and (pointer: coarse), (max-width: 860px)').matches;
    const dpr = this.autoPerfFallback ? 1.0 : Math.min(window.devicePixelRatio || 1, 1.5);
    this.camera.aspect = this.vpW / this.vpH;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(this.vpW, this.vpH, false);
    this.composer.setPixelRatio(dpr);
    this.composer.setSize(this.vpW, this.vpH);
    this.bloomPass.setSize(Math.max(1, Math.floor(this.vpW / 2)), Math.max(1, Math.floor(this.vpH / 2)));
  };

  // --- Pre-game navigation & customization ---

  public getCanvas(): HTMLCanvasElement {
    return this.canvas;
  }

  public getPreviewCraft(): CraftId {
    return this.previewCraft;
  }

  public setPage(page: AppPage): void {
    const leavingHangar = this.page === 'hangar' && page !== 'hangar';
    this.page = page;
    if (this.mode !== 'menu') {
      this.enterMenu(page);
      return;
    }
    const isHangar = page === 'hangar';
    this.hangarInterior = false;
    // Never let track obstacles/shards/crates intrude into the BAY-01 Hangar showcase!
    this.track.setObstaclesVisible(!isHangar);
    if (isHangar) {
      this.lane = 1;
      this.playerX = 0;
      this.currentSpeed = 0;
      this.previewCraft = this.save.selectedCraft;
      this.glider.setCraftAndLivery(this.previewCraft, getLiveryDef(this.save.selectedLivery));
    } else if (leavingHangar) {
      this.previewCraft = this.save.selectedCraft;
      this.glider.setCraftAndLivery(this.save.selectedCraft, getLiveryDef(this.save.selectedLivery));
    }
    this.callbacks.onSaveChanged(this.save);
    this.emitHud();
  }

  /** Clicking any craft in HANGAR ALWAYS previews it live in 3D, even if still locked! */
  public selectOrBuyCraft(craftId: CraftId): boolean {
    this.previewCraft = craftId;
    this.glider.setCraftAndLivery(craftId, getLiveryDef(this.save.selectedLivery));
    this.cockpit.setCraftAndLivery(craftId, getLiveryDef(this.save.selectedLivery));
    this.effects.spawnShockwave(this.glider.root.position, '#3cf2ff', 5.2, 0.46);

    const unlocked = this.save.unlockedCrafts.includes(craftId);
    if (unlocked) {
      this.save.selectedCraft = craftId;
      persistSave(this.save);
    }
    this.callbacks.onSaveChanged(this.save);
    return unlocked;
  }

  public unlockPreviewCraft(): boolean {
    const craftId = this.previewCraft;
    if (this.save.unlockedCrafts.includes(craftId)) return true;
    const def = getCraftDef(craftId);
    if (this.save.shardBank < def.cost) return false;
    this.save.shardBank -= def.cost;
    this.save.unlockedCrafts = [...this.save.unlockedCrafts, craftId];
    this.save.selectedCraft = craftId;
    this.audio.unlock();
    this.audio.playPowerUp();
    this.pushToast(`${def.name}`, 'UNLOCKED & EQUIPPED!', 'powerup');
    this.effects.spawnShockwave(this.glider.root.position, '#ffbe3b', 6.0, 0.55);
    persistSave(this.save);
    this.callbacks.onSaveChanged(this.save);
    return true;
  }

  public selectLivery(liveryId: LiveryId): void {
    this.save.selectedLivery = liveryId;
    const liv = getLiveryDef(liveryId);
    this.glider.setCraftAndLivery(this.previewCraft, liv);
    this.cockpit.setCraftAndLivery(this.previewCraft, liv);
    this.effects.spawnShockwave(this.glider.root.position, liv.accent, 4.8, 0.42);
    persistSave(this.save);
    this.callbacks.onSaveChanged(this.save);
  }

  public selectOrUnlockTrail(trailId: TrailId): boolean {
    const def = getTrailDef(trailId);
    if (this.save.unlockedTrails.includes(trailId)) {
      this.save.selectedTrail = trailId;
      this.effects.spawnShockwave(this.glider.root.position, def.color, 4.6, 0.4);
      persistSave(this.save);
      this.callbacks.onSaveChanged(this.save);
      return true;
    }
    if (this.save.shardBank < def.cost) {
      this.pushToast(`NEED ${def.cost - this.save.shardBank} MORE SHARDS`, def.name.toUpperCase(), 'smash');
      return false;
    }
    this.save.shardBank -= def.cost;
    this.save.unlockedTrails = [...this.save.unlockedTrails, trailId];
    this.save.selectedTrail = trailId;
    this.audio.unlock();
    this.audio.playPowerUp();
    this.pushToast(`${def.name.toUpperCase()}`, 'TRAIL UNLOCKED!', 'powerup');
    this.effects.spawnShockwave(this.glider.root.position, def.color, 5.4, 0.5);
    persistSave(this.save);
    this.callbacks.onSaveChanged(this.save);
    return true;
  }

  public setCallsign(name: string): void {
    const cleaned = name.trim().toUpperCase().replace(/[^A-Z0-9 _-]/g, '').slice(0, 12);
    this.save.callsign = cleaned || 'PILOT';
    persistSave(this.save);
    this.callbacks.onSaveChanged(this.save);
  }

  public setIncomingChallenge(challenge: IncomingChallenge | null): void {
    this.incomingChallenge = challenge;
    if (challenge && this.save.selectedMode !== challenge.track) {
      this.selectTrackMode(challenge.track);
    }
  }

  public selectTrackMode(modeId: TrackModeId): void {
    this.save.selectedMode = modeId;
    persistSave(this.save);
    const modeDef = getModeDef(modeId);
    this.audio.setCityScale(modeDef.theme);
    if (modeDef.theme !== 'nature') {
      copyBiome(CITY_BIOMES[modeDef.theme], this.currentBiome);
    } else {
      sampleBiomePalette(modeDef.startBiomeProgress, this.currentBiome);
    }
    this.applyBiomeMaterials();
    if (this.mode === 'menu') {
      this.playerZ = 0;
      this.playerX = 0;
      this.lane = 1;
      this.distance = 0;
      this.effects.reset(0, this.playerY, 0);
    }
    this.track.reset(this.mode === 'menu', false, modeDef.theme);
    this.track.setObstaclesVisible(!(this.mode === 'menu' && this.page === 'hangar'));
    this.callbacks.onSaveChanged(this.save);
    this.emitHud();
  }

  public buyUpgrade(key: 'shield' | 'magnet' | 'boost'): boolean {
    const lvl = this.save.upgrades[key];
    if (lvl >= UPGRADE_COSTS.length) return false;
    const cost = UPGRADE_COSTS[lvl];
    if (this.save.shardBank < cost) return false;
    this.save.shardBank -= cost;
    this.save.upgrades[key] = lvl + 1;
    this.audio.unlock();
    this.audio.playPowerUp();
    this.effects.spawnShockwave(this.glider.root.position, '#ffbe3b', 5.2, 0.46);
    persistSave(this.save);
    this.callbacks.onSaveChanged(this.save);
    return true;
  }

  public updateSettings(patch: Partial<PlayerSave['settings']>): void {
    this.save.settings = { ...this.save.settings, ...patch };
    this.audio.setSettings(
      this.save.settings.muted,
      this.save.settings.musicEnabled,
      this.save.settings.sfxVolume,
    );
    if (patch.graphics !== undefined) {
      this.applyGraphicsQuality(patch.graphics);
    }
    if (patch.weatherEnabled !== undefined) {
      this.skyAndWater.setWeatherEnabled(patch.weatherEnabled);
    }
    persistSave(this.save);
    this.callbacks.onSaveChanged(this.save);
    this.emitHud();
  }

  public resetProgress(freshSave: PlayerSave): void {
    this.save = freshSave;
    this.previewCraft = this.save.selectedCraft;
    this.glider.setCraftAndLivery(this.save.selectedCraft, getLiveryDef(this.save.selectedLivery));
    this.cockpit.setCraftAndLivery(this.save.selectedCraft, getLiveryDef(this.save.selectedLivery));
    this.audio.setCityScale(getModeDef(this.save.selectedMode).theme);
    this.audio.setSettings(
      this.save.settings.muted,
      this.save.settings.musicEnabled,
      this.save.settings.sfxVolume,
    );
    this.skyAndWater.setWeatherEnabled(this.save.settings.weatherEnabled);
    this.applyGraphicsQuality(this.save.settings.graphics);
    persistSave(this.save);
    this.callbacks.onSaveChanged(this.save);
    this.emitHud();
  }

  private applyGraphicsQuality(q: GraphicsQuality): void {
    this.autoPerfFallback = false;
    this.lowFpsTimer = 0;
    const size = this.isTouchUI
      ? q === 'balanced'
        ? 512
        : 1024
      : q === 'ultra'
        ? 1536
        : q === 'balanced'
          ? 512
          : 1024;
    if (this.sunLight.shadow.mapSize.x !== size) {
      this.sunLight.shadow.mapSize.set(size, size);
      this.sunLight.shadow.map?.dispose();
      this.sunLight.shadow.map = null;
    }
    this.bloomPass.enabled = !this.isTouchUI && q !== 'balanced';
    this.skyAndWater.setGodRaysEnabled(q === 'ultra' && !this.isTouchUI);
    this.handleResize();
  }

  // --- Gameplay controls ---

  public startRun(forceTutorial = false): void {
    this.audio.unlock();
    const shouldTeach = forceTutorial || !this.save.tutorialCompleted;
    this.resetSimulation('playing', shouldTeach);
    this.countdownTimer = 2.6;
    this.lastCountdownStep = 3;
    this.countdownText = '3';
    this.launchSwoopTimer = 0.72;
    this.callbacks.onRunStarted?.();
    this.audio.playCountdownTick(3);
    this.emitHud();
  }

  public replayTutorial(): void {
    this.startRun(true);
  }

  public skipTutorial(): void {
    if (!this.tutorialActive) return;
    this.tutorialActive = false;
    this.tutorialStep = 'none';
    this.save.tutorialCompleted = true;
    persistSave(this.save);
    this.callbacks.onSaveChanged(this.save);
    this.pushToast('TRAINING SKIPPED', 'ENJOY THE RACE!', 'biome');
    this.emitHud();
  }

  public enterMenu(page: AppPage = 'home'): void {
    this.page = page;
    this.resetSimulation('menu');
    this.emitHud();
  }

  public togglePause(): void {
    if (this.mode === 'playing') {
      this.mode = 'paused';
      this.emitHud();
    } else if (this.mode === 'paused') {
      this.mode = 'playing';
      this.lastTime = performance.now();
      this.emitHud();
    }
  }

  public quickRestart(): void {
    if (this.mode === 'gameover' || this.mode === 'paused' || this.mode === 'replay') {
      this.startRun();
    }
  }

  public toggleCameraView(): void {
    this.viewMode = this.viewMode === 'chase' ? 'cockpit' : 'chase';
    this.audio.unlock();
    this.audio.playCockpitToggle(this.viewMode === 'cockpit');
    this.glider.body.visible = !(this.mode === 'playing' && this.viewMode === 'cockpit');
    if (this.mode === 'playing') {
      this.pushToast(this.viewMode === 'cockpit' ? 'COCKPIT VIEW' : 'CHASE VIEW', 'PRESS C TO SWITCH', 'biome');
    }
    this.emitHud();
  }

  public startReplay(): void {
    if (this.replayFrames.length < 10) return;
    this.mode = 'replay';
    this.replayElapsed = 0;
    this.replaySlowMo = false;
    this.replayCamera = 'orbit';
    this.weatherEvent = 'clear';
    this.weatherDir = 0;
    this.glider.body.visible = true;
    this.glider.root.visible = true;
    const modeDef = getModeDef(this.save.selectedMode);
    const first = this.replayFrames[0];
    this.track.reset(true, false, modeDef.theme, first.z);
    this.track.setObstaclesVisible(true);
    this.effects.reset(first.x, first.y, first.z);
    this.pushToast('CINEMATIC REPLAY', 'SWITCH CAMERAS BELOW', 'biome');
    this.emitHud();
  }

  public exitReplay(): void {
    if (this.mode !== 'replay') return;
    this.mode = 'gameover';
    this.glider.body.visible = true;
    this.emitHud();
  }

  public setReplayCamera(cam: ReplayCameraMode): void {
    this.replayCamera = cam;
    this.emitHud();
  }

  public toggleReplaySlowMo(): void {
    this.replaySlowMo = !this.replaySlowMo;
    this.emitHud();
  }

  public jumpToReplayHighlight(): void {
    if (this.mode !== 'replay' || this.replayHighlightTime === null) return;
    const targetElapsed = Math.max(0, this.replayHighlightTime - 1.4);
    const frame =
      this.replayFrames.find((f) => f.t >= targetElapsed) ?? this.replayFrames[0];
    if (frame) {
      this.track.reset(true, false, getModeDef(this.save.selectedMode).theme, frame.z);
      this.effects.reset(frame.x, frame.y, frame.z);
    }
    this.replayElapsed = targetElapsed;
    this.replaySlowMo = true;
    this.pushToast('CLOSE CALL HIGHLIGHT', '0.5× SLOW-MO', 'nearmiss');
    this.emitHud();
  }

  public shiftLane(dir: -1 | 1): void {
    if (this.mode !== 'playing' || this.countdownTimer > 0.5) return;
    this.audio.unlock();
    const target = Math.max(0, Math.min(2, this.lane + dir));
    if (target !== this.lane) {
      this.lane = target;
      this.audio.playLaneShift(dir);
      if (this.tutorialActive && !this.tutorialSteerDone) {
        this.tutorialSteerDone = true;
        this.audio.playShard(5);
        this.pushToast('NICE STEER!', undefined, 'powerup');
      }
    } else {
      this.laneBufferDir = dir;
      this.laneBufferTimer = CONFIG.LANE_BUFFER;
    }
  }

  public jump(): void {
    if (this.mode === 'gameover') {
      // Prevent accidental instant restart if player was mashing jump at crash
      if (this.gameOverLockTimer <= 0) this.startRun();
      return;
    }
    if (this.mode !== 'playing' || this.countdownTimer > 0.5) return;
    this.audio.unlock();
    this.jumpBufferTimer = CONFIG.JUMP_BUFFER;
  }

  public duck(): void {
    if (this.mode !== 'playing' || this.countdownTimer > 0.5) return;
    if (this.duckTimer > 0.1 || this.duckCooldown > 0) return; // prevent permanent infinite ducking loophole
    this.audio.unlock();
    if (this.tutorialActive && this.tutorialStep === 'duck' && this.distance > 140 && !this.tutorialDuckDone) {
      this.tutorialDuckDone = true;
      this.audio.playShard(7);
      this.pushToast('SMOOTH SLIDE!', undefined, 'powerup');
    }
    if (!this.isGrounded) {
      this.velY = Math.min(this.velY, CONFIG.FAST_DROP_VELOCITY);
      this.duckTimer = CONFIG.DUCK_DURATION * 0.65;
      this.duckCooldown = CONFIG.DUCK_COOLDOWN;
      this.audio.playDuck();
    } else {
      this.duckTimer = CONFIG.DUCK_DURATION;
      this.duckCooldown = CONFIG.DUCK_COOLDOWN;
      this.audio.playDuck();
      this.tmpVec.set(this.playerX, this.groundY + 0.15, this.playerZ + 0.8);
      this.particles.burst(this.tmpVec, 6, '#ffe5b8', 6, 8, 0.7, 0.3);
    }
  }

  public activateBoost(): void {
    if (this.mode !== 'playing' || this.countdownTimer > 0.5) return;
    this.audio.unlock();
    // Strict guards: no double-stacking, no dumping 100% bar at once, enforce cooldown
    if (this.overdriveTimer > 0 || this.boostCooldown > 0) return;
    if (this.boostEnergy < CONFIG.BOOST_CHARGE_COST) return;

    // Spend only ONE controlled 50% charge per activation (leaves remaining charge saved!)
    this.boostEnergy = Math.max(0, this.boostEnergy - CONFIG.BOOST_CHARGE_COST);
    this.boostCooldown = CONFIG.BOOST_COOLDOWN;
    this.overdriveTimer = Math.min(
      CONFIG.MAX_OVERDRIVE_DURATION,
      CONFIG.OVERDRIVE_DURATION + this.save.upgrades.boost * 0.32,
    );
    this.camShake = Math.max(this.camShake, 0.34);
    this.triggerFlash('#ff85c0', 0.26);
    this.audio.playOverdriveStart();
    this.pushToast('OVERDRIVE!', '1 CHARGE USED', 'boost');
    this.tmpVec.set(this.playerX, this.playerY, this.playerZ);
    this.particles.burst(this.tmpVec, 22, '#ff6ec7', 16, 4, 1.1, 0.5);
    this.effects.spawnShockwave(this.tmpVec, '#ff5eb5', 9.0, 0.48);
    if (this.tutorialActive && this.tutorialStep === 'boost' && !this.tutorialBoostDone) {
      this.tutorialBoostDone = true;
      this.completeTutorial();
    }
  }

  private completeTutorial(): void {
    if (!this.tutorialActive) return;
    this.tutorialActive = false;
    this.tutorialStep = 'done';
    this.save.tutorialCompleted = true;
    this.save.shardBank += 50;
    persistSave(this.save);
    this.callbacks.onSaveChanged(this.save);
    this.audio.playPowerUp();
    this.pushToast('TRAINING COMPLETE!', '+50 BONUS SHARDS', 'medal');
  }

  private resetSimulation(targetMode: GameMode, isTutorial = false): void {
    this.mode = targetMode;
    this.tutorialActive = targetMode === 'playing' && isTutorial;
    this.tutorialStep = this.tutorialActive ? 'steer' : 'none';
    this.tutorialSteerDone = false;
    this.tutorialJumpDone = false;
    this.tutorialDuckDone = false;
    this.tutorialBoostDone = false;
    this.perfMomentum = 0;

    this.score = 0;
    this.isNewBest = false;
    this.lastMedal = 'none';
    this.distance = 0;
    this.shards = 0;
    this.combo = 1;
    this.comboTimer = 0;
    this.maxCombo = 1;
    this.nearMisses = 0;
    this.smashed = 0;

    const modeDef = getModeDef(this.save.selectedMode);
    this.audio.setCityScale(modeDef.theme);
    this.ghostPlayback = targetMode === 'playing' ? loadGhostPath(modeDef.id) : [];
    this.ghostRecord = [];
    this.ghostCursor = 0;
    this.nextGhostDist = 12;
    this.sonicBoomPlayed = false;
    this.ghostRig.mesh.visible = false;
    this.lane = 1;
    this.playerX = 0;
    this.groundY = 0;
    this.playerY = CONFIG.HOVER_HEIGHT;
    this.playerZ = 0;
    this.velY = 0;
    this.isGrounded = true;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.laneBufferDir = 0;
    this.laneBufferTimer = 0;
    this.duckTimer = 0;
    this.duckCooldown = 0;
    this.boostCooldown = 0;
    this.gameOverLockTimer = 0;
    this.lastNearMissZ = 9999;
    this.currentSpeed = targetMode === 'menu' ? 28 : modeDef.baseSpeed;
    this.padBoostTimer = 0;
    this.latVelSmooth = 0;

    this.boostEnergy = targetMode === 'playing' ? 0.22 + this.save.upgrades.boost * 0.05 : 0.6;
    this.overdriveTimer = 0;
    this.shieldTimer = targetMode === 'playing' && modeDef.autoShield ? 999 : 0;
    this.magnetTimer = 0;
    this.invulnTimer = 0;
    this.autoShieldCooldown = 0;
    this.camShake = 0;
    this.camRoll = 0;
    this.launchSwoopTimer = 0;
    this.hitstopTimer = 0;
    this.flashAlpha = 0;
    this.crashSpin = 0;
    this.hazardAlert = 'none';
    this.weatherEvent = 'clear';
    this.weatherDir = 0;
    this.weatherTimer = 0;
    this.nextWeatherCooldown = targetMode === 'playing' ? 16 : 999;
    this.lightningCooldown = 2.6;
    if (targetMode === 'playing') {
      this.replayFrames = [];
      this.replaySampleAccum = 0;
      this.replayRunTime = 0;
      this.replayElapsed = 0;
      this.replayHighlightTime = null;
    }
    this.energyChain = 0;
    this.energyChainTimer = 0;
    this.maxEnergyChain = 0;
    this.sonicZoneActive = false;
    this.sonicZonesCleared = 0;
    this.perfectStreak = 0;
    this.perfectTier = 0;
    this.maxPerfectTier = 0;
    this.ejectReady = targetMode === 'playing';
    this.ejectUsed = false;
    this.shieldHitsThisRun = 0;
    this.ringsPassedThisRun = 0;
    this.contractsClearedThisRun = 0;
    this.driftActive = false;
    this.driftDir = 0;
    this.driftCharge = 0;
    this.driftTimer = 0;
    this.nextDriftDist = 260;
    this.curveBendSmooth = 0;
    worldCurveUniforms.uCurveBendX.value = 0;
    this.bossActive = false;
    this.bossWave = 0;
    this.bossPhase = 'enter';
    this.bossPhaseTimer = 0;
    this.bossPhaseDuration = 1.35;
    this.nextBossScore = 150000;
    this.bossRig.group.visible = false;
    this.bossRig.beamGroup.visible = false;
    this.countdownTimer = 0;
    this.lastCountdownStep = 4;
    this.countdownText = '';

    if (modeDef.theme !== 'nature') {
      copyBiome(CITY_BIOMES[modeDef.theme], this.currentBiome);
    } else {
      sampleBiomePalette(modeDef.startBiomeProgress, this.currentBiome);
    }
    this.lastBiomeName = this.currentBiome.name;
    this.applyBiomeMaterials();
    this.particles.clear();
    this.effects.reset(0, this.playerY, 0);
    this.track.reset(targetMode === 'menu', this.tutorialActive, modeDef.theme);
    this.track.setObstaclesVisible(!(targetMode === 'menu' && this.page === 'hangar'));

    this.previewCraft = this.save.selectedCraft;
    this.glider.setCraftAndLivery(this.save.selectedCraft, getLiveryDef(this.save.selectedLivery));
    this.cockpit.setCraftAndLivery(this.save.selectedCraft, getLiveryDef(this.save.selectedLivery));
    this.glider.root.visible = true;
    this.glider.body.rotation.set(0, 0, 0);
    this.glider.body.scale.set(1, 1, 1);
    this.glider.root.position.set(0, this.playerY, 0);
    this.glider.shadowBlob.position.set(0, 0.06, 0);
  }

  private readonly loop = (now: number): void => {
    this.rafId = requestAnimationFrame(this.loop);
    const rawDt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;

    if (this.mode === 'paused') {
      this.audio.updateAmbient(rawDt, {
        context: 'paused',
        speedRatio: 0,
        overdrive: false,
        sonicZone: false,
        combo: this.combo,
        cockpit: this.viewMode === 'cockpit',
        weather: this.weatherEvent,
        craftId: this.save.selectedCraft,
      });
      this.renderFrame();
      return;
    }

    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= rawDt;
      this.renderFrame();
      return;
    }

    // Auto FPS governor: if sustained < 46 FPS during gameplay, drop shadows & DPR fast for lag-free play
    if (this.mode === 'playing' && !this.autoPerfFallback && this.save.settings.graphics !== 'balanced') {
      this.emaFrameMs = this.emaFrameMs * 0.92 + rawDt * 1000 * 0.08;
      if (this.emaFrameMs > 21.5) {
        this.lowFpsTimer += rawDt;
        if (this.lowFpsTimer > 1.1) {
          this.autoPerfFallback = true;
          this.skyAndWater.setGodRaysEnabled(false);
          if (this.sunLight.shadow.mapSize.x > 512) {
            this.sunLight.shadow.mapSize.set(512, 512);
            this.sunLight.shadow.map?.dispose();
            this.sunLight.shadow.map = null;
          }
          this.renderer.setPixelRatio(1.0);
          this.renderer.setSize(this.vpW, this.vpH, false);
        }
      } else {
        this.lowFpsTimer = Math.max(0, this.lowFpsTimer - rawDt * 0.5);
      }
    }

    this.elapsed += rawDt;

    if (this.mode === 'menu') {
      this.stepMenuAutopilot(rawDt);
    } else if (this.mode === 'playing') {
      this.stepPlaying(rawDt);
    } else if (this.mode === 'replay') {
      this.stepReplay(rawDt);
    } else if (this.mode === 'gameover') {
      this.stepGameOver(rawDt);
    }

    this.updateEnvironmentAndCamera(rawDt);
    this.renderFrame();

    this.hudAccum += rawDt;
    if (this.hudAccum >= 0.04) {
      this.hudAccum = 0;
      this.emitHud();
    }
  };

  private renderFrame(): void {
    // Phones render directly via hardware WebGL2 (zero offscreen HalfFloat/Bloom resolves = rock-solid 60 FPS!)
    if (this.isTouchUI || this.save.settings.graphics === 'balanced' || this.autoPerfFallback) {
      this.renderer.render(this.scene, this.camera);
    } else {
      this.composer.render();
    }
  }

  private stepMenuAutopilot(dt: number): void {
    const isHangar = this.page === 'hangar';
    const menuSpeed = isHangar ? 0 : 27;
    this.currentSpeed = THREE.MathUtils.lerp(this.currentSpeed, menuSpeed, Math.min(1, dt * 5));
    this.playerZ -= this.currentSpeed * dt;
    this.distance = Math.abs(this.playerZ);

    if (isHangar) {
      this.lane = 1;
      this.playerX = THREE.MathUtils.lerp(this.playerX, 0, Math.min(1, dt * 10));
      if (!this.hangarDragging) {
        this.hangarYawVel *= Math.exp(-6.0 * dt);
        if (Math.abs(this.hangarYawVel) > 0.002) {
          this.hangarYaw += this.hangarYawVel * dt;
        }
      }
    } else {
      this.autopilotCooldown -= dt;
      if (this.autopilotCooldown <= 0) {
        for (const chunk of this.track.chunks) {
          for (const o of chunk.obstacles) {
            if (o.destroyed) continue;
            const dz = this.playerZ - o.worldZ;
            if (dz > 2 && dz < 28 && Math.abs(o.worldX - CONFIG.LANE_OFFSETS[this.lane]) < 1.8) {
              const options = [0, 1, 2].filter((l) => l !== this.lane);
              this.lane = options[Math.floor(Math.random() * options.length)];
              this.autopilotCooldown = 0.55;
              break;
            }
          }
        }
      }
    }

    this.stepLateralAndHover(dt, true);
    this.track.update(this.playerZ, this.elapsed, true);
    this.audio.updateAmbient(dt, {
      context: this.page === 'hangar' ? 'hangar' : 'menu',
      speedRatio: 0.15,
      overdrive: false,
      sonicZone: false,
      combo: 1,
      cockpit: this.page === 'hangar' && this.hangarInterior,
      weather: 'clear',
      craftId: this.previewCraft,
    });
  }

  private stepPlaying(dt: number): void {
    const modeDef = getModeDef(this.save.selectedMode);
    const craftDef = getCraftDef(this.save.selectedCraft);

    // Crisp 3..2..1..GO! pre-run launch countdown (zero blind crashes on frame 1!)
    if (this.countdownTimer > 0) {
      this.countdownTimer = Math.max(0, this.countdownTimer - dt);
      const nextStep: 3 | 2 | 1 | 0 =
        this.countdownTimer > 1.9 ? 3 : this.countdownTimer > 1.2 ? 2 : this.countdownTimer > 0.5 ? 1 : 0;
      if (nextStep !== this.lastCountdownStep) {
        this.lastCountdownStep = nextStep;
        this.countdownText = nextStep === 0 ? 'GO!' : String(nextStep);
        this.audio.playCountdownTick(nextStep);
        if (nextStep === 0) {
          this.triggerFlash('#6cf4ff', 0.16);
        }
        this.emitHud();
      }
      if (this.countdownTimer <= 0) {
        this.countdownText = '';
        this.emitHud();
      } else if (nextStep > 0) {
        // Hold craft hovering cleanly at launch gate while showing track ahead
        this.stepLateralAndHover(dt, true);
        this.track.update(this.playerZ, this.elapsed, false);
        this.audio.updateAmbient(dt, {
          context: 'menu',
          speedRatio: 0.15,
          overdrive: false,
          sonicZone: false,
          combo: 1,
          cockpit: this.viewMode === 'cockpit',
          weather: 'clear',
          craftId: this.save.selectedCraft,
        });
        return;
      }
    }

    // Gentle, gradual speed buildup so players enjoy every tier before hitting high speed
    const safeCap = this.tutorialActive ? 0.08 : 1.0;
    if (this.combo > 1) {
      this.perfMomentum = Math.min(safeCap, this.perfMomentum + dt * (0.002 + (this.combo - 1) * 0.001));
    } else if (!this.tutorialActive) {
      this.perfMomentum = Math.min(safeCap, this.perfMomentum + dt * 0.0017);
    }

    // Smoothstep S-curve stretched over 5,200 m for a slow, steady escalation
    const distFloor = this.tutorialActive ? 0 : Math.min(0.3, (this.distance / CONFIG.SPEED_RAMP_DIST) * 0.3);
    const rawPace = Math.max(distFloor, this.perfMomentum);
    const smoothPace = rawPace * rawPace * (3 - 2 * rawPace);
    const baseCruise = THREE.MathUtils.lerp(
      modeDef.baseSpeed + craftDef.speedBonus * 0.3,
      modeDef.maxSpeed + craftDef.speedBonus * 0.7,
      smoothPace,
    );

    // Update current interactive tutorial lesson based on track progress
    if (this.tutorialActive) {
      if (this.distance < 88) {
        this.tutorialStep = 'steer';
      } else if (this.distance < 150) {
        this.tutorialStep = 'jump';
      } else if (this.distance < 210) {
        this.tutorialStep = 'duck';
      } else if (this.distance < 290) {
        this.tutorialStep = 'boost';
      } else {
        this.completeTutorial();
      }
    }

    if (this.padBoostTimer > 0) this.padBoostTimer -= dt;
    if (this.overdriveTimer > 0) this.overdriveTimer = Math.max(0, this.overdriveTimer - dt);
    if (this.magnetTimer > 0) this.magnetTimer = Math.max(0, this.magnetTimer - dt);
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.duckTimer > 0) {
      this.duckTimer = Math.max(0, this.duckTimer - dt);
    } else if (this.duckCooldown > 0) {
      this.duckCooldown = Math.max(0, this.duckCooldown - dt);
    }
    if (this.boostCooldown > 0) this.boostCooldown = Math.max(0, this.boostCooldown - dt);
    if (this.launchSwoopTimer > 0) this.launchSwoopTimer = Math.max(0, this.launchSwoopTimer - dt);

    if (modeDef.autoShield) {
      if (this.shieldTimer <= 0) {
        this.autoShieldCooldown -= dt;
        if (this.autoShieldCooldown <= 0) {
          this.shieldTimer = 999;
          this.pushToast('SHIELD RECHARGED', undefined, 'powerup');
        }
      }
    } else if (this.shieldTimer > 0) {
      this.shieldTimer = Math.max(0, this.shieldTimer - dt);
    }

    // Dynamic gameplay-affecting Weather Events (disabled during training or if Weather FX is off)
    if (!this.tutorialActive && this.save.settings.weatherEnabled) {
      if (this.weatherEvent === 'clear') {
        this.nextWeatherCooldown -= dt;
        if (this.nextWeatherCooldown <= 0) {
          const order: WeatherEventId[] = ['storm', 'sandstorm', 'meteors'];
          this.weatherEvent = order[this.weatherCycleIdx % order.length];
          this.weatherCycleIdx++;
          this.weatherTimer = 11.5;
          this.weatherDir = 0;
          this.lightningCooldown = 1.6;
          if (this.weatherEvent === 'storm') {
            this.pushToast('ELECTRICAL STORM', 'WATCH FOR LIGHTNING', 'powerup');
          } else if (this.weatherEvent === 'sandstorm') {
            this.pushToast('SANDSTORM', 'LOW VIS · 1.25× SCORE', 'smash');
          } else {
            this.pushToast('METEOR SHOWER', '1.2× SKY BONUS', 'medal');
          }
        }
      } else {
        this.weatherTimer -= dt;
        if (this.weatherEvent === 'storm') {
          this.lightningCooldown -= dt;
          if (this.lightningCooldown <= 0) {
            this.lightningCooldown = 2.6 + Math.random() * 2.2;
            this.triggerFlash('#e0f2fe', 0.34);
            this.audio.playThunder();
          }
        }
        if (this.weatherTimer <= 0) {
          this.weatherEvent = 'clear';
          this.weatherDir = 0;
          this.nextWeatherCooldown = 15 + Math.random() * 6;
        }
      }
    } else if (this.weatherEvent !== 'clear') {
      this.weatherEvent = 'clear';
      this.weatherDir = 0;
    }

    const weatherMul =
      this.weatherEvent === 'sandstorm' ? 1.25 : this.weatherEvent === 'meteors' ? 1.2 : 1.0;

    // Phase 3: Curved Skyway Aero Drift turns (paused during Boss fights so beams stay lane-aligned!)
    if (!this.tutorialActive && !this.bossActive) {
      if (!this.driftActive && this.distance >= this.nextDriftDist) {
        this.driftActive = true;
        this.driftDir = Math.random() > 0.5 ? 1 : -1;
        this.driftTimer = 9.5;
        this.driftCharge = 0;
        this.pushToast('AERO DRIFT CURVE', this.driftDir > 0 ? 'BANK RIGHT · CHARGE BOOST' : 'BANK LEFT · CHARGE BOOST', 'biome');
      } else if (this.driftActive) {
        this.driftTimer -= dt;
        // Steering into the turn charges fastest, holding steady still builds smoothly!
        const laneAlign = this.driftDir === 1 ? (this.lane >= 1 ? 1.25 : 0.72) : this.lane <= 1 ? 1.25 : 0.72;
        this.driftCharge = Math.min(1, this.driftCharge + dt * 0.14 * laneAlign);
        if (this.driftTimer <= 0) {
          this.driftActive = false;
          if (this.driftCharge >= 0.35) {
            const releaseBonus = Math.round(360 * this.driftCharge * this.combo * modeDef.scoreMul);
            this.score += releaseBonus;
            this.padBoostTimer = Math.max(this.padBoostTimer, 1.15 + this.driftCharge * 0.8);
            this.boostEnergy = Math.min(1, this.boostEnergy + 0.18 * this.driftCharge);
            this.recordPerfectAction();
            this.audio.playBoostPad();
            this.triggerFlash('#ffbe3b', 0.22);
            this.tmpVec.set(this.playerX, this.playerY + 0.6, this.playerZ);
            this.effects.spawnShockwave(this.tmpVec, '#ffbe3b', 8.8, 0.48);
            this.spawnWorldPopup(this.tmpVec, `DRIFT BOOST +${releaseBonus}`, '#ffbe3b');
          }
          this.driftDir = 0;
          this.driftCharge = 0;
          this.nextDriftDist = this.distance + 290 + Math.random() * 110;
        }
      }
    }

    // Phase 3: Giant Rival Boss Drone Encounter (48m ahead, 3 telegraphed lane beams OR Overdrive KO!)
    if (!this.tutorialActive) {
      const BOSS_Z_DIST = 48;
      const BOSS_BASE_Y = 5.4;
      if (!this.bossActive && this.score >= this.nextBossScore) {
        this.bossActive = true;
        this.driftActive = false;
        this.driftDir = 0;
        this.driftCharge = 0;
        this.bossWave = 1;
        this.bossPhase = 'enter';
        this.bossPhaseDuration = 1.35;
        this.bossPhaseTimer = this.bossPhaseDuration;
        this.bossTargetLane = this.lane;
        this.bossRig.group.visible = true;
        this.bossRig.beamGroup.visible = false;
        this.bossRig.group.position.set(CONFIG.LANE_OFFSETS[this.bossTargetLane], 13, this.playerZ - 88);
        this.bossRig.group.rotation.set(0.14, 0, 0);
        this.bossRig.setWavesRemaining(3);
        this.bossRig.setChargeVisual('enter', 0, this.elapsed);
        this.audio.playSonicBoom();
        this.pushToast('BOSS AHEAD!', 'AVOID RED LANE · BOOST = KO', 'smash');
      } else if (this.bossActive) {
        // Check instant Overdrive KO!
        if (this.overdriveTimer > 0) {
          this.tmpVec.copy(this.bossRig.group.position);
          this.bossActive = false;
          this.bossRig.group.visible = false;
          this.bossRig.beamGroup.visible = false;
          this.nextBossScore = this.score + 150000;
          const koPts = Math.round(650 * this.combo * modeDef.scoreMul);
          this.score += koPts;
          this.shards += 25;
          this.recordPerfectAction();
          this.audio.playSmash();
          this.audio.playOverdriveStart();
          this.camShake = 0.72;
          this.triggerFlash('#ff2e63', 0.36);
          this.particles.burst(this.tmpVec, 38, '#ff2e63', 20, 18, 1.4, 0.75);
          this.effects.spawnShockwave(this.tmpVec, '#ff2e63', 16, 0.68);
          this.pushToast('BOSS KO! +25 ◆', `+${koPts} SCORE`, 'medal');
        } else {
          const laneX = CONFIG.LANE_OFFSETS[this.bossTargetLane];
          const bossZ = this.playerZ - BOSS_Z_DIST;
          const phaseProgress = THREE.MathUtils.clamp(
            1 - this.bossPhaseTimer / Math.max(0.01, this.bossPhaseDuration),
            0,
            1,
          );
          for (const r of this.bossRig.rotors) r.rotation.y = this.elapsed * 26;
          this.bossPhaseTimer -= dt;

          if (this.bossPhase === 'enter') {
            const ease = 1 - Math.pow(1 - phaseProgress, 3);
            this.bossRig.group.position.set(
              THREE.MathUtils.lerp(this.bossRig.group.position.x, laneX, Math.min(1, dt * 4)),
              THREE.MathUtils.lerp(13, BOSS_BASE_Y, ease),
              THREE.MathUtils.lerp(this.playerZ - 88, bossZ, ease),
            );
            this.bossRig.group.rotation.x = 0.14 + (1 - ease) * 0.22;
            this.bossRig.setChargeVisual('enter', phaseProgress, this.elapsed);
            if (this.bossPhaseTimer <= 0) {
              this.bossPhase = 'telegraph';
              this.bossTargetLane = this.lane;
              this.bossPhaseDuration = 1.8;
              this.bossPhaseTimer = this.bossPhaseDuration;
              this.bossRig.setWavesRemaining(4 - this.bossWave);
            }
          } else {
            this.bossRig.group.position.set(
              THREE.MathUtils.lerp(this.bossRig.group.position.x, laneX, Math.min(1, dt * 7.5)),
              BOSS_BASE_Y + Math.sin(this.elapsed * 2.4) * 0.35,
              bossZ,
            );
            this.bossRig.group.rotation.x = 0.14;
            // Lock telegraph & laser beam strictly onto target lane X (never slides across lanes!)
            this.bossRig.beamGroup.position.set(laneX, 0, bossZ);
            this.bossRig.setWavesRemaining(4 - this.bossWave);
            this.bossRig.setChargeVisual(this.bossPhase, phaseProgress, this.elapsed);

            if (this.bossPhase === 'telegraph') {
              if (this.bossPhaseTimer <= 0) {
                this.bossPhase = 'fire';
                this.bossPhaseDuration = 0.78;
                this.bossPhaseTimer = this.bossPhaseDuration;
                this.audio.playSonicBoom();
              }
            } else if (this.bossPhase === 'fire') {
              // Hit check strictly inside the locked firing lane!
              if (Math.abs(this.playerX - laneX) < 1.35 && this.invulnTimer <= 0 && this.playerY < 2.6) {
                if (this.shieldTimer > 0) {
                  this.shieldTimer = 0;
                  this.shieldHitsThisRun++;
                  this.invulnTimer = 1.65;
                  this.audio.playShieldBreak();
                  this.triggerFlash('#4ef2ff', 0.35);
                  this.pushToast('SHIELD BLOCKED BEAM!', undefined, 'powerup');
                } else if (this.ejectReady) {
                  this.ejectReady = false;
                  this.ejectUsed = true;
                  this.invulnTimer = 2.4;
                  this.velY = 17.5;
                  this.isGrounded = false;
                  this.audio.playEject();
                  this.triggerFlash('#ffbe3b', 0.45);
                  this.pushToast('EMERGENCY EJECT!', 'BEAM EVADED', 'boost');
                } else {
                  this.bossActive = false;
                  this.bossRig.group.visible = false;
                  this.bossRig.beamGroup.visible = false;
                  this.triggerCrash();
                  return;
                }
              }
              if (this.bossPhaseTimer <= 0) {
                this.bossPhase = 'recover';
                this.bossPhaseDuration = 1.25;
                this.bossPhaseTimer = this.bossPhaseDuration;
                this.bossRig.setWavesRemaining(3 - this.bossWave);
              }
            } else if (this.bossPhaseTimer <= 0) {
              if (this.bossWave >= 3) {
                this.bossActive = false;
                this.bossRig.group.visible = false;
                this.bossRig.beamGroup.visible = false;
                this.nextBossScore = this.score + 150000;
                const evPts = Math.round(450 * this.combo * modeDef.scoreMul);
                this.score += evPts;
                this.shards += 15;
                this.recordPerfectAction();
                this.audio.playPowerUp();
                this.pushToast('BOSS EVADED! +15 ◆', `+${evPts} SCORE`, 'medal');
              } else {
                this.bossWave++;
                this.bossPhase = 'telegraph';
                this.bossPhaseDuration = this.bossWave === 2 ? 1.6 : 1.45;
                this.bossPhaseTimer = this.bossPhaseDuration;
                this.bossTargetLane = (this.bossTargetLane + 1 + Math.floor(Math.random() * 2)) % 3;
              }
            }
          }
        }
      }
    }

    // Energy Chain decay timer (1.65s window between consecutive shards)
    if (this.energyChain > 0) {
      this.energyChainTimer -= dt;
      if (this.energyChainTimer <= 0) {
        this.energyChain = 0;
        this.energyChainTimer = 0;
      }
    }

    // Sonic Boom Zone speed & 2× score surge detection
    let inSonic = false;
    for (const chunk of this.track.chunks) {
      for (const zone of chunk.sonicZones) {
        const insideX = Math.abs(this.playerX - zone.worldX) < zone.halfW;
        const insideZ = Math.abs(this.playerZ - zone.worldZ) < zone.halfD;
        const insideY = Math.abs(this.playerY - (zone.mesh.position.y + CONFIG.HOVER_HEIGHT)) < 2.6;
        if (insideX && insideZ && insideY) {
          inSonic = true;
          if (!zone.entered) {
            zone.entered = true;
            this.audio.playSonicBoom();
            this.triggerFlash('#ff4ca6', 0.16);
            this.tmpVec.set(this.playerX, this.playerY, this.playerZ);
            this.effects.spawnShockwave(this.tmpVec, '#ff4ca6', 8.5, 0.42);
            this.spawnWorldPopup(this.tmpVec, 'SONIC ZONE 2×', '#ff80c8');
          }
        } else if (zone.entered && !zone.cleared && this.playerZ < zone.worldZ - zone.halfD) {
          zone.cleared = true;
          this.sonicZonesCleared++;
          this.recordPerfectAction();
          const clearPts = Math.round(220 * this.combo * modeDef.scoreMul);
          this.score += clearPts;
          this.tmpVec.set(this.playerX, this.playerY + 1.0, this.playerZ);
          this.spawnWorldPopup(this.tmpVec, `ZONE CLEAR +${clearPts}`, '#ffbe3b');
        }
      }
    }
    this.sonicZoneActive = inSonic;
    const sonicSpeedBonus = inSonic ? 9.0 : 0;
    const sonicScoreMul = inSonic ? 2.0 : 1.0;
    const perfectMul = 1 + Math.min(3, this.perfectTier) * 0.15;

    // Cap combined boost stacking so speed always stays exhilarating yet fair & readable
    const padBonus = this.padBoostTimer > 0 ? CONFIG.BOOST_PAD_BONUS * Math.min(1, this.padBoostTimer / 0.65) : 0;
    const odBonus = this.overdriveTimer > 0 ? CONFIG.OVERDRIVE_BONUS * Math.min(1, this.overdriveTimer / 0.9) : 0;
    const hardCap = modeDef.maxSpeed + 18;
    const targetSpeed = Math.min(hardCap, baseCruise + padBonus + odBonus + sonicSpeedBonus);

    // Velvety asymmetric blending: slow effortless acceleration, gentle coast-down after boosts
    const blendRate = targetSpeed > this.currentSpeed ? 1.25 : 1.0;
    this.currentSpeed = THREE.MathUtils.lerp(this.currentSpeed, targetSpeed, 1 - Math.exp(-blendRate * dt));
    const moveZ = this.currentSpeed * dt;
    this.playerZ -= moveZ;
    this.distance += moveZ;
    this.score +=
      moveZ *
      modeDef.scoreMul *
      weatherMul *
      sonicScoreMul *
      perfectMul *
      (this.overdriveTimer > 0 ? 1.85 : 1.0) *
      (1 + (this.combo - 1) * 0.16);

    const boostMul = craftDef.boostRateMul * (1 + this.save.upgrades.boost * 0.14);
    if (this.overdriveTimer <= 0) {
      this.boostEnergy = Math.min(1, this.boostEnergy + dt * (inSonic ? 0.026 : 0.012) * boostMul);
    }

    if (this.combo > 1) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.combo = 1;
        this.comboTimer = 0;
        // Ease speed slightly downward when combo cools off
        this.perfMomentum = Math.max(0, this.perfMomentum - 0.06);
      }
    }

    if (this.laneBufferTimer > 0) {
      this.laneBufferTimer -= dt;
      if (this.laneBufferDir !== 0) {
        const t = Math.max(0, Math.min(2, this.lane + this.laneBufferDir));
        if (t !== this.lane) {
          this.lane = t;
          this.laneBufferTimer = 0;
          this.audio.playLaneShift(this.laneBufferDir);
        }
      }
    }

    this.stepLateralAndHover(dt, false);
    this.track.update(this.playerZ, this.elapsed, false);
    this.checkCollisions(dt, boostMul);

    // Forward hazard proximity scan for First-Person Cockpit HUD warnings
    let alertKind: HazardAlertKind = 'none';
    let nearestDz = 999;
    for (const chunk of this.track.chunks) {
      for (const o of chunk.obstacles) {
        if (o.destroyed) continue;
        const dz = this.playerZ - o.worldZ;
        if (dz > 5 && dz < 34 && Math.abs(o.worldX - this.playerX) < o.halfW + 1.15 && dz < nearestDz) {
          nearestDz = dz;
          alertKind =
            o.kind === 'barrierLow'
              ? 'jump'
              : o.kind === 'archHigh'
                ? 'duck'
                : o.kind === 'crate'
                  ? this.overdriveTimer > 0 || this.padBoostTimer > 0
                    ? 'smash'
                    : 'dodge'
                  : 'dodge';
        }
      }
    }
    this.hazardAlert = alertKind;
    if (this.viewMode === 'cockpit' && alertKind !== 'none' && nearestDz < 22) {
      this.audio.playCockpitAlert();
    }

    // Record compact Cinematic Replay frame every ~0.075s (up to ~71s per run)
    this.replayRunTime += dt;
    this.replaySampleAccum += dt;
    if (this.replaySampleAccum >= 0.075 && this.replayFrames.length < 950) {
      this.replaySampleAccum = 0;
      this.replayFrames.push({
        t: this.replayRunTime,
        x: this.playerX,
        y: this.playerY,
        z: this.playerZ,
        bank: this.glider.body.rotation.z,
        pitch: this.glider.body.rotation.x,
        duck: this.duckTimer > 0,
        speedKmh: Math.round(this.currentSpeed * 3.6),
        overdrive: this.overdriveTimer > 0,
        shield: this.shieldTimer > 0,
        score: Math.round(this.score),
      });
    }

    // Sonic Boom barrier break at 200+ km/h
    const speedKmh = this.currentSpeed * 3.6;
    if (speedKmh >= 200 && !this.sonicBoomPlayed) {
      this.sonicBoomPlayed = true;
      this.audio.playSonicBoom();
      this.camShake = Math.max(this.camShake, 0.28);
      this.triggerFlash('#d8f8ff', 0.18);
      this.effects.spawnShockwave(this.glider.root.position, '#d8f8ff', 10.5, 0.52);
      this.pushToast('SONIC BOOM!', '200+ KM/H', 'boost');
    } else if (speedKmh < 175 && this.sonicBoomPlayed) {
      this.sonicBoomPlayed = false;
    }

    // Record personal Ghost Rival path every 12m (zero backend / localStorage only)
    if (!this.tutorialActive && this.distance >= this.nextGhostDist && this.ghostRecord.length < 260) {
      this.ghostRecord.push({
        d: Math.round(this.distance),
        x: Number(this.playerX.toFixed(2)),
        y: Number(this.playerY.toFixed(2)),
      });
      this.nextGhostDist += 12;
    }

    // Replay holographic Ghost Rival racing ahead on your personal-best line
    if (this.save.settings.showGhost && !this.tutorialActive && this.ghostPlayback.length > 1) {
      const targetDist = this.distance + 3.2;
      while (this.ghostCursor < this.ghostPlayback.length - 2 && this.ghostPlayback[this.ghostCursor + 1].d < targetDist) {
        this.ghostCursor++;
      }
      const s0 = this.ghostPlayback[this.ghostCursor];
      const s1 = this.ghostPlayback[this.ghostCursor + 1];
      if (targetDist <= s1.d + 4) {
        const span = Math.max(1, s1.d - s0.d);
        const alpha = THREE.MathUtils.clamp((targetDist - s0.d) / span, 0, 1);
        const gx = THREE.MathUtils.lerp(s0.x, s1.x, alpha);
        const gy = THREE.MathUtils.lerp(s0.y, s1.y, alpha);
        this.ghostRig.mesh.visible = true;
        this.ghostRig.mesh.position.set(gx, gy + Math.sin(this.elapsed * 5) * 0.08, this.playerZ - 3.2);
        this.ghostRig.mesh.rotation.z = THREE.MathUtils.clamp((s0.x - s1.x) * 0.12, -0.4, 0.4);
      } else {
        this.ghostRig.mesh.visible = false;
      }
    } else {
      this.ghostRig.mesh.visible = false;
    }

    // Live beat check for incoming ?beat= challenge links
    if (
      this.incomingChallenge &&
      !this.incomingChallenge.beaten &&
      this.save.selectedMode === this.incomingChallenge.track &&
      Math.round(this.score) >= this.incomingChallenge.score
    ) {
      this.incomingChallenge.beaten = true;
      this.save.shardBank += 150;
      persistSave(this.save);
      this.callbacks.onSaveChanged(this.save);
      this.audio.playPowerUp();
      this.triggerFlash('#ffbe3b', 0.25);
      this.pushToast('CHALLENGE BEATEN!', '+150 SHARDS', 'medal');
    }

    // Thruster exhaust puffs (zero-GC reused velocity vector + equipped trail color)
    this.trailAccum += dt;
    if (this.trailAccum >= (this.overdriveTimer > 0 ? 0.022 : 0.036)) {
      this.trailAccum = 0;
      const trailCol = this.resolveTrailHex(0);
      for (const ox of [-0.62, 0.62]) {
        this.tmpVec.set(this.playerX + ox, this.playerY - 0.02, this.playerZ + 1.85);
        this.tmpVel.set((Math.random() - 0.5) * 1.4, (Math.random() - 0.3) * 0.9, 6 + Math.random() * 4);
        this.particles.spawn({
          pos: this.tmpVec,
          vel: this.tmpVel,
          color: trailCol,
          life: 0.24,
          startScale: this.overdriveTimer > 0 ? 0.62 : 0.4,
          endScale: 0.02,
          gravity: -1.2,
        });
      }
    }

    // Curb hover sparks when skimming close to outer lanes at speed
    this.sparkAccum += dt;
    if (Math.abs(this.playerX) > 3.2 && this.isGrounded && this.sparkAccum >= 0.055) {
      this.sparkAccum = 0;
      const side = Math.sign(this.playerX);
      this.tmpVec.set(this.playerX + side * 1.6, 0.25, this.playerZ + 0.6);
      this.tmpVel.set(-side * (2 + Math.random() * 3), 2 + Math.random() * 3, 10);
      this.particles.spawn({
        pos: this.tmpVec,
        vel: this.tmpVel,
        color: '#ffe07d',
        life: 0.22,
        startScale: 0.32,
        endScale: 0.02,
        gravity: 16,
      });
    }

    const speedRatio = Math.max(
      0,
      Math.min(1, (this.currentSpeed - modeDef.baseSpeed) / Math.max(10, modeDef.maxSpeed - modeDef.baseSpeed)),
    );
    this.audio.updateAmbient(dt, {
      context: 'playing',
      speedRatio,
      overdrive: this.overdriveTimer > 0,
      sonicZone: this.sonicZoneActive,
      combo: this.combo,
      cockpit: this.viewMode === 'cockpit',
      weather: this.weatherEvent,
      craftId: this.save.selectedCraft,
    });
  }

  private stepLateralAndHover(dt: number, isMenu: boolean): void {
    const craftDef = getCraftDef(this.save.selectedCraft);
    const targetX = THREE.MathUtils.clamp(CONFIG.LANE_OFFSETS[this.lane], -4.15, 4.15);
    const prevX = this.playerX;
    this.playerX = THREE.MathUtils.lerp(
      this.playerX,
      targetX,
      1 - Math.exp(-CONFIG.LANE_SPRING * craftDef.laneSpringMul * dt),
    );
    const latVel = (this.playerX - prevX) / Math.max(dt, 0.001);
    this.latVelSmooth = THREE.MathUtils.lerp(this.latVelSmooth, latVel, Math.min(1, dt * 10));

    const prevGround = this.groundY;
    this.groundY = this.sampleGroundHeight(this.playerX, this.playerZ);

    if (this.isGrounded) {
      this.coyoteTimer = CONFIG.COYOTE_TIME;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer -= dt;
      if (this.coyoteTimer > 0) {
        this.velY = CONFIG.JUMP_VELOCITY;
        this.isGrounded = false;
        this.coyoteTimer = 0;
        this.jumpBufferTimer = 0;
        this.duckTimer = 0;
        if (!isMenu) {
          this.audio.playJump();
          this.tmpVec.set(this.playerX, this.groundY + 0.2, this.playerZ + 0.4);
          this.particles.burst(this.tmpVec, 8, '#fff3d6', 6, 10, 0.72, 0.34);
          if (this.tutorialActive && this.tutorialStep === 'jump' && !this.tutorialJumpDone) {
            this.tutorialJumpDone = true;
            this.audio.playShard(6);
            this.pushToast('GREAT JUMP!', undefined, 'powerup');
          }
        }
      }
    }

    const isHangar = isMenu && this.page === 'hangar';
    const targetRestY = isHangar
      ? 1.42
      : this.groundY + (this.duckTimer > 0 ? CONFIG.HOVER_HEIGHT * 0.4 : CONFIG.HOVER_HEIGHT);

    if (this.isGrounded) {
      if (!isHangar && this.groundY < prevGround - 0.8) {
        this.isGrounded = false;
        this.velY = 4.5;
      } else {
        this.playerY = THREE.MathUtils.lerp(this.playerY, targetRestY, Math.min(1, dt * (isHangar ? 8 : 22)));
        this.velY = 0;
      }
    } else {
      this.velY -= CONFIG.GRAVITY * dt;
      this.playerY += this.velY * dt;
      if (this.playerY <= targetRestY) {
        const hard = this.velY < -18;
        this.playerY = targetRestY;
        this.velY = 0;
        this.isGrounded = true;
        if (!isMenu) {
          this.audio.playLand(hard);
          this.camShake = Math.max(this.camShake, hard ? 0.24 : 0.08);
          this.tmpVec.set(this.playerX, this.groundY + 0.14, this.playerZ);
          this.particles.burst(this.tmpVec, hard ? 12 : 6, '#f5dec2', hard ? 8.5 : 5, 11, 0.78, 0.36);
        }
      }
    }

    const bob = this.isGrounded ? Math.sin(this.elapsed * (isHangar ? 2.6 : 7.2)) * (isHangar ? 0.16 : 0.08) : 0;
    this.glider.root.position.set(this.playerX, this.playerY + bob, this.playerZ);

    const bankTarget = isHangar ? 0 : THREE.MathUtils.clamp(-latVel * 0.032, -0.52, 0.52);
    const pitchTarget = isHangar
      ? 0.03
      : this.isGrounded
        ? this.duckTimer > 0
          ? -0.09
          : 0.02
        : THREE.MathUtils.clamp(this.velY * 0.026, -0.34, 0.34);

    this.glider.body.rotation.z = THREE.MathUtils.lerp(this.glider.body.rotation.z, bankTarget, Math.min(1, dt * 16));
    this.glider.body.rotation.x = THREE.MathUtils.lerp(this.glider.body.rotation.x, pitchTarget, Math.min(1, dt * 12));
    this.glider.body.rotation.y = THREE.MathUtils.lerp(this.glider.body.rotation.y, bankTarget * 0.28, Math.min(1, dt * 14));

    const squashY = this.duckTimer > 0 ? 0.54 : 1.0;
    const squashXZ = this.duckTimer > 0 ? 1.18 : 1.0;
    this.glider.body.scale.lerp(this.tmpVec.set(squashXZ, squashY, 1.0), Math.min(1, dt * 18));

    const nextTint: 'cruise' | 'boost' | 'overdrive' =
      this.overdriveTimer > 0 ? 'overdrive' : this.padBoostTimer > 0 ? 'boost' : 'cruise';
    if (nextTint !== this.lastEngineTint) {
      this.lastEngineTint = nextTint;
      this.glider.setEngineTint(nextTint);
    }

    const flameMul =
      (isHangar ? 0.55 : 0.88) +
      Math.sin(this.elapsed * 42) * 0.18 +
      (this.overdriveTimer > 0 ? 0.95 : this.padBoostTimer > 0 ? 0.55 : 0);
    this.glider.thrusterLeft.scale.set(1, 1, flameMul);
    this.glider.thrusterRight.scale.set(1, 1, flameMul);
    this.glider.thrusterCore.scale.set(1, 1, flameMul * 1.12);

    this.glider.shieldAura.visible = this.shieldTimer > 0 && !isHangar;
    if (this.glider.shieldAura.visible) {
      this.glider.shieldAura.rotation.y = this.elapsed * 1.8;
      this.glider.shieldAura.rotation.x = this.elapsed * 0.9;
      const pulse = this.shieldTimer < 2.5 ? 0.94 + Math.sin(this.elapsed * 20) * 0.08 : 1;
      this.glider.shieldAura.scale.setScalar(pulse);
    }

    this.glider.magnetRing.visible = this.magnetTimer > 0 && !isHangar;
    if (this.glider.magnetRing.visible) {
      this.glider.magnetRing.rotation.z = this.elapsed * 3.5;
      this.glider.magnetRing.scale.setScalar(0.95 + Math.sin(this.elapsed * 8) * 0.12);
    }

    this.glider.overdriveRing.visible = this.overdriveTimer > 0 && !isHangar;
    if (this.glider.overdriveRing.visible) {
      this.glider.overdriveRing.rotation.z = -this.elapsed * 6.5;
      this.glider.overdriveRing.scale.setScalar(1.0 + Math.sin(this.elapsed * 16) * 0.14);
    }

    const hideForCockpit =
      (this.mode === 'playing' && this.viewMode === 'cockpit') ||
      (this.mode === 'menu' && this.page === 'hangar' && this.hangarInterior);
    this.glider.body.visible = !hideForCockpit && (this.invulnTimer <= 0 || Math.floor(this.invulnTimer * 18) % 2 === 0);

    // Grounded contact shadow + rotating circular Hangar pad
    const heightAboveDeck = Math.max(0, this.playerY - this.groundY);
    this.glider.shadowBlob.position.set(this.playerX, this.groundY + 0.06, this.playerZ);
    const sScale = Math.max(0.45, 1.05 - heightAboveDeck * 0.11);
    this.glider.shadowBlob.scale.setScalar(sScale);
    (this.glider.shadowBlob.material as THREE.MeshBasicMaterial).opacity = isHangar
      ? 0.45
      : Math.max(0.18, 0.85 - heightAboveDeck * 0.14);

    this.hangarPad.group.visible = isHangar;
    if (isHangar) {
      this.hangarPad.group.position.set(this.playerX, 0.24, this.playerZ);
      this.hangarPad.ringA.rotation.z = this.elapsed * 0.9;
      this.hangarPad.ringB.rotation.z = -this.elapsed * 0.65;
      (this.hangarPad.scanBand.material as THREE.MeshBasicMaterial).opacity =
        0.05 + Math.sin(this.elapsed * 2.2) * 0.025;
      if (!this.hangarDragging) {
        if (this.hangarYawTarget !== null) {
          this.hangarYaw = THREE.MathUtils.lerp(this.hangarYaw, this.hangarYawTarget, Math.min(1, dt * 6));
          if (Math.abs(this.hangarYaw - this.hangarYawTarget) < 0.01) this.hangarYawTarget = null;
        } else {
          this.hangarIdleTimer += dt;
          if (this.hangarIdleTimer > 2.2) {
            // Gentle hero-angle sway so the craft never hides behind the rear gantry arch automatically
            const targetHero = 2.42 + Math.sin(this.elapsed * 0.35) * 0.38;
            this.hangarYaw = THREE.MathUtils.lerp(this.hangarYaw, targetHero, Math.min(1, dt * 1.4));
          }
        }
      }
      this.hangarPitch = THREE.MathUtils.lerp(this.hangarPitch, this.hangarPitchTarget, Math.min(1, dt * 6));
      this.hangarZoom = THREE.MathUtils.lerp(this.hangarZoom, this.hangarZoomTarget, Math.min(1, dt * 7));
    }

    // Update wingtip ribbon contrails attached accurately to the active craft's real wingtips
    this.glider.body.updateWorldMatrix(true, false);
    this.tmpLeftTip.copy(this.glider.wingtipLeftLocal).applyMatrix4(this.glider.body.matrixWorld);
    this.tmpRightTip.copy(this.glider.wingtipRightLocal).applyMatrix4(this.glider.body.matrixWorld);
    const trailInt = isHangar
      ? 0
      : Math.min(
          1,
          (this.overdriveTimer > 0 ? 1.0 : 0) +
            (this.padBoostTimer > 0 ? 0.65 : 0) +
            Math.min(0.6, Math.abs(latVel) * 0.025) +
            (!this.isGrounded ? 0.35 : 0.16),
        );
    const trailHex = this.resolveTrailHex(dt);
    this.effects.update(dt, this.tmpLeftTip, this.tmpRightTip, trailInt, trailHex);
  }

  private resolveTrailHex(dt: number): string {
    if (this.overdriveTimer > 0) return '#ff6ec7';
    if (this.padBoostTimer > 0) return '#ffe066';
    if (this.save.selectedTrail === 'prism') {
      if (dt > 0) this.prismHue = (this.prismHue + dt * 0.65) % 1;
      return `#${this.tmpTrailColor.setHSL(this.prismHue, 0.92, 0.66).getHexString()}`;
    }
    return getTrailDef(this.save.selectedTrail).color;
  }

  private sampleGroundHeight(x: number, z: number): number {
    let best = 0;
    for (const chunk of this.track.chunks) {
      for (const r of chunk.ramps) {
        if (Math.abs(x - r.worldX) > r.halfW + 0.25) continue;
        if (z <= r.zEntry + 0.5 && z >= r.zRampTop) {
          const t = (r.zEntry - z) / (r.zEntry - r.zRampTop);
          best = Math.max(best, THREE.MathUtils.clamp(t, 0, 1) * r.height);
        } else if (z < r.zRampTop && z >= r.zDeckEnd - 0.6) {
          best = Math.max(best, r.height);
        }
      }
    }
    return best;
  }

  private checkCollisions(dt: number, boostMul: number): void {
    const px = this.playerX;
    const pz = this.playerZ;
    const isDucking = this.duckTimer > 0;
    const pHalfW = 0.82;
    const pHalfD = 1.05;
    const pMinY = this.playerY - (isDucking ? 0.35 : 0.45);
    const pMaxY = this.playerY + (isDucking ? 0.28 : 0.72);

    const modeDef = getModeDef(this.save.selectedMode);
    const craftDef = getCraftDef(this.save.selectedCraft);
    const magnetActive = this.magnetTimer > 0;
    const magnetRadiusSq = (16.5 + this.save.upgrades.magnet * 4.5) ** 2;

    for (const chunk of this.track.chunks) {
      const cCenterZ = -chunk.index * CONFIG.CHUNK_LENGTH;
      if (Math.abs(cCenterZ - pz) > CONFIG.CHUNK_LENGTH * 0.9) continue;

      for (const pad of chunk.boostPads) {
        if (pad.triggered) continue;
        if (
          Math.abs(px - pad.worldX) < pad.halfW + 0.6 &&
          Math.abs(pz - pad.worldZ) < pad.halfD &&
          this.playerY - this.groundY < 2.2
        ) {
          pad.triggered = true;
          this.padBoostTimer = Math.max(this.padBoostTimer, 1.35);
          // Do not grant free boost meter while Overdrive is already active
          if (this.overdriveTimer <= 0) {
            this.boostEnergy = Math.min(1, this.boostEnergy + CONFIG.BOOST_GAIN_PAD * boostMul);
          }
          this.perfMomentum = Math.min(1, this.perfMomentum + 0.012);
          const pts = Math.round(100 * this.combo * modeDef.scoreMul);
          this.score += pts;
          this.camShake = Math.max(this.camShake, 0.2);
          this.triggerFlash('#6cf4ff', 0.2);
          this.audio.playBoostPad();
          this.tmpVec.set(pad.worldX, 0.5, pad.worldZ);
          this.particles.burst(this.tmpVec, 14, '#73fff3', 12, 3, 0.9, 0.4);
          this.effects.spawnShockwave(this.tmpVec, '#73fff3', 6.5, 0.42);
          this.spawnWorldPopup(this.tmpVec, `BOOST +${pts}`, '#6cf4ff');
        }
      }

      for (const s of chunk.shards) {
        if (s.collected) continue;
        const dx = px - s.worldX;
        const dy = this.playerY - s.worldY;
        const dz = pz - s.worldZ;
        const distSq = dx * dx + dy * dy + dz * dz;

        if (magnetActive && distSq < magnetRadiusSq) {
          s.magnetized = true;
          s.worldX = THREE.MathUtils.lerp(s.worldX, px, Math.min(1, dt * 14));
          s.worldY = THREE.MathUtils.lerp(s.worldY, this.playerY, Math.min(1, dt * 14));
          s.worldZ = THREE.MathUtils.lerp(s.worldZ, pz, Math.min(1, dt * 14));
          s.mesh.position.set(s.worldX, s.worldY, s.worldZ - (-chunk.index * CONFIG.CHUNK_LENGTH));
        }

        if (distSq < 4.5) {
          s.collected = true;
          s.mesh.visible = false;
          this.shards++;
          this.energyChain++;
          this.energyChainTimer = 1.65;
          if (this.energyChain > this.maxEnergyChain) this.maxEnergyChain = this.energyChain;
          this.perfMomentum = Math.min(1, this.perfMomentum + 0.0035);
          this.score += CONFIG.SHARD_SCORE * this.combo * modeDef.scoreMul;
          this.comboTimer = Math.min(CONFIG.COMBO_DURATION, this.comboTimer + 0.58);
          if (this.overdriveTimer <= 0) {
            this.boostEnergy = Math.min(1, this.boostEnergy + CONFIG.BOOST_GAIN_SHARD * boostMul);
          }
          this.audio.playShard(this.shards % 9);
          this.tmpVec.set(s.worldX, s.worldY, s.worldZ);
          this.particles.burst(this.tmpVec, 7, '#ffe052', 7.5, 5, 0.62, 0.3);

          // Every 5th consecutive shard triggers an Energy Chain surge!
          if (this.energyChain % 5 === 0) {
            const chainPts = Math.round(60 * this.energyChain * modeDef.scoreMul);
            this.score += chainPts;
            if (this.overdriveTimer <= 0) {
              this.boostEnergy = Math.min(1, this.boostEnergy + 0.08 * boostMul);
            }
            this.recordPerfectAction();
            this.audio.playChainMilestone(Math.floor(this.energyChain / 5));
            this.effects.spawnShockwave(this.tmpVec, '#6cf4ff', 6.2, 0.38);
            this.spawnWorldPopup(this.tmpVec, `CHAIN ×${this.energyChain}! +${chainPts}`, '#6cf4ff');
          }
        }
      }

      for (const ring of chunk.skyRings) {
        if (ring.passed) continue;
        if (
          Math.abs(pz - ring.worldZ) < 2.25 &&
          Math.abs(px - ring.worldX) < 2.2 &&
          Math.abs(this.playerY - ring.worldY) < 2.35
        ) {
          ring.passed = true;
          ring.mesh.visible = false;
          this.ringsPassedThisRun++;
          this.recordPerfectAction();
          this.bumpCombo();
          const pts = Math.round(180 * this.combo * modeDef.scoreMul);
          this.score += pts;
          this.perfMomentum = Math.min(1, this.perfMomentum + 0.015);
          if (this.overdriveTimer <= 0) {
            this.boostEnergy = Math.min(1, this.boostEnergy + 0.15 * boostMul);
          }
          this.audio.playSkyRing();
          this.tmpVec.set(ring.worldX, ring.worldY, ring.worldZ);
          this.particles.burst(this.tmpVec, 16, '#ffe066', 12, 3, 0.95, 0.45);
          this.effects.spawnShockwave(this.tmpVec, '#ffe066', 7.4, 0.46);
          this.spawnWorldPopup(this.tmpVec, `SKY RING +${pts}`, '#ffe066');
        }
      }

      for (const gate of chunk.routeGates) {
        if (gate.passed) continue;
        if (Math.abs(pz - gate.worldZ) < 2.2 && Math.abs(px - gate.worldX) < gate.halfW) {
          gate.passed = true;
          this.tmpVec.set(gate.worldX, 2.2, gate.worldZ);
          if (gate.kind === 'fast') {
            this.spawnWorldPopup(this.tmpVec, 'FAST SKYWAY!', '#ff4ca6');
            this.audio.playRouteGate('fast');
          } else if (gate.kind === 'shards') {
            this.spawnWorldPopup(this.tmpVec, 'SHARD ROUTE!', '#ffcb42');
            this.audio.playRouteGate('shards');
          } else {
            this.spawnWorldPopup(this.tmpVec, 'SAFE LANE', '#2be69a');
            this.audio.playRouteGate('safe');
          }
        }
      }

      for (const p of chunk.powerUps) {
        if (p.collected) continue;
        const dx = px - p.worldX;
        const dy = this.playerY - p.baseY;
        const dz = pz - p.worldZ;
        if (dx * dx + dy * dy + dz * dz < 5.6) {
          p.collected = true;
          p.mesh.visible = false;
          this.audio.playPowerUp();
          this.tmpVec.set(p.worldX, p.baseY, p.worldZ);

          if (p.type === 'shield') {
            this.shieldTimer = modeDef.autoShield
              ? 999
              : Math.max(6, CONFIG.SHIELD_DURATION + craftDef.shieldBonusSec + this.save.upgrades.shield * 2.5);
            this.particles.burst(this.tmpVec, 18, '#4ef2ff', 11, 2, 0.95, 0.5);
            this.effects.spawnShockwave(this.tmpVec, '#4ef2ff', 7.5, 0.48);
            this.triggerFlash('#4ef2ff', 0.22);
            this.pushToast('AEGIS SHIELD', '1 CRASH ABSORBED', 'powerup');
          } else if (p.type === 'magnet') {
            this.magnetTimer = CONFIG.MAGNET_DURATION + this.save.upgrades.magnet * 1.8;
            this.particles.burst(this.tmpVec, 18, '#ffba42', 11, 2, 0.95, 0.5);
            this.effects.spawnShockwave(this.tmpVec, '#ffba42', 7.5, 0.48);
            this.triggerFlash('#ffba42', 0.2);
            this.pushToast('SOLAR MAGNET', 'ATTRACT SHARDS', 'powerup');
          } else {
            this.overdriveTimer = Math.min(
              CONFIG.MAX_OVERDRIVE_DURATION,
              Math.max(this.overdriveTimer, CONFIG.OVERDRIVE_DURATION + this.save.upgrades.boost * 0.35),
            );
            this.particles.burst(this.tmpVec, 24, '#ff5eb5', 14, 2, 1.1, 0.55);
            this.effects.spawnShockwave(this.tmpVec, '#ff5eb5', 10, 0.52);
            this.triggerFlash('#ff5eb5', 0.28);
            this.audio.playOverdriveStart();
            this.pushToast('OVERDRIVE!', 'UNSTOPPABLE SURGE', 'boost');
          }
        }
      }

      for (const o of chunk.obstacles) {
        if (o.destroyed) continue;

        const dzAbs = Math.abs(pz - o.worldZ);
        const dxAbs = Math.abs(px - o.worldX);
        const hitX = dxAbs < o.halfW + pHalfW;
        const hitZ = dzAbs < o.halfD + pHalfD;
        const hitY = pMaxY > o.yMin && pMinY < o.yMax;

        if (hitX && hitZ && hitY) {
          if (this.overdriveTimer > 0 || (o.kind === 'crate' && this.padBoostTimer > 0)) {
            this.destroyObstacle(o);
            continue;
          }

          if (this.invulnTimer > 0) continue;

          // Training safety net: clear barrier cleanly with NO free score/combo/challenge exploit!
          if (this.tutorialActive) {
            this.invulnTimer = 1.1;
            this.perfMomentum = Math.max(0, this.perfMomentum - 0.15);
            this.clearObstacleNoReward(o, '#38e8f5');
            const cue =
              o.kind === 'barrierLow'
                ? 'TRY JUMPING (SPACE / ▲)'
                : o.kind === 'archHigh'
                  ? 'TRY DUCKING (S / ▼)'
                  : o.kind === 'crate'
                    ? 'HIT THE BOOST PAD FIRST!'
                    : 'TRY STEERING (A/D OR ◀/▶)';
            this.pushToast('TRAINING SHIELD', cue, 'powerup');
            continue;
          }

          if (this.shieldTimer > 0) {
            this.shieldTimer = 0;
            this.shieldHitsThisRun++;
            this.perfectStreak = 0;
            this.perfectTier = 0;
            this.invulnTimer = 1.65;
            this.perfMomentum = Math.max(0, this.perfMomentum - 0.26);
            if (modeDef.autoShield) this.autoShieldCooldown = 8.0;
            // Crashing into a wall with a shield saves your life — no bonus smash points/combo!
            this.clearObstacleNoReward(o, '#4ef2ff');
            this.hitstopTimer = 0.05;
            this.camShake = 0.55;
            this.triggerFlash('#4ef2ff', 0.42);
            this.audio.playShieldBreak();
            this.pushToast('SHIELD SAVED!', undefined, 'powerup');
            continue;
          }

          // Emergency Eject: 1 dramatic recovery launch per run before Game Over!
          if (!this.tutorialActive && this.ejectReady) {
            this.ejectReady = false;
            this.ejectUsed = true;
            this.invulnTimer = 2.4;
            this.velY = 17.5;
            this.isGrounded = false;
            this.combo = 1;
            this.comboTimer = 0;
            this.perfectStreak = 0;
            this.perfectTier = 0;
            this.energyChain = 0;
            this.energyChainTimer = 0;
            this.perfMomentum = Math.max(0, this.perfMomentum - 0.35);
            this.hitstopTimer = 0.07;
            this.camShake = 0.72;
            this.triggerFlash('#ffbe3b', 0.52);
            this.audio.playEject();
            for (const c of this.track.chunks) {
              for (const nearObs of c.obstacles) {
                if (!nearObs.destroyed && Math.abs(nearObs.worldZ - pz) < 18) {
                  this.clearObstacleNoReward(nearObs, '#ffbe3b');
                }
              }
            }
            this.pushToast('EMERGENCY EJECT!', '1/1 SAVE USED', 'boost');
            continue;
          }

          this.triggerCrash();
          return;
        }

        // Fair Close Call: tight proximity, once per row Z, never during Overdrive/invuln/tutorial
        if (
          !o.nearMissed &&
          !this.tutorialActive &&
          this.overdriveTimer <= 0 &&
          this.invulnTimer <= 0 &&
          pz < o.worldZ - 0.8 &&
          pz > o.worldZ - 4.6 &&
          dxAbs < o.halfW + 2.45 &&
          hitY &&
          Math.abs(o.worldZ - this.lastNearMissZ) > 6.5
        ) {
          o.nearMissed = true;
          this.lastNearMissZ = o.worldZ;
          this.nearMisses++;
          this.replayHighlightTime = this.replayRunTime;
          this.recordPerfectAction();
          this.perfMomentum = Math.min(1, this.perfMomentum + 0.02);
          this.bumpCombo();
          const bonus = Math.round(CONFIG.NEARMISS_SCORE * this.combo * modeDef.scoreMul);
          this.score += bonus;
          this.boostEnergy = Math.min(1, this.boostEnergy + CONFIG.BOOST_GAIN_NEARMISS * boostMul);
          this.audio.playNearMiss();
          this.tmpVec.set(px, this.playerY + 1.2, pz);
          this.spawnWorldPopup(this.tmpVec, `CLOSE ×${this.combo} +${bonus}`, '#58f2ff');
        }
      }
    }
  }

  private clearObstacleNoReward(
    o: { destroyed: boolean; mesh: THREE.Group; worldX: number; worldZ: number },
    tintColor: string,
  ): void {
    o.destroyed = true;
    o.mesh.visible = false;
    this.tmpVec.set(o.worldX, 1.35, o.worldZ);
    this.particles.burst(this.tmpVec, 18, tintColor, 14, 16, 0.9, 0.46);
    this.effects.spawnShockwave(this.tmpVec, tintColor, 7.2, 0.44);
  }

  private destroyObstacle(
    o: { destroyed: boolean; mesh: THREE.Group; worldX: number; worldZ: number; kind: string },
    tintColor?: string,
  ): void {
    o.destroyed = true;
    o.mesh.visible = false;
    this.smashed++;
    this.perfMomentum = Math.min(1, this.perfMomentum + 0.015);
    this.bumpCombo();
    if (this.tutorialActive && o.kind === 'crate' && !this.tutorialBoostDone) {
      this.tutorialBoostDone = true;
      this.completeTutorial();
    }
    const pts = Math.round(
      (o.kind === 'crate' ? CONFIG.CRATE_SMASH_SCORE : CONFIG.OBSTACLE_SMASH_SCORE) *
        this.combo *
        getModeDef(this.save.selectedMode).scoreMul,
    );
    this.score += pts;
    this.camShake = Math.max(this.camShake, 0.36);
    this.hitstopTimer = 0.032;
    this.audio.playSmash();
    this.tmpVec.set(o.worldX, 1.35, o.worldZ);
    const col = tintColor ?? (o.kind === 'crate' ? '#ffb742' : o.kind === 'laserGate' ? '#ff4ca6' : '#ff6b57');
    this.particles.burst(this.tmpVec, 24, col, 17, 22, 1.05, 0.56);
    this.particles.burst(this.tmpVec, 10, '#d8e0eb', 12, 19, 0.72, 0.48);
    this.effects.spawnShockwave(this.tmpVec, col, 8.2, 0.44);
    this.spawnWorldPopup(this.tmpVec, `SMASH +${pts}`, '#ffcf54');
  }

  private bumpCombo(): void {
    this.combo = Math.min(CONFIG.MAX_COMBO, this.combo + 1);
    this.maxCombo = Math.max(this.maxCombo, this.combo);
    this.comboTimer = CONFIG.COMBO_DURATION;
  }

  private recordPerfectAction(): void {
    if (this.tutorialActive) return;
    this.perfectStreak++;
    const nextTier = Math.floor(this.perfectStreak / 3);
    if (nextTier > this.perfectTier) {
      this.perfectTier = Math.min(4, nextTier);
      this.maxPerfectTier = Math.max(this.maxPerfectTier, this.perfectTier);
      this.audio.playPerfectTier();
      this.tmpVec.set(this.playerX, this.playerY + 1.1, this.playerZ);
      this.effects.spawnShockwave(this.tmpVec, '#2be69a', 7.2, 0.44);
      this.pushToast(`PERFECT FLIGHT ×${this.perfectTier}`, `+${Math.min(3, this.perfectTier) * 15}% SCORE`, 'medal');
    }
  }

  private triggerCrash(): void {
    this.mode = 'gameover';
    this.gameOverLockTimer = 0.55;
    this.hitstopTimer = 0.075;
    this.camShake = 0.85;
    this.crashSpin = 1;
    this.triggerFlash('#ff5e5b', 0.45);
    this.audio.playCrash();

    const modeId = this.save.selectedMode;
    const finalScore = Math.round(this.score);
    const dist = Math.floor(this.distance);
    this.lastMedal = computeMedal(dist);

    if (finalScore > this.save.bestScores[modeId]) {
      this.save.bestScores[modeId] = finalScore;
      this.isNewBest = true;
    }

    // Save local Ghost Rival replay when setting a new best or creating first run ghost
    if (this.ghostRecord.length >= 2 && (this.isNewBest || this.ghostPlayback.length === 0)) {
      saveGhostPath(modeId, this.ghostRecord);
    }

    // Track visited world cities
    if (!this.save.citiesPlayed.includes(modeId)) {
      this.save.citiesPlayed = [...this.save.citiesPlayed, modeId];
    }

    // Save into personal Top-5 Runs leaderboard
    const updatedRuns = [
      ...this.save.topRuns,
      {
        score: finalScore,
        distance: dist,
        mode: modeId,
        craft: this.save.selectedCraft,
        medal: this.lastMedal,
        timestamp: Date.now(),
      },
    ]
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
    this.save.topRuns = updatedRuns;

    // Evaluate & reward Run Challenges
    let bonusShards = 0;
    this.save.challenges = this.save.challenges.map((ch) => {
      const value =
        ch.kind === 'shards'
          ? this.shards
          : ch.kind === 'nearmiss'
            ? this.nearMisses
            : ch.kind === 'smash'
              ? this.smashed
              : dist;
      if (value >= ch.target) {
        bonusShards += ch.reward;
        this.pushToast('CHALLENGE CLEAR!', `+${ch.reward} SHARDS`, 'medal');
        return createNextChallenge(ch.kind, ch.target);
      }
      return { ...ch, progress: Math.max(ch.progress, value) };
    });

    this.save.shardBank += this.shards + bonusShards;
    this.save.stats.totalRuns++;
    this.save.stats.totalDistance += dist;
    this.save.stats.totalShards += this.shards + bonusShards;
    this.save.stats.maxCombo = Math.max(this.save.stats.maxCombo, this.maxCombo);
    this.save.stats.totalSmashed += this.smashed;
    this.save.stats.totalNearMisses += this.nearMisses;

    // Deterministic date-seeded Daily Challenge reward
    const daily = getDailyChallenge();
    if (daily.dateKey !== this.save.dailyClaimedDate && modeId === daily.track && dist >= daily.targetDist) {
      this.save.dailyClaimedDate = daily.dateKey;
      this.save.shardBank += daily.reward;
      this.save.stats.totalShards += daily.reward;
      this.pushToast('DAILY CLEAR!', `+${daily.reward} SHARDS`, 'medal');
    }

    // Evaluate newly unlocked Badges & Achievements
    let achBonus = 0;
    for (const ach of ACHIEVEMENTS) {
      if (this.save.unlockedAchievements.includes(ach.id)) continue;
      if (ach.check(this.save, dist)) {
        this.save.unlockedAchievements = [...this.save.unlockedAchievements, ach.id];
        achBonus += ach.reward;
        this.pushToast('ACHIEVEMENT!', `${ach.title} +◆${ach.reward}`, 'medal');
      }
    }
    if (achBonus > 0) {
      this.save.shardBank += achBonus;
      this.save.stats.totalShards += achBonus;
    }

    // Evaluate newly completed Flight Contracts (zero-DB skill missions)
    const runContractStats = {
      distance: dist,
      shieldHits: this.shieldHitsThisRun,
      ejectUsed: this.ejectUsed,
      maxEnergyChain: this.maxEnergyChain,
      sonicZonesCleared: this.sonicZonesCleared,
      maxPerfectTier: this.maxPerfectTier,
      ringsPassed: this.ringsPassedThisRun,
    };
    let contractBonus = 0;
    for (const fc of FLIGHT_CONTRACTS) {
      if (this.save.completedContracts.includes(fc.id)) continue;
      if (fc.check(runContractStats)) {
        this.save.completedContracts = [...this.save.completedContracts, fc.id];
        contractBonus += fc.reward;
        this.contractsClearedThisRun++;
        this.pushToast('CONTRACT CLEAR!', `${fc.title} +◆${fc.reward}`, 'medal');
      }
    }
    if (contractBonus > 0) {
      this.save.shardBank += contractBonus;
      this.save.stats.totalShards += contractBonus;
    }

    persistSave(this.save);
    this.callbacks.onSaveChanged(this.save);

    this.tmpVec.set(this.playerX, this.playerY, this.playerZ);
    this.particles.burst(this.tmpVec, 38, '#ff6e59', 19, 18, 1.25, 0.78);
    this.particles.burst(this.tmpVec, 20, '#fff2c2', 14, 10, 0.9, 0.6);
    this.effects.spawnShockwave(this.tmpVec, '#ff5e5b', 11, 0.65);
    this.emitHud();
  }

  private stepReplay(dt: number): void {
    const frames = this.replayFrames;
    if (frames.length < 2) {
      this.exitReplay();
      return;
    }
    const maxT = frames[frames.length - 1].t;
    this.replayElapsed += dt * (this.replaySlowMo ? 0.45 : 1.0);
    if (this.replayElapsed >= maxT) {
      this.replayElapsed = 0;
      this.effects.reset(frames[0].x, frames[0].y, frames[0].z);
      this.track.reset(true, false, getModeDef(this.save.selectedMode).theme, frames[0].z);
    }

    let idx = 0;
    while (idx < frames.length - 2 && frames[idx + 1].t < this.replayElapsed) idx++;
    const f0 = frames[idx];
    const f1 = frames[idx + 1];
    const span = Math.max(0.001, f1.t - f0.t);
    const a = THREE.MathUtils.clamp((this.replayElapsed - f0.t) / span, 0, 1);

    this.playerX = THREE.MathUtils.lerp(f0.x, f1.x, a);
    this.playerY = THREE.MathUtils.lerp(f0.y, f1.y, a);
    this.playerZ = THREE.MathUtils.lerp(f0.z, f1.z, a);
    this.replaySpeedKmh = Math.round(THREE.MathUtils.lerp(f0.speedKmh, f1.speedKmh, a));
    this.replayScore = Math.round(THREE.MathUtils.lerp(f0.score, f1.score, a));

    this.glider.root.position.set(this.playerX, this.playerY, this.playerZ);
    this.glider.body.visible = true;
    this.glider.body.rotation.z = THREE.MathUtils.lerp(f0.bank, f1.bank, a);
    this.glider.body.rotation.x = THREE.MathUtils.lerp(f0.pitch, f1.pitch, a);
    this.glider.body.rotation.y = this.glider.body.rotation.z * 0.25;
    const sqY = f0.duck ? 0.54 : 1.0;
    this.glider.body.scale.set(f0.duck ? 1.18 : 1.0, sqY, 1.0);
    this.glider.shadowBlob.position.set(this.playerX, 0.06, this.playerZ);
    this.glider.shieldAura.visible = f0.shield;
    this.glider.overdriveRing.visible = f0.overdrive;

    this.glider.body.updateWorldMatrix(true, false);
    this.tmpLeftTip.copy(this.glider.wingtipLeftLocal).applyMatrix4(this.glider.body.matrixWorld);
    this.tmpRightTip.copy(this.glider.wingtipRightLocal).applyMatrix4(this.glider.body.matrixWorld);
    this.effects.update(dt, this.tmpLeftTip, this.tmpRightTip, f0.overdrive ? 1.0 : 0.45, this.resolveTrailHex(dt));

    this.track.update(this.playerZ, this.elapsed, true);
    this.audio.updateAmbient(dt, {
      context: 'replay',
      speedRatio: 0.48,
      overdrive: f0.overdrive,
      sonicZone: false,
      combo: 2,
      cockpit: false,
      weather: this.weatherEvent,
      craftId: this.save.selectedCraft,
    });
  }

  private stepGameOver(dt: number): void {
    if (this.gameOverLockTimer > 0) this.gameOverLockTimer = Math.max(0, this.gameOverLockTimer - dt);
    this.currentSpeed = THREE.MathUtils.lerp(this.currentSpeed, 0, Math.min(1, dt * 4.5));
    if (this.crashSpin > 0) {
      this.glider.body.rotation.z += dt * 4.2 * this.crashSpin;
      this.glider.body.rotation.x += dt * 1.6 * this.crashSpin;
      this.crashSpin = Math.max(0, this.crashSpin - dt * 0.85);
    }
    this.audio.updateAmbient(dt, {
      context: 'gameover',
      speedRatio: 0,
      overdrive: false,
      sonicZone: false,
      combo: 1,
      cockpit: false,
      weather: 'clear',
      craftId: this.save.selectedCraft,
    });
  }

  private updateEnvironmentAndCamera(dt: number): void {
    const modeDef = getModeDef(this.save.selectedMode);
    if (modeDef.theme !== 'nature') {
      copyBiome(CITY_BIOMES[modeDef.theme], this.currentBiome);
      this.lastBiomeProgress01 = (this.distance % 500) / 500;
      this.nextBiomeName = modeDef.shortLabel;
    } else {
      const biomeProgress = modeDef.startBiomeProgress + this.distance / CONFIG.BIOME_LENGTH;
      sampleBiomePalette(biomeProgress, this.currentBiome);
      const wrapped = ((biomeProgress % BIOMES.length) + BIOMES.length) % BIOMES.length;
      this.lastBiomeProgress01 = wrapped - Math.floor(wrapped);
      this.nextBiomeName = BIOMES[(Math.floor(wrapped) + 1) % BIOMES.length].name;

      if (this.mode === 'playing' && this.currentBiome.name !== this.lastBiomeName) {
        this.lastBiomeName = this.currentBiome.name;
        this.audio.playBiomeShift();
        this.pushToast(this.currentBiome.name, 'BIOME SHIFT', 'biome');
      }
    }

    // Optional Time-of-Day lighting override (auto | day | sunset | night)
    const tod = this.save.settings.timeOfDay;
    if (tod === 'day') {
      this.currentBiome.id = 'canyon';
      this.currentBiome.skyTop.lerp(this.todTargetTop.set('#1f7fe8'), 0.65);
      this.currentBiome.skyMid.lerp(this.todTargetMid.set('#7ecbff'), 0.65);
      this.currentBiome.skyHorizon.lerp(this.todTargetHor.set('#ffeac8'), 0.55);
      this.currentBiome.fogColor.lerp(this.todTargetFog.set('#dceeff'), 0.5);
      this.currentBiome.sunColor.lerp(this.todTargetSun.set('#fff6de'), 0.65);
      this.currentBiome.sunElevation = 0.45;
      this.currentBiome.sunIntensity = Math.max(this.currentBiome.sunIntensity, 2.45);
      this.currentBiome.hemiSky.lerp(this.todTargetHemi.set('#a8daff'), 0.6);
    } else if (tod === 'sunset') {
      this.currentBiome.id = 'sunset';
      this.currentBiome.skyTop.lerp(this.todTargetTop.set('#3d2f6e'), 0.62);
      this.currentBiome.skyMid.lerp(this.todTargetMid.set('#d97662'), 0.62);
      this.currentBiome.skyHorizon.lerp(this.todTargetHor.set('#ffc773'), 0.7);
      this.currentBiome.fogColor.lerp(this.todTargetFog.set('#f5ab78'), 0.55);
      this.currentBiome.sunColor.lerp(this.todTargetSun.set('#ffcf87'), 0.75);
      this.currentBiome.sunElevation = 0.19;
      this.currentBiome.sunIntensity = 2.25;
      this.currentBiome.hemiSky.lerp(this.todTargetHemi.set('#ffbe98'), 0.55);
    } else if (tod === 'night') {
      this.currentBiome.id = 'dusk';
      this.currentBiome.skyTop.lerp(this.todTargetTop.set('#081028'), 0.8);
      this.currentBiome.skyMid.lerp(this.todTargetMid.set('#142854'), 0.78);
      this.currentBiome.skyHorizon.lerp(this.todTargetHor.set('#27477a'), 0.72);
      this.currentBiome.fogColor.lerp(this.todTargetFog.set('#14254a'), 0.68);
      this.currentBiome.sunColor.lerp(this.todTargetSun.set('#9ec5ff'), 0.65);
      this.currentBiome.sunElevation = 0.09;
      this.currentBiome.sunIntensity = 1.15;
      this.currentBiome.hemiSky.lerp(this.todTargetHemi.set('#3b5b9e'), 0.7);
    }

    // Dynamic Weather lighting tint (storm darkening & sandstorm warm haze)
    if (this.weatherEvent === 'storm') {
      this.currentBiome.skyTop.lerp(this.weatherMistColor.set('#0f1b33'), 0.55);
      this.currentBiome.skyMid.lerp(this.weatherMistColor.set('#22324d'), 0.5);
      this.currentBiome.fogColor.lerp(this.weatherMistColor.set('#2d4059'), 0.5);
      this.currentBiome.fogDensity = Math.max(this.currentBiome.fogDensity, 0.0048);
    } else if (this.weatherEvent === 'sandstorm') {
      this.currentBiome.fogColor.lerp(this.weatherMistColor.set('#e0a96a'), 0.62);
      this.currentBiome.skyHorizon.lerp(this.weatherMistColor.set('#d99b59'), 0.58);
      this.currentBiome.fogDensity = Math.max(this.currentBiome.fogDensity * 1.48, 0.0056);
    }

    // Drive curved-world shader uniforms smoothly
    const curveOn = this.save.settings.curvedHorizon && this.save.settings.graphics !== 'balanced';
    const curveTarget = this.mode === 'menu' && this.page === 'hangar' ? 0 : curveOn ? 0.00054 : 0;
    worldCurveUniforms.uCurveAmount.value = THREE.MathUtils.lerp(
      worldCurveUniforms.uCurveAmount.value,
      curveTarget,
      Math.min(1, dt * 4),
    );
    worldCurveUniforms.uCurveOriginZ.value = this.playerZ;
    worldCurveUniforms.uMistColor.value.copy(this.currentBiome.fogColor);
    const baseMist = this.currentBiome.id === 'dusk' ? 0.38 : this.currentBiome.id === 'sunset' ? 0.32 : 0.26;
    worldCurveUniforms.uMistStrength.value = this.weatherEvent === 'sandstorm' ? 0.55 : baseMist;
    worldCurveUniforms.uSunScatterColor.value.copy(this.currentBiome.sunColor);
    worldCurveUniforms.uSunDir.value.copy(this.skyAndWater.sunDirection);
    worldCurveUniforms.uWindTime.value = this.elapsed;

    // Refresh procedural Sky-IBL cubemap only when city/TOD/hangar state meaningfully shifts
    const nextEnv = this.skyIBL.sync(
      this.pmrem,
      this.currentBiome,
      this.skyAndWater.sunDirection,
      this.mode === 'menu' && this.page === 'hangar',
    );
    if (nextEnv) this.scene.environment = nextEnv;

    this.applyBiomeMaterials();
    this.skyAndWater.update(dt, this.elapsed, this.playerZ, this.currentBiome, modeDef.theme, this.weatherEvent, this.weatherDir);

    const sunDir = this.skyAndWater.sunDirection;
    this.sunLight.position.set(
      this.playerX + sunDir.x * 75,
      Math.max(24, sunDir.y * 75),
      this.playerZ + sunDir.z * 75 - 16,
    );
    this.sunLight.target.position.set(this.playerX, 0, this.playerZ - 18);
    this.sunLight.color.copy(this.currentBiome.sunColor);
    this.sunLight.intensity = this.currentBiome.sunIntensity;

    this.hemiLight.color.copy(this.currentBiome.hemiSky);
    this.hemiLight.groundColor.copy(this.currentBiome.hemiGround);
    this.rimLight.color.copy(this.currentBiome.rimColor);

    this.fog.color.copy(this.currentBiome.fogColor);
    this.fog.density = this.currentBiome.fogDensity;

    // Roadside dusk lamps glow warmly in Sunset & cyan-amber in Starlight Dusk
    this.mats.lampGlow.color.set(
      this.currentBiome.id === 'dusk' ? '#5ef7ff' : this.currentBiome.id === 'sunset' ? '#ffc459' : '#fff7e0',
    );

    this.mats.boostPad.map!.offset.y -= dt * 2.4;

    const speedIntensity =
      this.mode === 'playing'
        ? Math.min(
            1,
            (this.overdriveTimer > 0 ? 0.9 : 0) +
              (this.padBoostTimer > 0 ? 0.55 : 0) +
              Math.max(0, (this.currentSpeed - modeDef.baseSpeed) / Math.max(10, modeDef.maxSpeed - modeDef.baseSpeed)) *
                0.45,
          )
        : 0;

    this.particles.update(dt, this.playerZ, speedIntensity);

    if (this.flashAlpha > 0) {
      this.flashAlpha = Math.max(0, this.flashAlpha - dt * 1.45);
    }

    // Universal aspect-ratio FOV solver using cached viewport dimensions (zero layout thrash)
    const w = this.vpW;
    const h = this.vpH;
    const aspect = w / h;
    const isPortrait = aspect < 0.98;
    const isUltrawide = aspect > 2.2;
    const isShortLandscape = h <= 520 && aspect >= 1.2;

    let baseFov = 56;
    let camPull = 0;
    if (aspect < 1.35) {
      // Closer, bolder mobile framing: keep 3 lanes crisp without making the glider tiny!
      const targetHfovRad = THREE.MathUtils.degToRad(THREE.MathUtils.clamp(42 + aspect * 22, 46, 72));
      const idealVfovDeg = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(targetHfovRad / 2) / Math.max(0.36, aspect)));
      baseFov = THREE.MathUtils.clamp(idealVfovDeg, 56, 72);
      camPull = Math.min(1.6, Math.max(0, 1.0 - aspect) * 2.5);
    } else if (isUltrawide) {
      baseFov = THREE.MathUtils.clamp(56 - (aspect - 2.2) * 5.0, 48, 56);
    }

    const inHangarInterior = this.mode === 'menu' && this.page === 'hangar' && this.hangarInterior;
    const useDynamicFov = this.save.settings.dynamicFov;
    const cockpitFovBoost = (this.mode === 'playing' && this.viewMode === 'cockpit') || inHangarInterior ? 11 : 0;
    const targetFov =
      this.mode === 'menu'
        ? this.page === 'hangar'
          ? inHangarInterior
            ? Math.min(82, baseFov + cockpitFovBoost)
            : THREE.MathUtils.clamp(isPortrait ? 58 : 44, 42, 60)
          : baseFov
        : Math.min(86, baseFov + cockpitFovBoost + (useDynamicFov ? speedIntensity * (isPortrait ? 6.5 : 10.5) : 0));
    const nextFov = THREE.MathUtils.lerp(this.camera.fov, targetFov, Math.min(1, dt * 3.8));
    if (Math.abs(nextFov - this.camera.fov) > 0.025) {
      this.camera.fov = nextFov;
      this.camera.updateProjectionMatrix();
    }

    if (this.mode === 'menu') {
      if (this.page === 'hangar') {
        const stackedBottom = w <= 860 && !isShortLandscape;
        if (this.hangarInterior) {
          // Sit directly inside the pilot seat to showcase every jet's unique live cockpit!
          const eyeY = this.playerY + 1.04;
          const shiftX = stackedBottom ? 0 : isUltrawide ? -0.06 : -0.14;
          this.tmpTargetPos.set(this.playerX + shiftX, eyeY, this.playerZ - 0.52);
          this.tmpLook.set(
            this.playerX + Math.sin(this.hangarLookYaw) * 14,
            eyeY - 0.18 + Math.sin(this.hangarLookPitch) * 8,
            this.playerZ - 26,
          );
          this.camPos.lerp(this.tmpTargetPos, Math.min(1, dt * 8));
          this.camLook.lerp(this.tmpLook, Math.min(1, dt * 8));
        } else {
        // Portrait width solver guarantees the entire 4.6m wingspan fits with generous breathing room!
        const minPortraitR = 3.55 / Math.max(0.22, Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * aspect);
        const r = stackedBottom ? THREE.MathUtils.clamp(Math.max(this.hangarZoom, minPortraitR), 9.6, 17.5) : this.hangarZoom;
        const rHoriz = r * Math.cos(this.hangarPitch);
        const yOff = r * Math.sin(this.hangarPitch);
        if (stackedBottom) {
          this.tmpTargetPos.set(
            this.playerX + Math.sin(this.hangarYaw) * rHoriz,
            this.playerY + 0.45 + yOff + Math.sin(this.elapsed * 0.6) * 0.12,
            this.playerZ + Math.cos(this.hangarYaw) * rHoriz,
          );
          this.tmpLook.set(this.playerX, this.playerY - 1.15, this.playerZ);
        } else {
          // Shift along camera's ACTUAL screen-right vector so every angle (HERO, COCKPIT, TOP, THRUSTERS) clears the right dock!
          const rightX = Math.cos(this.hangarYaw);
          const rightZ = -Math.sin(this.hangarYaw);
          const panRight = isShortLandscape ? 1.55 : isUltrawide ? 1.3 : 1.78;
          this.tmpTargetPos.set(
            this.playerX + Math.sin(this.hangarYaw) * rHoriz + rightX * panRight,
            this.playerY + 0.3 + yOff + Math.sin(this.elapsed * 0.6) * 0.12,
            this.playerZ + Math.cos(this.hangarYaw) * rHoriz + rightZ * panRight,
          );
          this.tmpLook.set(
            this.playerX + rightX * panRight,
            this.playerY - 0.18,
            this.playerZ + rightZ * panRight,
          );
        }
        this.camPos.lerp(this.tmpTargetPos, Math.min(1, dt * 6));
        this.camLook.lerp(this.tmpLook, Math.min(1, dt * 7));
        }
      } else {
      const orbitX = Math.sin(this.elapsed * 0.28) * (isPortrait ? 2.4 : 5.2) + this.playerX * 0.4;
      const orbitY = (isPortrait ? 4.1 : 4.55) + Math.cos(this.elapsed * 0.22) * 0.55;
      const orbitZ = this.playerZ + (isPortrait ? 9.0 : 11.4) + camPull * 0.4 + Math.sin(this.elapsed * 0.18) * 1.1;
        this.tmpTargetPos.set(orbitX, orbitY, orbitZ);
        this.tmpLook.set(this.playerX * 0.5, isPortrait ? 3.5 : isShortLandscape ? 3.1 : 4.1, this.playerZ - 22);
        this.camPos.lerp(this.tmpTargetPos, Math.min(1, dt * 4));
        this.camLook.lerp(this.tmpLook, Math.min(1, dt * 5));
      }
    } else if (this.mode === 'replay') {
      if (this.replayCamera === 'side') {
        this.tmpTargetPos.set(this.playerX + 9.2, this.playerY + 2.6, this.playerZ + 1.8);
        this.tmpLook.set(this.playerX, this.playerY + 0.4, this.playerZ - 1.5);
      } else if (this.replayCamera === 'top') {
        this.tmpTargetPos.set(this.playerX, this.playerY + 18.5, this.playerZ + 6.5);
        this.tmpLook.set(this.playerX, this.playerY, this.playerZ - 4.0);
      } else if (this.replayCamera === 'orbit') {
        const ang = this.elapsed * 0.65;
        this.tmpTargetPos.set(this.playerX + Math.sin(ang) * 11.2, this.playerY + 4.4, this.playerZ + Math.cos(ang) * 11.2);
        this.tmpLook.set(this.playerX, this.playerY + 0.4, this.playerZ - 1.5);
      } else {
        this.tmpTargetPos.set(this.playerX * 0.72, this.playerY + 4.4, this.playerZ + 10.2);
        this.tmpLook.set(this.playerX * 0.5, this.playerY + 1.1, this.playerZ - 16);
      }
      this.camPos.lerp(this.tmpTargetPos, Math.min(1, dt * 6));
      this.camLook.lerp(this.tmpLook, Math.min(1, dt * 7));
    } else if (this.mode === 'gameover') {
      this.tmpTargetPos.set(this.playerX + 4.8, this.playerY + 5.6, this.playerZ + 13.5 + camPull * 0.45);
      this.tmpLook.set(this.playerX, this.playerY + 0.5, this.playerZ - 2);
      this.camPos.lerp(this.tmpTargetPos, Math.min(1, dt * 3.5));
      this.camLook.lerp(this.tmpLook, Math.min(1, dt * 4));
    } else if (this.mode === 'playing' && this.viewMode === 'cockpit') {
      // High-visibility bubble-canopy eye height seeing all 3 lanes & oncoming hazards clearly above the dash!
      const eyeY = this.playerY + (this.duckTimer > 0 ? 0.38 : 1.04);
      this.camPos.set(this.playerX, eyeY, this.playerZ - 0.52);
      this.camLook.set(
        this.playerX + this.latVelSmooth * 0.08,
        eyeY - 0.22 + THREE.MathUtils.clamp(this.velY * 0.04, -0.5, 0.5),
        this.playerZ - 26,
      );
    } else if (this.launchSwoopTimer > 0) {
      // Exciting swooping front-3/4 launch camera pulling smoothly behind thrusters
      const swoopT = 1 - this.launchSwoopTimer / 0.78;
      const ease = 1 - Math.pow(1 - swoopT, 3);
      const startX = this.playerX + 5.2;
      const startY = this.playerY + 3.1;
      const startZ = this.playerZ - 4.5;
      const endX = this.playerX * (isPortrait ? 0.56 : 0.68);
      const endY = (isPortrait ? 4.35 : 5.25) + camPull * 0.2 + this.playerY * 0.42;
      const endZ = this.playerZ + (isPortrait ? 8.35 : 10.4) + camPull * 0.6;
      this.camPos.set(
        THREE.MathUtils.lerp(startX, endX, ease),
        THREE.MathUtils.lerp(startY, endY, ease),
        THREE.MathUtils.lerp(startZ, endZ, ease),
      );
      this.camLook.set(this.playerX * 0.45, this.playerY * 0.35 + (isPortrait ? 1.45 : 1.65), this.playerZ - 18 * ease);
    } else {
      // Closer mobile chase camera (~40% larger ship & clearer upcoming obstacles!)
      const camX = this.playerX * (isPortrait ? 0.56 : 0.68);
      const camY = (isPortrait ? 4.35 : 5.25) + camPull * 0.2 + this.playerY * 0.42 + (this.duckTimer > 0 ? -0.45 : 0);
      const camZ = this.playerZ + (isPortrait ? 8.35 : 10.4) + camPull * 0.6 - speedIntensity * 0.7;
      this.tmpTargetPos.set(camX, camY, camZ);
      this.tmpLook.set(this.playerX * 0.45, this.playerY * 0.35 + (isPortrait ? 1.45 : 1.65), this.playerZ - 18);
      this.camPos.lerp(this.tmpTargetPos, Math.min(1, dt * 10.5));
      this.camLook.lerp(this.tmpLook, Math.min(1, dt * 12));
    }

    let sx = 0;
    let sy = 0;
    if (this.camShake > 0.005) {
      sx = (Math.random() - 0.5) * this.camShake * 1.1;
      sy = (Math.random() - 0.5) * this.camShake * 0.85;
      this.camShake *= Math.exp(-10 * dt);
    } else {
      this.camShake = 0;
    }

    // Subtle cinematic Dutch horizon bank when carving lanes at high speed
    // Smooth curved skyway bending in horizon shader during Aero Drift curves!
    const targetBendX = this.mode === 'playing' && this.driftActive && !this.bossActive ? this.driftDir * 0.00145 : 0;
    this.curveBendSmooth = THREE.MathUtils.lerp(this.curveBendSmooth, targetBendX, Math.min(1, dt * 1.4));
    worldCurveUniforms.uCurveBendX.value = this.curveBendSmooth;

    const targetRoll =
      this.mode === 'playing'
        ? THREE.MathUtils.clamp(
            -this.latVelSmooth * (this.viewMode === 'cockpit' ? 0.0045 : 0.0022) -
              (this.driftActive ? this.driftDir * 0.055 : 0),
            -0.13,
            0.13,
          )
        : 0;
    this.camRoll = THREE.MathUtils.lerp(this.camRoll, targetRoll, Math.min(1, dt * 9));
    this.camera.up.set(Math.sin(this.camRoll), Math.cos(this.camRoll), 0);

    this.camera.position.set(this.camPos.x + sx, this.camPos.y + sy, this.camPos.z);
    this.camera.lookAt(this.camLook);

    // Drive bespoke 3D jet cockpit interior, steering yoke/stick, throttle & live dash gauges
    const cockpitVisible = (this.mode === 'playing' && this.viewMode === 'cockpit') || inHangarInterior;
    const spdSpan = Math.max(1, modeDef.maxSpeed - modeDef.baseSpeed);
    const speedRatio01 = inHangarInterior
      ? 0.52 + Math.sin(this.elapsed * 0.72) * 0.36
      : THREE.MathUtils.clamp((this.currentSpeed - modeDef.baseSpeed) / spdSpan, 0, 1);
    const steerNorm = inHangarInterior
      ? Math.sin(this.elapsed * 0.95) * 0.58
      : THREE.MathUtils.clamp(this.latVelSmooth / 16.5, -1, 1);
    const pitchNorm = inHangarInterior
      ? Math.sin(this.elapsed * 0.65) * 0.25
      : this.duckTimer > 0
        ? -0.9
        : THREE.MathUtils.clamp(this.velY / 14, -1, 1);
    const stackedHangar = w <= 860 && !isShortLandscape;
    this.cockpit.update({
      dt,
      elapsed: this.elapsed,
      visible: cockpitVisible,
      aspect: this.vpW / Math.max(1, this.vpH),
      fovDeg: this.camera.fov,
      steerNorm,
      pitchNorm,
      speedKmh: inHangarInterior ? 168 + Math.round(Math.sin(this.elapsed * 0.72) * 72) : Math.round(this.currentSpeed * 3.6),
      speedRatio01,
      distance: inHangarInterior ? 420 : Math.floor(this.distance),
      combo: inHangarInterior ? 4 : this.combo,
      boostEnergy01: inHangarInterior ? 0.5 + Math.sin(this.elapsed * 0.5) * 0.45 : this.boostEnergy,
      overdrive: inHangarInterior ? false : this.overdriveTimer > 0,
      sonicZone: inHangarInterior ? false : this.sonicZoneActive,
      shieldActive: inHangarInterior ? true : this.shieldTimer > 0,
      ejectReady: this.ejectReady || inHangarInterior,
      jumping: inHangarInterior ? false : !this.isGrounded,
      ducking: inHangarInterior ? false : this.duckTimer > 0,
      hazardAlert: inHangarInterior ? 'none' : this.hazardAlert,
      hangarOffsetX: inHangarInterior && !stackedHangar ? -0.14 : 0,
      skyColorHex: `#${this.currentBiome.skyHorizon.getHexString()}`,
      sunColorHex: `#${this.currentBiome.sunColor.getHexString()}`,
      lightningFlash01: this.weatherEvent === 'storm' && this.flashColor === '#e0f2fe' ? this.flashAlpha : 0,
      weatherEvent: inHangarInterior ? 'clear' : this.weatherEvent,
      driftCharge01: inHangarInterior ? 0 : this.driftCharge,
    });
  }

  private applyBiomeMaterials(): void {
    const b = this.currentBiome;
    this.mats.trackDeck.color.copy(b.trackBase);
    this.mats.trackSide.color.copy(b.rockSecondary);
    this.mats.curbA.color.copy(b.trackCurbA);
    this.mats.curbB.color.copy(b.trackCurbB);
    this.mats.rockPrimary.color.copy(b.rockPrimary);
    this.mats.rockSecondary.color.copy(b.rockSecondary);
    this.mats.foliagePrimary.color.copy(b.foliagePrimary);
    this.mats.foliageSecondary.color.copy(b.foliageSecondary);
    this.mats.foliagePrimaryCard.color.copy(b.foliagePrimary).multiplyScalar(1.12);
    this.mats.foliageSecondaryCard.color.copy(b.foliageSecondary).multiplyScalar(1.1);
    this.mats.accent.color.copy(b.accent);
    this.mats.guideStrip.color.copy(b.trackCurbA);
  }

  private spawnWorldPopup(worldPos: THREE.Vector3, text: string, color: string): void {
    if (!this.callbacks.onWorldPopup) return;
    const now = performance.now();
    // Rate-limit popups tightly on phones so high combos never flood the road!
    if (now - this.lastPopupAt < (this.isTouchUI ? 280 : 120)) return;
    this.lastPopupAt = now;
    this.tmpProj.copy(worldPos).project(this.camera);
    if (this.tmpProj.z > 1) return;
    const xPct = THREE.MathUtils.clamp((this.tmpProj.x * 0.5 + 0.5) * 100, 18, 82);
    // Keep popups strictly in upper sky band so oncoming hazards remain 100% visible!
    const yPct = THREE.MathUtils.clamp(
      (-this.tmpProj.y * 0.5 + 0.5) * 100,
      14,
      this.isTouchUI ? 32 : 46,
    );
    this.callbacks.onWorldPopup({
      id: this.nextPopupId++,
      xPct,
      yPct,
      text,
      color,
    });
  }

  private triggerFlash(color: string, alpha: number): void {
    this.flashColor = color;
    this.flashAlpha = Math.max(this.flashAlpha, alpha);
  }

  private pushToast(text: string, sub: string | undefined, kind: ToastKind): void {
    this.callbacks.onToast({
      id: this.nextToastId++,
      text,
      sub,
      kind,
    });
  }

  public emitHud(): void {
    const modeDef = getModeDef(this.save.selectedMode);
    const speedRatio01 = Math.max(
      0,
      Math.min(1, (this.currentSpeed - modeDef.baseSpeed) / Math.max(10, modeDef.maxSpeed - modeDef.baseSpeed)),
    );
    const speedIntensity =
      this.mode === 'playing'
        ? Math.min(
            1,
            (this.overdriveTimer > 0 ? 0.9 : 0) +
              (this.padBoostTimer > 0 ? 0.55 : 0) +
              speedRatio01 * 0.45,
          )
        : 0;

    const flowLabel = this.tutorialActive
      ? 'TRAINING'
      : this.perfMomentum < 0.2
        ? 'CRUISING'
        : this.perfMomentum < 0.45
          ? 'WARMING UP'
          : this.perfMomentum < 0.7
            ? 'LOCKED IN'
            : this.perfMomentum < 0.9
              ? 'FLOW STATE'
              : 'HYPER FLOW';

    const tutDoneCount =
      (this.tutorialSteerDone ? 1 : 0) +
      (this.tutorialJumpDone ? 1 : 0) +
      (this.tutorialDuckDone ? 1 : 0) +
      (this.tutorialBoostDone ? 1 : 0);

    const tutHint =
      this.tutorialStep === 'steer'
        ? '◀  STEER AROUND THE WALL  ▶'
        : this.tutorialStep === 'jump'
          ? '▲  JUMP OVER THE BARRIER'
          : this.tutorialStep === 'duck'
            ? '▼  DUCK UNDER THE GATE'
            : this.tutorialStep === 'boost'
              ? '⚡ HIT BOOST PAD & SMASH PODS'
              : '';

    const isTouch = this.isTouchUI;
    const tutSub =
      this.tutorialStep === 'steer'
        ? isTouch
          ? 'Swipe left/right or tap ◀ ▶'
          : 'Press A / D or Arrow keys'
        : this.tutorialStep === 'jump'
          ? isTouch
            ? 'Swipe up or tap ▲'
            : 'Press SPACE / W / ↑'
          : this.tutorialStep === 'duck'
            ? isTouch
              ? 'Swipe down or tap ▼'
              : 'Hold S / ↓ to slide low'
            : this.tutorialStep === 'boost'
              ? 'Ride cyan chevrons straight into amber pods!'
              : '';

    this.callbacks.onHudUpdate({
      mode: this.mode,
      page: this.page,
      trackMode: this.save.selectedMode,
      score: this.mode === 'replay' ? this.replayScore : Math.round(this.score),
      bestScore: Math.max(this.save.bestScores[this.save.selectedMode], Math.round(this.score)),
      isNewBest: this.isNewBest,
      medal: this.lastMedal,
      distance: Math.floor(this.distance),
      speedKmh: this.mode === 'replay' ? this.replaySpeedKmh : Math.round(this.currentSpeed * 3.6),
      speedRatio01,
      flowLabel,
      perfMomentum01: this.perfMomentum,
      tutorialActive: this.tutorialActive,
      tutorialStep: this.tutorialStep,
      tutorialHint: tutHint,
      tutorialSub: tutSub,
      tutorialDoneCount: tutDoneCount,
      shards: this.shards,
      shardBank: this.save.shardBank,
      combo: this.combo,
      comboTimer01: this.combo > 1 ? Math.max(0, Math.min(1, this.comboTimer / CONFIG.COMBO_DURATION)) : 0,
      maxCombo: this.maxCombo,
      nearMisses: this.nearMisses,
      smashed: this.smashed,
      boostEnergy01: this.boostEnergy,
      boostReady: this.boostEnergy >= CONFIG.BOOST_MIN_ACTIVATE && this.overdriveTimer <= 0,
      overdriveActive: this.overdriveTimer > 0,
      shieldActive: this.shieldTimer > 0,
      shieldTimeLeft: this.shieldTimer > 100 ? 99 : this.shieldTimer,
      magnetTimeLeft: this.magnetTimer,
      overdriveTimeLeft: this.overdriveTimer,
      biomeName: this.currentBiome.name,
      nextBiomeName: this.nextBiomeName,
      biomeProgress01: this.lastBiomeProgress01,
      muted: this.audio.isMuted(),
      flashAlpha: this.flashAlpha,
      flashColor: this.flashColor,
      speedIntensity,
      autoShieldCooldown: this.autoShieldCooldown,
      viewMode: this.viewMode,
      hazardAlert: this.hazardAlert,
      playerBankDeg: Math.round(THREE.MathUtils.radToDeg(this.glider.body.rotation.z)),
      weatherEvent: this.weatherEvent,
      weatherDir: this.weatherDir,
      weatherTimeLeft: this.weatherTimer,
      replayAvailable: this.replayFrames.length >= 10,
      replayProgress01:
        this.replayFrames.length > 1
          ? THREE.MathUtils.clamp(this.replayElapsed / Math.max(0.001, this.replayFrames[this.replayFrames.length - 1].t), 0, 1)
          : 0,
      replayCamera: this.replayCamera,
      replaySlowMo: this.replaySlowMo,
      replayHasHighlight: this.replayHighlightTime !== null,
      energyChain: this.energyChain,
      energyChainTimer01: this.energyChain > 0 ? THREE.MathUtils.clamp(this.energyChainTimer / 1.65, 0, 1) : 0,
      sonicZoneActive: this.sonicZoneActive,
      perfectStreak: this.perfectStreak,
      perfectTier: this.perfectTier,
      ejectReady: this.ejectReady,
      contractsClearedThisRun: this.contractsClearedThisRun,
      driftActive: this.driftActive,
      driftCharge01: this.driftCharge,
      driftDir: this.driftDir,
      bossActive: this.bossActive,
      bossWave: this.bossWave,
      bossStatusText: !this.bossActive
        ? ''
        : this.bossPhase === 'enter'
          ? 'BOSS INCOMING · 3 WAVES'
          : this.bossPhase === 'telegraph'
            ? `BOSS ${this.bossWave}/3 · AVOID ${this.bossTargetLane === 0 ? 'LEFT' : this.bossTargetLane === 1 ? 'MID' : 'RIGHT'}`
            : this.bossPhase === 'fire'
              ? `BOSS ${this.bossWave}/3 · FIRING!`
              : `BOSS ${this.bossWave}/3 · RELOADING`,
      countdownText: this.countdownText,
    });
  }

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    this.canvas.removeEventListener('pointerdown', this.onCanvasPointerDown);
    window.removeEventListener('pointermove', this.onCanvasPointerMove);
    window.removeEventListener('pointerup', this.onCanvasPointerUp);
    this.canvas.removeEventListener('wheel', this.onCanvasWheel);
    this.skyAndWater.dispose();
    this.glider.dispose();
    this.cockpit.dispose();
    this.bossRig.dispose();
    this.ghostRig.dispose();
    this.effects.dispose();
    this.hangarPad.dispose();
    this.particles.dispose();
    this.mats.dispose();
    this.cityMats.dispose();
    this.textures.dispose();
    this.skyIBL.dispose();
    this.composerTarget?.dispose();
    this.pmrem.dispose();
    this.composer.dispose();
    this.renderer.dispose();
  }
}
