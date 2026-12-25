import * as THREE from 'three';
import { GameTextures } from '../textures';
import { CONFIG, CraftId, LiveryDef, ObstacleKind, PowerUpType, RouteKind } from '../types';
import { applyFoliageWind, applyWorldCurve } from './curveShader';

export interface SharedMaterials {
  trackDeck: THREE.MeshStandardMaterial;
  trackSide: THREE.MeshStandardMaterial;
  curbA: THREE.MeshStandardMaterial;
  curbB: THREE.MeshStandardMaterial;
  rockPrimary: THREE.MeshStandardMaterial;
  rockSecondary: THREE.MeshStandardMaterial;
  foliagePrimary: THREE.MeshStandardMaterial;
  foliageSecondary: THREE.MeshStandardMaterial;
  foliagePrimaryCard: THREE.MeshStandardMaterial;
  foliageSecondaryCard: THREE.MeshStandardMaterial;
  accent: THREE.MeshStandardMaterial;
  hazard: THREE.MeshStandardMaterial;
  jumpCue: THREE.MeshBasicMaterial;
  dodgeCue: THREE.MeshBasicMaterial;
  duckHeader: THREE.MeshBasicMaterial;
  duckCurtain: THREE.MeshBasicMaterial;
  barrierBody: THREE.MeshStandardMaterial;
  barrierDark: THREE.MeshStandardMaterial;
  steelTrim: THREE.MeshStandardMaterial;
  solarPanel: THREE.MeshStandardMaterial;
  crate: THREE.MeshStandardMaterial;
  crateGlow: THREE.MeshBasicMaterial;
  boostPad: THREE.MeshBasicMaterial;
  rampDeck: THREE.MeshStandardMaterial;
  deckTop: THREE.MeshStandardMaterial;
  shard: THREE.MeshStandardMaterial;
  shardRing: THREE.MeshBasicMaterial;
  shieldOrb: THREE.MeshStandardMaterial;
  magnetCore: THREE.MeshStandardMaterial;
  overdriveCore: THREE.MeshStandardMaterial;
  whiteTrim: THREE.MeshStandardMaterial;
  droneCore: THREE.MeshBasicMaterial;
  strobeAmber: THREE.MeshBasicMaterial;
  laserBeam: THREE.MeshBasicMaterial;
  laserCore: THREE.MeshBasicMaterial;
  warnEdgeJump: THREE.MeshBasicMaterial;
  warnEdgeDodge: THREE.MeshBasicMaterial;
  warnEdgeLaser: THREE.MeshBasicMaterial;
  scannerCone: THREE.MeshBasicMaterial;
  archBeam: THREE.MeshBasicMaterial;
  foamMat: THREE.MeshBasicMaterial;
  lampGlow: THREE.MeshBasicMaterial;
  guideStrip: THREE.MeshBasicMaterial;
  sonicLaneMat: THREE.MeshBasicMaterial;
  routeSafeMat: THREE.MeshBasicMaterial;
  routeShardMat: THREE.MeshBasicMaterial;
  routeFastMat: THREE.MeshBasicMaterial;
  bridgeApron: THREE.MeshStandardMaterial;
  barkMat: THREE.MeshStandardMaterial;
  cableMat: THREE.LineBasicMaterial;
  hullTex: THREE.CanvasTexture;
  hullBump: THREE.CanvasTexture;
  aircraftPanel: THREE.CanvasTexture;
  aircraftBump: THREE.CanvasTexture;
  aircraftNormal: THREE.CanvasTexture;
  aircraftRoughness: THREE.CanvasTexture;
  foliageCard: THREE.CanvasTexture;
  solarTex: THREE.CanvasTexture;
  dispose: () => void;
}

