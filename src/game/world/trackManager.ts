import * as THREE from 'three';
import { CONFIG, ObstacleKind, PowerUpType, RouteKind, TrackTheme } from '../types';
import {
  buildArcDeTriomphe,
  buildBambooGrove,
  buildBigBen,
  buildBirchAutumnGrove,
  buildBurjAlArab,
  buildBurjKhalifa,
  buildCentralParkTerrace,
  buildChhatriPavilion,
  buildChryslerTower,
  buildDesertOasisDunes,
  buildDubaiFrame,
  buildDubaiPalmIsland,
  buildEiffelTower,
  buildEmpireSpire,
  buildFlatironBuilding,
  buildGatewayOfIndia,
  buildGherkinTower,
  buildHaussmannBlock,
  buildHawaMahalFacade,
  buildIndiaGate,
  buildKewConservatoryBank,
  buildLavenderGarden,
  buildLibertyBeacon,
  buildLondonEye,
  buildLondonTerrace,
  buildLotusTemple,
  buildLouvrePyramid,
  buildMountFujiHorizon,
  buildMuseumOfTheFuture,
  buildNeonTower,
  buildNotreDame,
  buildPagoda,
  buildParisPromenade,
  buildQutubMinar,
  buildSacreCoeur,
  buildSacredBanyanGrove,
  buildShardTower,
  buildSkyscraper,
  buildSkytree,
  buildStPaulsDome,
  buildSteppedGhatBank,
  buildSuspensionTower,
  buildTajMonument,
  buildThamesGardenBank,
  buildTokyoGardenBank,
  buildTokyoTower,
  buildToriiGate,
  buildTowerBridge,
  buildWhiteCliffsHeadland,
  CityMaterials,
} from './cityProps';
import {
  buildAqueduct,
  buildBoostPadMesh,
  buildBoulderCluster,
  buildBushCluster,
  buildCoastalCliff,
  buildMesaSpire,
  buildObservatoryTower,
  buildObstacleMesh,
  buildPowerUpMesh,
  buildRampWithDeck,
  buildRoadsideTree,
  buildRockArch,
  buildRouteGateMesh,
  buildShardMesh,
  buildSkyRingMesh,
  buildSolarArray,
  buildSonicZoneMesh,
  buildTrackSegmentMesh,
  buildWindTurbine,
  SharedMaterials,
} from './props';

export interface ActiveObstacle {
  id: number;
  kind: ObstacleKind;
  mesh: THREE.Group;
  lane: number;
  worldX: number;
  worldZ: number;
  halfW: number;
  halfD: number;
  yMin: number;
  yMax: number;
  destroyed: boolean;
  nearMissed: boolean;
  droneLaneA: number;
  droneLaneB: number;
  dronePhase: number;
  droneSpeed: number;
}

export interface ActiveShard {
  mesh: THREE.Group;
  worldX: number;
  baseY: number;
  worldY: number;
  worldZ: number;
  collected: boolean;
  magnetized: boolean;
  phase: number;
}

export interface ActivePowerUp {
  type: PowerUpType;
  mesh: THREE.Group;
  worldX: number;
  baseY: number;
  worldZ: number;
  collected: boolean;
  phase: number;
}

export interface ActiveBoostPad {
  mesh: THREE.Mesh;
  worldX: number;
  worldZ: number;
  halfW: number;
  halfD: number;
  triggered: boolean;
}

export interface ActiveRamp {
  mesh: THREE.Group;
  worldX: number;
  halfW: number;
  zEntry: number;
  zRampTop: number;
  zDeckEnd: number;
  height: number;
}

export interface ActiveSkyRing {
  mesh: THREE.Group;
  worldX: number;
  worldY: number;
  worldZ: number;
  passed: boolean;
}

export interface ActiveSonicZone {
  mesh: THREE.Group;
  worldX: number;
  worldZ: number;
  halfW: number;
  halfD: number;
  entered: boolean;
  cleared: boolean;
}

export interface ActiveRouteGate {
  mesh: THREE.Group;
  kind: RouteKind;
  worldX: number;
  worldZ: number;
  halfW: number;
  passed: boolean;
}

export interface TrackChunk {
  index: number;
  group: THREE.Group;
  baseSegment: THREE.Group;
  content: THREE.Group;
  scenery: THREE.Group;
  turbines: THREE.Group[];
  ferrisWheels: THREE.Group[];
  obstacles: ActiveObstacle[];
  shards: ActiveShard[];
  powerUps: ActivePowerUp[];
  boostPads: ActiveBoostPad[];
  ramps: ActiveRamp[];
  skyRings: ActiveSkyRing[];
  sonicZones: ActiveSonicZone[];
  routeGates: ActiveRouteGate[];
}

export class TrackManager {
  public readonly group = new THREE.Group();
  public readonly chunks: TrackChunk[] = [];
  private readonly mats: SharedMaterials;
  private readonly cityMats: CityMaterials;
  private theme: TrackTheme = 'nature';
  private obstaclesVisible = true;
  private nextObstacleId = 1;
  private nextChunkIndex = -CONFIG.VISIBLE_BEHIND;
  private lastPowerUpChunk = -4;
  private lastPatternIdx = -1;
  private tutorialChunks = false;

  constructor(mats: SharedMaterials, cityMats: CityMaterials) {
    this.mats = mats;
    this.cityMats = cityMats;
    this.reset(true, false, 'nature');
  }

  public setObstaclesVisible(visible: boolean): void {
    this.obstaclesVisible = visible;
    for (const chunk of this.chunks) {
      chunk.content.visible = visible;
    }
  }

  public reset(isTitleAutopilot = false, isTutorial = false, theme?: TrackTheme, startZ = 0): void {
    if (theme) this.theme = theme;
    this.tutorialChunks = isTutorial;
    for (const chunk of this.chunks) {
      this.disposeChunkDynamic(chunk);
      this.group.remove(chunk.group);
    }
    this.chunks.length = 0;
    this.nextObstacleId = 1;
    const baseChunk = Math.max(0, Math.floor(-startZ / CONFIG.CHUNK_LENGTH));
    this.nextChunkIndex = baseChunk - CONFIG.VISIBLE_BEHIND;
    this.lastPowerUpChunk = baseChunk - 4;
    this.lastPatternIdx = -1;

    for (let i = 0; i < CONFIG.CHUNK_COUNT; i++) {
      const idx = this.nextChunkIndex++;
      const chunk = this.createChunk(idx);
      this.populateChunk(chunk, isTitleAutopilot);
      chunk.content.visible = this.obstaclesVisible;
      this.chunks.push(chunk);
      this.group.add(chunk.group);
    }
  }

