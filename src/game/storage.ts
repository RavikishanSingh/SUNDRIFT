import {
  CONFIG,
  CRAFTS,
  CraftDef,
  LIVERIES,
  LiveryDef,
  PlayerSave,
  TRACK_MODES,
  TrackModeDef,
  TrackModeId,
} from './types';

export function createDefaultSave(): PlayerSave {
  let legacyBest = 0;
  try {
    const raw = localStorage.getItem(CONFIG.LEGACY_BEST_KEY);
    if (raw) legacyBest = Math.max(0, parseInt(raw, 10) || 0);
  } catch {
    legacyBest = 0;
  }

  return {
    bestScores: {
      classic: legacyBest,
      sunset: 0,
      zen: 0,
    },
    shardBank: 0,
    unlockedCrafts: ['valkyrie'],
    selectedCraft: 'valkyrie',
    selectedLivery: 'coral',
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
      graphics: 'high',
      dynamicFov: true,
    },
    stats: {
      totalRuns: 0,
      totalDistance: 0,
      totalShards: 0,
      maxCombo: 1,
      totalSmashed: 0,
      totalNearMisses: 0,
    },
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
      upgrades: { ...def.upgrades, ...(parsed.upgrades ?? {}) },
      settings: { ...def.settings, ...(parsed.settings ?? {}) },
      stats: { ...def.stats, ...(parsed.stats ?? {}) },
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

export function getModeDef(id: TrackModeId): TrackModeDef {
  return TRACK_MODES.find((m) => m.id === id) ?? TRACK_MODES[0];
}
