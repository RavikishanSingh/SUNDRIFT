export type AppPage = 'home' | 'hangar' | 'tracks' | 'guide' | 'settings';

export type GameMode = 'menu' | 'playing' | 'paused' | 'gameover' | 'replay';

export type CameraViewMode = 'chase' | 'cockpit';

export type ReplayCameraMode = 'chase' | 'side' | 'top' | 'orbit';

export type WeatherEventId = 'clear' | 'crosswind' | 'storm' | 'sandstorm' | 'meteors';

export type HazardAlertKind = 'none' | 'jump' | 'dodge' | 'duck' | 'smash';

export type RouteKind = 'safe' | 'shards' | 'fast';

export type TrackModeId = 'classic' | 'sunset' | 'zen' | 'newyork' | 'london' | 'india';

export type TrackTheme = 'nature' | 'newyork' | 'london' | 'india' | 'tokyo' | 'dubai' | 'paris';

export type CraftId = 'valkyrie' | 'zephyr' | 'titan' | 'solaris' | 'apex';

export type LiveryId = 'coral' | 'cerulean' | 'gold' | 'obsidian';

export type TrailId = 'cyan' | 'gold' | 'sakura' | 'emerald' | 'prism';

export type TimeOfDayMode = 'auto' | 'day' | 'sunset' | 'night';

export interface TrailDef {
  id: TrailId;
  name: string;
  color: string;
  cost: number;
  swatch: string;
}

export const TRAILS: readonly TrailDef[] = [
  { id: 'cyan', name: 'Cyan Plasma', color: '#6cf4ff', cost: 0, swatch: 'linear-gradient(135deg, #06b6d4, #a5f3fc)' },
  { id: 'gold', name: 'Solar Gold', color: '#ffcb42', cost: 60, swatch: 'linear-gradient(135deg, #d97706, #fef08a)' },
  { id: 'sakura', name: 'Sakura Pink', color: '#ff7ec4', cost: 90, swatch: 'linear-gradient(135deg, #ec4899, #fbcfe8)' },
  { id: 'emerald', name: 'Emerald Pulse', color: '#2be69a', cost: 110, swatch: 'linear-gradient(135deg, #059669, #6ee7b7)' },
  { id: 'prism', name: 'Prism Hyper', color: '#7efcff', cost: 180, swatch: 'linear-gradient(135deg, #38e8f5 0%, #f472b6 50%, #fbbf24 100%)' },
];

export type GraphicsQuality = 'ultra' | 'high' | 'balanced';

export type TouchLayoutMode = 'split' | 'swap' | 'compact';

export type PowerUpType = 'shield' | 'magnet' | 'overdrive';

export type BiomeId = 'canyon' | 'coast' | 'sunset' | 'dusk';

export type MedalTier = 'none' | 'bronze' | 'silver' | 'gold' | 'solar';

export type ChallengeKind = 'shards' | 'nearmiss' | 'smash' | 'distance';

export type TutorialStep = 'none' | 'steer' | 'jump' | 'duck' | 'boost' | 'done';

export type ObstacleKind =
  | 'barrierLow'
  | 'barrierTall'
  | 'archHigh'
  | 'crate'
  | 'drone'
  | 'laserGate';

export type ToastKind = 'nearmiss' | 'biome' | 'powerup' | 'smash' | 'boost' | 'medal';

export interface ToastEvent {
  id: number;
  text: string;
  sub?: string;
  kind: ToastKind;
}

export interface WorldPopupEvent {
  id: number;
  xPct: number; // 0..100 viewport %
  yPct: number;
  text: string;
  color: string;
}

export interface RunRecord {
  score: number;
  distance: number;
  mode: TrackModeId;
  craft: CraftId;
  medal: MedalTier;
  timestamp: number;
}

export interface ActiveChallenge {
  id: string;
  kind: ChallengeKind;
  target: number;
  progress: number;
  reward: number;
  label: string;
  completed: boolean;
}

export interface CraftDef {
  id: CraftId;
  name: string;
  tagline: string;
  role: string;
  wingspan: string;
  powerplant: string;
  cost: number;
  speedRating: number;
  handlingRating: number;
  shieldRating: number;
  laneSpringMul: number;
  speedBonus: number;
  shieldBonusSec: number;
  boostRateMul: number;
}

export interface LiveryDef {
  id: LiveryId;
  name: string;
  primary: string;
  secondary: string;
  accent: string;
  canopy: string;
  swatch: string;
}

