import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { SoundEngine } from './audio';
import { BIOMES, cloneBiome, sampleBiomePalette } from './biomes';
import { ParticlePool } from './particles';
import { getCraftDef, getLiveryDef, getModeDef, persistSave } from './storage';
import { createGameTextures, GameTextures } from './textures';
import {
  AppPage,
  CONFIG,
  CraftId,
  GameMode,
  GraphicsQuality,
  HudSnapshot,
  LiveryId,
  PlayerSave,
  ToastEvent,
  ToastKind,
  TrackModeId,
  UPGRADE_COSTS,
} from './types';
import { buildPlayerGlider, createSharedMaterials, PlayerGliderRig, SharedMaterials } from './world/props';
import { SkyAndWater } from './world/skyAndWater';
import { TrackManager } from './world/trackManager';

export interface EngineCallbacks {
  onHudUpdate: (snap: HudSnapshot) => void;
  onToast: (toast: ToastEvent) => void;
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
  private envRT: THREE.WebGLRenderTarget;

  private readonly sunLight: THREE.DirectionalLight;
  private readonly hemiLight: THREE.HemisphereLight;
  private readonly rimLight: THREE.DirectionalLight;

  private readonly textures: GameTextures;
  private readonly mats: SharedMaterials;
  private readonly skyAndWater: SkyAndWater;
  private readonly track: TrackManager;
  private readonly glider: PlayerGliderRig;
  private readonly particles: ParticlePool;

  private readonly currentBiome = cloneBiome(BIOMES[0]);
  private lastBiomeName = BIOMES[0].name;

  private rafId = 0;
  private lastTime = 0;
  private elapsed = 0;
  private hudAccum = 0;
  private trailAccum = 0;
  private nextToastId = 1;

  // Navigation & Game state
  private page: AppPage = 'home';
  private mode: GameMode = 'menu';
  private score = 0;
  private isNewBest = false;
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
  private currentSpeed: number = CONFIG.BASE_SPEED;
  private padBoostTimer = 0;

  // Power-ups & Boost
  private boostEnergy = 0.25;
  private overdriveTimer = 0;
  private shieldTimer = 0;
  private magnetTimer = 0;
  private invulnTimer = 0;
  private autoShieldCooldown = 0;

  // Juice & Camera
  private camShake = 0;
  private camPos = new THREE.Vector3(0, 5.2, 11.5);
  private camLook = new THREE.Vector3(0, 3.2, -18);
  private hitstopTimer = 0;
  private flashAlpha = 0;
  private flashColor = '#ffffff';
  private crashSpin = 0;

  private autopilotCooldown = 0;

  private readonly tmpVec = new THREE.Vector3();
  private readonly tmpLook = new THREE.Vector3();
  private readonly tmpTargetPos = new THREE.Vector3();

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
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.fog = new THREE.FogExp2(this.currentBiome.fogColor.getHex(), this.currentBiome.fogDensity);
    this.scene.fog = this.fog;

    // Realistic sky/ambient cubemap reflections via PMREMGenerator
    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRT = this.pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = 0.42;