export function createSharedMaterials(tex: GameTextures): SharedMaterials {
  const trackDeck = new THREE.MeshStandardMaterial({
    map: tex.trackDeck,
    normalMap: tex.trackNormal,
    normalScale: new THREE.Vector2(0.28, 0.28),
    roughnessMap: tex.trackRoughness,
    color: new THREE.Color('#e6c9a8'),
    roughness: 0.54,
    metalness: 0.14,
    envMapIntensity: 1.12,
  });
  const trackSide = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#b54d34'),
    map: tex.rockStratified,
    normalMap: tex.rockNormal,
    normalScale: new THREE.Vector2(0.5, 0.5),
    flatShading: true,
    roughness: 0.88,
    metalness: 0.05,
  });
  const curbA = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#149ca6'),
    flatShading: true,
    roughness: 0.45,
    metalness: 0.12,
  });
  const curbB = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#fff7eb'),
    flatShading: true,
    roughness: 0.48,
    metalness: 0.08,
  });
  const rockPrimary = new THREE.MeshStandardMaterial({
    map: tex.rockStratified,
    normalMap: tex.rockNormal,
    normalScale: new THREE.Vector2(0.75, 0.75),
    color: new THREE.Color('#dc774b'),
    flatShading: true,
    roughness: 0.92,
  });
  const rockSecondary = new THREE.MeshStandardMaterial({
    map: tex.rockStratified,
    normalMap: tex.rockNormal,
    normalScale: new THREE.Vector2(0.68, 0.68),
    color: new THREE.Color('#b54d34'),
    flatShading: true,
    roughness: 0.94,
  });
  const foliagePrimary = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#47a86b'),
    flatShading: true,
    roughness: 0.84,
  });
  const foliageSecondary = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#2d7c54'),
    flatShading: true,
    roughness: 0.88,
  });
  const foliagePrimaryCard = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#57bf7c'),
    map: tex.foliageCard,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    roughness: 0.72,
    metalness: 0.02,
  });
  const foliageSecondaryCard = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#388f62'),
    map: tex.foliageCard,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    roughness: 0.76,
    metalness: 0.02,
  });
  const accent = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ff7b36'),
    flatShading: true,
    roughness: 0.36,
    metalness: 0.18,
  });
  const hazard = new THREE.MeshStandardMaterial({
    map: tex.hazardStripe,
    roughness: 0.42,
    metalness: 0.1,
  });
  const jumpCue = new THREE.MeshBasicMaterial({
    map: tex.jumpCue,
  });
  const dodgeCue = new THREE.MeshBasicMaterial({
    map: tex.dodgeCue,
  });
  const duckHeader = new THREE.MeshBasicMaterial({
    map: tex.duckHeader,
  });
  const duckCurtain = new THREE.MeshBasicMaterial({
    map: tex.duckCurtain,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const barrierBody = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#4d607e'),
    map: tex.hullMetal,
    bumpMap: tex.hullBump,
    bumpScale: 0.08,
    flatShading: true,
    roughness: 0.46,
    metalness: 0.22,
  });
  const barrierDark = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#35445c'),
    flatShading: true,
    roughness: 0.52,
    metalness: 0.24,
  });
  const steelTrim = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#cfd8e3'),
    flatShading: true,
    roughness: 0.32,
    metalness: 0.58,
  });
  const solarPanel = new THREE.MeshStandardMaterial({
    map: tex.solarPanel,
    roughness: 0.18,
    metalness: 0.65,
  });
  const crate = new THREE.MeshStandardMaterial({
    map: tex.crateFace,
    roughness: 0.42,
    metalness: 0.14,
    emissive: new THREE.Color('#92400e'),
    emissiveIntensity: 0.34,
  });
  const crateGlow = new THREE.MeshBasicMaterial({
    color: '#fde047',
    transparent: true,
    opacity: 0.62,
    side: THREE.DoubleSide,
  });
  const boostPad = new THREE.MeshBasicMaterial({
    map: tex.boostPad,
  });
  const rampDeck = new THREE.MeshStandardMaterial({
    map: tex.rampDeck,
    roughness: 0.38,
    metalness: 0.18,
    emissive: new THREE.Color('#803800'),
    emissiveIntensity: 0.26,
  });
  const deckTop = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#fef7e8'),
    map: tex.hullMetal,
    roughness: 0.52,
    metalness: 0.14,
  });
  const shard = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffd340'),
    emissive: new THREE.Color('#ff9100'),
    emissiveIntensity: 0.72,
    flatShading: true,
    roughness: 0.16,
    metalness: 0.65,
  });
  const shardRing = new THREE.MeshBasicMaterial({
    color: '#fff4a8',
    transparent: true,
    opacity: 0.5,
    side: THREE.DoubleSide,
  });
  const shieldOrb = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#34e8ff'),
    emissive: new THREE.Color('#00b8e6'),
    emissiveIntensity: 0.85,
    flatShading: true,
    roughness: 0.18,
    metalness: 0.4,
  });
  const magnetCore = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ff9f2e'),
    emissive: new THREE.Color('#ff5e14'),
    emissiveIntensity: 0.8,
    flatShading: true,
    roughness: 0.2,
    metalness: 0.48,
  });
  const overdriveCore = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ff4ca6'),
    emissive: new THREE.Color('#ff1e7a'),
    emissiveIntensity: 0.9,
    flatShading: true,
    roughness: 0.15,
    metalness: 0.52,
  });
  const whiteTrim = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#fffdf8'),
    flatShading: true,
    roughness: 0.42,
    metalness: 0.12,
  });
  const droneCore = new THREE.MeshBasicMaterial({
    color: '#ff3b5c',
  });
  const strobeAmber = new THREE.MeshBasicMaterial({
    color: '#ffbf36',
  });
  const laserBeam = new THREE.MeshBasicMaterial({
    color: '#ff2f92',
    transparent: true,
    opacity: 0.56,
  });
  const laserCore = new THREE.MeshBasicMaterial({
    color: '#fff5fb',
  });
  const warnEdgeJump = new THREE.MeshBasicMaterial({
    color: '#fb923c',
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
  });
  const warnEdgeDodge = new THREE.MeshBasicMaterial({
    color: '#ef4444',
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
  });
  const warnEdgeLaser = new THREE.MeshBasicMaterial({
    color: '#f472b6',
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
  });
  const scannerCone = new THREE.MeshBasicMaterial({
    color: '#ff3b5c',
    transparent: true,
    opacity: 0.2,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const archBeam = new THREE.MeshBasicMaterial({
    color: '#32f2e0',
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
  });
  const foamMat = new THREE.MeshBasicMaterial({
    color: '#eefcff',
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const lampGlow = new THREE.MeshBasicMaterial({
    color: '#ffcf70',
  });
  const guideStrip = new THREE.MeshBasicMaterial({
    color: '#38f2e0',
    transparent: true,
    opacity: 0.78,
  });
  const sonicLaneMat = new THREE.MeshBasicMaterial({
    color: '#ff4ca6',
    transparent: true,
    opacity: 0.34,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const routeSafeMat = new THREE.MeshBasicMaterial({
    color: '#2be69a',
    transparent: true,
    opacity: 0.9,
  });
  const routeShardMat = new THREE.MeshBasicMaterial({
    color: '#ffcb42',
    transparent: true,
    opacity: 0.92,
  });
  const routeFastMat = new THREE.MeshBasicMaterial({
    color: '#ff4ca6',
    transparent: true,
    opacity: 0.92,
  });
  const bridgeApron = new THREE.MeshStandardMaterial({
    color: '#344154',
    map: tex.hullMetal,
    roughness: 0.56,
    metalness: 0.34,
  });
  const barkMat = new THREE.MeshStandardMaterial({
    color: '#6e4e3a',
    map: tex.barkTex,
    normalMap: tex.barkNormal,
    normalScale: new THREE.Vector2(0.88, 0.88),
    roughness: 0.92,
  });
  const cableMat = new THREE.LineBasicMaterial({
    color: '#2c374b',
    transparent: true,
    opacity: 0.6,
  });

  // Apply curved-world horizon shader cleanly to all world geometry materials
  const curvedList = [
    trackDeck, trackSide, curbA, curbB, rockPrimary, rockSecondary,
    foliagePrimary, foliageSecondary, accent, hazard, jumpCue, dodgeCue,
    duckHeader, duckCurtain, barrierBody, barrierDark,
    steelTrim, solarPanel, crate, crateGlow, boostPad, rampDeck, deckTop,
    shard, shardRing, shieldOrb, magnetCore, overdriveCore, whiteTrim,
    droneCore, strobeAmber, laserBeam, laserCore, warnEdgeJump, warnEdgeDodge,
    warnEdgeLaser, scannerCone, archBeam, foamMat, lampGlow, guideStrip,
    sonicLaneMat, routeSafeMat, routeShardMat, routeFastMat,
    bridgeApron, barkMat, cableMat,
  ];
  for (const m of curvedList) applyWorldCurve(m);
  const windCards = [foliagePrimaryCard, foliageSecondaryCard];
  for (const m of windCards) applyFoliageWind(m);

  const all = [...curvedList, ...windCards];

  return {
    trackDeck, trackSide, curbA, curbB, rockPrimary, rockSecondary,
    foliagePrimary, foliageSecondary, foliagePrimaryCard, foliageSecondaryCard,
    accent, hazard, jumpCue, dodgeCue,
    duckHeader, duckCurtain, barrierBody, barrierDark,
    steelTrim, solarPanel, crate, crateGlow, boostPad, rampDeck, deckTop,
    shard, shardRing, shieldOrb, magnetCore, overdriveCore, whiteTrim,
    droneCore, strobeAmber, laserBeam, laserCore, warnEdgeJump, warnEdgeDodge,
    warnEdgeLaser, scannerCone, archBeam, foamMat, lampGlow, guideStrip,
    sonicLaneMat, routeSafeMat, routeShardMat, routeFastMat,
    bridgeApron, barkMat, cableMat,
    hullTex: tex.hullMetal,
    hullBump: tex.hullBump,
    aircraftPanel: tex.aircraftPanel,
    aircraftBump: tex.aircraftBump,
    aircraftNormal: tex.aircraftNormal,
    aircraftRoughness: tex.aircraftRoughness,
    foliageCard: tex.foliageCard,
    solarTex: tex.solarPanel,
    dispose: () => all.forEach((m) => m.dispose()),
  };
}

export interface PlayerGliderRig {
  root: THREE.Group;
  body: THREE.Group;
  craftHolder: THREE.Group;
  thrusterLeft: THREE.Mesh;
  thrusterRight: THREE.Mesh;
  thrusterCore: THREE.Mesh;
  wingtipLeftLocal: THREE.Vector3;
  wingtipRightLocal: THREE.Vector3;
  shieldAura: THREE.Mesh;
  magnetRing: THREE.Mesh;
  overdriveRing: THREE.Mesh;
  shadowBlob: THREE.Mesh;
  setCraftAndLivery: (craftId: CraftId, livery: LiveryDef) => void;
  setEngineTint: (mode: 'cruise' | 'boost' | 'overdrive') => void;
  dispose: () => void;
}

/** Builds a sculpted, smooth-shaded aerospace hover-craft supporting all 3 hulls & 4 liveries. */
export function buildPlayerGlider(
  initialCraft: CraftId,
  initialLivery: LiveryDef,
  mats: SharedMaterials,
): PlayerGliderRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  const craftHolder = new THREE.Group();
  body.add(craftHolder);
  root.add(body);

  // Aerospace clearcoat composite materials reflecting live sky IBL & Hangar softboxes
  const hullPrimary = new THREE.MeshPhysicalMaterial({
    color: initialLivery.primary,
    map: mats.aircraftPanel,
    normalMap: mats.aircraftNormal,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap: mats.aircraftRoughness,
    roughness: 0.36,
    metalness: 0.24,
    clearcoat: 0.56,
    clearcoatRoughness: 0.2,
    envMapIntensity: 0.92,
  });
  const hullSecondary = new THREE.MeshPhysicalMaterial({
    color: initialLivery.secondary,
    map: mats.aircraftPanel,
    normalMap: mats.aircraftNormal,
    normalScale: new THREE.Vector2(0.36, 0.36),
    roughness: 0.32,
    metalness: 0.38,
    clearcoat: 0.56,
    clearcoatRoughness: 0.2,
    envMapIntensity: 0.96,
  });
  const hullAccent = new THREE.MeshPhysicalMaterial({
    color: initialLivery.accent,
    roughness: 0.32,
    metalness: 0.22,
    clearcoat: 0.55,
    clearcoatRoughness: 0.2,
    envMapIntensity: 0.9,
  });
  const carbonMat = new THREE.MeshStandardMaterial({
    color: '#1b2433',
    roughness: 0.62,
    metalness: 0.35,
  });
  const gunmetalMat = new THREE.MeshStandardMaterial({
    color: '#3f4b5e',
    roughness: 0.3,
    metalness: 0.86,
    envMapIntensity: 1.35,
  });
  const titaniumMat = new THREE.MeshStandardMaterial({
    color: '#cbd5e1',
    roughness: 0.26,
    metalness: 0.82,
    envMapIntensity: 1.35,
  });
  const craftSolarMat = new THREE.MeshPhysicalMaterial({
    map: mats.solarTex,
    roughness: 0.16,
    metalness: 0.68,
    clearcoat: 0.9,
    clearcoatRoughness: 0.08,
  });
  const canopyMat = new THREE.MeshPhysicalMaterial({
    color: initialLivery.canopy,
    emissive: '#072236',
    emissiveIntensity: 0.08,
    roughness: 0.1,
    metalness: 0.12,
    clearcoat: 0.72,
    clearcoatRoughness: 0.12,
    transparent: true,
    opacity: 0.52,
    envMapIntensity: 0.85,
  });
  const pilotHelmetMat = new THREE.MeshStandardMaterial({
    color: '#f8fafc',
    roughness: 0.32,
    metalness: 0.15,
  });
  const hudGlowMat = new THREE.MeshBasicMaterial({
    color: '#5ef2ff',
    transparent: true,
    opacity: 0.82,
    side: THREE.DoubleSide,
  });
  const plasmaCoreMat = new THREE.MeshBasicMaterial({
    color: '#7efcff',
  });
  const navRedMat = new THREE.MeshBasicMaterial({ color: '#ff3048' });
  const navGreenMat = new THREE.MeshBasicMaterial({ color: '#22f580' });
  const navWhiteMat = new THREE.MeshBasicMaterial({ color: '#f8fafc' });
  const intakeDarkMat = new THREE.MeshBasicMaterial({ color: '#0b101b' });
  const thrusterOuterMat = new THREE.MeshBasicMaterial({
    color: '#3cf2ff',
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
  });
  const thrusterInnerMat = new THREE.MeshBasicMaterial({
    color: '#f8fdff',
    transparent: true,
    opacity: 0.94,
    depthWrite: false,
  });
  const thrusterGoldMat = new THREE.MeshBasicMaterial({
    color: '#ffd65c',
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const headlightMat = new THREE.MeshBasicMaterial({ color: '#fff4cf' });

  const ownedMaterials = [
    hullPrimary, hullSecondary, hullAccent, carbonMat, gunmetalMat, titaniumMat,
    craftSolarMat, canopyMat, pilotHelmetMat, hudGlowMat, plasmaCoreMat,
    navRedMat, navGreenMat, navWhiteMat, intakeDarkMat, thrusterOuterMat,
    thrusterInnerMat, thrusterGoldMat, headlightMat,
  ];

  // Dual-layer smooth afterburner plumes (outer plasma sheath + inner white shock-diamond core)
  const makePlume = (r: number, len: number, outerMat: THREE.MeshBasicMaterial): THREE.Mesh => {
    const outerGeo = new THREE.ConeGeometry(r, len, 14, 1, true);
    outerGeo.translate(0, -len * 0.5, 0);
    outerGeo.rotateX(Math.PI / 2); // cone tip points backward (+Z), base sits inside nozzle
    const outer = new THREE.Mesh(outerGeo, outerMat);
    const innerGeo = new THREE.ConeGeometry(r * 0.54, len * 0.66, 12);
    innerGeo.translate(0, -len * 0.33, 0);
    innerGeo.rotateX(Math.PI / 2);
    const inner = new THREE.Mesh(innerGeo, thrusterInnerMat);
    outer.add(inner);
    return outer;
  };

  const thrusterLeft = makePlume(0.18, 1.38, thrusterOuterMat);
  const thrusterRight = makePlume(0.18, 1.38, thrusterOuterMat);
  const thrusterCore = makePlume(0.24, 1.75, thrusterGoldMat);
  body.add(thrusterLeft, thrusterRight, thrusterCore);

  // Reusable helper: detailed multi-ring engine nozzle + glowing plasma turbine face
  const addNozzle = (x: number, y: number, z: number, r: number, len: number, scaleX = 1): void => {
    const housingGeo = new THREE.CylinderGeometry(r * 1.14, r * 1.02, len, 18);
    housingGeo.rotateX(Math.PI / 2);
    housingGeo.scale(scaleX, 1, 1);
    const housing = new THREE.Mesh(housingGeo, gunmetalMat);
    housing.position.set(x, y, z);
    housing.castShadow = true;
    craftHolder.add(housing);

    const petalGeo = new THREE.CylinderGeometry(r * 0.88, r * 1.05, len * 0.38, 12, 1, true);
    petalGeo.rotateX(Math.PI / 2);
    petalGeo.scale(scaleX, 1, 1);
    const petals = new THREE.Mesh(petalGeo, titaniumMat);
    petals.position.set(x, y, z + len * 0.52);
    craftHolder.add(petals);

    const ringGeo = new THREE.TorusGeometry(r * 0.82, r * 0.1, 8, 20);
    ringGeo.scale(scaleX, 1, 1);
    const ring = new THREE.Mesh(ringGeo, plasmaCoreMat);
    ring.position.set(x, y, z + len * 0.62);
    craftHolder.add(ring);

    const discGeo = new THREE.CircleGeometry(r * 0.72, 16);
    discGeo.scale(scaleX, 1, 1);
    const disc = new THREE.Mesh(discGeo, plasmaCoreMat);
    disc.position.set(x, y, z + len * 0.44);
    craftHolder.add(disc);
  };

  // Reusable helper: sculpted cockpit interior + pilot helmet + HUD glass + framed canopy bubble
  const addCockpit = (y: number, z: number, w: number, h: number, len: number, twin = false): void => {
    const tub = new THREE.Mesh(new THREE.BoxGeometry(w * 0.92, h * 0.48, len * 0.96), carbonMat);
    tub.position.set(0, y - h * 0.25, z);
    craftHolder.add(tub);

    const seats = twin ? [-w * 0.22, w * 0.22] : [0];
    for (const sx of seats) {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(w * 0.36, h * 0.65, 0.18), carbonMat);
      seat.position.set(sx, y - h * 0.02, z + len * 0.18);
      seat.rotation.x = -0.22;
      craftHolder.add(seat);

      const helmet = new THREE.Mesh(new THREE.SphereGeometry(w * 0.16, 12, 10), pilotHelmetMat);
      helmet.position.set(sx, y + h * 0.24, z + len * 0.12);
      craftHolder.add(helmet);

      const visor = new THREE.Mesh(new THREE.BoxGeometry(w * 0.22, h * 0.12, 0.08), hudGlowMat);
      visor.position.set(sx, y + h * 0.26, z + len * 0.0);
      craftHolder.add(visor);
    }

    // Mini glowing angled HUD glass combiner in front of pilot
    const hud = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.46, h * 0.32), hudGlowMat);
    hud.position.set(0, y + h * 0.12, z - len * 0.26);
    hud.rotation.x = -0.35;
    craftHolder.add(hud);

    // Smooth glossy canopy bubble
    const glassGeo = new THREE.SphereGeometry(0.5, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.56);
    glassGeo.scale(w * 1.08, h * 1.55, len * 1.12);
    const glass = new THREE.Mesh(glassGeo, canopyMat);
    glass.position.set(0, y - h * 0.14, z);
    glass.castShadow = true;
    craftHolder.add(glass);

    // Metallic canopy bow arch frames wrapping over the bubble
    for (const fz of [-len * 0.22, len * 0.16]) {
      const ratio = fz < 0 ? 0.88 : 0.92;
      const archGeo = new THREE.TorusGeometry(0.49, 0.028, 6, 20, Math.PI);
      archGeo.scale(w * 1.09 * ratio, h * 1.56 * ratio, 1);
      const arch = new THREE.Mesh(archGeo, gunmetalMat);
      arch.position.set(0, y - h * 0.13, z + fz);
      craftHolder.add(arch);
    }

    // Coaming collar sealing canopy flush to fuselage spine
    const collarGeo = new THREE.TorusGeometry(0.5, 0.032, 6, 24);
    collarGeo.rotateX(Math.PI / 2);
    collarGeo.scale(w * 1.08, 1, len * 1.11);
    const collar = new THREE.Mesh(collarGeo, gunmetalMat);
    collar.position.set(0, y - h * 0.06, z);
    craftHolder.add(collar);
  };

  // Reusable helper: ventral anti-grav hover repulsor emitter pad
  const addRepulsor = (x: number, y: number, z: number, r: number): void => {
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.12, r, 0.09, 16), gunmetalMat);
    rim.position.set(x, y, z);
    craftHolder.add(rim);

    const glow = new THREE.Mesh(new THREE.CircleGeometry(r * 0.78, 16), plasmaCoreMat);
    glow.rotation.x = Math.PI / 2;
    glow.position.set(x, y - 0.05, z);
    craftHolder.add(glow);
  };

  // Reusable helper: wingtip red (port) / green (starboard) navigation strobe pod
  const addNavPod = (x: number, y: number, z: number, isStarboard: boolean): void => {
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.56, 8), gunmetalMat);
    pod.rotation.x = Math.PI / 2;
    pod.position.set(x, y, z);
    craftHolder.add(pod);

    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.056, 8, 8), isStarboard ? navGreenMat : navRedMat);
    bulb.position.set(x, y, z - 0.27);
    craftHolder.add(bulb);
  };

  // Reusable helper: recessed air intake scoop with glowing turbine face inside
  const addIntake = (x: number, y: number, z: number, w: number, h: number, len: number, tiltZ = 0): void => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.z = tiltZ;

    const cowl = new THREE.Mesh(new THREE.BoxGeometry(w, h, len), hullSecondary);
    cowl.castShadow = true;
    g.add(cowl);

    const lip = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, h + 0.05, 0.14), gunmetalMat);
    lip.position.set(0, 0, -len * 0.5 + 0.04);
    g.add(lip);

    const hole = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.78, h * 0.7), intakeDarkMat);
    hole.rotation.y = Math.PI;
    hole.position.set(0, 0, -len * 0.5 - 0.036);
    g.add(hole);

    const fanGlow = new THREE.Mesh(new THREE.CircleGeometry(Math.min(w, h) * 0.26, 12), plasmaCoreMat);
    fanGlow.rotation.y = Math.PI;
    fanGlow.position.set(0, 0, -len * 0.5 - 0.038);
    g.add(fanGlow);

    craftHolder.add(g);
  };

  // Diegetic Shield Sphere
  const shieldAura = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2.48, 1),
    new THREE.MeshBasicMaterial({
      color: '#4ef2ff',
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
    }),
  );
  shieldAura.add(
    new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.52, 1),
      new THREE.MeshBasicMaterial({
        color: '#a8fcff',
        wireframe: true,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
      }),
    ),
  );
  shieldAura.visible = false;
  root.add(shieldAura);

  // Diegetic Magnet Ring
  const magnetRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.1, 0.065, 8, 32),
    new THREE.MeshBasicMaterial({
      color: '#ffba42',
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    }),
  );
  magnetRing.rotation.x = Math.PI / 2;
  magnetRing.visible = false;
  root.add(magnetRing);

  // Diegetic Overdrive Sonic Halo
  const overdriveRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.9, 0.09, 8, 28),
    new THREE.MeshBasicMaterial({
      color: '#ff5eb5',
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    }),
  );
  overdriveRing.position.set(0, 0.05, 0.85);
  overdriveRing.visible = false;
  body.add(overdriveRing);

  // Soft ground contact shadow
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 128;
  shadowCanvas.height = 128;
  const sctx = shadowCanvas.getContext('2d')!;
  const grad = sctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(10, 14, 24, 0.56)');
  grad.addColorStop(0.55, 'rgba(10, 14, 24, 0.24)');
  grad.addColorStop(1, 'rgba(10, 14, 24, 0)');
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, 128, 128);
  const shadowTex = new THREE.CanvasTexture(shadowCanvas);

  const shadowBlob = new THREE.Mesh(
    new THREE.PlaneGeometry(4.8, 5.2),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.86,
    }),
  );
  shadowBlob.rotation.x = -Math.PI / 2;
  shadowBlob.position.y = 0.06;

  const wingtipLeftLocal = new THREE.Vector3(-2.0, 0.05, 0.9);
  const wingtipRightLocal = new THREE.Vector3(2.0, 0.05, 0.9);
  let currentCraftId: CraftId | null = null;

  const rebuildHull = (craftId: CraftId): void => {
    craftHolder.traverse((obj) => {
      if (obj instanceof THREE.Mesh) obj.geometry.dispose();
    });
    craftHolder.clear();

    if (craftId === 'valkyrie') {
      // === VALKYRIE MK-I: Sculpted 5th-gen Solar Delta Interceptor ===
      // Smooth lofted fuselage nose-to-tail via LatheGeometry (points forward to -Z)
      const fusePts = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.48, 0.0),
        new THREE.Vector2(0.62, 0.65),
        new THREE.Vector2(0.68, 1.55),
        new THREE.Vector2(0.58, 2.55),
        new THREE.Vector2(0.42, 3.45),
        new THREE.Vector2(0.22, 4.1),
        new THREE.Vector2(0.0, 4.38),
      ];
      const fuseGeo = new THREE.LatheGeometry(fusePts, 20);
      fuseGeo.rotateX(-Math.PI / 2);
      fuseGeo.scale(1.18, 0.56, 1.0);
      const fuse = new THREE.Mesh(fuseGeo, hullPrimary);
      fuse.position.set(0, 0.06, 1.55);
      fuse.castShadow = true;
      craftHolder.add(fuse);

      // Radome nose band + titanium pitot sensor probe
      const radomePts = [
        new THREE.Vector2(0.2, 0.0),
        new THREE.Vector2(0.14, 0.34),
        new THREE.Vector2(0.03, 0.72),
        new THREE.Vector2(0.0, 0.76),
      ];
      const radomeGeo = new THREE.LatheGeometry(radomePts, 16);
      radomeGeo.rotateX(-Math.PI / 2);
      radomeGeo.scale(1.15, 0.62, 1.0);
      const radome = new THREE.Mesh(radomeGeo, gunmetalMat);
      radome.position.set(0, 0.055, -2.05);
      craftHolder.add(radome);

      const pitotGeo = new THREE.CylinderGeometry(0.012, 0.025, 0.52, 8);
      pitotGeo.rotateX(Math.PI / 2);
      const pitot = new THREE.Mesh(pitotGeo, titaniumMat);
      pitot.position.set(0, 0.055, -2.92);
      craftHolder.add(pitot);

      // Dorsal spine avionics hump + racing stripe
      const spine = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 2.35), hullAccent);
      spine.position.set(0, 0.34, 0.62);
      spine.rotation.x = -0.04;
      craftHolder.add(spine);

      // Underside armored keel plate
      const keel = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 2.6), carbonMat);
      keel.position.set(0, -0.22, 0.2);
      craftHolder.add(keel);

      // Sculpted cropped delta wings with beveled airfoil edges + leading-edge accent slats
      const wingShape = new THREE.Shape();
      wingShape.moveTo(0.25, 1.38); // leading root strake (forward -Z)
      wingShape.lineTo(0.62, 0.85);
      wingShape.lineTo(1.98, -0.58);
      wingShape.lineTo(1.88, -1.04);
      wingShape.lineTo(0.34, -0.96);
      wingShape.closePath();
      const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
        depth: 0.09,
        bevelEnabled: true,
        bevelSize: 0.028,
        bevelThickness: 0.028,
        bevelSegments: 2,
      });
      wingGeo.rotateX(-Math.PI / 2);

      const slatShape = new THREE.Shape();
      slatShape.moveTo(0.55, 0.92);
      slatShape.lineTo(1.99, -0.56);
      slatShape.lineTo(1.92, -0.7);
      slatShape.lineTo(0.52, 0.68);
      slatShape.closePath();
      const slatGeo = new THREE.ExtrudeGeometry(slatShape, {
        depth: 0.05,
        bevelEnabled: true,
        bevelSize: 0.015,
        bevelThickness: 0.015,
        bevelSegments: 1,
      });
      slatGeo.rotateX(-Math.PI / 2);

      for (const side of [-1, 1]) {
        const wing = new THREE.Mesh(wingGeo, hullPrimary);
        wing.scale.x = side;
        wing.position.set(0, -0.02, 0.2);
        wing.rotation.z = side * -0.05;
        wing.castShadow = true;
        craftHolder.add(wing);

        const slat = new THREE.Mesh(slatGeo, hullAccent);
        slat.scale.x = side;
        slat.position.set(0, 0.078, 0.2);
        slat.rotation.z = side * -0.05;
        craftHolder.add(slat);

        // Trailing edge carbon flap trim
        const flap = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.045, 0.22), carbonMat);
        flap.position.set(side * 1.18, -0.03, 1.24);
        flap.rotation.y = side * -0.05;
        craftHolder.add(flap);

        // Canted aerodynamic winglets + port/starboard navigation strobe pods
        const wletShape = new THREE.Shape();
        wletShape.moveTo(0, 0);
        wletShape.lineTo(0.46, 0);
        wletShape.lineTo(0.28, 0.48);
        wletShape.lineTo(-0.1, 0.42);
        wletShape.closePath();
        const wletGeo = new THREE.ExtrudeGeometry(wletShape, { depth: 0.04, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 1 });
        wletGeo.rotateY(Math.PI / 2);
        const wlet = new THREE.Mesh(wletGeo, hullAccent);
        wlet.position.set(side * 1.96, -0.02, 1.2);
        wlet.rotation.z = side * -0.32;
        wlet.castShadow = true;
        craftHolder.add(wlet);

        addNavPod(side * 2.02, 0.04, 1.02, side > 0);

        // Side air intakes feeding twin engine nacelles
        addIntake(side * 0.72, -0.02, -0.18, 0.42, 0.34, 1.48, side * 0.16);

        // Nacelle fuselage housing + multi-ring vectoring exhaust nozzle
        const nac = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.31, 1.42, 14), hullSecondary);
        nac.rotation.x = Math.PI / 2;
        nac.position.set(side * 0.58, 0.02, 0.92);
        nac.castShadow = true;
        craftHolder.add(nac);

        addNozzle(side * 0.58, 0.02, 1.56, 0.25, 0.46);

        // Canted twin vertical V-tail stabilizers (F-22 silhouette!)
        const tailShape = new THREE.Shape();
        tailShape.moveTo(0, 0);
        tailShape.lineTo(0.95, 0);
        tailShape.lineTo(0.68, 0.88);
        tailShape.lineTo(0.22, 0.86);
        tailShape.closePath();
        const tailGeo = new THREE.ExtrudeGeometry(tailShape, { depth: 0.055, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1 });
        tailGeo.rotateY(Math.PI / 2);
        const tail = new THREE.Mesh(tailGeo, hullSecondary);
        tail.position.set(side * 0.58, 0.24, 1.52);
        tail.rotation.z = side * -0.44;
        tail.castShadow = true;
        craftHolder.add(tail);

        // Ventral hover repulsor pads
        addRepulsor(side * 0.95, -0.14, 0.45, 0.26);
      }

      // White aft tail beacon
      const tailLight = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), navWhiteMat);
      tailLight.position.set(0, 0.38, 1.72);
      craftHolder.add(tailLight);

      // Center auxiliary boost nozzle
      addNozzle(0, 0.08, 1.55, 0.19, 0.36);

      // Detailed pilot cockpit with framed bubble canopy & glowing HUD
      addCockpit(0.24, -0.46, 0.56, 0.34, 1.48, false);

      // Dorsal blade antenna
      const ant = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.24, 0.2), titaniumMat);
      ant.position.set(0, 0.49, 0.55);
      ant.rotation.x = -0.3;
      craftHolder.add(ant);

      thrusterLeft.position.set(-0.58, 0.02, 1.84);
      thrusterRight.position.set(0.58, 0.02, 1.84);
      thrusterCore.position.set(0, 0.08, 1.76);
      wingtipLeftLocal.set(-2.08, 0.14, 1.15);
      wingtipRightLocal.set(2.08, 0.14, 1.15);
    } else if (craftId === 'zephyr') {
      // === ZEPHYR DART: Forward-Swept Hyper-Agility Racer (Su-47 inspired) ===
      const fusePts = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.42, 0.0),
        new THREE.Vector2(0.52, 0.85),
        new THREE.Vector2(0.54, 1.9),
        new THREE.Vector2(0.42, 3.05),
        new THREE.Vector2(0.26, 3.95),
        new THREE.Vector2(0.11, 4.55),
        new THREE.Vector2(0.0, 4.82),
      ];
      const fuseGeo = new THREE.LatheGeometry(fusePts, 20);
      fuseGeo.rotateX(-Math.PI / 2);
      fuseGeo.scale(1.12, 0.5, 1.0);
      const fuse = new THREE.Mesh(fuseGeo, hullPrimary);
      fuse.position.set(0, 0.06, 1.65);
      fuse.castShadow = true;
      craftHolder.add(fuse);

      // Sharp needle pitot sensor nosecone
      const noseTipGeo = new THREE.LatheGeometry([
        new THREE.Vector2(0.15, 0.0),
        new THREE.Vector2(0.08, 0.4),
        new THREE.Vector2(0.015, 0.86),
        new THREE.Vector2(0.0, 0.9),
      ], 14);
      noseTipGeo.rotateX(-Math.PI / 2);
      const noseTip = new THREE.Mesh(noseTipGeo, titaniumMat);
      noseTip.position.set(0, 0.06, -2.5);
      craftHolder.add(noseTip);

      // Dorsal ram-air intake scoop behind canopy
      const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 1.05), carbonMat);
      scoop.position.set(0, 0.34, 0.86);
      craftHolder.add(scoop);

      const scoopLip = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.3), hullAccent);
      scoopLip.position.set(0, 0.44, 0.48);
      craftHolder.add(scoopLip);

      // Forward-swept aerodynamic gull wings (iconic silhouette!)
      const wingShape = new THREE.Shape();
      wingShape.moveTo(0.26, -0.58);
      wingShape.lineTo(1.94, 0.72);
      wingShape.lineTo(1.86, 1.08);
      wingShape.lineTo(0.22, 0.34);
      wingShape.closePath();
      const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
        depth: 0.075,
        bevelEnabled: true,
        bevelSize: 0.022,
        bevelThickness: 0.022,
        bevelSegments: 2,
      });
      wingGeo.rotateX(-Math.PI / 2);

      // Forward blade canards
      const canardShape = new THREE.Shape();
      canardShape.moveTo(0.18, 0.28);
      canardShape.lineTo(0.95, -0.18);
      canardShape.lineTo(0.84, -0.44);
      canardShape.lineTo(0.18, -0.22);
      canardShape.closePath();
      const canardGeo = new THREE.ExtrudeGeometry(canardShape, {
        depth: 0.045,
        bevelEnabled: true,
        bevelSize: 0.012,
        bevelThickness: 0.012,
        bevelSegments: 1,
      });
      canardGeo.rotateX(-Math.PI / 2);

      // Exact contoured forward-swept leading-edge trim blade matching wing vertices
      const leadShape = new THREE.Shape();
      leadShape.moveTo(0.26, -0.58);
      leadShape.lineTo(1.94, 0.72);
      leadShape.lineTo(1.88, 0.84);
      leadShape.lineTo(0.26, -0.4);
      leadShape.closePath();
      const leadGeo = new THREE.ExtrudeGeometry(leadShape, {
        depth: 0.04,
        bevelEnabled: true,
        bevelSize: 0.01,
        bevelThickness: 0.01,
        bevelSegments: 1,
      });
      leadGeo.rotateX(-Math.PI / 2);

      for (const side of [-1, 1]) {
        const wing = new THREE.Mesh(wingGeo, hullSecondary);
        wing.scale.x = side;
        wing.position.set(0, -0.02, 0.52);
        wing.rotation.z = side * 0.06;
        wing.castShadow = true;
        craftHolder.add(wing);

        const leadBar = new THREE.Mesh(leadGeo, hullAccent);
        leadBar.scale.x = side;
        leadBar.position.set(0, 0.068, 0.52);
        leadBar.rotation.z = side * 0.06;
        craftHolder.add(leadBar);

        // Up-swept carbon wingtip fences + nav lights
        const fence = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.34, 0.58), carbonMat);
        fence.position.set(side * 1.92, 0.12, -0.4);
        fence.rotation.z = side * -0.25;
        craftHolder.add(fence);
        addNavPod(side * 1.98, 0.1, -0.38, side > 0);

        const canard = new THREE.Mesh(canardGeo, hullAccent);
        canard.scale.x = side;
        canard.position.set(0, 0.04, -1.42);
        canard.castShadow = true;
        craftHolder.add(canard);

        // Sleek sculpted side intake pods blending into twin jet turbines
        addIntake(side * 0.58, -0.04, -0.28, 0.36, 0.28, 1.38, side * 0.22);

        const turbine = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 1.55, 16), gunmetalMat);
        turbine.rotation.x = Math.PI / 2;
        turbine.position.set(side * 0.44, 0.04, 0.92);
        turbine.castShadow = true;
        craftHolder.add(turbine);

        addNozzle(side * 0.44, 0.04, 1.66, 0.21, 0.52);

        // Swept twin-canted vertical tail fins
        const finShape = new THREE.Shape();
        finShape.moveTo(0, 0);
        finShape.lineTo(0.82, 0);
        finShape.lineTo(0.62, 0.94);
        finShape.lineTo(0.2, 0.9);
        finShape.closePath();
        const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.05, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 1 });
        finGeo.rotateY(Math.PI / 2);
        const fin = new THREE.Mesh(finGeo, hullAccent);
        fin.position.set(side * 0.46, 0.22, 1.65);
        fin.rotation.z = side * -0.42;
        fin.castShadow = true;
        craftHolder.add(fin);

        addRepulsor(side * 0.72, -0.16, -0.05, 0.22);
      }

      const rearLight = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), navWhiteMat);
      rearLight.position.set(0, 0.38, 1.68);
      craftHolder.add(rearLight);

      addCockpit(0.24, -0.58, 0.48, 0.32, 1.58, false);

      thrusterLeft.position.set(-0.44, 0.04, 1.98);
      thrusterRight.position.set(0.44, 0.04, 1.98);
      thrusterCore.position.set(0, 0.06, 1.92);
      wingtipLeftLocal.set(-1.98, 0.14, -0.15);
      wingtipRightLocal.set(1.98, 0.14, -0.15);
    } else if (craftId === 'titan') {
      // === TITAN HORIZON: Armored Twin-Boom Solar Sky Cruiser ===
      // Beveled central command fuselage
      const coreShape = new THREE.Shape();
      coreShape.moveTo(0, -1.65);
      coreShape.lineTo(0.58, -1.15);
      coreShape.lineTo(0.68, 0.2);
      coreShape.lineTo(0.52, 1.35);
      coreShape.lineTo(-0.52, 1.35);
      coreShape.lineTo(-0.68, 0.2);
      coreShape.lineTo(-0.58, -1.15);
      coreShape.closePath();
      const coreGeo = new THREE.ExtrudeGeometry(coreShape, {
        depth: 0.48,
        bevelEnabled: true,
        bevelSize: 0.06,
        bevelThickness: 0.06,
        bevelSegments: 2,
      });
      coreGeo.rotateX(-Math.PI / 2);
      const corePod = new THREE.Mesh(coreGeo, hullPrimary);
      corePod.position.set(0, -0.12, -0.2);
      corePod.castShadow = true;
      craftHolder.add(corePod);

      // Chin armored splitter + twin forward docking floodlights
      const chin = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.18, 0.56), gunmetalMat);
      chin.position.set(0, -0.1, -1.68);
      craftHolder.add(chin);

      // Wide solar wing bridge joining twin booms
      const wingBridgeGeo = new THREE.BoxGeometry(3.65, 0.16, 1.56);
      const wingBridge = new THREE.Mesh(wingBridgeGeo, hullPrimary);
      wingBridge.position.set(0, 0.04, 0.24);
      wingBridge.castShadow = true;
      craftHolder.add(wingBridge);

      const solarFrame = new THREE.Mesh(new THREE.BoxGeometry(3.38, 0.06, 1.06), gunmetalMat);
      solarFrame.position.set(0, 0.14, 0.26);
      craftHolder.add(solarFrame);

      const solarDeck = new THREE.Mesh(new THREE.BoxGeometry(3.22, 0.06, 0.94), craftSolarMat);
      solarDeck.position.set(0, 0.16, 0.26);
      craftHolder.add(solarDeck);

      // High-set horizontal crossbar tail bridge uniting both boom fins
      const crossTail = new THREE.Mesh(new THREE.BoxGeometry(3.28, 0.12, 0.62), hullSecondary);
      crossTail.position.set(0, 1.04, 1.48);
      crossTail.castShadow = true;
      craftHolder.add(crossTail);

      const crossTrim = new THREE.Mesh(new THREE.BoxGeometry(3.28, 0.06, 0.14), hullAccent);
      crossTrim.position.set(0, 1.11, 1.24);
      craftHolder.add(crossTrim);

      // Heavy sculpted twin side booms + intakes + quad nozzles + repulsor rings
      for (const side of [-1, 1]) {
        const boomPts = [
          new THREE.Vector2(0.0, 0.0),
          new THREE.Vector2(0.32, 0.0),
          new THREE.Vector2(0.38, 0.65),
          new THREE.Vector2(0.39, 2.2),
          new THREE.Vector2(0.36, 3.2),
          new THREE.Vector2(0.24, 3.95),
          new THREE.Vector2(0.06, 4.35),
          new THREE.Vector2(0.0, 4.42),
        ];
        const boomGeo = new THREE.LatheGeometry(boomPts, 16);
        boomGeo.rotateX(-Math.PI / 2);
        boomGeo.scale(0.95, 0.88, 1.0);
        const boom = new THREE.Mesh(boomGeo, hullSecondary);
        boom.position.set(side * 1.56, 0.08, 1.72);
        boom.castShadow = true;
        craftHolder.add(boom);

        // Boom nose docking floodlight ring
        const flood = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), headlightMat);
        flood.position.set(side * 1.56, 0.08, -2.55);
        craftHolder.add(flood);

        // Forward boom accent cowling & louver slats
        const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.37, 0.42, 16), hullAccent);
        collar.rotation.x = Math.PI / 2;
        collar.position.set(side * 1.56, 0.08, -1.25);
        craftHolder.add(collar);

        for (let lv = 0; lv < 3; lv++) {
          const vent = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.32, 0.14), carbonMat);
          vent.position.set(side * 1.88, 0.1, -0.4 + lv * 0.28);
          craftHolder.add(vent);
        }

        // Boom outer stub winglet + navigation strobe pod
        const stub = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.1, 0.85), hullAccent);
        stub.position.set(side * 2.02, 0.06, 0.56);
        stub.rotation.z = side * -0.14;
        stub.castShadow = true;
        craftHolder.add(stub);
        addNavPod(side * 2.3, 0.04, 0.48, side > 0);

        // Tall vertical boom tail fins rising to support horizontal crossbar
        const finShape = new THREE.Shape();
        finShape.moveTo(0, 0);
        finShape.lineTo(1.18, 0);
        finShape.lineTo(0.86, 1.15);
        finShape.lineTo(0.26, 1.15);
        finShape.closePath();
        const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.09, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1 });
        finGeo.rotateY(Math.PI / 2);
        const fin = new THREE.Mesh(finGeo, hullPrimary);
        fin.position.set(side * 1.56, 0.16, 1.78);
        fin.castShadow = true;
        craftHolder.add(fin);

        // Under-wing auxiliary intake scoop + heavy rear vectoring nozzle
        addIntake(side * 1.06, -0.06, -0.22, 0.38, 0.28, 1.24);
        addNozzle(side * 1.56, 0.08, 1.62, 0.29, 0.55);

        // Twin ventral heavy anti-grav hover pads per boom
        addRepulsor(side * 1.56, -0.24, -0.75, 0.28);
        addRepulsor(side * 1.56, -0.24, 0.78, 0.28);
      }

      // Twin-seat armored bridge canopy
      addCockpit(0.42, -0.42, 0.86, 0.38, 1.48, true);

      // Center core auxiliary reactor nozzle
      addNozzle(0, 0.1, 1.22, 0.26, 0.44, 1.22);

      // Dorsal communications mast on crossbar tail
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.035, 0.48, 8), titaniumMat);
      mast.position.set(0, 1.32, 1.48);
      craftHolder.add(mast);
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), navWhiteMat);
      beacon.position.set(0, 1.58, 1.48);
      craftHolder.add(beacon);

      thrusterLeft.position.set(-1.56, 0.08, 1.98);
      thrusterRight.position.set(1.56, 0.08, 1.98);
      thrusterCore.position.set(0, 0.1, 1.54);
      wingtipLeftLocal.set(-2.32, 0.04, 0.72);
      wingtipRightLocal.set(2.32, 0.04, 0.72);
    } else if (craftId === 'solaris') {
      // === SOLARIS RING: Annular Ring-Wing High-Efficiency Glider ===
      const fusePts = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.46, 0.0),
        new THREE.Vector2(0.56, 1.15),
        new THREE.Vector2(0.58, 2.3),
        new THREE.Vector2(0.38, 3.6),
        new THREE.Vector2(0.08, 4.45),
        new THREE.Vector2(0.0, 4.65),
      ];
      const fuseGeo = new THREE.LatheGeometry(fusePts, 20);
      fuseGeo.rotateX(-Math.PI / 2);
      fuseGeo.scale(1.05, 0.62, 1.0);
      const fuse = new THREE.Mesh(fuseGeo, hullPrimary);
      fuse.position.set(0, 0.08, 1.55);
      fuse.castShadow = true;
      craftHolder.add(fuse);

      // Sweeping circular annular solar wing ring enclosing the fuselage!
      const ringGeo = new THREE.TorusGeometry(1.75, 0.16, 12, 48);
      ringGeo.scale(1.18, 0.42, 1.0);
      const ringWing = new THREE.Mesh(ringGeo, hullSecondary);
      ringWing.position.set(0, 0.14, 0.42);
      ringWing.castShadow = true;
      craftHolder.add(ringWing);

      const accentArcGeo = new THREE.TorusGeometry(1.75, 0.06, 8, 48);
      accentArcGeo.scale(1.19, 0.42, 1.0);
      const accentArc = new THREE.Mesh(accentArcGeo, hullAccent);
      accentArc.position.set(0, 0.14, 0.28);
      craftHolder.add(accentArc);

      // Horizontal solar vane struts anchoring fuselage to ring-wing
      for (const side of [-1, 1]) {
        const strut = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.09, 0.95), hullPrimary);
        strut.position.set(side * 1.1, 0.08, 0.35);
        strut.castShadow = true;
        craftHolder.add(strut);

        const solarStrip = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.04, 0.56), craftSolarMat);
        solarStrip.position.set(side * 1.12, 0.14, 0.35);
        craftHolder.add(solarStrip);

        addNavPod(side * 2.12, 0.14, 0.38, side > 0);
        addRepulsor(side * 1.12, -0.02, 0.32, 0.24);
        addNozzle(side * 0.44, 0.08, 1.56, 0.21, 0.44);

        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.85, 0.72), hullAccent);
        fin.position.set(side * 0.65, 0.54, 0.98);
        fin.rotation.z = side * -0.35;
        fin.castShadow = true;
        craftHolder.add(fin);
      }
      addNozzle(0, 0.1, 1.62, 0.26, 0.42);
      addCockpit(0.32, -0.58, 0.52, 0.34, 1.48, false);

      thrusterLeft.position.set(-0.44, 0.08, 1.88);
      thrusterRight.position.set(0.44, 0.08, 1.88);
      thrusterCore.position.set(0, 0.1, 1.9);
      wingtipLeftLocal.set(-2.14, 0.14, 0.42);
      wingtipRightLocal.set(2.14, 0.14, 0.42);
    } else {
      // === APEX TRI-JET: Stealth Diamond Interceptor with Triple Vector Nozzles ===
      const bodyShape = new THREE.Shape();
      bodyShape.moveTo(0, 2.38);
      bodyShape.lineTo(0.62, 0.85);
      bodyShape.lineTo(2.15, -0.35);
      bodyShape.lineTo(1.88, -1.08);
      bodyShape.lineTo(0.95, -1.26);
      bodyShape.lineTo(0.55, -1.1);
      bodyShape.lineTo(0, -1.35);
      bodyShape.lineTo(-0.55, -1.1);
      bodyShape.lineTo(-0.95, -1.26);
      bodyShape.lineTo(-1.88, -1.08);
      bodyShape.lineTo(-2.15, -0.35);
      bodyShape.lineTo(-0.62, 0.85);
      bodyShape.closePath();
      const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
        depth: 0.24,
        bevelEnabled: true,
        bevelSize: 0.045,
        bevelThickness: 0.045,
        bevelSegments: 2,
      });
      bodyGeo.rotateX(-Math.PI / 2);
      const hull = new THREE.Mesh(bodyGeo, hullPrimary);
      hull.position.set(0, -0.06, 0.22);
      hull.castShadow = true;
      craftHolder.add(hull);

      // Raised stealth spine & nose probe
      const spine = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.22, 2.55), hullSecondary);
      spine.position.set(0, 0.2, 0.15);
      craftHolder.add(spine);
      const pitotGeo = new THREE.CylinderGeometry(0.012, 0.024, 0.56, 8);
      pitotGeo.rotateX(Math.PI / 2);
      const pitot = new THREE.Mesh(pitotGeo, titaniumMat);
      pitot.position.set(0, 0.06, -2.42);
      craftHolder.add(pitot);

      for (const side of [-1, 1]) {
        const edge = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.06, 0.22), hullAccent);
        edge.position.set(side * 1.25, 0.2, -0.14);
        edge.rotation.y = side * -0.68;
        craftHolder.add(edge);

        addIntake(side * 0.68, -0.02, -0.18, 0.38, 0.26, 1.35, side * 0.28);
        addNozzle(side * 0.72, 0.06, 1.48, 0.24, 0.52);
        addNavPod(side * 2.1, 0.06, 0.72, side > 0);
        addRepulsor(side * 1.15, -0.14, 0.35, 0.24);

        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.88, 0.96), hullSecondary);
        fin.position.set(side * 0.88, 0.52, 1.12);
        fin.rotation.z = side * -0.52;
        fin.castShadow = true;
        craftHolder.add(fin);
      }

      addNozzle(0, 0.08, 1.56, 0.28, 0.56);
      addCockpit(0.32, -0.45, 0.54, 0.32, 1.55, false);

      thrusterLeft.position.set(-0.72, 0.06, 1.82);
      thrusterRight.position.set(0.72, 0.06, 1.82);
      thrusterCore.position.set(0, 0.08, 1.9);
      wingtipLeftLocal.set(-2.14, 0.08, 0.78);
      wingtipRightLocal.set(2.14, 0.08, 0.78);
    }
  };

  const setEngineTint = (mode: 'cruise' | 'boost' | 'overdrive'): void => {
    if (mode === 'overdrive') {
      thrusterOuterMat.color.set('#ff4fa3');
      thrusterGoldMat.color.set('#ff92df');
      plasmaCoreMat.color.set('#ff7ec8');
    } else if (mode === 'boost') {
      thrusterOuterMat.color.set('#ffbe3b');
      thrusterGoldMat.color.set('#fff08a');
      plasmaCoreMat.color.set('#ffe066');
    } else {
      thrusterOuterMat.color.set('#3cf2ff');
      thrusterGoldMat.color.set('#ffd65c');
      plasmaCoreMat.color.set('#7efcff');
    }
  };

  const setCraftAndLivery = (craftId: CraftId, livery: LiveryDef): void => {
    hullPrimary.color.set(livery.primary);
    hullSecondary.color.set(livery.secondary);
    hullAccent.color.set(livery.accent);
    canopyMat.color.set(livery.canopy);
    if (craftId !== currentCraftId) {
      currentCraftId = craftId;
      rebuildHull(craftId);
    }
  };

  setCraftAndLivery(initialCraft, initialLivery);

  return {
    root,
    body,
    craftHolder,
    thrusterLeft,
    thrusterRight,
    thrusterCore,
    wingtipLeftLocal,
    wingtipRightLocal,
    shieldAura,
    magnetRing,
    overdriveRing,
    shadowBlob,
    setCraftAndLivery,
    setEngineTint,
    dispose: () => {
      shadowTex.dispose();
      root.traverse((obj) => {
        if (obj instanceof THREE.Mesh) obj.geometry.dispose();
      });
      shadowBlob.geometry.dispose();
      (shadowBlob.material as THREE.Material).dispose();
      (shieldAura.material as THREE.Material).dispose();
      shieldAura.children.forEach((c) => {
        if (c instanceof THREE.Mesh) (c.material as THREE.Material).dispose();
      });
      (magnetRing.material as THREE.Material).dispose();
      (overdriveRing.material as THREE.Material).dispose();
      for (const m of ownedMaterials) m.dispose();
    },
  };
}