  public update(playerZ: number, elapsed: number, isTitleAutopilot: boolean): void {
    const recycleThreshold = playerZ + CONFIG.CHUNK_LENGTH * (CONFIG.VISIBLE_BEHIND + 0.65);
    // Scroll holographic downward-chevron scan curtains across all Solar Truss Gates in unison
    if (this.mats.duckCurtain.map) {
      this.mats.duckCurtain.map.offset.y = (elapsed * 0.9) % 1;
    }

    for (const chunk of this.chunks) {
      const chunkStartZ = -chunk.index * CONFIG.CHUNK_LENGTH;
      if (chunkStartZ - CONFIG.CHUNK_LENGTH > recycleThreshold) {
        this.disposeChunkDynamic(chunk);
        chunk.index = this.nextChunkIndex++;
        chunk.group.position.z = -chunk.index * CONFIG.CHUNK_LENGTH;
        this.populateChunk(chunk, isTitleAutopilot);
      }

      // Spin cliffside wind turbines & giant London Eye Ferris wheel serenely
      for (const rot of chunk.turbines) {
        rot.rotation.z = -elapsed * 1.45;
      }
      for (const wheel of chunk.ferrisWheels) {
        wheel.rotation.z = elapsed * 0.16;
      }

      // Animate collectibles
      for (const s of chunk.shards) {
        if (s.collected) continue;
        s.mesh.rotation.y = elapsed * 2.7 + s.phase;
        if (!s.magnetized) {
          s.worldY = s.baseY + Math.sin(elapsed * 3.1 + s.phase) * 0.2;
          s.mesh.position.y = s.worldY;
        }
      }

      for (const p of chunk.powerUps) {
        if (p.collected) continue;
        p.mesh.rotation.y = elapsed * 2.1 + p.phase;
        p.mesh.position.y = p.baseY + Math.sin(elapsed * 2.6 + p.phase) * 0.34;
      }

      for (const ring of chunk.skyRings) {
        if (ring.passed) continue;
        ring.mesh.rotation.z = elapsed * 2.2;
      }

      for (const zone of chunk.sonicZones) {
        const bars = zone.mesh.userData.chevrons as THREE.Mesh[] | undefined;
        if (!bars) continue;
        for (let i = 0; i < bars.length; i++) {
          const wave = 0.65 + 0.55 * Math.sin(elapsed * 12 + i * 1.4);
          bars[i].scale.set(wave, 1, 1);
        }
      }

      // Animate obstacle details (strobes, beacons, rotors, drones, plasma lasers)
      for (const o of chunk.obstacles) {
        if (o.destroyed) continue;

        if (o.kind === 'barrierLow' && o.mesh.userData.strobes) {
          const on = Math.floor(elapsed * 6 + o.id) % 2 === 0;
          for (const strobe of o.mesh.userData.strobes as THREE.Mesh[]) {
            strobe.scale.setScalar(on ? 1.25 : 0.78);
          }
        } else if (o.kind === 'barrierTall' && o.mesh.userData.beacon) {
          (o.mesh.userData.beacon as THREE.Group).rotation.y = elapsed * 4.5 + o.id;
        } else if (o.kind === 'laserGate' && o.mesh.userData.beams) {
          const pulse = 0.85 + Math.sin(elapsed * 18 + o.id) * 0.22;
          for (const beam of o.mesh.userData.beams as THREE.Mesh[]) {
            beam.scale.set(pulse, 1, pulse);
          }
        } else if (o.kind === 'drone') {
          const u = 0.5 + 0.5 * Math.sin(elapsed * o.droneSpeed + o.dronePhase);
          const laneX = THREE.MathUtils.lerp(
            CONFIG.LANE_OFFSETS[o.droneLaneA],
            CONFIG.LANE_OFFSETS[o.droneLaneB],
            u,
          );
          o.worldX = laneX;
          o.mesh.position.x = laneX;
          o.mesh.position.y = Math.sin(elapsed * 4.2 + o.dronePhase) * 0.14;
          o.mesh.rotation.z = -Math.cos(elapsed * o.droneSpeed + o.dronePhase) * 0.18;
          if (o.mesh.userData.rotors) {
            for (const blade of o.mesh.userData.rotors as THREE.Mesh[]) {
              blade.rotation.y = elapsed * 24;
            }
          }
        }
      }
    }
  }

  private createChunk(index: number): TrackChunk {
    const group = new THREE.Group();
    group.position.z = -index * CONFIG.CHUNK_LENGTH;

    const baseSegment = buildTrackSegmentMesh(this.mats);
    group.add(baseSegment);

    const content = new THREE.Group();
    group.add(content);

    const scenery = new THREE.Group();
    group.add(scenery);

    return {
      index,
      group,
      baseSegment,
      content,
      scenery,
      turbines: [],
      ferrisWheels: [],
      obstacles: [],
      shards: [],
      powerUps: [],
      boostPads: [],
      ramps: [],
      skyRings: [],
      sonicZones: [],
      routeGates: [],
    };
  }