    this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.25, 760);

    // Subtle post-processing bloom composer
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.22,
      0.34,
      0.92,
    );
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());

    // Three-point stylized daylight lighting rig
    this.hemiLight = new THREE.HemisphereLight(
      this.currentBiome.hemiSky,
      this.currentBiome.hemiGround,
      1.24,
    );
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(this.currentBiome.sunColor, this.currentBiome.sunIntensity);
    this.sunLight.castShadow = true;
    const shadowSize = save.settings.graphics === 'high' ? 2048 : 1024;
    this.sunLight.shadow.mapSize.set(shadowSize, shadowSize);
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 220;
    const d = 44;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.04;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.rimLight = new THREE.DirectionalLight(this.currentBiome.rimColor, 1.08);
    this.rimLight.position.set(-24, 22, 34);
    this.scene.add(this.rimLight);

    // World modules
    this.textures = createGameTextures();
    this.mats = createSharedMaterials(this.textures);
    this.skyAndWater = new SkyAndWater(this.currentBiome);
    this.scene.add(this.skyAndWater.group);

    this.track = new TrackManager(this.mats);
    this.scene.add(this.track.group);

    this.glider = buildPlayerGlider(
      save.selectedCraft,
      getLiveryDef(save.selectedLivery),
      this.mats,
    );
    this.scene.add(this.glider.root);
    this.scene.add(this.glider.shadowBlob);

    this.particles = new ParticlePool();
    this.scene.add(this.particles.group);

    this.enterMenu('home');

    window.addEventListener('resize', this.handleResize);
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  private readonly handleResize = (): void => {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    this.bloomPass.setSize(w, h);
  };

  // --- Pre-game page navigation & customization actions ---

  public setPage(page: AppPage): void {
    this.page = page;
    if (this.mode !== 'menu') {
      this.enterMenu(page);
      return;
    }
    this.emitHud();
  }

  public selectOrBuyCraft(craftId: CraftId): boolean {
    const def = getCraftDef(craftId);
    const unlocked = this.save.unlockedCrafts.includes(craftId);
    if (!unlocked) {
      if (this.save.shardBank < def.cost) return false;
      this.save.shardBank -= def.cost;
      this.save.unlockedCrafts = [...this.save.unlockedCrafts, craftId];
      this.audio.unlock();
      this.audio.playPowerUp();
      this.pushToast(`${def.name}`, 'UNLOCKED!', 'powerup');
    }
    this.save.selectedCraft = craftId;
    this.glider.setCraftAndLivery(craftId, getLiveryDef(this.save.selectedLivery));
    persistSave(this.save);
    this.callbacks.onSaveChanged(this.save);
    return true;
  }

  public selectLivery(liveryId: LiveryId): void {
    this.save.selectedLivery = liveryId;
    this.glider.setCraftAndLivery(this.save.selectedCraft, getLiveryDef(liveryId));
    persistSave(this.save);
    this.callbacks.onSaveChanged(this.save);
  }

  public selectTrackMode(modeId: TrackModeId): void {
    this.save.selectedMode = modeId;
    persistSave(this.save);
    this.callbacks.onSaveChanged(this.save);
    const modeDef = getModeDef(modeId);
    sampleBiomePalette(modeDef.startBiomeProgress, this.currentBiome);
    this.applyBiomeMaterials();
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
    persistSave(this.save);
    this.callbacks.onSaveChanged(this.save);
    this.emitHud();
  }

  public resetProgress(freshSave: PlayerSave): void {
    this.save = freshSave;
    this.glider.setCraftAndLivery(this.save.selectedCraft, getLiveryDef(this.save.selectedLivery));
    this.audio.setSettings(
      this.save.settings.muted,
      this.save.settings.musicEnabled,
      this.save.settings.sfxVolume,
    );
    this.applyGraphicsQuality(this.save.settings.graphics);
    persistSave(this.save);
    this.callbacks.onSaveChanged(this.save);
    this.emitHud();
  }

  private applyGraphicsQuality(q: GraphicsQuality): void {
    const size = q === 'high' ? 2048 : 1024;
    if (this.sunLight.shadow.mapSize.x !== size) {
      this.sunLight.shadow.mapSize.set(size, size);
      this.sunLight.shadow.map?.dispose();
      this.sunLight.shadow.map = null;
    }
  }

  // --- Gameplay controls ---

  public startRun(): void {
    this.audio.unlock();
    this.resetSimulation('playing');
    this.callbacks.onRunStarted?.();
    const modeDef = getModeDef(this.save.selectedMode);
    this.audio.playBoostPad();
    this.pushToast(modeDef.name, 'GO!', 'boost');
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
    if (this.mode === 'gameover' || this.mode === 'paused') {
      this.startRun();
    }
  }

  public shiftLane(dir: -1 | 1): void {
    if (this.mode !== 'playing') return;
    this.audio.unlock();
    const target = Math.max(0, Math.min(2, this.lane + dir));
    if (target !== this.lane) {
      this.lane = target;
      this.audio.playLaneShift(dir);
    } else {
      this.laneBufferDir = dir;
      this.laneBufferTimer = CONFIG.LANE_BUFFER;
    }
  }

  public jump(): void {
    if (this.mode === 'gameover') {
      this.startRun();
      return;
    }
    if (this.mode !== 'playing') return;
    this.audio.unlock();
    this.jumpBufferTimer = CONFIG.JUMP_BUFFER;
  }

  public duck(): void {
    if (this.mode !== 'playing') return;
    this.audio.unlock();
    if (!this.isGrounded) {
      this.velY = Math.min(this.velY, CONFIG.FAST_DROP_VELOCITY);
      this.duckTimer = CONFIG.DUCK_DURATION * 0.65;
      this.audio.playDuck();
    } else {
      this.duckTimer = CONFIG.DUCK_DURATION;
      this.audio.playDuck();
      this.tmpVec.set(this.playerX, this.groundY + 0.15, this.playerZ + 0.8);
      this.particles.burst(this.tmpVec, 6, '#ffe5b8', 6, 8, 0.7, 0.3);
    }
  }

  public activateBoost(): void {
    if (this.mode !== 'playing') return;
    this.audio.unlock();
    if (this.overdriveTimer > 0) return;
    if (this.boostEnergy < CONFIG.BOOST_MIN_ACTIVATE) return;

    const scale = Math.max(0.55, this.boostEnergy);
    this.boostEnergy = 0;
    this.overdriveTimer = (CONFIG.OVERDRIVE_DURATION + this.save.upgrades.boost * 0.45) * scale;
    this.camShake = Math.max(this.camShake, 0.35);
    this.triggerFlash('#ff85c0', 0.28);
    this.audio.playOverdriveStart();
    this.pushToast('OVERDRIVE!', 'SMASH THROUGH BARRIERS', 'boost');
    this.tmpVec.set(this.playerX, this.playerY, this.playerZ);
    this.particles.burst(this.tmpVec, 24, '#ff6ec7', 16, 4, 1.15, 0.52);
  }

  private resetSimulation(targetMode: GameMode): void {
    this.mode = targetMode;
    this.score = 0;
    this.isNewBest = false;
    this.distance = 0;
    this.shards = 0;
    this.combo = 1;
    this.comboTimer = 0;
    this.maxCombo = 1;
    this.nearMisses = 0;
    this.smashed = 0;

    const modeDef = getModeDef(this.save.selectedMode);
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
    this.currentSpeed = targetMode === 'menu' ? 28 : modeDef.baseSpeed;
    this.padBoostTimer = 0;

    this.boostEnergy = targetMode === 'playing' ? 0.22 + this.save.upgrades.boost * 0.05 : 0.6;
    this.overdriveTimer = 0;
    this.shieldTimer = targetMode === 'playing' && modeDef.autoShield ? 999 : 0;
    this.magnetTimer = 0;
    this.invulnTimer = 0;
    this.autoShieldCooldown = 0;
    this.camShake = 0;
    this.hitstopTimer = 0;
    this.flashAlpha = 0;
    this.crashSpin = 0;

    sampleBiomePalette(modeDef.startBiomeProgress, this.currentBiome);
    this.lastBiomeName = this.currentBiome.name;
    this.applyBiomeMaterials();
    this.particles.clear();
    this.track.reset(targetMode === 'menu');

    this.glider.setCraftAndLivery(this.save.selectedCraft, getLiveryDef(this.save.selectedLivery));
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
      this.audio.updateAmbient(rawDt, false, 0, false);
      this.renderFrame();
      return;
    }

    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= rawDt;
      this.renderFrame();
      return;
    }

    this.elapsed += rawDt;

    if (this.mode === 'menu') {
      this.stepMenuAutopilot(rawDt);
    } else if (this.mode === 'playing') {
      this.stepPlaying(rawDt);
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
    if (this.save.settings.graphics === 'high') {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }

  private stepMenuAutopilot(dt: number): void {
    // Pause forward cruising gently during Hangar inspection so camera orbits cleanly around the ship
    const menuSpeed = this.page === 'hangar' ? 5.5 : 27;
    this.currentSpeed = THREE.MathUtils.lerp(this.currentSpeed, menuSpeed, Math.min(1, dt * 4));
    this.playerZ -= this.currentSpeed * dt;
    this.distance = Math.abs(this.playerZ);

    if (this.page === 'hangar') {
      this.lane = 1;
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
    this.audio.updateAmbient(dt, false, 0, false);
  }

  private stepPlaying(dt: number): void {
    const modeDef = getModeDef(this.save.selectedMode);
    const craftDef = getCraftDef(this.save.selectedCraft);

    const ramp = Math.min(1, this.distance / CONFIG.SPEED_RAMP_DIST);
    const baseCruise = THREE.MathUtils.lerp(
      modeDef.baseSpeed + craftDef.speedBonus,
      modeDef.maxSpeed + craftDef.speedBonus,
      Math.pow(ramp, 0.85),
    );

    if (this.padBoostTimer > 0) this.padBoostTimer -= dt;
    if (this.overdriveTimer > 0) this.overdriveTimer = Math.max(0, this.overdriveTimer - dt);
    if (this.magnetTimer > 0) this.magnetTimer = Math.max(0, this.magnetTimer - dt);
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.duckTimer > 0) this.duckTimer = Math.max(0, this.duckTimer - dt);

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

    const targetSpeed =
      baseCruise +
      (this.padBoostTimer > 0 ? CONFIG.BOOST_PAD_BONUS : 0) +
      (this.overdriveTimer > 0 ? CONFIG.OVERDRIVE_BONUS : 0);

    this.currentSpeed = THREE.MathUtils.lerp(this.currentSpeed, targetSpeed, Math.min(1, dt * 6.5));
    const moveZ = this.currentSpeed * dt;
    this.playerZ -= moveZ;
    this.distance += moveZ;
    this.score +=
      moveZ *
      modeDef.scoreMul *
      (this.overdriveTimer > 0 ? 1.85 : 1.0) *
      (1 + (this.combo - 1) * 0.16);

    // Passive boost trickle scaled by craft & capacitor upgrade
    const boostMul = craftDef.boostRateMul * (1 + this.save.upgrades.boost * 0.14);
    if (this.overdriveTimer <= 0) {
      this.boostEnergy = Math.min(1, this.boostEnergy + dt * 0.012 * boostMul);
    }

    if (this.combo > 1) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.combo = 1;
        this.comboTimer = 0;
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

    this.trailAccum += dt;
    if (this.trailAccum >= (this.overdriveTimer > 0 ? 0.018 : 0.03)) {
      this.trailAccum = 0;
      const trailCol = this.overdriveTimer > 0 ? '#ff6ec7' : this.padBoostTimer > 0 ? '#fff08a' : '#7efcff';
      for (const ox of [-0.62, 0.62]) {
        this.tmpVec.set(this.playerX + ox, this.playerY - 0.02, this.playerZ + 1.85);
        this.particles.spawn({
          pos: this.tmpVec,
          vel: new THREE.Vector3((Math.random() - 0.5) * 1.4, (Math.random() - 0.3) * 0.9, 6 + Math.random() * 4),
          color: trailCol,
          life: 0.24,
          startScale: this.overdriveTimer > 0 ? 0.65 : 0.42,
          endScale: 0.02,
          gravity: -1.2,
        });
      }
    }

    const speedRatio = Math.max(
      0,
      Math.min(1, (this.currentSpeed - modeDef.baseSpeed) / Math.max(10, modeDef.maxSpeed - modeDef.baseSpeed)),
    );
    this.audio.updateAmbient(dt, true, speedRatio, this.overdriveTimer > 0);
  }

  private stepLateralAndHover(dt: number, isMenu: boolean): void {
    const craftDef = getCraftDef(this.save.selectedCraft);
    const targetX = CONFIG.LANE_OFFSETS[this.lane];
    const prevX = this.playerX;
    this.playerX = THREE.MathUtils.lerp(
      this.playerX,
      targetX,
      1 - Math.exp(-CONFIG.LANE_SPRING * craftDef.laneSpringMul * dt),
    );
    const latVel = (this.playerX - prevX) / Math.max(dt, 0.001);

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
        }
      }
    }

    const targetRestY = this.groundY + (this.duckTimer > 0 ? CONFIG.HOVER_HEIGHT * 0.4 : CONFIG.HOVER_HEIGHT);

    if (this.isGrounded) {
      if (this.groundY < prevGround - 0.8) {
        this.isGrounded = false;
        this.velY = 4.5;
      } else {
        this.playerY = THREE.MathUtils.lerp(this.playerY, targetRestY, Math.min(1, dt * 22));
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
          this.camShake = Math.max(this.camShake, hard ? 0.22 : 0.08);
          this.tmpVec.set(this.playerX, this.groundY + 0.14, this.playerZ);
          this.particles.burst(this.tmpVec, hard ? 12 : 6, '#f5dec2', hard ? 8.5 : 5, 11, 0.78, 0.36);
        }
      }
    }

    const bob = this.isGrounded ? Math.sin(this.elapsed * 7.2) * (this.page === 'hangar' ? 0.14 : 0.08) : 0;
    this.glider.root.position.set(this.playerX, this.playerY + bob, this.playerZ);

    const bankTarget = THREE.MathUtils.clamp(-latVel * 0.032, -0.52, 0.52);
    const pitchTarget = this.isGrounded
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

    const flameMul =
      0.85 + Math.sin(this.elapsed * 42) * 0.22 + (this.overdriveTimer > 0 ? 0.95 : this.padBoostTimer > 0 ? 0.55 : 0);
    this.glider.thrusterLeft.scale.set(1, 1, flameMul);
    this.glider.thrusterRight.scale.set(1, 1, flameMul);
    this.glider.thrusterCore.scale.set(1, 1, flameMul * 1.1);

    this.glider.shieldAura.visible = this.shieldTimer > 0;
    if (this.shieldTimer > 0) {
      this.glider.shieldAura.rotation.y = this.elapsed * 1.8;
      this.glider.shieldAura.rotation.x = this.elapsed * 0.9;
      const pulse = this.shieldTimer < 2.5 ? 0.94 + Math.sin(this.elapsed * 20) * 0.08 : 1;
      this.glider.shieldAura.scale.setScalar(pulse);
    }

    this.glider.magnetRing.visible = this.magnetTimer > 0;
    if (this.magnetTimer > 0) {
      this.glider.magnetRing.rotation.z = this.elapsed * 3.5;
      this.glider.magnetRing.scale.setScalar(0.95 + Math.sin(this.elapsed * 8) * 0.12);
    }

    this.glider.overdriveRing.visible = this.overdriveTimer > 0;
    if (this.overdriveTimer > 0) {
      this.glider.overdriveRing.rotation.z = -this.elapsed * 6.5;
      this.glider.overdriveRing.scale.setScalar(1.0 + Math.sin(this.elapsed * 16) * 0.14);
    }

    this.glider.body.visible = this.invulnTimer <= 0 || Math.floor(this.invulnTimer * 18) % 2 === 0;

    const heightAboveDeck = Math.max(0, this.playerY - this.groundY);
    this.glider.shadowBlob.position.set(this.playerX, this.groundY + 0.06, this.playerZ);
    const sScale = Math.max(0.45, 1.05 - heightAboveDeck * 0.11);
    this.glider.shadowBlob.scale.setScalar(sScale);
    (this.glider.shadowBlob.material as THREE.MeshBasicMaterial).opacity = Math.max(0.18, 0.85 - heightAboveDeck * 0.14);
  }

  private sampleGroundHeight(x: number, z: number): number {
    let best = 0;
    for (const chunk of this.track.chunks) {
      for (const r of chunk.ramps) {
        if (Math.abs(x - r.worldX) > r.halfW + 0.55) continue;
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
          this.padBoostTimer = 1.7;
          this.boostEnergy = Math.min(1, this.boostEnergy + CONFIG.BOOST_GAIN_PAD * boostMul);
          this.score += 100 * this.combo;
          this.camShake = Math.max(this.camShake, 0.2);
          this.triggerFlash('#6cf4ff', 0.2);
          this.audio.playBoostPad();
          this.tmpVec.set(pad.worldX, 0.5, pad.worldZ);
          this.particles.burst(this.tmpVec, 14, '#73fff3', 12, 3, 0.9, 0.4);
          this.pushToast('BOOST!', `+${100 * this.combo}`, 'boost');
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
          this.score += CONFIG.SHARD_SCORE * this.combo * modeDef.scoreMul;
          this.comboTimer = Math.min(CONFIG.COMBO_DURATION, this.comboTimer + 0.58);
          this.boostEnergy = Math.min(1, this.boostEnergy + CONFIG.BOOST_GAIN_SHARD * boostMul);
          this.audio.playShard(this.shards % 9);
          this.tmpVec.set(s.worldX, s.worldY, s.worldZ);
          this.particles.burst(this.tmpVec, 7, '#ffe052', 7.5, 5, 0.62, 0.3);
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
            this.triggerFlash('#4ef2ff', 0.22);
            this.pushToast('AEGIS SHIELD', '1 CRASH ABSORBED', 'powerup');
          } else if (p.type === 'magnet') {
            this.magnetTimer = CONFIG.MAGNET_DURATION + this.save.upgrades.magnet * 1.8;
            this.particles.burst(this.tmpVec, 18, '#ffba42', 11, 2, 0.95, 0.5);
            this.triggerFlash('#ffba42', 0.2);
            this.pushToast('SOLAR MAGNET', 'ATTRACT SHARDS', 'powerup');
          } else {
            this.overdriveTimer = Math.max(
              this.overdriveTimer,
              CONFIG.OVERDRIVE_DURATION + this.save.upgrades.boost * 0.45,
            );
            this.particles.burst(this.tmpVec, 24, '#ff5eb5', 14, 2, 1.1, 0.55);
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

          if (this.shieldTimer > 0) {
            this.shieldTimer = 0;
            this.invulnTimer = 1.65;
            if (modeDef.autoShield) this.autoShieldCooldown = 8.0;
            this.destroyObstacle(o, '#4ef2ff');
            this.hitstopTimer = 0.05;
            this.camShake = 0.55;
            this.triggerFlash('#4ef2ff', 0.42);
            this.audio.playShieldBreak();
            this.pushToast('SHIELD SAVED!', undefined, 'powerup');
            continue;
          }

          this.triggerCrash();
          return;
        }

        if (!o.nearMissed && pz < o.worldZ - 0.8 && pz > o.worldZ - 5.2 && dxAbs < o.halfW + 3.2 && hitY) {
          o.nearMissed = true;
          this.nearMisses++;
          this.bumpCombo();
          const bonus = Math.round(CONFIG.NEARMISS_SCORE * this.combo * modeDef.scoreMul);
          this.score += bonus;
          this.boostEnergy = Math.min(1, this.boostEnergy + CONFIG.BOOST_GAIN_NEARMISS * boostMul);
          this.audio.playNearMiss();
          this.pushToast('CLOSE CALL', `+${bonus} · ×${this.combo}`, 'nearmiss');
        }
      }
    }
  }

  private destroyObstacle(
    o: { destroyed: boolean; mesh: THREE.Group; worldX: number; worldZ: number; kind: string },
    tintColor?: string,
  ): void {
    o.destroyed = true;
    o.mesh.visible = false;
    this.smashed++;
    this.bumpCombo();
    const pts = Math.round(
      (o.kind === 'crate' ? CONFIG.CRATE_SMASH_SCORE : CONFIG.OBSTACLE_SMASH_SCORE) *
        this.combo *
        getModeDef(this.save.selectedMode).scoreMul,
    );
    this.score += pts;
    this.camShake = Math.max(this.camShake, 0.34);
    this.hitstopTimer = 0.032;
    this.audio.playSmash();
    this.tmpVec.set(o.worldX, 1.35, o.worldZ);
    const col = tintColor ?? (o.kind === 'crate' ? '#ffb742' : o.kind === 'laserGate' ? '#ff4ca6' : '#ff6b57');
    this.particles.burst(this.tmpVec, 22, col, 16, 22, 1.05, 0.56);
    this.pushToast(o.kind === 'crate' ? 'SMASH!' : 'OBLITERATED!', `+${pts}`, 'smash');
  }

  private bumpCombo(): void {
    this.combo = Math.min(CONFIG.MAX_COMBO, this.combo + 1);
    this.maxCombo = Math.max(this.maxCombo, this.combo);
    this.comboTimer = CONFIG.COMBO_DURATION;
  }

  private triggerCrash(): void {
    this.mode = 'gameover';
    this.hitstopTimer = 0.075;
    this.camShake = 0.85;
    this.crashSpin = 1;
    this.triggerFlash('#ff5e5b', 0.45);
    this.audio.playCrash();

    const modeId = this.save.selectedMode;
    const finalScore = Math.round(this.score);
    if (finalScore > this.save.bestScores[modeId]) {
      this.save.bestScores[modeId] = finalScore;
      this.isNewBest = true;
    }

    // Bank collected shards & update lifetime career stats
    this.save.shardBank += this.shards;
    this.save.stats.totalRuns++;
    this.save.stats.totalDistance += Math.floor(this.distance);
    this.save.stats.totalShards += this.shards;
    this.save.stats.maxCombo = Math.max(this.save.stats.maxCombo, this.maxCombo);
    this.save.stats.totalSmashed += this.smashed;
    this.save.stats.totalNearMisses += this.nearMisses;
    persistSave(this.save);
    this.callbacks.onSaveChanged(this.save);

    this.tmpVec.set(this.playerX, this.playerY, this.playerZ);
    this.particles.burst(this.tmpVec, 38, '#ff6e59', 19, 18, 1.25, 0.78);
    this.particles.burst(this.tmpVec, 20, '#fff2c2', 14, 10, 0.9, 0.6);
    this.emitHud();
  }

  private stepGameOver(dt: number): void {
    this.currentSpeed = THREE.MathUtils.lerp(this.currentSpeed, 0, Math.min(1, dt * 4.5));
    if (this.crashSpin > 0) {
      this.glider.body.rotation.z += dt * 4.2 * this.crashSpin;
      this.glider.body.rotation.x += dt * 1.6 * this.crashSpin;
      this.crashSpin = Math.max(0, this.crashSpin - dt * 0.85);
    }
    this.audio.updateAmbient(dt, false, 0, false);
  }

  private updateEnvironmentAndCamera(dt: number): void {
    const modeDef = getModeDef(this.save.selectedMode);
    const biomeProgress = modeDef.startBiomeProgress + this.distance / CONFIG.BIOME_LENGTH;
    sampleBiomePalette(biomeProgress, this.currentBiome);
    if (this.mode === 'playing' && this.currentBiome.name !== this.lastBiomeName) {
      this.lastBiomeName = this.currentBiome.name;
      this.pushToast(this.currentBiome.name, 'BIOME SHIFT', 'biome');
    }

    this.applyBiomeMaterials();
    this.skyAndWater.update(dt, this.elapsed, this.playerZ, this.currentBiome);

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

    // Universal aspect-ratio FOV solver: preserves clear 3-lane width from foldables (0.4) to super-ultrawide (3.5+)
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    const aspect = w / h;
    const isPortrait = aspect < 0.98;
    const isUltrawide = aspect > 2.2;
    const isShortLandscape = h <= 520 && aspect >= 1.2;

    let baseFov = 58;
    let camPull = 0;
    if (aspect < 1.35) {
      // Exact horizontal-FOV-preserving curve clamped safely below fisheye distortion
      const targetHfovRad = THREE.MathUtils.degToRad(THREE.MathUtils.clamp(56 + aspect * 22, 62, 86));
      const idealVfovDeg = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(targetHfovRad / 2) / Math.max(0.36, aspect)));
      baseFov = THREE.MathUtils.clamp(idealVfovDeg, 58, 90);
      camPull = Math.min(5.6, (1.35 - aspect) * 6.4);
    } else if (isUltrawide) {
      // Gently tighten vertical FOV on 21:9 / 32:9 monitors to prevent stretched edges
      baseFov = THREE.MathUtils.clamp(58 - (aspect - 2.2) * 5.0, 48, 58);
    }

    const useDynamicFov = this.save.settings.dynamicFov;
    const targetFov =
      this.mode === 'menu'
        ? this.page === 'hangar'
          ? THREE.MathUtils.clamp(isPortrait ? 54 : 46, 44, 62)
          : baseFov
        : Math.min(96, baseFov + (useDynamicFov ? speedIntensity * (isPortrait ? 11.5 : 13.5) : 0));
    this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, Math.min(1, dt * 6));
    this.camera.updateProjectionMatrix();

    if (this.mode === 'menu') {
      if (this.page === 'hangar') {
        // Use bottom-sheet framing only on narrow portrait screens; side-by-side on desktop AND short landscape phones
        const stackedBottom = w <= 860 && !isShortLandscape;
        const ang = this.elapsed * 0.45;
        if (stackedBottom) {
          const radius = THREE.MathUtils.clamp(9.6 + (0.6 - aspect) * 6.0, 9.2, 13.5);
          this.tmpTargetPos.set(
            this.playerX + Math.sin(ang) * radius,
            this.playerY + 3.4 + Math.sin(this.elapsed * 0.6) * 0.2,
            this.playerZ + Math.cos(ang) * radius,
          );
          this.tmpLook.set(this.playerX, this.playerY - 1.55, this.playerZ);
        } else {
          const sideOffset = isShortLandscape ? 2.2 : isUltrawide ? 1.55 : 1.95;
          const radius = isShortLandscape ? 7.8 : 8.5;
          this.tmpTargetPos.set(
            this.playerX + Math.sin(ang) * radius + sideOffset * 1.2,
            this.playerY + 2.6 + Math.sin(this.elapsed * 0.6) * 0.22,
            this.playerZ + Math.cos(ang) * radius,
          );
          this.tmpLook.set(this.playerX + sideOffset, this.playerY + 0.3, this.playerZ);
        }
        this.camPos.lerp(this.tmpTargetPos, Math.min(1, dt * 5));
        this.camLook.lerp(this.tmpLook, Math.min(1, dt * 6));
      } else {
        const orbitX = Math.sin(this.elapsed * 0.28) * (isPortrait ? 3.0 : 5.2) + this.playerX * 0.4;
        const orbitY = 4.55 + (isPortrait ? 0.9 : 0) + Math.cos(this.elapsed * 0.22) * 0.65;
        const orbitZ = this.playerZ + 11.4 + camPull * 0.55 + Math.sin(this.elapsed * 0.18) * 1.4;
        this.tmpTargetPos.set(orbitX, orbitY, orbitZ);
        this.tmpLook.set(this.playerX * 0.5, isPortrait ? 3.5 : isShortLandscape ? 3.1 : 4.1, this.playerZ - 22);
        this.camPos.lerp(this.tmpTargetPos, Math.min(1, dt * 4));
        this.camLook.lerp(this.tmpLook, Math.min(1, dt * 5));
      }
    } else if (this.mode === 'gameover') {
      this.tmpTargetPos.set(this.playerX + 4.8, this.playerY + 5.6, this.playerZ + 13.5 + camPull * 0.45);
      this.tmpLook.set(this.playerX, this.playerY + 0.5, this.playerZ - 2);
      this.camPos.lerp(this.tmpTargetPos, Math.min(1, dt * 3.5));
      this.camLook.lerp(this.tmpLook, Math.min(1, dt * 4));
    } else {
      const camX = this.playerX * (isPortrait ? 0.52 : 0.68);
      const camY = 5.4 + camPull * 0.32 + this.playerY * 0.42 + (this.duckTimer > 0 ? -0.45 : 0);
      const camZ = this.playerZ + 10.6 + camPull * 0.92 - speedIntensity * 0.9;
      this.tmpTargetPos.set(camX, camY, camZ);
      this.tmpLook.set(this.playerX * 0.45, this.playerY * 0.35 + 1.65, this.playerZ - 20);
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

    this.camera.position.set(this.camPos.x + sx, this.camPos.y + sy, this.camPos.z);
    this.camera.lookAt(this.camLook);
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
    this.mats.accent.color.copy(b.accent);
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

    this.callbacks.onHudUpdate({
      mode: this.mode,
      page: this.page,
      trackMode: this.save.selectedMode,
      score: Math.round(this.score),
      bestScore: Math.max(this.save.bestScores[this.save.selectedMode], Math.round(this.score)),
      isNewBest: this.isNewBest,
      distance: Math.floor(this.distance),
      speedKmh: Math.round(this.currentSpeed * 3.6),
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
      muted: this.audio.isMuted(),
      flashAlpha: this.flashAlpha,
      flashColor: this.flashColor,
      speedIntensity,
      autoShieldCooldown: this.autoShieldCooldown,
    });
  }

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    this.skyAndWater.dispose();
    this.glider.dispose();
    this.particles.dispose();
    this.mats.dispose();
    this.textures.dispose();
    this.envRT.dispose();
    this.pmrem.dispose();
    this.composer.dispose();
    this.renderer.dispose();
  }
}