// --- 6 Realistic Sculpted Obstacles ---

export function buildObstacleMesh(kind: ObstacleKind, mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();

  if (kind === 'barrierLow') {
    // Authentic sloped concrete Jersey barricade with steel caution rail & strobes
    const profile = new THREE.Shape();
    profile.moveTo(-0.56, 0);
    profile.lineTo(0.56, 0);
    profile.lineTo(0.42, 0.34);
    profile.lineTo(0.24, 1.18);
    profile.lineTo(-0.24, 1.18);
    profile.lineTo(-0.42, 0.34);
    profile.closePath();

    const geo = new THREE.ExtrudeGeometry(profile, { depth: 2.95, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 1 });
    geo.translate(0, 0, -1.475);
    geo.rotateY(Math.PI / 2);
    const jersey = new THREE.Mesh(geo, mats.barrierBody);
    jersey.castShadow = true;
    jersey.receiveShadow = true;
    g.add(jersey);

    const strip = new THREE.Mesh(SHARED_GEO.jumpStrip, mats.barrierDark);
    strip.position.y = 0.86;
    g.add(strip);

    // Unmistakable upward ▲▲▲ chevron cue plates sitting cleanly proud of the Jersey slope
    for (const dir of [1, -1]) {
      const cuePlate = new THREE.Mesh(SHARED_GEO.jumpCuePlane, mats.jumpCue);
      cuePlate.position.set(0, 0.86, dir * 0.405);
      if (dir < 0) cuePlate.rotation.y = Math.PI;
      g.add(cuePlate);
    }

    // Crisp amber ground warning strip right in front so jump timing pops
    const warnLine = new THREE.Mesh(SHARED_GEO.warnEdge, mats.warnEdgeJump);
    warnLine.rotation.x = -Math.PI / 2;
    warnLine.position.set(0, 0.055, 1.05);
    g.add(warnLine);

    const topRail = new THREE.Mesh(new THREE.BoxGeometry(3.04, 0.14, 0.24), mats.strobeAmber);
    topRail.position.y = 1.28;
    g.add(topRail);

    const strobes: THREE.Mesh[] = [];
    for (const side of [-1, 1]) {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.38, 0.84), mats.barrierDark);
      cap.position.set(side * 1.48, 0.69, 0);
      cap.castShadow = true;
      g.add(cap);

      const strobe = new THREE.Mesh(new THREE.OctahedronGeometry(0.19, 0), mats.strobeAmber);
      strobe.position.set(side * 1.48, 1.54, 0);
      g.add(strobe);
      strobes.push(strobe);
    }
    g.userData.strobes = strobes;
  } else if (kind === 'barrierTall') {
    // Buttressed industrial blast pylon with bold ◀ DODGE ▶ cue signage & rotating beacon
    const main = new THREE.Mesh(new THREE.BoxGeometry(2.75, 3.6, 1.2), mats.barrierBody);
    main.position.y = 1.8;
    main.castShadow = true;
    main.receiveShadow = true;
    g.add(main);

    const hazardPanel = new THREE.Mesh(new THREE.BoxGeometry(2.86, 1.26, 1.28), mats.barrierDark);
    hazardPanel.position.y = 1.85;
    g.add(hazardPanel);

    for (const dir of [1, -1]) {
      const cue = new THREE.Mesh(SHARED_GEO.dodgeCuePlane, mats.dodgeCue);
      cue.position.set(0, 1.85, dir * 0.66);
      if (dir < 0) cue.rotation.y = Math.PI;
      g.add(cue);
    }

    const baseWarn = new THREE.Mesh(SHARED_GEO.dodgeFloorPad, mats.warnEdgeDodge);
    baseWarn.rotation.x = -Math.PI / 2;
    baseWarn.position.set(0, 0.05, 0.65);
    g.add(baseWarn);

    // Side structural buttresses
    for (const side of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.7, 1.75), mats.barrierDark);
      leg.position.set(side * 1.32, 1.85, 0);
      leg.castShadow = true;
      g.add(leg);

      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.6, 0.24), mats.steelTrim);
      strut.position.set(side * 1.28, 1.1, 0.88);
      strut.rotation.x = -0.35;
      g.add(strut);
    }

    const crown = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.28, 1.45), mats.whiteTrim);
    crown.position.y = 3.72;
    g.add(crown);

    // Rotating amber warning beacon pod on top
    const beaconGroup = new THREE.Group();
    beaconGroup.position.y = 4.08;
    const dome = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 0.42, 6), mats.strobeAmber);
    beaconGroup.add(dome);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.18), mats.accent);
    beaconGroup.add(arm);
    g.add(beaconGroup);
    g.userData.beacon = beaconGroup;
  } else if (kind === 'archHigh') {
    // Riveted steel truss gantry with rooftop solar panels & cyan downward ▼▼▼ curtain
    for (const side of [-1, 1]) {
      const tower = new THREE.Mesh(new THREE.BoxGeometry(0.42, 4.45, 0.72), mats.barrierDark);
      tower.position.set(side * 1.56, 2.225, 0);
      tower.castShadow = true;
      g.add(tower);

      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.24, 1.15), mats.steelTrim);
      foot.position.set(side * 1.56, 0.12, 0);
      g.add(foot);
    }

    const beam = new THREE.Mesh(new THREE.BoxGeometry(3.55, 1.85, 0.92), mats.barrierDark);
    beam.position.y = 3.05; // clear opening below y=2.12 (bottom trim at ~1.95)
    beam.castShadow = true;
    g.add(beam);

    // Crisp teal downward-chevron header signage on both front & rear faces
    for (const dir of [1, -1]) {
      const sign = new THREE.Mesh(SHARED_GEO.duckHeaderPlane, mats.duckHeader);
      sign.position.set(0, 3.05, dir * 0.48);
      if (dir < 0) sign.rotation.y = Math.PI;
      g.add(sign);
    }

    // Tilted rooftop solar panel capturing daylight sheen
    const roofPanel = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 1.55), mats.solarPanel);
    roofPanel.position.set(0, 4.25, 0);
    roofPanel.rotation.x = 0.25;
    roofPanel.castShadow = true;
    g.add(roofPanel);

    // Luminous cyan scan bar marking clearance edge cleanly
    const scanBar = new THREE.Mesh(new THREE.BoxGeometry(3.48, 0.2, 1.04), mats.archBeam);
    scanBar.position.y = 2.02;
    g.add(scanBar);

    // Shared holographic downward-chevron curtain (zero clone GC; scrolls downward in TrackManager)
    const curtain = new THREE.Mesh(SHARED_GEO.duckCurtainPlane, mats.duckCurtain);
    curtain.position.set(0, 1.7, 0.01);
    g.add(curtain);
  } else if (kind === 'crate') {
    // Armored energy supply pod stack (shared zero-GC geometries!)
    const main = new THREE.Mesh(SHARED_GEO.crateMain, mats.crate);
    main.position.y = 0.96;
    main.castShadow = true;
    main.receiveShadow = true;
    g.add(main);

    const collar = new THREE.Mesh(SHARED_GEO.crateCollar, mats.steelTrim);
    collar.position.y = 1.02;
    g.add(collar);

    const topCrate = new THREE.Mesh(SHARED_GEO.crateTop, mats.crate);
    topCrate.position.set(0.08, 2.48, -0.05);
    topCrate.rotation.y = 0.36;
    topCrate.castShadow = true;
    g.add(topCrate);

    const ring = new THREE.Mesh(SHARED_GEO.crateRing, mats.crateGlow);
    ring.rotation.x = -Math.PI / 2;
    ring.rotation.z = Math.PI / 4;
    ring.position.y = 0.06;
    g.add(ring);
  } else if (kind === 'drone') {
    // Twin-rotor patrol security drone with crisp white/crimson contrast & red scanner cone
    const chassisGeo = new THREE.OctahedronGeometry(0.95, 0);
    chassisGeo.scale(1.28, 0.66, 1.08);
    const chassis = new THREE.Mesh(chassisGeo, mats.whiteTrim);
    chassis.position.y = 1.65;
    chassis.castShadow = true;
    g.add(chassis);

    const band = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.24, 1.45), mats.barrierDark);
    band.position.y = 1.65;
    g.add(band);

    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.36, 8, 8), mats.droneCore);
    eye.position.set(0, 1.6, 0.9);
    g.add(eye);

    const rotors: THREE.Mesh[] = [];
    for (const side of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.16, 0.28), mats.steelTrim);
      arm.position.set(side * 1.12, 1.72, 0);
      g.add(arm);

      const shroud = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.09, 6, 14), mats.hazard);
      shroud.rotation.x = Math.PI / 2;
      shroud.position.set(side * 1.54, 1.75, 0);
      g.add(shroud);

      const blade = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.04, 0.2), mats.droneCore);
      blade.position.set(side * 1.54, 1.76, 0);
      g.add(blade);
      rotors.push(blade);
    }
    g.userData.rotors = rotors;

    // Grounded red scanner beam cone sweeping underneath
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.22, 1.65, 10, 1, true), mats.scannerCone);
    cone.position.y = 0.82;
    g.add(cone);

    const scanRing = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.24, 18), mats.droneCore);
    scanRing.rotation.x = -Math.PI / 2;
    scanRing.position.y = 0.06;
    g.add(scanRing);
  } else if (kind === 'laserGate') {
    // Dual horizontal white-core plasma beams at mid-height — JUMP over OR DUCK under!
    for (const side of [-1, 1]) {
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.46, 2.55, 0.65), mats.barrierDark);
      pylon.position.set(side * 1.58, 1.275, 0);
      pylon.castShadow = true;
      g.add(pylon);

      const emitterTop = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.28, 0.72), mats.steelTrim);
      emitterTop.position.set(side * 1.58, 1.58, 0);
      g.add(emitterTop);

      const emitterBot = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.28, 0.72), mats.steelTrim);
      emitterBot.position.set(side * 1.58, 1.18, 0);
      g.add(emitterBot);

      const cap = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), mats.droneCore);
      cap.position.set(side * 1.58, 2.7, 0);
      g.add(cap);
    }

    const beams: THREE.Mesh[] = [];
    for (const y of [1.22, 1.58]) {
      const halo = new THREE.Mesh(SHARED_GEO.laserHalo, mats.laserBeam);
      halo.rotation.z = Math.PI / 2;
      halo.position.y = y;
      g.add(halo);
      beams.push(halo);

      const core = new THREE.Mesh(SHARED_GEO.laserCore, mats.laserCore);
      core.rotation.z = Math.PI / 2;
      core.position.y = y;
      g.add(core);
    }

    // Pink laser ground warning strip directly underneath beams
    const floorWarn = new THREE.Mesh(SHARED_GEO.warnEdge, mats.warnEdgeLaser);
    floorWarn.rotation.x = -Math.PI / 2;
    floorWarn.position.set(0, 0.055, 0);
    g.add(floorWarn);

    g.userData.beams = beams;
  }

  return g;
}

