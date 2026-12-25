import { PlayerSave, TRACK_MODES, TrackModeId } from './types';

export interface AchievementDef {
  id: string;
  title: string;
  desc: string;
  reward: number;
  check: (save: PlayerSave, runDist: number) => boolean;
}

export const ACHIEVEMENTS: readonly AchievementDef[] = [
  {
    id: 'first_flight',
    title: 'First Flight',
    desc: 'Complete 1 skyway run',
    reward: 40,
    check: (s) => s.stats.totalRuns >= 1,
  },
  {
    id: 'crate_breaker',
    title: 'Crate Breaker',
    desc: 'Smash 15 crates/hazards',
    reward: 75,
    check: (s) => s.stats.totalSmashed >= 15,
  },
  {
    id: 'close_ace',
    title: 'Close Call Ace',
    desc: 'Earn 10 close calls',
    reward: 80,
    check: (s) => s.stats.totalNearMisses >= 10,
  },
  {
    id: 'world_explorer',
    title: 'World Explorer',
    desc: 'Fly in all 6 world cities',
    reward: 150,
    check: (s) => s.citiesPlayed.length >= 6,
  },
  {
    id: 'shard_hunter',
    title: 'Shard Hunter',
    desc: 'Collect 250 lifetime shards',
    reward: 100,
    check: (s) => s.stats.totalShards >= 250,
  },
  {
    id: 'combo_master',
    title: 'Combo Master',
    desc: 'Reach a ×6 combo streak',
    reward: 90,
    check: (s) => s.stats.maxCombo >= 6,
  },
  {
    id: 'long_haul',
    title: 'Long Haul',
    desc: 'Fly 1,000 m in one run',
    reward: 120,
    check: (_, d) => d >= 1000,
  },
  {
    id: 'fleet_captain',
    title: 'Fleet Captain',
    desc: 'Unlock 3 aircraft in Hangar',
    reward: 140,
    check: (s) => s.unlockedCrafts.length >= 3,
  },
];

export interface DailyChallengeDef {
  dateKey: string;
  track: TrackModeId;
  cityName: string;
  targetDist: number;
  reward: number;
}

/** Deterministic daily challenge derived solely from today's date — zero backend required! */
export function getDailyChallenge(): DailyChallengeDef {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const dateKey = `${y}-${m}-${d}`;
  const seed = y * 372 + (now.getMonth() + 1) * 31 + now.getDate();
  const mode = TRACK_MODES[seed % TRACK_MODES.length];
  const targets = [450, 550, 650, 750];
  const targetDist = targets[seed % targets.length];
  return {
    dateKey,
    track: mode.id,
    cityName: mode.shortLabel,
    targetDist,
    reward: 120,
  };
}