export interface TrackModeDef {
  id: TrackModeId;
  name: string;
  shortLabel: string;
  theme: TrackTheme;
  tagline: string;
  badge: string;
  scoreMul: number;
  startBiomeProgress: number;
  baseSpeed: number;
  maxSpeed: number;
  autoShield: boolean;
  gradient: string;
}

export interface PlayerSave {
  callsign: string;
  bestScores: Record<TrackModeId, number>;
  shardBank: number;
  unlockedCrafts: CraftId[];
  selectedCraft: CraftId;
  selectedLivery: LiveryId;
  unlockedTrails: TrailId[];
  selectedTrail: TrailId;
  selectedMode: TrackModeId;
  upgrades: {
    shield: number;
    magnet: number;
    boost: number;
  };
  settings: {
    muted: boolean;
    musicEnabled: boolean;
    sfxVolume: number;
    graphics: GraphicsQuality;
    dynamicFov: boolean;
    curvedHorizon: boolean;
    timeOfDay: TimeOfDayMode;
    showGhost: boolean;
    weatherEnabled: boolean;
    touchSize: number;
    touchGap: number;
    touchBottom: number;
    touchEdge: number;
    touchOpacity: number;
    touchLayout: TouchLayoutMode;
  };
  stats: {
    totalRuns: number;
    totalDistance: number;
    totalShards: number;
    maxCombo: number;
    totalSmashed: number;
    totalNearMisses: number;
  };
  topRuns: RunRecord[];
  challenges: ActiveChallenge[];
  unlockedAchievements: string[];
  completedContracts: string[];
  citiesPlayed: TrackModeId[];
  dailyClaimedDate: string;
  tutorialCompleted: boolean;
}

export interface HudSnapshot {
  mode: GameMode;
  page: AppPage;
  trackMode: TrackModeId;
  score: number;
  bestScore: number;
  isNewBest: boolean;
  medal: MedalTier;
  distance: number;
  speedKmh: number;
  speedRatio01: number;
  flowLabel: string;
  perfMomentum01: number;
  tutorialActive: boolean;
  tutorialStep: TutorialStep;
  tutorialHint: string;
  tutorialSub: string;
  tutorialDoneCount: number;
  shards: number;
  shardBank: number;
  combo: number;
  comboTimer01: number;
  maxCombo: number;
  nearMisses: number;
  smashed: number;
  boostEnergy01: number;
  boostReady: boolean;
  overdriveActive: boolean;
  shieldActive: boolean;
  shieldTimeLeft: number;
  magnetTimeLeft: number;
  overdriveTimeLeft: number;
  biomeName: string;
  nextBiomeName: string;
  biomeProgress01: number;
  muted: boolean;
  flashAlpha: number;
  flashColor: string;
  speedIntensity: number;
  autoShieldCooldown: number;
  viewMode: CameraViewMode;
  hazardAlert: HazardAlertKind;
  playerBankDeg: number;
  weatherEvent: WeatherEventId;
  weatherDir: -1 | 0 | 1;
  weatherTimeLeft: number;
  replayAvailable: boolean;
  replayProgress01: number;
  replayCamera: ReplayCameraMode;
  replaySlowMo: boolean;
  replayHasHighlight: boolean;
  energyChain: number;
  energyChainTimer01: number;
  sonicZoneActive: boolean;
  perfectStreak: number;
  perfectTier: number;
  ejectReady: boolean;
  contractsClearedThisRun: number;
  driftActive: boolean;
  driftCharge01: number;
  driftDir: -1 | 0 | 1;
  bossActive: boolean;
  bossWave: number;
  bossStatusText: string;
  countdownText: string;
}