// Shared immutable unit geometries flagged userData.shared = true so chunk recycles never churn GPU buffers
function markShared<T extends THREE.BufferGeometry>(g: T): T {
  g.userData.shared = true;
  return g;
}

// Deterministic organic vertex displacement for realistic faceted canyon geology (zero runtime cost!)
function displaceRockGeo<T extends THREE.BufferGeometry>(geo: T, amp: number, flatTopY?: number): T {
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    if (flatTopY !== undefined && y >= flatTopY) continue;
    const n = Math.sin(x * 3.1 + y * 2.4) * Math.cos(z * 2.7 - y * 1.9) * amp;
    const d = Math.hypot(x, z);
    if (d > 0.05) {
      const f = (d + n) / d;
      pos.setX(i, x * f);
      pos.setZ(i, z * f);
    }
    pos.setY(i, y + Math.sin(x * 2.1 + z * 2.3) * amp * 0.25);
  }
  geo.computeVertexNormals();
  return markShared(geo);
}

/** Builds a single merged 3-card alpha-cutout botanical cluster with radial sunlit normals. */
function makeBotanicalCardCluster(width: number, height: number): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const angles = [0, Math.PI / 3, (Math.PI * 2) / 3];
  const hw = width * 0.5;
  const hh = height * 0.5;
  const tmp = new THREE.Vector3();

  for (let p = 0; p < angles.length; p++) {
    const a = angles[p];
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const tilt = p === 1 ? 0.24 : p === 2 ? -0.22 : 0.12;
    const base = p * 4;
    const corners: [number, number, number, number][] = [
      [-hw, -hh, 0, 0],
      [hw, -hh, 1, 0],
      [hw, hh, 1, 1],
      [-hw, hh, 0, 1],
    ];
    for (const [lx, ly, u, v] of corners) {
      const zTilt = ly * tilt;
      const wx = lx * ca - zTilt * sa;
      const wy = ly;
      const wz = lx * sa + zTilt * ca;
      positions.push(wx, wy, wz);
      // Soft upward-radial normals eliminate harsh dark card seams (AAA foliage trick)
      tmp.set(wx * 0.7, wy + 0.95, wz * 0.7).normalize();
      normals.push(tmp.x, tmp.y, tmp.z);
      uvs.push(u, v);
    }
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return markShared(geo);
}

