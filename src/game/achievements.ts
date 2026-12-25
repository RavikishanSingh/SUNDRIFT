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
    desc: 'Complete 1 run',
    reward: 40,
    check: (s) => s.stats.totalRuns >= 1,
  },
  {
    id: 'crate_breaker',
    title: 'Crate Breaker',
    desc: 'Smash 15 hazards',
    reward: 75,
    check: (s) => s.stats.totalSmashed >= 15,
  },
  {
    id: 'close_ace',
    title: 'Close Call Ace',
    desc: '10 close calls',
    reward: 80,
    check: (s) => s.stats.totalNearMisses >= 10,
  },
  {
    id: 'world_explorer',
    title: 'World Explorer',
    desc: 'Fly all 6 cities',
    reward: 150,
    check: (s) => s.citiesPlayed.length >= 6,
  },
  {
    id: 'shard_hunter',
    title: 'Shard Hunter',
    desc: '250 total shards',
    reward: 100,
    check: (s) => s.stats.totalShards >= 250,
  },
  {
    id: 'combo_master',
    title: 'Combo Master',
    desc: 'Hit ×6 combo',
    reward: 90,
    check: (s) => s.stats.maxCombo >= 6,
  },
  {
    id: 'long_haul',
    title: 'Long Haul',
    desc: '1,000m single run',
    reward: 120,
    check: (_, d) => d >= 1000,
  },
  {
    id: 'fleet_captain',
    title: 'Fleet Captain',
    desc: 'Own 3 aircraft',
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

export interface ContractRunStats {
  distance: number;
  shieldHits: number;
  ejectUsed: boolean;
  maxEnergyChain: number;
  sonicZonesCleared: number;
  maxPerfectTier: number;
  ringsPassed: number;
}

export interface FlightContractDef {
  id: string;
  title: string;
  desc: string;
  reward: number;
  check: (run: ContractRunStats) => boolean;
}

export const FLIGHT_CONTRACTS: readonly FlightContractDef[] = [
  {
    id: 'no_shield_600',
    title: 'Clean Airspace',
    desc: 'Fly 600m with 0 shield hits',
    reward: 140,
    check: (r) => r.distance >= 600 && r.shieldHits === 0,
  },
  {
    id: 'chain_10',
    title: 'Energy Conductor',
    desc: 'Hit Energy Chain ×10',
    reward: 110,
    check: (r) => r.maxEnergyChain >= 10,
  },
  {
    id: 'sonic_2',
    title: 'Mach Runner',
    desc: 'Clear 2 Sonic Boom Zones',
    reward: 120,
    check: (r) => r.sonicZonesCleared >= 2,
  },
  {
    id: 'perfect_3',
    title: 'Flawless Rhythm',
    desc: 'Reach Perfect Flight ×3',
    reward: 130,
    check: (r) => r.maxPerfectTier >= 3,
  },
  {
    id: 'rings_3',
    title: 'Sky Ring Ace',
    desc: 'Pass 3 Sky Rings in one run',
    reward: 100,
    check: (r) => r.ringsPassed >= 3,
  },
  {
    id: 'no_eject_900',
    title: 'Iron Pilot',
    desc: 'Fly 900m without Ejecting',
    reward: 180,
    check: (r) => r.distance >= 900 && !r.ejectUsed,
  },
];