  private disposeChunkDynamic(chunk: TrackChunk): void {
    for (const p of chunk.powerUps) {
      p.mesh.traverse((obj) => {
        if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshBasicMaterial && obj.material.opacity === 0.16) {
          obj.material.dispose();
        }
      });
    }
    const disposeTree = (root: THREE.Object3D): void => {
      root.traverse((obj) => {
        if ((obj instanceof THREE.Mesh || obj instanceof THREE.Line) && !obj.geometry.userData.shared) {
          obj.geometry.dispose();
        }
      });
      root.clear();
    };
    disposeTree(chunk.content);
    disposeTree(chunk.scenery);
    chunk.turbines = [];
    chunk.ferrisWheels = [];
    chunk.obstacles = [];
    chunk.shards = [];
    chunk.powerUps = [];
    chunk.boostPads = [];
    chunk.ramps = [];
    chunk.skyRings = [];
    chunk.sonicZones = [];
    chunk.routeGates = [];
  }

  private populateChunk(chunk: TrackChunk, isTitleAutopilot: boolean): void {
    const idx = chunk.index;
    const chunkBaseZ = -idx * CONFIG.CHUNK_LENGTH;

    this.populateScenery(chunk, idx);

    if (idx <= 0) return;

    // Gentle, crystal-clear interactive tutorial chunks on a player's very first run!
    if (this.tutorialChunks && !isTitleAutopilot && idx <= 4) {
      if (idx === 1) {
        // Lesson 1: Steer into the open golden shard lane
        this.addObstacle(chunk, chunkBaseZ, 1, -8, 'barrierTall');
        this.addShardLine(chunk, chunkBaseZ, 0, 14, -20, 1.35, 6);
        this.addShardLine(chunk, chunkBaseZ, 2, 14, -20, 1.35, 6);
      } else if (idx === 2) {
        // Lesson 2: Jump cleanly over a low Jersey Barrier across all lanes
        for (let l = 0; l < 3; l++) {
          this.addObstacle(chunk, chunkBaseZ, l, -6, 'barrierLow');
          this.addShardArc(chunk, chunkBaseZ, l, -6, 4.15, 5);
        }
      } else if (idx === 3) {
        // Lesson 3: Duck/slide under an overhead Solar Truss Gate
        for (let l = 0; l < 3; l++) {
          this.addObstacle(chunk, chunkBaseZ, l, -6, 'archHigh');
          this.addShardLine(chunk, chunkBaseZ, l, 4, -14, 0.72, 4);
        }
      } else {
        // Lesson 4: Hit Boost Pad & smash right through glowing Energy Supply Pods!
        this.addBoostPad(chunk, chunkBaseZ, 1, 14);
        this.addBoostPad(chunk, chunkBaseZ, 0, 14);
        this.addBoostPad(chunk, chunkBaseZ, 2, 14);
        this.addObstacle(chunk, chunkBaseZ, 1, -6, 'crate');
        this.addObstacle(chunk, chunkBaseZ, 0, -6, 'crate');
        this.addObstacle(chunk, chunkBaseZ, 2, -6, 'crate');
        this.addShardLine(chunk, chunkBaseZ, 1, -14, -24, 1.35, 4);
      }
      return;
    }

    if (idx === 1) {
      this.addShardLine(chunk, chunkBaseZ, 1, 20, -14, 1.35, 6);
      this.addBoostPad(chunk, chunkBaseZ, 1, -22);
      return;
    }

    if (isTitleAutopilot) {
      this.buildScenicDemoPattern(chunk, chunkBaseZ);
      return;
    }

    // Branching Skyway Routes: Safe (emerald) vs Shard-Rich (gold) vs Elevated Fast (magenta)
    if (idx === 3 || (idx > 3 && idx % 5 === 3)) {
      this.patternBranchingRoutes(chunk, chunkBaseZ);
      return;
    }

    const distMeters = idx * CONFIG.CHUNK_LENGTH;
    const tier = distMeters < 240 ? 1 : distMeters < 640 ? 2 : 3;

    const poolSize = tier === 1 ? 6 : tier === 2 ? 10 : 12;
    let pattern = Math.floor(Math.random() * poolSize);
    if (pattern === this.lastPatternIdx) {
      pattern = (pattern + 1) % poolSize;
    }
    this.lastPatternIdx = pattern;

    switch (pattern) {
      case 0:
        this.patternSlalomSingle(chunk, chunkBaseZ);
        break;
      case 1:
        this.patternJumpHurdle(chunk, chunkBaseZ);
        break;
      case 2:
        this.patternBoostAndCrates(chunk, chunkBaseZ);
        break;
      case 3:
        this.patternSideWallsWithCenterArc(chunk, chunkBaseZ);
        break;
      case 4:
        this.patternRampSkyBridge(chunk, chunkBaseZ);
        break;
      case 5:
        this.patternPlasmaLaserChoice(chunk, chunkBaseZ);
        break;
      case 6:
        this.patternOverheadGate(chunk, chunkBaseZ);
        break;
      case 7:
        this.patternDronePatrol(chunk, chunkBaseZ);
        break;
      case 8:
        this.patternJumpThenDuck(chunk, chunkBaseZ);
        break;
      case 9:
        this.patternDoubleBarrierGap(chunk, chunkBaseZ);
        break;
      case 10:
        this.patternCrateAlley(chunk, chunkBaseZ);
        break;
      default:
        this.patternMasterCombo(chunk, chunkBaseZ);
        break;
    }

    if (idx - this.lastPowerUpChunk >= 3 && Math.random() < 0.64) {
      const safeLane = this.findSafeLaneAtZ(chunk, chunkBaseZ, 0);
      const types: PowerUpType[] = ['shield', 'magnet', 'overdrive'];
      const chosen = types[Math.floor(Math.random() * types.length)];
      this.addPowerUp(chunk, chunkBaseZ, safeLane, 0, chosen, 1.85);
      this.lastPowerUpChunk = idx;
    }

    // Glowing Sky Ring bonus gate every 2 chunks on open lines!
    if (idx >= 2 && idx % 2 === 0) {
      const safeLane = this.findSafeLaneAtZ(chunk, chunkBaseZ, -18);
      const mesh = buildSkyRingMesh(this.mats);
      const rx = CONFIG.LANE_OFFSETS[safeLane];
      const ry = 2.05;
      mesh.position.set(rx, ry, -18);
      chunk.content.add(mesh);
      chunk.skyRings.push({
        mesh,
        worldX: rx,
        worldY: ry,
        worldZ: chunkBaseZ - 18,
        passed: false,
      });
    }

    // Risk/Reward Sonic Boom Zone (2× score & speed lane!) every 3 chunks
    if (idx >= 2 && idx % 3 === 1) {
      const sonicLane = this.findSafeLaneAtZ(chunk, chunkBaseZ, -4);
      this.addSonicZone(chunk, chunkBaseZ, sonicLane, -4);
    }
  }

  private buildScenicDemoPattern(chunk: TrackChunk, baseZ: number): void {
    const lane = Math.floor(Math.random() * 3);
    this.addShardLine(chunk, baseZ, lane, 18, -16, 1.35, 6);
    if (chunk.index <= 2) {
      this.addBoostPad(chunk, baseZ, 1, -12);
      return;
    }
    if (chunk.index % 2 === 0) {
      this.addBoostPad(chunk, baseZ, lane, -20);
      const other = (lane + 1) % 3;
      this.addObstacle(chunk, baseZ, other, 8, 'barrierTall');
    } else {
      const other = (lane + 2) % 3;
      this.addObstacle(chunk, baseZ, other, -6, 'crate');
      if (chunk.index % 3 === 0) {
        this.addRampBridge(chunk, baseZ, lane, 14, 18);
      }
    }
  }

  // --- Curated fair gameplay patterns ---

  private patternSlalomSingle(chunk: TrackChunk, baseZ: number): void {
    const seq = Math.random() > 0.5 ? [0, 2, 1] : [2, 0, 1];
    this.addObstacle(chunk, baseZ, seq[0], 18, 'barrierTall');
    this.addObstacle(chunk, baseZ, seq[1], 0, 'barrierTall');
    this.addObstacle(chunk, baseZ, seq[2], -18, 'barrierLow');
    this.addShardLine(chunk, baseZ, seq[1], 22, 12, 1.35, 3);
    this.addShardLine(chunk, baseZ, seq[2], 4, -8, 1.35, 3);
    this.addBoostPad(chunk, baseZ, seq[0], -20);
  }

  private patternJumpHurdle(chunk: TrackChunk, baseZ: number): void {
    const open = Math.floor(Math.random() * 3);
    for (let l = 0; l < 3; l++) {
      this.addObstacle(chunk, baseZ, l, 10, 'barrierLow');
      this.addShardArc(chunk, baseZ, l, 10, l === open ? 4.3 : 3.9, 5);
    }
    this.addObstacle(chunk, baseZ, (open + 1) % 3, -14, 'barrierTall');
    this.addBoostPad(chunk, baseZ, open, -16);
  }

  private patternBoostAndCrates(chunk: TrackChunk, baseZ: number): void {
    const lane = Math.floor(Math.random() * 3);
    const other = (lane + 1) % 3;
    this.addBoostPad(chunk, baseZ, lane, 18);
    this.addObstacle(chunk, baseZ, lane, 0, 'crate');
    this.addObstacle(chunk, baseZ, lane, -12, 'crate');
    this.addShardLine(chunk, baseZ, other, 16, -16, 1.35, 6);
    this.addObstacle(chunk, baseZ, (lane + 2) % 3, -4, 'barrierTall');
  }

  private patternSideWallsWithCenterArc(chunk: TrackChunk, baseZ: number): void {
    this.addObstacle(chunk, baseZ, 0, 14, 'barrierTall');
    this.addObstacle(chunk, baseZ, 2, 14, 'barrierTall');
    this.addObstacle(chunk, baseZ, 0, -10, 'crate');
    this.addObstacle(chunk, baseZ, 2, -10, 'crate');
    this.addShardLine(chunk, baseZ, 1, 18, -18, 1.35, 7);
    this.addBoostPad(chunk, baseZ, 1, 2);
  }

  private patternRampSkyBridge(chunk: TrackChunk, baseZ: number): void {
    const lane = Math.floor(Math.random() * 3);
    this.addRampBridge(chunk, baseZ, lane, 18, 22);
    this.addObstacle(chunk, baseZ, (lane + 1) % 3, 4, 'barrierTall');
    const free = (lane + 2) % 3;
    this.addObstacle(chunk, baseZ, free, -12, 'barrierLow');
    this.addShardLine(chunk, baseZ, free, 14, 0, 1.35, 3);
  }

  private patternPlasmaLaserChoice(chunk: TrackChunk, baseZ: number): void {
    const laserLane = Math.floor(Math.random() * 3);
    this.addObstacle(chunk, baseZ, laserLane, 10, 'laserGate');
    // Reward both high jump and low duck lines!
    this.addShardArc(chunk, baseZ, laserLane, 10, 4.1, 4);
    this.addObstacle(chunk, baseZ, (laserLane + 1) % 3, 10, 'barrierTall');
    this.addObstacle(chunk, baseZ, (laserLane + 2) % 3, -12, 'laserGate');
    this.addBoostPad(chunk, baseZ, laserLane, -14);
  }

  private patternOverheadGate(chunk: TrackChunk, baseZ: number): void {
    const duckLane = Math.floor(Math.random() * 3);
    this.addObstacle(chunk, baseZ, duckLane, 12, 'archHigh');
    this.addShardLine(chunk, baseZ, duckLane, 18, 4, 0.72, 4);
    this.addObstacle(chunk, baseZ, (duckLane + 1) % 3, 12, 'barrierTall');
    this.addObstacle(chunk, baseZ, (duckLane + 2) % 3, -12, 'barrierTall');
    this.addObstacle(chunk, baseZ, duckLane, -12, 'barrierLow');
    this.addShardArc(chunk, baseZ, duckLane, -12, 4.1, 4);
  }

  private patternDronePatrol(chunk: TrackChunk, baseZ: number): void {
    const startA = Math.random() > 0.5 ? 0 : 1;
    this.addDrone(chunk, baseZ, startA, startA + 1, 12, 1.9);
    const open = startA === 0 ? 2 : 0;
    this.addShardLine(chunk, baseZ, open, 18, -14, 1.35, 6);
    this.addObstacle(chunk, baseZ, startA, -12, 'crate');
    this.addBoostPad(chunk, baseZ, open, -20);
  }

  private patternJumpThenDuck(chunk: TrackChunk, baseZ: number): void {
    const lane = Math.floor(Math.random() * 3);
    this.addObstacle(chunk, baseZ, lane, 16, 'barrierLow');
    this.addShardArc(chunk, baseZ, lane, 16, 4.0, 4);
    this.addObstacle(chunk, baseZ, lane, -6, 'archHigh');
    this.addShardLine(chunk, baseZ, lane, -1, -13, 0.72, 4);
    this.addObstacle(chunk, baseZ, (lane + 1) % 3, 4, 'barrierTall');
    this.addObstacle(chunk, baseZ, (lane + 2) % 3, -16, 'barrierTall');
  }

  private patternDoubleBarrierGap(chunk: TrackChunk, baseZ: number): void {
    const safe1 = Math.floor(Math.random() * 3);
    const safe2 = (safe1 + 1 + Math.floor(Math.random() * 2)) % 3;
    for (let l = 0; l < 3; l++) {
      if (l !== safe1) this.addObstacle(chunk, baseZ, l, 15, 'barrierTall');
      if (l !== safe2) this.addObstacle(chunk, baseZ, l, -12, 'barrierLow');
    }
    this.addShardLine(chunk, baseZ, safe1, 22, 6, 1.35, 4);
    this.addBoostPad(chunk, baseZ, safe2, -14);
  }

  private patternCrateAlley(chunk: TrackChunk, baseZ: number): void {
    const lane = 1;
    this.addBoostPad(chunk, baseZ, lane, 21);
    this.addObstacle(chunk, baseZ, lane, 8, 'crate');
    this.addObstacle(chunk, baseZ, lane, -6, 'crate');
    this.addObstacle(chunk, baseZ, lane, -19, 'crate');
    this.addObstacle(chunk, baseZ, 0, 0, 'barrierTall');
    this.addObstacle(chunk, baseZ, 2, -10, 'barrierTall');
    this.addShardLine(chunk, baseZ, 2, 16, 2, 1.35, 4);
  }

  private patternMasterCombo(chunk: TrackChunk, baseZ: number): void {
    const rampLane = Math.random() > 0.5 ? 0 : 2;
    this.addRampBridge(chunk, baseZ, rampLane, 20, 20);
    this.addDrone(chunk, baseZ, 0, 2, -16, 2.3);
    this.addObstacle(chunk, baseZ, 1, 8, 'laserGate');
    this.addBoostPad(chunk, baseZ, 1, 18);
  }

  private patternBranchingRoutes(chunk: TrackChunk, baseZ: number): void {
    // Rotate which lane carries Safe / Shards / Fast skyway so splits stay fresh!
    const perm = (chunk.index % 3 === 0 ? [0, 1, 2] : chunk.index % 3 === 1 ? [2, 0, 1] : [1, 2, 0]) as [
      number,
      number,
      number,
    ];
    const [safeLane, shardLane, fastLane] = perm;
    const gateZ = 22;

    this.addRouteGate(chunk, baseZ, safeLane, gateZ, 'safe');
    this.addRouteGate(chunk, baseZ, shardLane, gateZ, 'shards');
    this.addRouteGate(chunk, baseZ, fastLane, gateZ, 'fast');

    // SAFE route: clean lane with gentle shard ribbon
    this.addShardLine(chunk, baseZ, safeLane, 10, -14, 1.35, 4);

    // SHARDS route: golden jackpot double-ribbon + low jump arc
    this.addShardLine(chunk, baseZ, shardLane, 14, -4, 1.35, 5);
    this.addObstacle(chunk, baseZ, shardLane, -14, 'barrierLow');
    this.addShardArc(chunk, baseZ, shardLane, -14, 4.1, 4);

    // FAST route: elevated sky-bridge ramp + elevated Sonic Boom Zone + Sky Ring + Boost Pad
    this.addBoostPad(chunk, baseZ, fastLane, 17);
    this.addRampBridge(chunk, baseZ, fastLane, 8, 22);
    this.addSonicZone(chunk, baseZ, fastLane, -12.5, CONFIG.DECK_HEIGHT);
    const ringMesh = buildSkyRingMesh(this.mats);
    const rx = CONFIG.LANE_OFFSETS[fastLane];
    ringMesh.position.set(rx, CONFIG.DECK_HEIGHT + 2.1, -18);
    chunk.content.add(ringMesh);
    chunk.skyRings.push({
      mesh: ringMesh,
      worldX: rx,
      worldY: CONFIG.DECK_HEIGHT + 2.1,
      worldZ: baseZ - 18,
      passed: false,
    });
  }

  private addSonicZone(chunk: TrackChunk, baseZ: number, lane: number, localZ: number, y = 0): void {
    const mesh = buildSonicZoneMesh(this.mats);
    const x = CONFIG.LANE_OFFSETS[lane];
    mesh.position.set(x, y, localZ);
    chunk.content.add(mesh);
    chunk.sonicZones.push({
      mesh,
      worldX: x,
      worldZ: baseZ + localZ,
      halfW: 1.75,
      halfD: 11.2,
      entered: false,
      cleared: false,
    });
  }

  private addRouteGate(chunk: TrackChunk, baseZ: number, lane: number, localZ: number, kind: RouteKind): void {
    const mesh = buildRouteGateMesh(kind, this.mats);
    const x = CONFIG.LANE_OFFSETS[lane];
    mesh.position.set(x, 0, localZ);
    chunk.content.add(mesh);
    chunk.routeGates.push({
      mesh,
      kind,
      worldX: x,
      worldZ: baseZ + localZ,
      halfW: 1.7,
      passed: false,
    });
  }

  private findSafeLaneAtZ(chunk: TrackChunk, baseZ: number, localZ: number): number {
    const targetZ = baseZ + localZ;
    for (let l = 0; l < 3; l++) {
      const blocked = chunk.obstacles.some((o) => o.lane === l && Math.abs(o.worldZ - targetZ) < 7.5);
      const onRamp = chunk.ramps.some(
        (r) =>
          Math.abs(r.worldX - CONFIG.LANE_OFFSETS[l]) < 1 &&
          targetZ <= r.zEntry + 3 &&
          targetZ >= r.zDeckEnd - 3,
      );
      if (!blocked && !onRamp) return l;
    }
    return 1;
  }

  private addObstacle(
    chunk: TrackChunk,
    baseZ: number,
    lane: number,
    localZ: number,
    kind: ObstacleKind,
  ): void {
    const mesh = buildObstacleMesh(kind, this.mats);
    const x = CONFIG.LANE_OFFSETS[lane];
    mesh.position.set(x, 0, localZ);
    chunk.content.add(mesh);

    let halfW = 1.25;
    let halfD = 0.7;
    let yMin = 0;
    let yMax = 3.8;

    if (kind === 'barrierLow') {
      halfW = 1.38;
      halfD = 0.65;
      yMin = 0;
      yMax = 1.48;
    } else if (kind === 'barrierTall') {
      halfW = 1.3;
      halfD = 0.85;
      yMin = 0;
      yMax = 4.1;
    } else if (kind === 'archHigh') {
      halfW = 1.42;
      halfD = 0.65;
      yMin = 1.72;
      yMax = 4.25;
    } else if (kind === 'crate') {
      halfW = 1.1;
      halfD = 1.1;
      yMin = 0;
      yMax = 2.95;
    } else if (kind === 'laserGate') {
      halfW = 1.38;
      halfD = 0.42;
      yMin = 0.96; // ducked glider top (~0.66) slips cleanly underneath; jump (>1.8) clears over top!
      yMax = 1.82;
    }

    chunk.obstacles.push({
      id: this.nextObstacleId++,
      kind,
      mesh,
      lane,
      worldX: x,
      worldZ: baseZ + localZ,
      halfW,
      halfD,
      yMin,
      yMax,
      destroyed: false,
      nearMissed: false,
      droneLaneA: lane,
      droneLaneB: lane,
      dronePhase: 0,
      droneSpeed: 0,
    });
  }

  private addDrone(
    chunk: TrackChunk,
    baseZ: number,
    laneA: number,
    laneB: number,
    localZ: number,
    speed: number,
  ): void {
    const mesh = buildObstacleMesh('drone', this.mats);
    const startX = CONFIG.LANE_OFFSETS[laneA];
    mesh.position.set(startX, 0, localZ);
    chunk.content.add(mesh);

    chunk.obstacles.push({
      id: this.nextObstacleId++,
      kind: 'drone',
      mesh,
      lane: laneA,
      worldX: startX,
      worldZ: baseZ + localZ,
      halfW: 1.25,
      halfD: 0.9,
      yMin: 0.4,
      yMax: 2.35,
      destroyed: false,
      nearMissed: false,
      droneLaneA: laneA,
      droneLaneB: laneB,
      dronePhase: Math.random() * Math.PI * 2,
      droneSpeed: speed,
    });
  }

  private addShard(
    chunk: TrackChunk,
    baseZ: number,
    lane: number,
    localZ: number,
    height: number,
    phase: number,
  ): void {
    const mesh = buildShardMesh(this.mats);
    const x = CONFIG.LANE_OFFSETS[lane];
    mesh.position.set(x, height, localZ);
    chunk.content.add(mesh);

    chunk.shards.push({
      mesh,
      worldX: x,
      baseY: height,
      worldY: height,
      worldZ: baseZ + localZ,
      collected: false,
      magnetized: false,
      phase,
    });
  }

  private addShardLine(
    chunk: TrackChunk,
    baseZ: number,
    lane: number,
    startLocalZ: number,
    endLocalZ: number,
    height: number,
    count: number,
  ): void {
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0.5 : i / (count - 1);
      const z = THREE.MathUtils.lerp(startLocalZ, endLocalZ, t);
      this.addShard(chunk, baseZ, lane, z, height, i * 0.55);
    }
  }

  private addShardArc(
    chunk: TrackChunk,
    baseZ: number,
    lane: number,
    centerLocalZ: number,
    peakY: number,
    count: number,
  ): void {
    const span = 12;
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0.5 : i / (count - 1);
      const z = centerLocalZ + (0.5 - t) * span;
      const arch = Math.sin(t * Math.PI);
      const y = 1.3 + arch * (peakY - 1.3);
      this.addShard(chunk, baseZ, lane, z, y, i * 0.48);
    }
  }

  private addPowerUp(
    chunk: TrackChunk,
    baseZ: number,
    lane: number,
    localZ: number,
    type: PowerUpType,
    height: number,
  ): void {
    const mesh = buildPowerUpMesh(type, this.mats);
    const x = CONFIG.LANE_OFFSETS[lane];
    mesh.position.set(x, height, localZ);
    chunk.content.add(mesh);

    chunk.powerUps.push({
      type,
      mesh,
      worldX: x,
      baseY: height,
      worldZ: baseZ + localZ,
      collected: false,
      phase: Math.random() * Math.PI * 2,
    });
  }

  private addBoostPad(chunk: TrackChunk, baseZ: number, lane: number, localZ: number): void {
    const mesh = buildBoostPadMesh(this.mats);
    const x = CONFIG.LANE_OFFSETS[lane];
    mesh.position.set(x, 0.055, localZ);
    chunk.content.add(mesh);

    chunk.boostPads.push({
      mesh,
      worldX: x,
      worldZ: baseZ + localZ,
      halfW: 1.55,
      halfD: 4.5,
      triggered: false,
    });
  }

  private addRampBridge(
    chunk: TrackChunk,
    baseZ: number,
    lane: number,
    entryLocalZ: number,
    deckLen: number,
  ): void {
    const rampLen = 9.5;
    const mesh = buildRampWithDeck(deckLen, this.mats);
    const x = CONFIG.LANE_OFFSETS[lane];
    mesh.position.set(x, 0, entryLocalZ);
    chunk.content.add(mesh);

    chunk.ramps.push({
      mesh,
      worldX: x,
      halfW: 1.65,
      zEntry: baseZ + entryLocalZ,
      zRampTop: baseZ + entryLocalZ - rampLen,
      zDeckEnd: baseZ + entryLocalZ - rampLen - deckLen,
      height: CONFIG.DECK_HEIGHT,
    });

    this.addShardLine(
      chunk,
      baseZ,
      lane,
      entryLocalZ - rampLen - 2.0,
      entryLocalZ - rampLen - deckLen + 2.0,
      CONFIG.DECK_HEIGHT + 1.35,
      5,
    );
  }

  private populateScenery(chunk: TrackChunk, idx: number): void {
    if (this.theme === 'newyork') {
      this.populateNewYorkScenery(chunk, idx);
      return;
    }
    if (this.theme === 'london') {
      this.populateLondonScenery(chunk, idx);
      return;
    }
    if (this.theme === 'india') {
      this.populateIndiaScenery(chunk, idx);
      return;
    }
    if (this.theme === 'tokyo') {
      this.populateTokyoScenery(chunk, idx);
      return;
    }
    if (this.theme === 'dubai') {
      this.populateDubaiScenery(chunk, idx);
      return;
    }
    if (this.theme === 'paris') {
      this.populateParisScenery(chunk, idx);
      return;
    }

    // Multi-depth sculpted mesas: midground canyon cliffs + towering distant horizon massifs
    for (let i = 0; i < 4; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const dist = 28 + Math.random() * 26;
      const scale = 0.72 + Math.random() * 0.58;
      const mesa = buildMesaSpire(scale, this.mats);
      mesa.position.set(side * dist, 0, (Math.random() - 0.5) * CONFIG.CHUNK_LENGTH);
      chunk.scenery.add(mesa);
    }
    for (let i = 0; i < 3; i++) {
      const side = (i + idx) % 2 === 0 ? -1 : 1;
      const dist = 64 + Math.random() * 58;
      const scale = 1.2 + Math.random() * 0.85;
      const massif = buildMesaSpire(scale, this.mats);
      massif.position.set(side * dist, -2, (Math.random() - 0.5) * CONFIG.CHUNK_LENGTH);
      chunk.scenery.add(massif);
    }

    if (idx % 3 === 0) {
      const arch = buildRockArch(this.mats);
      const side = idx % 2 === 0 ? 1 : -1;
      arch.position.set(side * 34, 0, (Math.random() - 0.5) * 18);
      arch.rotation.y = side * 0.42;
      chunk.scenery.add(arch);
    } else if (idx % 3 === 1) {
      const aqueduct = buildAqueduct(this.mats);
      const side = idx % 2 === 0 ? -1 : 1;
      aqueduct.position.set(side * 46, -1, 0);
      aqueduct.rotation.y = Math.PI / 2 + side * 0.14;
      chunk.scenery.add(aqueduct);
    } else if (idx % 4 === 2) {
      const obs = buildObservatoryTower(this.mats);
      obs.position.set(idx % 2 === 0 ? 22 : -22, -0.8, 12);
      chunk.scenery.add(obs);
    }

    // Lush foreground sculpted cliff islands sporting tree groves, bushes, boulders, solar arrays, or wind turbines
    for (const side of [-1, 1]) {
      const z = (Math.random() - 0.5) * 28;
      const island = buildCoastalCliff(this.mats);
      island.position.set(side * 15.2, 0, z);
      island.scale.setScalar(0.92 + Math.random() * 0.24);
      chunk.scenery.add(island);

      // Ground boulders & scrub bushes hugging every cliff edge
      const rocks = buildBoulderCluster(this.mats);
      rocks.position.set(side * 14.2, -0.35, z + (Math.random() > 0.5 ? 2.1 : -2.1));
      chunk.scenery.add(rocks);

      const pick = (Math.abs(idx) + (side > 0 ? 1 : 0)) % 3;
      if (pick === 0) {
        const tree1 = buildRoadsideTree(this.mats);
        tree1.position.set(side * 15.0, -0.35, z - 0.8);
        tree1.scale.setScalar(0.9 + Math.random() * 0.45);
        chunk.scenery.add(tree1);

        const tree2 = buildRoadsideTree(this.mats);
        tree2.position.set(side * 16.4, -0.45, z + 1.4);
        tree2.scale.setScalar(0.68 + Math.random() * 0.35);
        chunk.scenery.add(tree2);

        const bush = buildBushCluster(this.mats);
        bush.position.set(side * 13.8, -0.4, z + 0.6);
        chunk.scenery.add(bush);
      } else if (pick === 1) {
        const arr = buildSolarArray(this.mats);
        arr.position.set(side * 15.2, -0.25, z);
        arr.rotation.y = side > 0 ? -0.35 : 0.35;
        chunk.scenery.add(arr);

        const bush = buildBushCluster(this.mats);
        bush.position.set(side * 13.9, -0.4, z - 2.1);
        chunk.scenery.add(bush);
      } else {
        const turbine = buildWindTurbine(this.mats);
        turbine.position.set(side * 18.8, -1.2, z);
        turbine.rotation.y = side > 0 ? -0.25 : 0.25;
        chunk.scenery.add(turbine);
        if (turbine.userData.rotor) {
          chunk.turbines.push(turbine.userData.rotor as THREE.Group);
        }
        const tree = buildRoadsideTree(this.mats);
        tree.position.set(side * 14.5, -0.35, z + 1.6);
        tree.scale.setScalar(0.82);
        chunk.scenery.add(tree);
      }
    }
  }

  private populateNewYorkScenery(chunk: TrackChunk, idx: number): void {
    // Elevated Central Park-style waterfront park terraces + Manhattan skyscrapers
    for (const side of [-1, 1]) {
      if ((Math.abs(idx) + (side > 0 ? 1 : 0)) % 2 === 0) {
        const park = (Math.abs(idx) % 4 === 0)
          ? buildBirchAutumnGrove(this.cityMats)
          : buildCentralParkTerrace(this.cityMats);
        park.position.set(side * 16.5, 0, (Math.random() - 0.5) * 10);
        chunk.scenery.add(park);
      }
      for (let i = 0; i < 3; i++) {
        const z = (i - 1) * 20 + (Math.random() - 0.5) * 8;
        const w = 8 + Math.random() * 5.5;
        const h = 24 + Math.random() * 34;
        const b = buildSkyscraper(h, w, this.cityMats);
        b.position.set(side * (28 + Math.random() * 14), 0, z);
        chunk.scenery.add(b);
      }
      const farW = 10 + Math.random() * 7;
      const farH = 40 + Math.random() * 32;
      const far = buildSkyscraper(farH, farW, this.cityMats);
      far.position.set(side * (52 + Math.random() * 24), 0, (Math.random() - 0.5) * 44);
      chunk.scenery.add(far);
    }

    const mod = Math.abs(idx) % 6;
    if (mod === 0) {
      const chrysler = buildChryslerTower(this.cityMats);
      chrysler.position.set(-34, 0, -4);
      chunk.scenery.add(chrysler);
    } else if (mod === 1) {
      const spire = buildEmpireSpire(this.cityMats);
      spire.position.set(38, 0, 0);
      chunk.scenery.add(spire);
    } else if (mod === 2) {
      const liberty = buildLibertyBeacon(this.cityMats);
      liberty.position.set(-22, 0, -4);
      chunk.scenery.add(liberty);
    } else if (mod === 3) {
      const tower = buildSuspensionTower(this.cityMats);
      tower.position.set(22, 0, 0);
      tower.rotation.y = Math.PI / 2;
      chunk.scenery.add(tower);
    } else if (mod === 4) {
      const flat = buildFlatironBuilding(this.cityMats);
      flat.position.set(-28, 0, -2);
      chunk.scenery.add(flat);
    }
  }

  private populateLondonScenery(chunk: TrackChunk, idx: number): void {
    // Thames garden embankments with Plane trees + red booths + iconic London architecture
    for (const side of [-1, 1]) {
      if ((Math.abs(idx) + (side > 0 ? 1 : 0)) % 2 === 0) {
        const bank = (Math.abs(idx) % 4 === 0)
          ? buildKewConservatoryBank(this.cityMats)
          : buildThamesGardenBank(this.cityMats);
        bank.position.set(side * 16.5, 0, 0);
        if (side > 0) bank.rotation.y = Math.PI;
        chunk.scenery.add(bank);
      }
      for (let i = 0; i < 2; i++) {
        const t = buildLondonTerrace(this.cityMats);
        t.position.set(side * (28 + Math.random() * 10), 0, (i - 0.5) * 28);
        t.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
        chunk.scenery.add(t);
      }
      const far = buildSkyscraper(20 + Math.random() * 20, 9 + Math.random() * 5, this.cityMats);
      far.position.set(side * (52 + Math.random() * 22), 0, (Math.random() - 0.5) * 40);
      chunk.scenery.add(far);
    }

    const mod = Math.abs(idx) % 7;
    if (mod === 0) {
      const bb = buildBigBen(this.cityMats);
      bb.position.set(-26, 0, -8);
      chunk.scenery.add(bb);
    } else if (mod === 1) {
      const eye = buildLondonEye(this.cityMats);
      eye.position.set(28, 0, 0);
      chunk.scenery.add(eye);
      if (eye.userData.rotor) chunk.ferrisWheels.push(eye.userData.rotor as THREE.Group);
    } else if (mod === 2) {
      const bridge = buildTowerBridge(this.cityMats);
      bridge.position.set(-26, 0, 0);
      chunk.scenery.add(bridge);
    } else if (mod === 3) {
      const shard = buildShardTower(this.cityMats);
      shard.position.set(36, 0, -4);
      chunk.scenery.add(shard);
    } else if (mod === 4) {
      const gherkin = buildGherkinTower(this.cityMats);
      gherkin.position.set(-34, 0, 2);
      chunk.scenery.add(gherkin);
    } else if (mod === 5) {
      const cliffs = buildWhiteCliffsHeadland(this.cityMats);
      cliffs.position.set(-40, 0, 0);
      chunk.scenery.add(cliffs);
    } else {
      const stPauls = buildStPaulsDome(this.cityMats);
      stPauls.position.set(32, 0, 0);
      chunk.scenery.add(stPauls);
    }
  }

  private populateIndiaScenery(chunk: TrackChunk, idx: number): void {
    // Stepped sandstone Yamuna ghats lined with Gulmohar flame trees, arched palms & diya lamps
    for (const side of [-1, 1]) {
      const ghat = ((Math.abs(idx) + (side > 0 ? 1 : 0)) % 3 === 0)
        ? buildSacredBanyanGrove(this.cityMats)
        : buildSteppedGhatBank(this.cityMats);
      ghat.position.set(side * 16.5, 0, (Math.random() - 0.5) * 8);
      if (side > 0) ghat.rotation.y = Math.PI;
      chunk.scenery.add(ghat);

      const pavilion = buildChhatriPavilion(this.cityMats);
      pavilion.position.set(side * (38 + Math.random() * 14), 0, (Math.random() - 0.5) * 32);
      chunk.scenery.add(pavilion);
    }

    const mod = Math.abs(idx) % 6;
    if (mod === 0) {
      const hawa = buildHawaMahalFacade(this.cityMats);
      hawa.position.set(-28, 0, 0);
      chunk.scenery.add(hawa);
    } else if (mod === 1) {
      const taj = buildTajMonument(this.cityMats);
      taj.position.set(38, 0, -4);
      chunk.scenery.add(taj);
    } else if (mod === 2) {
      const gate = buildIndiaGate(this.cityMats);
      gate.position.set(-28, 0, 0);
      chunk.scenery.add(gate);
    } else if (mod === 3) {
      const lotus = buildLotusTemple(this.cityMats);
      lotus.position.set(30, 0, -2);
      chunk.scenery.add(lotus);
    } else if (mod === 4) {
      const gw = buildGatewayOfIndia(this.cityMats);
      gw.position.set(28, 0, 0);
      chunk.scenery.add(gw);
    } else {
      const qutub = buildQutubMinar(this.cityMats);
      qutub.position.set(28, 0, 4);
      chunk.scenery.add(qutub);
    }
  }

  private populateTokyoScenery(chunk: TrackChunk, idx: number): void {
    for (const side of [-1, 1]) {
      if ((Math.abs(idx) + (side > 0 ? 1 : 0)) % 2 === 0) {
        const garden = (Math.abs(idx) % 4 === 0)
          ? buildBambooGrove(this.cityMats)
          : buildTokyoGardenBank(this.cityMats);
        garden.position.set(side * 16.5, 0, 0);
        chunk.scenery.add(garden);
      }
      for (let i = 0; i < 3; i++) {
        const n = buildNeonTower(22 + Math.random() * 34, 8 + Math.random() * 5, this.cityMats);
        n.position.set(side * (28 + Math.random() * 14), 0, (i - 1) * 20);
        chunk.scenery.add(n);
      }
    }

    const mod = Math.abs(idx) % 5;
    if (mod === 0) {
      const tower = buildTokyoTower(this.cityMats);
      tower.position.set(34, 0, -4);
      chunk.scenery.add(tower);
    } else if (mod === 1) {
      const skytree = buildSkytree(this.cityMats);
      skytree.position.set(-34, 0, 0);
      chunk.scenery.add(skytree);
    } else if (mod === 2) {
      const torii = buildToriiGate(this.cityMats);
      torii.position.set(22, 0, 0);
      chunk.scenery.add(torii);
    } else if (mod === 3) {
      const fuji = buildMountFujiHorizon(this.cityMats);
      fuji.position.set(-90, -14, -18);
      chunk.scenery.add(fuji);
    } else {
      const pagoda = buildPagoda(this.cityMats);
      pagoda.position.set(-24, 0, -2);
      chunk.scenery.add(pagoda);
    }
  }

  private populateDubaiScenery(chunk: TrackChunk, idx: number): void {
    for (const side of [-1, 1]) {
      const island = buildDubaiPalmIsland(this.cityMats);
      island.position.set(side * 17.5, 0, (Math.random() - 0.5) * 14);
      chunk.scenery.add(island);

      for (let i = 0; i < 2; i++) {
        const t = buildSkyscraper(30 + Math.random() * 36, 9 + Math.random() * 5.5, this.cityMats);
        t.position.set(side * (34 + Math.random() * 18), 0, (i - 0.5) * 28);
        chunk.scenery.add(t);
      }
    }

    const mod = Math.abs(idx) % 6;
    if (mod === 0) {
      const burj = buildBurjKhalifa(this.cityMats);
      burj.position.set(40, 0, -4);
      chunk.scenery.add(burj);
    } else if (mod === 1) {
      const sail = buildBurjAlArab(this.cityMats);
      sail.position.set(-28, 0, 0);
      chunk.scenery.add(sail);
    } else if (mod === 2) {
      const frame = buildDubaiFrame(this.cityMats);
      frame.position.set(26, 0, 0);
      chunk.scenery.add(frame);
    } else if (mod === 3) {
      const museum = buildMuseumOfTheFuture(this.cityMats);
      museum.position.set(-32, 0, 0);
      chunk.scenery.add(museum);
    } else if (mod === 4) {
      const oasis = buildDesertOasisDunes(this.cityMats);
      oasis.position.set(46, 0, -4);
      chunk.scenery.add(oasis);
    }
  }

  private populateParisScenery(chunk: TrackChunk, idx: number): void {
    for (const side of [-1, 1]) {
      if ((Math.abs(idx) + (side > 0 ? 1 : 0)) % 2 === 0) {
        const prom = (Math.abs(idx) % 4 === 0)
          ? buildLavenderGarden(this.cityMats)
          : buildParisPromenade(this.cityMats);
        prom.position.set(side * 16.5, 0, 0);
        if (side > 0) prom.rotation.y = Math.PI;
        chunk.scenery.add(prom);
      }
      for (let i = 0; i < 2; i++) {
        const block = buildHaussmannBlock(this.cityMats);
        block.position.set(side * (28 + Math.random() * 10), 0, (i - 0.5) * 28);
        block.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
        chunk.scenery.add(block);
      }
    }

    const mod = Math.abs(idx) % 5;
    if (mod === 0) {
      const eiffel = buildEiffelTower(this.cityMats);
      eiffel.position.set(-30, 0, -4);
      chunk.scenery.add(eiffel);
    } else if (mod === 1) {
      const arc = buildArcDeTriomphe(this.cityMats);
      arc.position.set(26, 0, 0);
      chunk.scenery.add(arc);
    } else if (mod === 2) {
      const louvre = buildLouvrePyramid(this.cityMats);
      louvre.position.set(-28, 0, 0);
      chunk.scenery.add(louvre);
    } else if (mod === 3) {
      const sacre = buildSacreCoeur(this.cityMats);
      sacre.position.set(42, 0, -4);
      chunk.scenery.add(sacre);
    } else {
      const notre = buildNotreDame(this.cityMats);
      notre.position.set(32, 0, -2);
      chunk.scenery.add(notre);
    }
  }
}