export const CRAFTS: readonly CraftDef[] = [
  {
    id: 'valkyrie',
    name: 'VALKYRIE MK-I',
    tagline: 'Balanced delta interceptor',
    role: 'DELTA INTERCEPTOR',
    wingspan: '4.1m',
    powerplant: 'TWIN-VECTOR + AUX',
    cost: 0,
    speedRating: 3,
    handlingRating: 4,
    shieldRating: 3,
    laneSpringMul: 1.0,
    speedBonus: 0,
    shieldBonusSec: 0,
    boostRateMul: 1.0,
  },
  {
    id: 'zephyr',
    name: 'ZEPHYR DART',
    tagline: 'High-agility racer',
    role: 'HYPER-AGILITY DART',
    wingspan: '3.9m',
    powerplant: 'DUAL RAM-TURBINE',
    cost: 150,
    speedRating: 5,
    handlingRating: 5,
    shieldRating: 2,
    laneSpringMul: 1.24,
    speedBonus: 3.5,
    shieldBonusSec: -1,
    boostRateMul: 1.18,
  },
  {
    id: 'titan',
    name: 'TITAN HORIZON',
    tagline: 'Twin-boom heavy cruiser',
    role: 'SOLAR SKY CRUISER',
    wingspan: '4.6m',
    powerplant: 'QUAD-RING SOLAR',
    cost: 320,
    speedRating: 3,
    handlingRating: 3,
    shieldRating: 5,
    laneSpringMul: 0.96,
    speedBonus: 1.2,
    shieldBonusSec: 5.5,
    boostRateMul: 1.28,
  },
  {
    id: 'solaris',
    name: 'SOLARIS RING',
    tagline: 'Annular ring-wing glider',
    role: 'RING-WING GLIDER',
    wingspan: '4.2m',
    powerplant: 'ION FLUX TURBINE',
    cost: 260,
    speedRating: 4,
    handlingRating: 5,
    shieldRating: 4,
    laneSpringMul: 1.16,
    speedBonus: 2.2,
    shieldBonusSec: 2.0,
    boostRateMul: 1.34,
  },
  {
    id: 'apex',
    name: 'APEX TRI-JET',
    tagline: 'Stealth triple-nozzle jet',
    role: 'STEALTH TRI-JET',
    wingspan: '4.3m',
    powerplant: 'TRIPLE VECTOR JET',
    cost: 420,
    speedRating: 5,
    handlingRating: 4,
    shieldRating: 4,
    laneSpringMul: 1.18,
    speedBonus: 4.8,
    shieldBonusSec: 1.5,
    boostRateMul: 1.3,
  },
];

export const LIVERIES: readonly LiveryDef[] = [
  {
    id: 'coral',
    name: 'Solar Coral',
    primary: '#f9f6ef',
    secondary: '#12a3b3',
    accent: '#ff5a43',
    canopy: '#15344f',
    swatch: 'linear-gradient(135deg, #f9f6ef 0%, #ff5a43 55%, #12a3b3 100%)',
  },
  {
    id: 'cerulean',
    name: 'Cerulean Aero',
    primary: '#eef6ff',
    secondary: '#ffbe3b',
    accent: '#1d78e5',
    canopy: '#0f2847',
    swatch: 'linear-gradient(135deg, #eef6ff 0%, #1d78e5 55%, #ffbe3b 100%)',
  },
  {
    id: 'gold',
    name: 'Sunset Gold',
    primary: '#fff2cc',
    secondary: '#2f3a4f',
    accent: '#f59e0b',
    canopy: '#1c2b3d',
    swatch: 'linear-gradient(135deg, #fff2cc 0%, #f59e0b 55%, #2f3a4f 100%)',
  },
  {
    id: 'obsidian',
    name: 'Obsidian Mint',
    primary: '#2c394d',
    secondary: '#2be6b5',
    accent: '#ff4ca6',
    canopy: '#0a1f2e',
    swatch: 'linear-gradient(135deg, #2c394d 0%, #2be6b5 58%, #ff4ca6 100%)',
  },
];