const SHARED_GEO = {
  leafCardCluster: makeBotanicalCardCluster(2.65, 2.35),
  shardCrystal: markShared(new THREE.OctahedronGeometry(0.54, 0).scale(0.76, 1.24, 0.56)),
  shardHalo: markShared(new THREE.RingGeometry(0.62, 0.74, 12)),
  skyRingOuter: markShared(new THREE.TorusGeometry(2.15, 0.14, 10, 32)),
  skyRingInner: markShared(new THREE.TorusGeometry(1.78, 0.055, 8, 28)),
  boostPad: markShared(new THREE.PlaneGeometry(3.05, 8.8)),
  sonicFloor: markShared(new THREE.PlaneGeometry(3.15, 22)),
  sonicRail: markShared(new THREE.BoxGeometry(0.14, 0.95, 22)),
  sonicChevron: markShared(new THREE.BoxGeometry(2.35, 0.08, 0.34)),
  routePillar: markShared(new THREE.BoxGeometry(0.18, 4.35, 0.18)),
  routeBar: markShared(new THREE.BoxGeometry(3.18, 0.34, 0.24)),
  crateMain: markShared(new THREE.BoxGeometry(2.1, 1.92, 2.1)),
  crateCollar: markShared(new THREE.BoxGeometry(2.22, 0.22, 2.22)),
  crateTop: markShared(new THREE.BoxGeometry(1.26, 1.12, 1.26)),
  crateRing: markShared(new THREE.RingGeometry(1.4, 1.7, 4)),
  jumpStrip: markShared(new THREE.BoxGeometry(2.96, 0.56, 0.78)),
  jumpCuePlane: markShared(new THREE.PlaneGeometry(2.74, 0.58)),
  dodgeCuePlane: markShared(new THREE.PlaneGeometry(2.68, 1.24)),
  duckHeaderPlane: markShared(new THREE.PlaneGeometry(3.38, 1.62)),
  duckCurtainPlane: markShared(new THREE.PlaneGeometry(2.92, 0.58)),
  warnEdge: markShared(new THREE.PlaneGeometry(2.96, 0.34)),
  dodgeFloorPad: markShared(new THREE.PlaneGeometry(2.95, 1.3)),
  laserHalo: markShared(new THREE.CylinderGeometry(0.15, 0.15, 3.06, 8)),
  laserCore: markShared(new THREE.CylinderGeometry(0.055, 0.055, 3.08, 6)),
  // Sculpted organic canyon mesas & coastal rocks
  mesaSkirt: displaceRockGeo(new THREE.CylinderGeometry(0.95, 1.48, 1, 10, 2), 0.14),
  mesaBase: displaceRockGeo(new THREE.CylinderGeometry(0.76, 1.08, 1, 10, 3), 0.12, 0.44),
  mesaLedge: displaceRockGeo(new THREE.CylinderGeometry(0.88, 0.76, 1, 10, 2), 0.1, 0.42),
  mesaFoam: markShared(new THREE.RingGeometry(1.18, 1.62, 16)),
  mesaTuft: markShared(new THREE.IcosahedronGeometry(0.45, 0)),
  // Multi-silhouette branched trees & coastal foliage
  treeTrunk: markShared(new THREE.CylinderGeometry(0.16, 0.42, 4.4, 7)),
  treeBranch: markShared(new THREE.CylinderGeometry(0.08, 0.17, 2.4, 6)),
  rootFlare: markShared(new THREE.ConeGeometry(0.68, 1.35, 6)),
  leafCluster: displaceRockGeo(new THREE.IcosahedronGeometry(1.05, 1), 0.16),
  pineTier1: displaceRockGeo(new THREE.ConeGeometry(2.1, 2.9, 8), 0.18),
  pineTier2: displaceRockGeo(new THREE.ConeGeometry(1.68, 2.6, 8), 0.15),
  pineTier3: displaceRockGeo(new THREE.ConeGeometry(1.24, 2.3, 7), 0.12),
  pineTier4: displaceRockGeo(new THREE.ConeGeometry(0.76, 2.0, 6), 0.08),
  canopyPad: displaceRockGeo(new THREE.IcosahedronGeometry(1.55, 1).scale(1.24, 0.46, 1.08), 0.12),
  bushPuff: displaceRockGeo(new THREE.IcosahedronGeometry(0.85, 1).scale(1.22, 0.78, 1.1), 0.14),
  boulder: displaceRockGeo(new THREE.DodecahedronGeometry(1.0, 0), 0.18),
  grassBlade: markShared(new THREE.ConeGeometry(0.18, 1.15, 4)),
  // Viaduct piers, sleek lamp posts, coastal cliff islands
  pierCol: markShared(new THREE.CylinderGeometry(0.58, 0.85, 28, 8)),
  pierCap: markShared(new THREE.BoxGeometry(10.8, 0.9, 1.9)),
  pierCross: markShared(new THREE.BoxGeometry(9.2, 0.55, 0.95)),
  foam: markShared(new THREE.RingGeometry(1.0, 2.1, 14)),
  foamOuter: markShared(new THREE.RingGeometry(2.35, 2.9, 16)),
  mastPole: markShared(new THREE.CylinderGeometry(0.11, 0.19, 4.5, 8)),
  lampHood: markShared(new THREE.BoxGeometry(0.82, 0.16, 0.36)),
  lampLens: markShared(new THREE.BoxGeometry(0.68, 0.08, 0.24)),
  beacon: markShared(new THREE.OctahedronGeometry(0.19, 0)),
  girderRib: markShared(new THREE.BoxGeometry(13.2, 0.65, 0.65)),
  outcrop: displaceRockGeo(new THREE.CylinderGeometry(4.2, 6.2, 24, 10, 3), 0.36, 11.2),
  islandCap: displaceRockGeo(new THREE.CylinderGeometry(4.35, 4.15, 1.25, 10, 1), 0.22, 0.5),
};

