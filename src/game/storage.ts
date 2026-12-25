import {
  ActiveChallenge,
  CONFIG,
  CRAFTS,
  CraftDef,
  LIVERIES,
  LiveryDef,
  PlayerSave,
  TRACK_MODES,
  TrackModeDef,
  TrackModeId,
  TRAILS,
  TrailDef,
} from './types';

export interface GhostSample {
  d: number;
  x: number;
  y: number;
}

const GHOST_STORAGE_KEY = 'sundrift_ghosts_v1';

export function loadGhostPath(track: TrackModeId): GhostSample[] {
  try {
    const raw = localStorage.getItem(GHOST_STORAGE_KEY);
    if (!raw) return [];
    const map = JSON.parse(raw) as Partial<Record<TrackModeId, GhostSample[]>>;
    return Array.isArray(map[track]) ? map[track]! : [];
  } catch {
    return [];
  }
}

export function saveGhostPath(track: TrackModeId, samples: GhostSample[]): void {
  try {
    const raw = localStorage.getItem(GHOST_STORAGE_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, GhostSample[]>) : {};
    map[track] = samples.slice(0, 260);
    localStorage.setItem(GHOST_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

export function createStarterChallenges(): ActiveChallenge[] {
  return [
    {
      id: 'c-shards-1',
      kind: 'shards',
      target: 25,
      progress: 0,
      reward: 45,
      label: 'Collect 25 shards',
      completed: false,
    },
    {
      id: 'c-nearmiss-1',
      kind: 'nearmiss',
      target: 4,
      progress: 0,
      reward: 60,
      label: '4 Close Calls',
      completed: false,
    },
    {
      id: 'c-distance-1',
      kind: 'distance',
      target: 600,
      progress: 0,
      reward: 75,
      label: 'Fly 600 m',
      completed: false,
    },
  ];
}

export function createNextChallenge(kind: ActiveChallenge['kind'], prevTarget: number): ActiveChallenge {
  const step = kind === 'shards' ? 15 : kind === 'distance' ? 350 : kind === 'smash' ? 3 : 2;
  const target = prevTarget + step;
  const reward = kind === 'distance' ? 85 : 65;
  const label =
    kind === 'shards'
      ? `Collect ${target} shards`
      : kind === 'nearmiss'
        ? `${target} Close Calls`
        : kind === 'smash'
          ? `Smash ${target} hazards`
          : `Fly ${target} m`;
  return {
    id: `c-${kind}-${Date.now()}`,
    kind,
    target,
    progress: 0,
    reward,
    label,
    completed: false,
  };
}

export function createDefaultSave(): PlayerSave {
  let legacyBest = 0;
  try {
    const raw = localStorage.getItem(CONFIG.LEGACY_BEST_KEY);
    if (raw) legacyBest = Math.max(0, parseInt(raw, 10) || 0);
  } catch {
    legacyBest = 0;
  }

  return {
    callsign: 'PILOT',
    bestScores: {
      classic: legacyBest,
      sunset: 0,
      zen: 0,
      newyork: 0,
      london: 0,
      india: 0,
    },
    shardBank: 0,
    unlockedCrafts: ['valkyrie'],
    selectedCraft: 'valkyrie',
    selectedLivery: 'coral',
    unlockedTrails: ['cyan'],
    selectedTrail: 'cyan',
    selectedMode: 'classic',
    upgrades: {
      shield: 0,
      magnet: 0,
      boost: 0,
    },
    settings: {
      muted: false,
      musicEnabled: true,
      sfxVolume: 0.85,
      graphics: 'ultra',
      dynamicFov: true,
      curvedHorizon: true,
      timeOfDay: 'auto',
      showGhost: true,
      weatherEnabled: true,
      touchSize: 1.0,
      touchGap: 10,
      touchBottom: 16,
      touchEdge: 16,
      touchOpacity: 0.85,
      touchLayout: 'split',
    },
    stats: {
      totalRuns: 0,
      totalDistance: 0,
      totalShards: 0,
      maxCombo: 1,
      totalSmashed: 0,
      totalNearMisses: 0,
    },
    topRuns: [],
    challenges: createStarterChallenges(),
    unlockedAchievements: [],
    completedContracts: [],
    citiesPlayed: [],
    dailyClaimedDate: '',
    tutorialCompleted: false,
  };
}

export function loadSave(): PlayerSave {
  const def = createDefaultSave();
  try {
    const raw = localStorage.getItem(CONFIG.SAVE_STORAGE_KEY);
    if (!raw) return def;
    const parsed = JSON.parse(raw) as Partial<PlayerSave>;
    return {
      ...def,
      ...parsed,
      bestScores: { ...def.bestScores, ...(parsed.bestScores ?? {}) },
      unlockedCrafts:
        Array.isArray(parsed.unlockedCrafts) && parsed.unlockedCrafts.length > 0
          ? Array.from(new Set(['valkyrie', ...parsed.unlockedCrafts]))
          : def.unlockedCrafts,
      unlockedTrails:
        Array.isArray(parsed.unlockedTrails) && parsed.unlockedTrails.length > 0
          ? Array.from(new Set(['cyan', ...parsed.unlockedTrails]))
          : def.unlockedTrails,
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements) ? parsed.unlockedAchievements : [],
      completedContracts: Array.isArray(parsed.completedContracts) ? parsed.completedContracts : [],
      citiesPlayed: Array.isArray(parsed.citiesPlayed) ? parsed.citiesPlayed : [],
      dailyClaimedDate: typeof parsed.dailyClaimedDate === 'string' ? parsed.dailyClaimedDate : '',
      callsign: typeof parsed.callsign === 'string' && parsed.callsign.trim() ? parsed.callsign.trim().slice(0, 12) : 'PILOT',
      upgrades: { ...def.upgrades, ...(parsed.upgrades ?? {}) },
      settings: { ...def.settings, ...(parsed.settings ?? {}) },
      stats: { ...def.stats, ...(parsed.stats ?? {}) },
      topRuns: Array.isArray(parsed.topRuns) ? parsed.topRuns.slice(0, 5) : [],
      challenges:
        Array.isArray(parsed.challenges) && parsed.challenges.length === 3
          ? parsed.challenges
          : createStarterChallenges(),
      tutorialCompleted: parsed.tutorialCompleted === true,
    };
  } catch {
    return def;
  }
}

export function persistSave(save: PlayerSave): void {
  try {
    localStorage.setItem(CONFIG.SAVE_STORAGE_KEY, JSON.stringify(save));
  } catch {
    // ignore quota/private mode errors
  }
}

export function getCraftDef(id: PlayerSave['selectedCraft']): CraftDef {
  return CRAFTS.find((c) => c.id === id) ?? CRAFTS[0];
}

export function getLiveryDef(id: PlayerSave['selectedLivery']): LiveryDef {
  return LIVERIES.find((l) => l.id === id) ?? LIVERIES[0];
}

export function getTrailDef(id: PlayerSave['selectedTrail']): TrailDef {
  return TRAILS.find((t) => t.id === id) ?? TRAILS[0];
}

export function getModeDef(id: TrackModeId): TrackModeDef {
  return TRACK_MODES.find((m) => m.id === id) ?? TRACK_MODES[0];
}