export const TRACK_MODES: readonly TrackModeDef[] = [
  {
    id: 'newyork',
    name: 'NEW YORK SKYWAY',
    shortLabel: 'NEW YORK',
    theme: 'newyork',
    tagline: 'Twilight skyline & Liberty torch',
    badge: 'NYC · 1.25×',
    scoreMul: 1.25,
    startBiomeProgress: 0,
    baseSpeed: 20,
    maxSpeed: 48,
    autoShield: false,
    gradient: 'linear-gradient(135deg, #0d1b3d 0%, #2c528c 52%, #f79d5c 100%)',
  },
  {
    id: 'london',
    name: 'LONDON THAMES',
    shortLabel: 'LONDON',
    theme: 'london',
    tagline: 'Big Ben, Tower Bridge & Shard',
    badge: 'UK · 1.2×',
    scoreMul: 1.2,
    startBiomeProgress: 0,
    baseSpeed: 19,
    maxSpeed: 46,
    autoShield: false,
    gradient: 'linear-gradient(135deg, #162a52 0%, #4b6f9e 54%, #e0b1a4 100%)',
  },
  {
    id: 'india',
    name: 'INDIA HERITAGE',
    shortLabel: 'INDIA',
    theme: 'india',
    tagline: 'Taj Mahal, India Gate & ghats',
    badge: 'IND · 1.25×',
    scoreMul: 1.25,
    startBiomeProgress: 0,
    baseSpeed: 20,
    maxSpeed: 47,
    autoShield: false,
    gradient: 'linear-gradient(135deg, #323678 0%, #cf655f 52%, #ffd175 100%)',
  },
  {
    id: 'classic',
    name: 'TOKYO NEON',
    shortLabel: 'TOKYO',
    theme: 'tokyo',
    tagline: 'Neon towers, torii & sakura',
    badge: 'JPN · 1×',
    scoreMul: 1.0,
    startBiomeProgress: 0,
    baseSpeed: 19,
    maxSpeed: 46,
    autoShield: false,
    gradient: 'linear-gradient(135deg, #1b1f4d 0%, #c94b7d 52%, #38e8f5 100%)',
  },
  {
    id: 'sunset',
    name: 'DUBAI GOLD',
    shortLabel: 'DUBAI',
    theme: 'dubai',
    tagline: 'Burj skyline & golden rush',
    badge: 'UAE · 1.35×',
    scoreMul: 1.35,
    startBiomeProgress: 2.05,
    baseSpeed: 22,
    maxSpeed: 50,
    autoShield: false,
    gradient: 'linear-gradient(135deg, #3b2d6b 0%, #d97e4a 52%, #ffd76b 100%)',
  },
  {
    id: 'zen',
    name: 'PARIS SEINE',
    shortLabel: 'PARIS',
    theme: 'paris',
    tagline: 'Eiffel cruise with auto-shield',
    badge: 'FRA · SHIELD',
    scoreMul: 0.75,
    startBiomeProgress: 1.0,
    baseSpeed: 17,
    maxSpeed: 31,
    autoShield: true,
    gradient: 'linear-gradient(135deg, #2b487a 0%, #c78b8e 54%, #ffe5be 100%)',
  },
];

export const UPGRADE_COSTS = [40, 85, 150, 240] as const;

export function computeMedal(distance: number): MedalTier {
  if (distance >= 1800) return 'solar';
  if (distance >= 1000) return 'gold';
  if (distance >= 550) return 'silver';
  if (distance >= 250) return 'bronze';
  return 'none';
}

export const CONFIG = {
  LANE_WIDTH: 3.6,
  LANE_OFFSETS: [-3.6, 0, 3.6] as const,
  TRACK_WIDTH: 12.6,
  CHUNK_LENGTH: 60,
  CHUNK_COUNT: 7,
  VISIBLE_BEHIND: 1,

  BASE_SPEED: 19,
  MAX_SPEED: 46,
  SPEED_RAMP_DIST: 5200,
  BOOST_PAD_BONUS: 8,
  OVERDRIVE_BONUS: 12,
  HOVER_HEIGHT: 0.92,
  JUMP_VELOCITY: 18.8,
  GRAVITY: 48,
  FAST_DROP_VELOCITY: -29,
  COYOTE_TIME: 0.12,
  JUMP_BUFFER: 0.14,
  LANE_BUFFER: 0.14,
  DUCK_DURATION: 0.58,
  LANE_SPRING: 18.5,

  DECK_HEIGHT: 3.05,

  COMBO_DURATION: 4.4,
  MAX_COMBO: 8,
  SHARD_SCORE: 25,
  CRATE_SMASH_SCORE: 160,
  OBSTACLE_SMASH_SCORE: 220,
  NEARMISS_SCORE: 80,
  BOOST_GAIN_SHARD: 0.036,
  BOOST_GAIN_NEARMISS: 0.095,
  BOOST_GAIN_PAD: 0.16,
  BOOST_MIN_ACTIVATE: 0.5,
  BOOST_CHARGE_COST: 0.5,
  BOOST_COOLDOWN: 0.45,
  OVERDRIVE_DURATION: 3.6,
  MAX_OVERDRIVE_DURATION: 6.2,
  DUCK_COOLDOWN: 0.28,
  MAGNET_DURATION: 8.5,
  SHIELD_DURATION: 14.0,
  BIOME_LENGTH: 460,

  SAVE_STORAGE_KEY: 'sundrift_save_v2',
  LEGACY_BEST_KEY: 'sundrift_best_score_v1',
} as const;