export function getSharedOutcropGeometry(): THREE.BufferGeometry {
  return SHARED_GEO.outcrop;
}

export function buildShardMesh(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const crystal = new THREE.Mesh(SHARED_GEO.shardCrystal, mats.shard);
  g.add(crystal);

  const halo = new THREE.Mesh(SHARED_GEO.shardHalo, mats.shardRing);
  g.add(halo);
  return g;
}

/** Glowing golden-cyan rotating Sky Ring bonus gate for combo & boost chains! */
export function buildSkyRingMesh(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const outer = new THREE.Mesh(SHARED_GEO.skyRingOuter, mats.strobeAmber);
  g.add(outer);
  const inner = new THREE.Mesh(SHARED_GEO.skyRingInner, mats.archBeam);
  g.add(inner);
  return g;
}

/** Translucent cyan holographic Ghost Rival ship representing personal best run! */
export function buildGhostShip(): { mesh: THREE.Group; dispose: () => void } {
  const mesh = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({
    color: '#3cf2ff',
    transparent: true,
    opacity: 0.34,
    wireframe: false,
    depthWrite: false,
  });
  const wireMat = new THREE.MeshBasicMaterial({
    color: '#e0faff',
    transparent: true,
    opacity: 0.48,
    wireframe: true,
    depthWrite: false,
  });
  const bodyGeo = new THREE.ConeGeometry(0.68, 3.6, 4);
  bodyGeo.rotateX(-Math.PI / 2);
  bodyGeo.rotateZ(Math.PI / 4);
  bodyGeo.scale(1.1, 0.46, 1);
  mesh.add(new THREE.Mesh(bodyGeo, mat));
  mesh.add(new THREE.Mesh(bodyGeo, wireMat));

  const wingGeo = new THREE.BoxGeometry(3.4, 0.08, 1.15);
  const wing = new THREE.Mesh(wingGeo, mat);
  wing.position.set(0, -0.04, 0.55);
  mesh.add(wing);

  mesh.visible = false;
  return {
    mesh,
    dispose: () => {
      bodyGeo.dispose();
      wingGeo.dispose();
      mat.dispose();
      wireMat.dispose();
    },
  };
}

export function buildPowerUpMesh(type: PowerUpType, mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const coreMat =
    type === 'shield' ? mats.shieldOrb : type === 'magnet' ? mats.magnetCore : mats.overdriveCore;

  if (type === 'shield') {
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.84, 0), coreMat);
    core.castShadow = true;
    g.add(core);
    const orbit = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.07, 6, 18), mats.whiteTrim);
    orbit.rotation.x = Math.PI / 3;
    g.add(orbit);
  } else if (type === 'magnet') {
    const u = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.24, 6, 16, Math.PI * 1.15), coreMat);
    u.rotation.z = -Math.PI * 0.075;
    u.castShadow = true;
    g.add(u);
    for (const side of [-1, 1]) {
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.42), mats.whiteTrim);
      tip.position.set(side * 0.7, -0.22, 0);
      g.add(tip);
    }
  } else {
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.88, 0), coreMat);
    star.scale.set(0.88, 1.32, 0.88);
    star.castShadow = true;
    g.add(star);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.08, 6, 6), mats.shard);
    ring.rotation.x = Math.PI / 2;
    g.add(ring);
  }

  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.75, 9, 8, 1, true),
    new THREE.MeshBasicMaterial({
      color: coreMat.color,
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  beam.position.y = 3.2;
  g.add(beam);

  return g;
}

export function buildBoostPadMesh(mats: SharedMaterials): THREE.Mesh {
  const pad = new THREE.Mesh(SHARED_GEO.boostPad, mats.boostPad);
  pad.rotation.x = -Math.PI / 2;
  pad.position.y = 0.055;
  return pad;
}

/** High-energy Sonic Boom speed-lane tunnel strip granting 2× score & speed burst! */
export function buildSonicZoneMesh(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const floor = new THREE.Mesh(SHARED_GEO.sonicFloor, mats.sonicLaneMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.08;
  g.add(floor);

  for (const side of [-1, 1]) {
    const rail = new THREE.Mesh(SHARED_GEO.sonicRail, mats.guideStrip);
    rail.position.set(side * 1.62, 0.48, 0);
    g.add(rail);
  }
  const bars: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const bar = new THREE.Mesh(SHARED_GEO.sonicChevron, i % 2 === 0 ? mats.routeFastMat : mats.guideStrip);
    bar.position.set(0, 0.12, 7.5 - i * 5.0);
    g.add(bar);
    bars.push(bar);
  }
  g.userData.chevrons = bars;
  return g;
}

/** Overhead color-coded Branching Skyway lane header (SAFE emerald / SHARDS gold / FAST magenta). */
export function buildRouteGateMesh(kind: RouteKind, mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const barMat = kind === 'safe' ? mats.routeSafeMat : kind === 'shards' ? mats.routeShardMat : mats.routeFastMat;
  for (const side of [-1, 1]) {
    const post = new THREE.Mesh(SHARED_GEO.routePillar, mats.steelTrim);
    post.position.set(side * 1.56, 2.18, 0);
    g.add(post);
  }
  const topBar = new THREE.Mesh(SHARED_GEO.routeBar, barMat);
  topBar.position.set(0, 4.35, 0);
  g.add(topBar);
  return g;
}

export function buildRampWithDeck(deckLength: number, mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const rampLen = 9.5;
  const h = CONFIG.DECK_HEIGHT;
  const w = 3.15;

  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(rampLen, 0);
  shape.lineTo(rampLen, h);
  shape.closePath();
  const wedgeGeo = new THREE.ExtrudeGeometry(shape, { depth: w, bevelEnabled: false });
  wedgeGeo.translate(0, 0, -w / 2);
  wedgeGeo.rotateY(Math.PI / 2);
  const wedge = new THREE.Mesh(wedgeGeo, mats.accent);
  wedge.castShadow = true;
  wedge.receiveShadow = true;
  g.add(wedge);

  const slopeLen = Math.hypot(rampLen, h);
  const topMat = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.1, slopeLen), mats.rampDeck);
  topMat.position.set(0, h * 0.5 + 0.04, -rampLen * 0.5);
  topMat.rotation.x = -Math.PI / 2 + Math.atan2(h, rampLen);
  g.add(topMat);

  const deck = new THREE.Mesh(new THREE.BoxGeometry(w, 0.36, deckLength), mats.deckTop);
  deck.position.set(0, h - 0.18, -rampLen - deckLength * 0.5);
  deck.castShadow = true;
  deck.receiveShadow = true;
  g.add(deck);

  for (const side of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, deckLength), mats.curbA);
    rail.position.set(side * (w * 0.5 - 0.09), h + 0.12, -rampLen - deckLength * 0.5);
    g.add(rail);
  }

  const strutCount = Math.max(2, Math.floor(deckLength / 10));
  for (let i = 0; i < strutCount; i++) {
    const z = -rampLen - 2 - (i / Math.max(1, strutCount - 1)) * (deckLength - 4);
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.32, h - 0.3, 0.45), mats.rockSecondary);
    strut.position.set(0, (h - 0.3) * 0.5, z);
    g.add(strut);
  }

  return g;
}

// --- Realistic environmental storytelling props ---

export function buildMesaSpire(scale: number, mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const h = 20 + Math.random() * 28;
  const r = 6.5 + Math.random() * 7.5;
  const rot = Math.random() * Math.PI * 2;

  // Wide talus rock skirt meeting water cleanly
  const skirt = new THREE.Mesh(SHARED_GEO.mesaSkirt, mats.rockSecondary);
  skirt.scale.set(r, 8.5, r);
  skirt.position.y = -20.5;
  skirt.rotation.y = rot;
  g.add(skirt);

  // Tall sculpted stratified canyon monolith
  const base = new THREE.Mesh(SHARED_GEO.mesaBase, mats.rockPrimary);
  base.scale.set(r, h, r);
  base.position.y = h * 0.5 - 22;
  base.rotation.y = rot + 0.2;
  g.add(base);

  // Overhanging eroded sandstone plateau cap
  const ledge = new THREE.Mesh(SHARED_GEO.mesaLedge, mats.rockSecondary);
  ledge.scale.set(r * 1.04, 4.2, r * 1.04);
  ledge.position.y = h - 20.4;
  ledge.rotation.y = rot - 0.15;
  g.add(ledge);

  // Grounding sea-level shoreline foam ring
  const foam = new THREE.Mesh(SHARED_GEO.mesaFoam, mats.foamMat);
  foam.rotation.x = -Math.PI / 2;
  foam.scale.setScalar(r);
  foam.position.y = -23.15;
  g.add(foam);

  // Asymmetric rooftop scrub/pine crown cluster perched on plateau
  if (Math.random() > 0.28) {
    const count = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < count; i++) {
      const tuft = new THREE.Mesh(SHARED_GEO.mesaTuft, i % 2 === 0 ? mats.foliagePrimary : mats.foliageSecondary);
      const s = 1.6 + Math.random() * 2.4;
      tuft.scale.set(s * 1.25, s * 0.9, s * 1.1);
      tuft.position.set(
        (Math.random() - 0.5) * r * 0.9,
        h - 17.9,
        (Math.random() - 0.5) * r * 0.9,
      );
      g.add(tuft);
    }
  }

  g.scale.setScalar(scale);
  return g;
}

/** Organic sculpted natural sandstone arch bridging coastal waters. */
export function buildRockArch(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-14.5, -24, 0),
    new THREE.Vector3(-12.8, 2, 0.8),
    new THREE.Vector3(-8.5, 16, -0.5),
    new THREE.Vector3(0, 21.5, 0.3),
    new THREE.Vector3(8.8, 15.8, -0.4),
    new THREE.Vector3(12.6, 1.5, 0.6),
    new THREE.Vector3(14.5, -24, 0),
  ]);
  const archGeo = new THREE.TubeGeometry(curve, 22, 3.6, 8, false);
  archGeo.scale(1.0, 1.0, 1.35);
  const archMesh = new THREE.Mesh(archGeo, mats.rockPrimary);
  g.add(archMesh);

  // Flared root boulder shoulders & flat weathered cap ridge
  for (const side of [-1, 1]) {
    const foot = new THREE.Mesh(SHARED_GEO.boulder, mats.rockSecondary);
    foot.scale.set(5.2, 6.2, 5.0);
    foot.position.set(side * 13.8, -19.5, 0);
    g.add(foot);

    const shoulder = new THREE.Mesh(SHARED_GEO.boulder, mats.rockSecondary);
    shoulder.scale.set(4.5, 3.4, 4.2);
    shoulder.position.set(side * 10.6, 12.2, 0);
    g.add(shoulder);
  }

  const ridge = new THREE.Mesh(SHARED_GEO.boulder, mats.rockSecondary);
  ridge.scale.set(6.5, 2.2, 4.6);
  ridge.position.set(-0.6, 24.4, 0.2);
  g.add(ridge);

  const tuft = new THREE.Mesh(SHARED_GEO.bushPuff, mats.foliagePrimary);
  tuft.scale.set(2.2, 1.8, 1.8);
  tuft.position.set(2.6, 25.4, 0.2);
  g.add(tuft);

  return g;
}

/** Sculpted rocky cliff island with grassy mesa cap, boulders & sea foam ring. */
export function buildCoastalCliff(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const rock = new THREE.Mesh(SHARED_GEO.outcrop, mats.rockPrimary);
  rock.position.y = -12.6;
  rock.rotation.y = Math.random() * Math.PI * 2;
  g.add(rock);

  const cap = new THREE.Mesh(SHARED_GEO.islandCap, mats.foliageSecondary);
  cap.position.y = -0.85;
  cap.rotation.y = rock.rotation.y + 0.15;
  g.add(cap);

  const foam = new THREE.Mesh(SHARED_GEO.mesaFoam, mats.foamMat);
  foam.rotation.x = -Math.PI / 2;
  foam.scale.setScalar(4.4);
  foam.position.y = -23.15;
  g.add(foam);

  return g;
}

/** Natural organic trees: branched Broadleaf Oak, 4-tier drooping Spruce, OR branched Umbrella Pine. */
export function buildRoadsideTree(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const species = Math.floor(Math.random() * 3);

  // Subtle flared root buttress anchoring tree organically into cliff soil
  const roots = new THREE.Mesh(SHARED_GEO.rootFlare, mats.barkMat);
  roots.position.y = 0.45;
  roots.rotation.y = Math.random() * Math.PI;
  g.add(roots);

  const trunk = new THREE.Mesh(SHARED_GEO.treeTrunk, mats.barkMat);
  trunk.position.y = 2.0;
  trunk.rotation.z = (Math.random() - 0.5) * 0.16;
  trunk.rotation.x = (Math.random() - 0.5) * 0.12;
  g.add(trunk);

  if (species === 0) {
    // Branched Broadleaf Oak / Banyan with diverging Y-limbs & 7 lush leaf clusters
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3 + Math.random() * 0.5;
      const limb = new THREE.Mesh(SHARED_GEO.treeBranch, mats.barkMat);
      limb.position.set(Math.cos(a) * 0.58, 3.85, Math.sin(a) * 0.58);
      limb.rotation.z = -Math.cos(a) * 0.56;
      limb.rotation.x = Math.sin(a) * 0.56;
      g.add(limb);

      const leaf = new THREE.Mesh(SHARED_GEO.leafCardCluster, i === 0 ? mats.foliagePrimaryCard : mats.foliageSecondaryCard);
      leaf.position.set(Math.cos(a) * 1.15, 4.95 + (i % 2) * 0.35, Math.sin(a) * 1.15);
      leaf.rotation.y = Math.random() * Math.PI;
      leaf.scale.setScalar(1.0 + Math.random() * 0.36);
      g.add(leaf);
    }
    const crown = new THREE.Mesh(SHARED_GEO.leafCardCluster, mats.foliagePrimaryCard);
    crown.position.set(0, 5.85, 0);
    crown.scale.set(1.42, 1.15, 1.32);
    g.add(crown);
    const subA = new THREE.Mesh(SHARED_GEO.leafCardCluster, mats.foliageSecondaryCard);
    subA.position.set(-0.55, 5.3, -0.5);
    subA.rotation.y = 0.8;
    subA.scale.setScalar(0.95);
    g.add(subA);
  } else if (species === 1) {
    // Layered botanical evergreen Spruce / Alpine Pine using alpha-cutout needle-card whorls
    const tiers: [number, number, number, THREE.Material][] = [
      [3.15, 1.48, 0.9, mats.foliageSecondaryCard],
      [4.5, 1.22, 0.85, mats.foliagePrimaryCard],
      [5.75, 0.94, 0.82, mats.foliageSecondaryCard],
      [6.9, 0.66, 0.88, mats.foliagePrimaryCard],
    ];
    for (const [y, sxz, sy, mat] of tiers) {
      const m = new THREE.Mesh(SHARED_GEO.leafCardCluster, mat);
      m.position.set((Math.random() - 0.5) * 0.14, y, (Math.random() - 0.5) * 0.14);
      m.rotation.y = Math.random() * Math.PI * 2;
      m.scale.set(sxz, sy, sxz);
      g.add(m);
    }
  } else {
    // Branched Mediterranean Umbrella Pine with wide airy botanical leaf-card canopy pads
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      const limb = new THREE.Mesh(SHARED_GEO.treeBranch, mats.barkMat);
      limb.position.set(Math.cos(a) * 0.65, 3.7, Math.sin(a) * 0.65);
      limb.rotation.z = -Math.cos(a) * 0.68;
      limb.rotation.x = Math.sin(a) * 0.68;
      g.add(limb);

      const pad = new THREE.Mesh(SHARED_GEO.leafCardCluster, i % 2 === 0 ? mats.foliagePrimaryCard : mats.foliageSecondaryCard);
      pad.position.set(Math.cos(a) * 1.18, 4.65 + (i % 2) * 0.25, Math.sin(a) * 1.18);
      pad.rotation.y = a;
      pad.scale.set(1.22, 0.52, 1.12);
      g.add(pad);
    }
    const topPad = new THREE.Mesh(SHARED_GEO.leafCardCluster, mats.foliagePrimaryCard);
    topPad.position.set(0, 5.25, 0);
    topPad.scale.set(1.68, 0.6, 1.56);
    g.add(topPad);
  }

  return g;
}

/** Sunlit coastal/canyon Solar Observatory tower with white dome & viewing deck balcony. */
export function buildObservatoryTower(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 3.2, 6.2, 10), mats.whiteTrim);
  base.position.y = 2.6;
  g.add(base);

  const balcony = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 2.8, 0.45, 12), mats.steelTrim);
  balcony.position.y = 5.65;
  g.add(balcony);

  const dome = new THREE.Mesh(new THREE.SphereGeometry(2.35, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), mats.whiteTrim);
  dome.position.y = 5.85;
  g.add(dome);

  const slit = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.85, 2.5), mats.barrierDark);
  slit.position.set(0, 6.9, -0.5);
  slit.rotation.x = -0.35;
  g.add(slit);

  const beacon = new THREE.Mesh(SHARED_GEO.beacon, mats.lampGlow);
  beacon.position.y = 8.45;
  g.add(beacon);

  return g;
}

/** Organic low scrub bush cluster hugging cliff edges. */
export function buildBushCluster(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const b = new THREE.Mesh(SHARED_GEO.leafCardCluster, i === 1 ? mats.foliagePrimaryCard : mats.foliageSecondaryCard);
    const s = 0.55 + Math.random() * 0.36;
    b.scale.set(s * 1.1, s * 0.72, s * 1.1);
    b.rotation.y = Math.random() * Math.PI;
    b.position.set((i - 1) * 1.05, 0.42, (Math.random() - 0.5) * 0.85);
    g.add(b);
  }
  return g;
}

/** Angular weathered boulder pile + grass tuft accents. */
export function buildBoulderCluster(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(SHARED_GEO.boulder, i === 0 ? mats.rockPrimary : mats.rockSecondary);
    const s = 0.65 + Math.random() * 0.65;
    r.scale.set(s * 1.25, s * 0.72, s);
    r.position.set((i - 1) * 1.1, 0.15, (Math.random() - 0.5) * 1.1);
    r.rotation.set(Math.random() * 0.4, Math.random() * Math.PI, Math.random() * 0.3);
    g.add(r);
  }
  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Mesh(SHARED_GEO.grassBlade, mats.foliagePrimary);
    blade.position.set((Math.random() - 0.5) * 2.2, 0.25, (Math.random() - 0.5) * 1.8);
    blade.rotation.set((Math.random() - 0.5) * 0.5, Math.random() * Math.PI, (Math.random() - 0.5) * 0.5);
    g.add(blade);
  }
  return g;
}

/** Sleek tapered 3-blade offshore wind turbine with rounded nacelle & red aviation beacon. */
export function buildWindTurbine(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const basePad = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.45, 1.4, 10), mats.barrierDark);
  basePad.position.y = 0.4;
  g.add(basePad);

  const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.76, 22, 12), mats.whiteTrim);
  tower.position.y = 11.4;
  g.add(tower);

  const nacelle = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.56, 2.4, 10), mats.steelTrim);
  nacelle.rotation.x = Math.PI / 2;
  nacelle.position.set(0, 22.4, 0.25);
  g.add(nacelle);

  const navTip = new THREE.Mesh(new THREE.SphereGeometry(0.18, 6, 6), mats.droneCore);
  navTip.position.set(0, 23.05, -0.5);
  g.add(navTip);

  const rotor = new THREE.Group();
  rotor.position.set(0, 22.4, 1.5);
  const hub = new THREE.Mesh(new THREE.ConeGeometry(0.46, 1.15, 10), mats.accent);
  hub.rotation.x = Math.PI / 2;
  rotor.add(hub);

  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-0.18, 0);
  bladeShape.lineTo(0.24, 0);
  bladeShape.lineTo(0.08, 8.6);
  bladeShape.lineTo(-0.08, 8.6);
  bladeShape.closePath();
  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, { depth: 0.08, bevelEnabled: false });

  for (let i = 0; i < 3; i++) {
    const bladeWrap = new THREE.Group();
    bladeWrap.rotation.z = (i * Math.PI * 2) / 3;
    const blade = new THREE.Mesh(bladeGeo, mats.whiteTrim);
    blade.position.y = 0.2;
    bladeWrap.add(blade);
    rotor.add(bladeWrap);
  }
  g.add(rotor);
  g.userData.rotor = rotor;
  return g;
}

/** Framed photovoltaic solar array anchored on concrete plinths with angled truss legs. */
export function buildSolarArray(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const pad = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.5, 2.8), mats.barrierDark);
  pad.position.y = -0.1;
  g.add(pad);

  for (let i = 0; i < 2; i++) {
    const px = (i - 0.5) * 3.1;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 2.8, 8), mats.steelTrim);
    post.position.set(px, 1.25, 0);
    g.add(post);

    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.16, 2.28), mats.steelTrim);
    frame.position.set(px, 2.75, 0);
    frame.rotation.x = 0.42;
    g.add(frame);

    const panel = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.18, 2.08), mats.solarPanel);
    panel.position.set(px, 2.78, 0);
    panel.rotation.x = 0.42;
    g.add(panel);
  }
  return g;
}

/** Elevated Aerospace Solar Viaduct deck with structural girders, guide LEDs, twin-column piers & sleek lamps. */
export function buildTrackSegmentMesh(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const len = CONFIG.CHUNK_LENGTH;
  const w = CONFIG.TRACK_WIDTH;

  const deck = new THREE.Mesh(new THREE.PlaneGeometry(w, len), mats.trackDeck);
  deck.rotation.x = -Math.PI / 2;
  deck.receiveShadow = true;
  g.add(deck);

  // Architectural beveled steel-concrete bridge apron (not raw rock!)
  const apron = new THREE.Mesh(new THREE.BoxGeometry(w + 1.25, 1.25, len + 0.08), mats.bridgeApron);
  apron.position.y = -0.64;
  apron.receiveShadow = true;
  g.add(apron);

  const subBelly = new THREE.Mesh(new THREE.BoxGeometry(w - 0.8, 1.15, len + 0.06), mats.barrierDark);
  subBelly.position.y = -1.78;
  g.add(subBelly);

  // Transverse structural steel cross-girder ribs under the skyway every 15m
  for (let gz = -len * 0.375; gz <= len * 0.375; gz += 15) {
    const rib = new THREE.Mesh(SHARED_GEO.girderRib, mats.steelTrim);
    rib.position.set(0, -1.55, gz);
    g.add(rib);
  }

  // Alternating shoulder curbs + inlaid luminous LED speed guide strips
  const curbSegs = 6;
  const curbLen = len / curbSegs;
  for (let i = 0; i < curbSegs; i++) {
    const mat = i % 2 === 0 ? mats.curbA : mats.curbB;
    const z = -len * 0.5 + curbLen * (i + 0.5);
    for (const side of [-1, 1]) {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.42, curbLen - 0.06), mat);
      curb.position.set(side * (w * 0.5 + 0.16), 0.18, z);
      curb.receiveShadow = true;
      g.add(curb);
    }
  }
  for (const side of [-1, 1]) {
    const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, len), mats.guideStrip);
    ledStrip.position.set(side * (w * 0.5 - 0.24), 0.05, 0);
    g.add(ledStrip);
  }

  // Tapered twin-column viaduct piers braced with cross-beams & double concentric sea-foam rings
  for (const pz of [-len * 0.25, len * 0.25]) {
    const cap = new THREE.Mesh(SHARED_GEO.pierCap, mats.bridgeApron);
    cap.position.set(0, -2.55, pz);
    g.add(cap);

    const cross = new THREE.Mesh(SHARED_GEO.pierCross, mats.bridgeApron);
    cross.position.set(0, -12.5, pz);
    g.add(cross);

    for (const side of [-1, 1]) {
      const col = new THREE.Mesh(SHARED_GEO.pierCol, mats.bridgeApron);
      col.position.set(side * (w * 0.36), -16.4, pz);
      g.add(col);

      const foam = new THREE.Mesh(SHARED_GEO.foam, mats.foamMat);
      foam.rotation.x = -Math.PI / 2;
      foam.position.set(side * (w * 0.36), -23.1, pz);
      g.add(foam);

      const foam2 = new THREE.Mesh(SHARED_GEO.foamOuter, mats.foamMat);
      foam2.rotation.x = -Math.PI / 2;
      foam2.position.set(side * (w * 0.36), -23.15, pz);
      g.add(foam2);
    }
  }

  // Swept aerodynamic curved lamp stanchions & draped catenary cables
  const cablePts: THREE.Vector3[] = [];
  for (const side of [-1, 1]) {
    const postX = side * (w * 0.5 + 0.48);
    for (const pz of [-len * 0.5, len * 0.5]) {
      const mast = new THREE.Mesh(SHARED_GEO.mastPole, mats.steelTrim);
      mast.position.set(postX - side * 0.14, 2.2, pz);
      mast.rotation.z = side * 0.11;
      g.add(mast);

      const hood = new THREE.Mesh(SHARED_GEO.lampHood, mats.barrierDark);
      hood.position.set(postX - side * 0.62, 4.42, pz);
      hood.rotation.z = side * -0.14;
      g.add(hood);

      const lens = new THREE.Mesh(SHARED_GEO.lampLens, mats.lampGlow);
      lens.position.set(postX - side * 0.62, 4.32, pz);
      lens.rotation.z = side * -0.14;
      g.add(lens);

      const beacon = new THREE.Mesh(SHARED_GEO.beacon, mats.guideStrip);
      beacon.position.set(postX - side * 0.36, 4.62, pz);
      g.add(beacon);
    }

    // Draped catenary wire connecting stanchion tops
    cablePts.length = 0;
    const segs = 12;
    for (let s = 0; s <= segs; s++) {
      const t = s / segs;
      const z = -len * 0.5 + t * len;
      const sag = Math.sin(t * Math.PI) * 1.35;
      cablePts.push(new THREE.Vector3(postX - side * 0.36, 4.48 - sag, z));
    }
    const cableGeo = new THREE.BufferGeometry().setFromPoints(cablePts);
    const cable = new THREE.Line(cableGeo, mats.cableMat);
    g.add(cable);
  }

  return g;
}

/** True hollowed multi-arch stone aqueduct letting sunlight & sky stream right through! */
export function buildAqueduct(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const wallShape = new THREE.Shape();
  wallShape.moveTo(-22, -24);
  wallShape.lineTo(22, -24);
  wallShape.lineTo(22, 12.5);
  wallShape.lineTo(-22, 12.5);
  wallShape.closePath();

  // Three crisp semicircular Roman stone arch openings
  for (const cx of [-12, 0, 12]) {
    const hole = new THREE.Path();
    hole.moveTo(cx + 4.2, -24);
    hole.lineTo(cx + 4.2, 4.2);
    hole.absarc(cx, 4.2, 4.2, 0, Math.PI, false);
    hole.lineTo(cx - 4.2, -24);
    hole.closePath();
    wallShape.holes.push(hole);
  }

  const wallGeo = new THREE.ExtrudeGeometry(wallShape, { depth: 3.6, bevelEnabled: false });
  wallGeo.translate(0, 0, -1.8);
  const wall = new THREE.Mesh(wallGeo, mats.rockSecondary);
  g.add(wall);

  // Upper overhanging parapet water-channel cornice
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(45.5, 2.2, 4.8), mats.rockPrimary);
  cornice.position.y = 13.4;
  g.add(cornice);

  // Stepped masonry pier buttresses dividing the arches
  for (const px of [-18, -6, 6, 18]) {
    const buttress = new THREE.Mesh(new THREE.BoxGeometry(3.2, 18, 4.5), mats.rockPrimary);
    buttress.position.set(px, -15, 0);
    g.add(buttress);
  }

  g.rotation.y = Math.PI / 2;
  return g;
}

/** Open-air elevated aerospace Hangar launch bay & rotating turntable (no curve shader). */
export function buildHangarPad(deckTex: THREE.CanvasTexture): {
  group: THREE.Group;
  ringA: THREE.Mesh;
  ringB: THREE.Mesh;
  scanBand: THREE.Mesh;
  dispose: () => void;
} {
  const group = new THREE.Group();

  const baseMat = new THREE.MeshStandardMaterial({
    color: '#1b2435',
    roughness: 0.44,
    metalness: 0.62,
  });
  const bezelMat = new THREE.MeshStandardMaterial({
    color: '#34425a',
    roughness: 0.34,
    metalness: 0.72,
  });
  const deckMat = new THREE.MeshStandardMaterial({
    map: deckTex,
    roughness: 0.42,
    metalness: 0.45,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: '#475569',
    roughness: 0.34,
    metalness: 0.78,
  });
  const ledWhite = new THREE.MeshBasicMaterial({ color: '#f8fafc' });
  const glowCyan = new THREE.MeshBasicMaterial({
    color: '#3cf2ff',
    transparent: true,
    opacity: 0.9,
  });
  const glowGold = new THREE.MeshBasicMaterial({
    color: '#ffbe3b',
    transparent: true,
    opacity: 0.78,
  });
  const scanMat = new THREE.MeshBasicMaterial({
    color: '#38e8f5',
    transparent: true,
    opacity: 0.08,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const ownedMats = [baseMat, bezelMat, deckMat, steelMat, ledWhite, glowCyan, glowGold, scanMat];

  // Outer heavy octagonal/circular base flange cleanly covering track markings beneath
  const lowerBase = new THREE.Mesh(new THREE.CylinderGeometry(5.55, 6.1, 0.48, 32), baseMat);
  lowerBase.position.y = -0.34;
  lowerBase.receiveShadow = true;
  group.add(lowerBase);

  const midRing = new THREE.Mesh(new THREE.CylinderGeometry(4.95, 5.25, 0.24, 32), bezelMat);
  midRing.position.y = -0.14;
  midRing.receiveShadow = true;
  group.add(midRing);

  // Textured radial titanium launch deck surface (rotated +90° so forward ▲ points along -Z!)
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(4.55, 4.62, 0.14, 48), deckMat);
  deck.position.y = -0.02;
  deck.rotation.y = Math.PI / 2;
  deck.receiveShadow = true;
  group.add(deck);

  // 8 structural radial deck clamps & perimeter amber marker bollards
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const bx = Math.cos(a) * 5.05;
    const bz = Math.sin(a) * 5.05;

    const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.3, 0.92), steelMat);
    clamp.position.set(bx, 0.06, bz);
    clamp.rotation.y = -a + Math.PI / 2;
    group.add(clamp);

    const bollard = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.46, 0.18), baseMat);
    bollard.position.set(Math.cos(a) * 5.42, 0.18, Math.sin(a) * 5.42);
    group.add(bollard);

    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.14), i % 2 === 0 ? glowCyan : glowGold);
    tip.position.set(Math.cos(a) * 5.42, 0.45, Math.sin(a) * 5.42);
    group.add(tip);
  }

  // Dual rotating holographic telemetry rings
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(4.74, 0.055, 8, 56), glowCyan);
  ringA.rotation.x = Math.PI / 2;
  ringA.position.y = 0.08;
  group.add(ringA);

  const ringB = new THREE.Mesh(new THREE.TorusGeometry(5.28, 0.04, 6, 12), glowGold);
  ringB.rotation.x = Math.PI / 2;
  ringB.position.y = 0.18;
  group.add(ringB);

  // Subtle vertical holographic containment halo band around pad rim
  const scanBand = new THREE.Mesh(new THREE.CylinderGeometry(4.64, 4.64, 0.85, 48, 1, true), scanMat);
  scanBand.position.y = 0.44;
  group.add(scanBand);

  // Sweeping open-air Aerospace Gantry Arch framing the rear (+Z behind exhaust) so front-3/4 HERO is iconic!
  const archSpan = 5.65;
  const archZ = 2.85;
  for (const side of [-1, 1]) {
    const footing = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.46, 1.55), baseMat);
    footing.position.set(side * archSpan, 0.12, archZ);
    group.add(footing);

    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.54, 4.8, 0.72), bezelMat);
    pillar.position.set(side * (archSpan - 0.35), 2.52, archZ);
    pillar.rotation.z = side * 0.18;
    pillar.castShadow = true;
    group.add(pillar);

    // Side maintenance LED bar facing inward toward the craft (-Z side)
    const sideLed = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.5, 0.12), glowCyan);
    sideLed.position.set(side * (archSpan - 0.68), 2.25, archZ - 0.28);
    sideLed.rotation.z = side * 0.18;
    group.add(sideLed);
  }

  // Sweeping curved overhead arch beam (rotate BEFORE scale so arch stays 100% symmetrical!)
  const archGeo = new THREE.TorusGeometry(5.15, 0.24, 10, 32, Math.PI * 0.72);
  archGeo.rotateZ(Math.PI * 0.14);
  archGeo.scale(1.0, 0.56, 1.15);
  const arch = new THREE.Mesh(archGeo, steelMat);
  arch.position.set(0, 3.35, archZ);
  arch.castShadow = true;
  group.add(arch);

  for (const lx of [-2.4, 0, 2.4]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.08, 0.22), ledWhite);
    bar.position.set(lx, lx === 0 ? 6.14 : 5.76, archZ);
    bar.rotation.z = lx * -0.11;
    group.add(bar);
  }

  // Aft jet blast deflector louvers (+Z rim directly behind thrusters!)
  for (let i = -2; i <= 2; i++) {
    const louver = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.58, 0.14), bezelMat);
    louver.position.set(i * 1.48, 0.36, 4.88);
    louver.rotation.x = 0.52;
    group.add(louver);
    const lip = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.05, 0.16), glowGold);
    lip.position.set(i * 1.48, 0.62, 5.01);
    group.add(lip);
  }

  // Left diagnostic telemetry pylon with glowing cyan/gold bars
  const diagBase = new THREE.Mesh(new THREE.BoxGeometry(0.58, 2.35, 0.42), baseMat);
  diagBase.position.set(-4.95, 1.18, 0.65);
  diagBase.rotation.y = 0.42;
  group.add(diagBase);
  for (let r = 0; r < 3; r++) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.05), r === 1 ? glowGold : glowCyan);
    bar.position.set(0, 0.1 + r * 0.3, -0.22);
    diagBase.add(bar);
  }

  // Right articulated servicing sensor arm (head parented directly to boom = zero floating!)
  const armPost = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 2.4, 10), steelMat);
  armPost.position.set(4.86, 1.18, 0.55);
  group.add(armPost);

  const armBoom = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.14, 0.16), bezelMat);
  armBoom.position.set(4.24, 2.28, 0.42);
  armBoom.rotation.z = 0.18;
  armBoom.rotation.y = -0.24;
  group.add(armBoom);

  const armHeadBody = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.24, 0.28), steelMat);
  armHeadBody.position.set(-0.78, -0.02, 0);
  armBoom.add(armHeadBody);
  const armLens = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.2), glowCyan);
  armLens.position.set(-0.92, -0.02, 0);
  armBoom.add(armLens);

  // Soft balanced Hangar studio lights (skipped completely when hangarPad.group.visible = false!)
  const overheadKey = new THREE.PointLight('#fff4de', 9.5, 22, 1.6);
  overheadKey.position.set(-2.6, 5.8, -3.2);
  group.add(overheadKey);

  const bellyBounce = new THREE.PointLight('#38e8f5', 4.8, 12, 1.8);
  bellyBounce.position.set(0, 0.3, 0);
  group.add(bellyBounce);

  const rimKick = new THREE.PointLight('#ff9a62', 7.2, 18, 1.6);
  rimKick.position.set(3.4, 3.8, 3.6);
  group.add(rimKick);

  return {
    group,
    ringA,
    ringB,
    scanBand,
    dispose: () => {
      group.traverse((obj) => {
        if (obj instanceof THREE.Mesh) obj.geometry.dispose();
      });
      for (const m of ownedMats) m.dispose();
    },
  };
}
