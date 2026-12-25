import * as THREE from 'three';
import { GameTextures } from '../textures';
import { CONFIG, CraftId, LiveryDef, ObstacleKind, PowerUpType } from '../types';
import { applyWorldCurve } from './curveShader';

export interface SharedMaterials {
  trackDeck: THREE.MeshStandardMaterial;
  trackSide: THREE.MeshStandardMaterial;
  curbA: THREE.MeshStandardMaterial;
  curbB: THREE.MeshStandardMaterial;
  rockPrimary: THREE.MeshStandardMaterial;
  rockSecondary: THREE.MeshStandardMaterial;
  foliagePrimary: THREE.MeshStandardMaterial;
  foliageSecondary: THREE.MeshStandardMaterial;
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
  cableMat: THREE.LineBasicMaterial;
  hullTex: THREE.CanvasTexture;
  hullBump: THREE.CanvasTexture;
  dispose: () => void;
}

export function createSharedMaterials(tex: GameTextures): SharedMaterials {
  const trackDeck = new THREE.MeshStandardMaterial({
    map: tex.trackDeck,
    bumpMap: tex.trackBump,
    bumpScale: 0.08,
    roughnessMap: tex.trackRoughness,
    color: new THREE.Color('#e6c9a8'),
    roughness: 0.82,
    metalness: 0.04,
  });
  const trackSide = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#b54d34'),
    map: tex.rockStratified,
    bumpMap: tex.rockBump,
    bumpScale: 0.14,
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
    bumpMap: tex.rockBump,
    bumpScale: 0.25,
    color: new THREE.Color('#dc774b'),
    flatShading: true,
    roughness: 0.92,
  });
  const rockSecondary = new THREE.MeshStandardMaterial({
    map: tex.rockStratified,
    bumpMap: tex.rockBump,
    bumpScale: 0.22,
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
    warnEdgeLaser, scannerCone, archBeam, foamMat, lampGlow, cableMat,
  ];
  for (const m of curvedList) applyWorldCurve(m);

  const all = curvedList;

  return {
    trackDeck, trackSide, curbA, curbB, rockPrimary, rockSecondary,
    foliagePrimary, foliageSecondary, accent, hazard, jumpCue, dodgeCue,
    duckHeader, duckCurtain, barrierBody, barrierDark,
    steelTrim, solarPanel, crate, crateGlow, boostPad, rampDeck, deckTop,
    shard, shardRing, shieldOrb, magnetCore, overdriveCore, whiteTrim,
    droneCore, strobeAmber, laserBeam, laserCore, warnEdgeJump, warnEdgeDodge,
    warnEdgeLaser, scannerCone, archBeam, foamMat, lampGlow, cableMat,
    hullTex: tex.hullMetal,
    hullBump: tex.hullBump,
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
  shieldAura: THREE.Mesh;
  magnetRing: THREE.Mesh;
  overdriveRing: THREE.Mesh;
  shadowBlob: THREE.Mesh;
  setCraftAndLivery: (craftId: CraftId, livery: LiveryDef) => void;
  dispose: () => void;
}

/** Builds a customizable solar hover-glider supporting all 3 craft hulls & 4 liveries. */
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

  const hullPrimary = new THREE.MeshStandardMaterial({
    color: initialLivery.primary,
    map: mats.hullTex,
    bumpMap: mats.hullBump,
    bumpScale: 0.04,
    flatShading: true,
    roughness: 0.28,
    metalness: 0.26,
  });
  const hullSecondary = new THREE.MeshStandardMaterial({
    color: initialLivery.secondary,
    flatShading: true,
    roughness: 0.26,
    metalness: 0.34,
  });
  const hullAccent = new THREE.MeshStandardMaterial({
    color: initialLivery.accent,
    flatShading: true,
    roughness: 0.3,
    metalness: 0.22,
  });
  const canopyMat = new THREE.MeshStandardMaterial({
    color: initialLivery.canopy,
    emissive: '#0e4e6e',
    emissiveIntensity: 0.32,
    flatShading: true,
    roughness: 0.08,
    metalness: 0.85,
  });
  const thrusterMat = new THREE.MeshBasicMaterial({
    color: '#7efcff',
    transparent: true,
    opacity: 0.92,
  });
  const thrusterGoldMat = new THREE.MeshBasicMaterial({
    color: '#ffe885',
    transparent: true,
    opacity: 0.95,
  });

  // Thruster exhaust cones (repositioned per craft hull)
  const flameGeo = new THREE.ConeGeometry(0.16, 1.15, 6);
  flameGeo.rotateX(Math.PI / 2);
  const thrusterLeft = new THREE.Mesh(flameGeo, thrusterMat);
  const thrusterRight = new THREE.Mesh(flameGeo, thrusterMat);
  const coreFlameGeo = new THREE.ConeGeometry(0.24, 1.55, 6);
  coreFlameGeo.rotateX(Math.PI / 2);
  const thrusterCore = new THREE.Mesh(coreFlameGeo, thrusterGoldMat);
  body.add(thrusterLeft, thrusterRight, thrusterCore);

  // Diegetic Shield Sphere
  const shieldAura = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2.4, 1),
    new THREE.MeshBasicMaterial({
      color: '#4ef2ff',
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    }),
  );
  shieldAura.add(
    new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.44, 1),
      new THREE.MeshBasicMaterial({
        color: '#a8fcff',
        wireframe: true,
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
      }),
    ),
  );
  shieldAura.visible = false;
  root.add(shieldAura);

  // Diegetic Magnet Ring
  const magnetRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.05, 0.07, 6, 28),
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
    new THREE.TorusGeometry(1.85, 0.095, 6, 24),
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

  // Ground contact shadow
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 128;
  shadowCanvas.height = 128;
  const sctx = shadowCanvas.getContext('2d')!;
  const grad = sctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(20, 14, 18, 0.48)');
  grad.addColorStop(0.55, 'rgba(20, 14, 18, 0.22)');
  grad.addColorStop(1, 'rgba(20, 14, 18, 0)');
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, 128, 128);
  const shadowTex = new THREE.CanvasTexture(shadowCanvas);

  const shadowBlob = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 4.8),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.85,
    }),
  );
  shadowBlob.rotation.x = -Math.PI / 2;
  shadowBlob.position.y = 0.06;

  let currentCraftId: CraftId | null = null;

  const rebuildHull = (craftId: CraftId): void => {
    craftHolder.traverse((obj) => {
      if (obj instanceof THREE.Mesh) obj.geometry.dispose();
    });
    craftHolder.clear();

    if (craftId === 'valkyrie') {
      // Balanced Delta Interceptor
      const noseGeo = new THREE.ConeGeometry(0.62, 3.2, 4);
      noseGeo.rotateX(-Math.PI / 2);
      noseGeo.rotateZ(Math.PI / 4);
      noseGeo.scale(1.18, 0.56, 1);
      const nose = new THREE.Mesh(noseGeo, hullPrimary);
      nose.position.set(0, 0.04, -0.88);
      nose.castShadow = true;
      craftHolder.add(nose);

      const rear = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.44, 1.38), hullPrimary);
      rear.position.set(0, 0.06, 0.85);
      rear.castShadow = true;
      craftHolder.add(rear);

      const spine = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 2.45), hullAccent);
      spine.position.set(0, 0.25, -0.2);
      craftHolder.add(spine);

      const canopyGeo = new THREE.OctahedronGeometry(0.45, 0);
      canopyGeo.scale(0.86, 0.52, 1.85);
      const canopy = new THREE.Mesh(canopyGeo, canopyMat);
      canopy.position.set(0, 0.28, -0.24);
      canopy.castShadow = true;
      craftHolder.add(canopy);

      const wingShape = new THREE.Shape();
      wingShape.moveTo(0, 0.72);
      wingShape.lineTo(1.78, -0.45);
      wingShape.lineTo(1.64, -0.94);
      wingShape.lineTo(0.22, -0.78);
      wingShape.closePath();
      const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
        depth: 0.11,
        bevelEnabled: true,
        bevelSize: 0.03,
        bevelThickness: 0.03,
        bevelSegments: 1,
      });
      wingGeo.rotateX(-Math.PI / 2);
      const wingR = new THREE.Mesh(wingGeo, hullPrimary);
      wingR.position.set(0.32, -0.04, 0.35);
      wingR.rotation.z = -0.09;
      wingR.castShadow = true;
      craftHolder.add(wingR);

      const wingL = new THREE.Mesh(wingGeo, hullPrimary);
      wingL.scale.x = -1;
      wingL.position.set(-0.32, -0.04, 0.35);
      wingL.rotation.z = 0.09;
      wingL.castShadow = true;
      craftHolder.add(wingL);

      for (const side of [-1, 1]) {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.46, 0.88), hullAccent);
        fin.position.set(side * 1.94, 0.08, 0.92);
        fin.rotation.z = -side * 0.35;
        fin.castShadow = true;
        craftHolder.add(fin);

        const podGeo = new THREE.CylinderGeometry(0.19, 0.24, 1.18, 6);
        podGeo.rotateX(Math.PI / 2);
        const pod = new THREE.Mesh(podGeo, hullSecondary);
        pod.position.set(side * 0.76, -0.02, 1.05);
        pod.castShadow = true;
        craftHolder.add(pod);
      }

      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.58, 0.72), hullSecondary);
      tail.position.set(0, 0.46, 1.16);
      tail.rotation.x = -0.28;
      tail.castShadow = true;
      craftHolder.add(tail);

      thrusterLeft.position.set(-0.76, -0.02, 2.08);
      thrusterRight.position.set(0.76, -0.02, 2.08);
      thrusterCore.position.set(0, 0.04, 2.25);
    } else if (craftId === 'zephyr') {
      // Forward-swept needle dart racer
      const bodyGeo = new THREE.ConeGeometry(0.48, 4.1, 5);
      bodyGeo.rotateX(-Math.PI / 2);
      bodyGeo.scale(1.12, 0.52, 1);
      const hull = new THREE.Mesh(bodyGeo, hullPrimary);
      hull.position.set(0, 0.05, -0.45);
      hull.castShadow = true;
      craftHolder.add(hull);

      const canopyGeo = new THREE.OctahedronGeometry(0.38, 0);
      canopyGeo.scale(0.8, 0.54, 2.1);
      const canopy = new THREE.Mesh(canopyGeo, canopyMat);
      canopy.position.set(0, 0.28, -0.15);
      canopy.castShadow = true;
      craftHolder.add(canopy);

      // Forward-swept blade wings
      const wingShape = new THREE.Shape();
      wingShape.moveTo(0, -0.4);
      wingShape.lineTo(1.88, 0.95);
      wingShape.lineTo(1.65, 1.18);
      wingShape.lineTo(0.28, -0.88);
      wingShape.closePath();
      const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
        depth: 0.09,
        bevelEnabled: true,
        bevelSize: 0.025,
        bevelThickness: 0.025,
        bevelSegments: 1,
      });
      wingGeo.rotateX(-Math.PI / 2);

      const wr = new THREE.Mesh(wingGeo, hullSecondary);
      wr.position.set(0.25, -0.02, 0.6);
      wr.castShadow = true;
      craftHolder.add(wr);

      const wl = new THREE.Mesh(wingGeo, hullSecondary);
      wl.scale.x = -1;
      wl.position.set(-0.25, -0.02, 0.6);
      wl.castShadow = true;
      craftHolder.add(wl);

      for (const side of [-1, 1]) {
        const canard = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.07, 0.34), hullAccent);
        canard.position.set(side * 0.54, 0.04, -1.15);
        canard.rotation.y = side * 0.3;
        craftHolder.add(canard);

        const stab = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.66, 0.92), hullAccent);
        stab.position.set(side * 0.55, 0.36, 1.28);
        stab.rotation.z = -side * 0.42;
        stab.castShadow = true;
        craftHolder.add(stab);

        const nozzleGeo = new THREE.CylinderGeometry(0.16, 0.22, 0.95, 6);
        nozzleGeo.rotateX(Math.PI / 2);
        const nozzle = new THREE.Mesh(nozzleGeo, mats.steelTrim);
        nozzle.position.set(side * 0.44, 0.04, 1.45);
        craftHolder.add(nozzle);
      }

      thrusterLeft.position.set(-0.44, 0.04, 2.38);
      thrusterRight.position.set(0.44, 0.04, 2.38);
      thrusterCore.position.set(0, 0.08, 2.48);
    } else {
      // Titan Horizon — heavy twin-boom solar cruiser
      const centerPod = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.52, 2.35), hullPrimary);
      centerPod.position.set(0, 0.14, 0.1);
      centerPod.castShadow = true;
      craftHolder.add(centerPod);

      const nose = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.36, 1.05), hullAccent);
      nose.position.set(0, 0.08, -1.25);
      nose.castShadow = true;
      craftHolder.add(nose);

      const canopyGeo = new THREE.BoxGeometry(0.88, 0.36, 1.3);
      const canopy = new THREE.Mesh(canopyGeo, canopyMat);
      canopy.position.set(0, 0.46, -0.3);
      canopy.castShadow = true;
      craftHolder.add(canopy);

      // Wide solar wing bridge
      const deckWing = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.14, 1.38), hullPrimary);
      deckWing.position.set(0, 0.04, 0.28);
      deckWing.castShadow = true;
      craftHolder.add(deckWing);

      const solarStrip = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.05, 0.85), mats.solarPanel);
      solarStrip.position.set(0, 0.14, 0.32);
      craftHolder.add(solarStrip);

      // Heavy twin side booms extending forward
      for (const side of [-1, 1]) {
        const boom = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.48, 3.6), hullSecondary);
        boom.position.set(side * 1.48, 0.06, -0.1);
        boom.castShadow = true;
        craftHolder.add(boom);

        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.36, 1.15, 4), hullAccent);
        tip.rotation.x = -Math.PI / 2;
        tip.rotation.z = Math.PI / 4;
        tip.position.set(side * 1.48, 0.06, -2.28);
        craftHolder.add(tip);

        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 1.12), hullPrimary);
        fin.position.set(side * 1.48, 0.56, 1.18);
        fin.castShadow = true;
        craftHolder.add(fin);
      }

      thrusterLeft.position.set(-1.48, 0.06, 2.25);
      thrusterRight.position.set(1.48, 0.06, 2.25);
      thrusterCore.position.set(0, 0.14, 2.05);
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
    shieldAura,
    magnetRing,
    overdriveRing,
    shadowBlob,
    setCraftAndLivery,
    dispose: () => {
      shadowTex.dispose();
      root.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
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

const SHARED_GEO = {
  shardCrystal: markShared(new THREE.OctahedronGeometry(0.54, 0).scale(0.76, 1.24, 0.56)),
  shardHalo: markShared(new THREE.RingGeometry(0.62, 0.74, 12)),
  boostPad: markShared(new THREE.PlaneGeometry(3.05, 8.8)),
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
  mesaBase: markShared(new THREE.CylinderGeometry(0.72, 1.18, 1, 7)),
  mesaLedge: markShared(new THREE.CylinderGeometry(0.86, 0.75, 1, 7)),
  mesaTuft: markShared(new THREE.ConeGeometry(0.32, 1, 6)),
  treeTrunk: markShared(new THREE.CylinderGeometry(0.28, 0.46, 3.6, 5)),
  treeFoliage1: markShared(new THREE.ConeGeometry(1.85, 4.2, 6)),
  treeFoliage2: markShared(new THREE.ConeGeometry(1.3, 3.2, 6)),
  pier: markShared(new THREE.CylinderGeometry(1.1, 1.5, 28, 6)),
  foam: markShared(new THREE.RingGeometry(1.6, 2.85, 12)),
  mast: markShared(new THREE.BoxGeometry(0.28, 4.2, 0.28)),
  arm: markShared(new THREE.BoxGeometry(0.95, 0.14, 0.2)),
  lamp: markShared(new THREE.BoxGeometry(0.46, 0.16, 0.28)),
  beacon: markShared(new THREE.OctahedronGeometry(0.24, 0)),
  outcrop: markShared(new THREE.CylinderGeometry(3.8, 5.2, 24, 6)),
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

// --- Environmental storytelling props ---

export function buildMesaSpire(scale: number, mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const h = 18 + Math.random() * 26;
  const r = 6 + Math.random() * 7;

  // Shared geometries & no distant castShadow cuts GPU shadow pass cost dramatically
  const base = new THREE.Mesh(SHARED_GEO.mesaBase, mats.rockPrimary);
  base.scale.set(r, h, r);
  base.position.y = h * 0.5 - 24;
  base.rotation.y = Math.random() * Math.PI;
  g.add(base);

  const ledge = new THREE.Mesh(SHARED_GEO.mesaLedge, mats.rockSecondary);
  ledge.scale.set(r, 3.8, r);
  ledge.position.y = h - 22.4;
  ledge.rotation.y = base.rotation.y + 0.25;
  g.add(ledge);

  if (Math.random() > 0.35) {
    const tuft = new THREE.Mesh(SHARED_GEO.mesaTuft, mats.foliagePrimary);
    tuft.scale.set(r, 6.2, r);
    tuft.position.set((Math.random() - 0.5) * r * 0.36, h - 17.6, (Math.random() - 0.5) * r * 0.36);
    g.add(tuft);
  }

  g.scale.setScalar(scale);
  return g;
}

export function buildRockArch(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const span = 22;
  const height = 22;

  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 5.2, height + 22, 6), mats.rockPrimary);
    leg.position.set(side * (span * 0.5), (height - 26) * 0.5, 0);
    leg.rotation.z = side * 0.14;
    g.add(leg);

    const shoulder = new THREE.Mesh(new THREE.DodecahedronGeometry(3.8, 0), mats.rockPrimary);
    shoulder.position.set(side * (span * 0.42), height - 3.6, 0);
    shoulder.scale.set(1.25, 0.78, 0.85);
    g.add(shoulder);
  }

  const bridge = new THREE.Mesh(new THREE.BoxGeometry(span + 1.5, 3.8, 5.4), mats.rockSecondary);
  bridge.position.y = height - 1.6;
  g.add(bridge);

  const ridge = new THREE.Mesh(new THREE.BoxGeometry(span * 0.62, 2.1, 4.4), mats.rockPrimary);
  ridge.position.set(-1.2, height + 1.2, 0);
  ridge.rotation.z = 0.04;
  g.add(ridge);

  const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(2.9, 0), mats.rockPrimary);
  crown.position.set(3.2, height + 1.6, 0);
  crown.scale.set(1.4, 0.72, 0.85);
  g.add(crown);

  return g;
}

export function buildRoadsideTree(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(SHARED_GEO.treeTrunk, mats.rockSecondary);
  trunk.position.y = 1.8;
  g.add(trunk);

  const foliage1 = new THREE.Mesh(SHARED_GEO.treeFoliage1, mats.foliagePrimary);
  foliage1.position.y = 4.5;
  g.add(foliage1);

  const foliage2 = new THREE.Mesh(SHARED_GEO.treeFoliage2, mats.foliageSecondary);
  foliage2.position.y = 6.7;
  g.add(foliage2);

  return g;
}

/** Realistic animated 3-blade wind turbine perched on a canyon outcrop. */
export function buildWindTurbine(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.72, 22, 7), mats.whiteTrim);
  tower.position.y = 11;
  g.add(tower);

  const nacelle = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 2.2), mats.steelTrim);
  nacelle.position.set(0, 22, 0.35);
  g.add(nacelle);

  const rotor = new THREE.Group();
  rotor.position.set(0, 22, 1.55);
  const hub = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.0, 6), mats.accent);
  hub.rotation.x = Math.PI / 2;
  rotor.add(hub);

  for (let i = 0; i < 3; i++) {
    const bladeWrap = new THREE.Group();
    bladeWrap.rotation.z = (i * Math.PI * 2) / 3;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.55, 8.2, 0.14), mats.whiteTrim);
    blade.position.y = 4.2;
    bladeWrap.add(blade);
    rotor.add(bladeWrap);
  }
  g.add(rotor);
  g.userData.rotor = rotor;
  return g;
}

/** Tilted roadside photovoltaic solar-panel array catching bright daylight reflections. */
export function buildSolarArray(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  for (let i = 0; i < 2; i++) {
    const px = (i - 0.5) * 3.1;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 3.2, 6), mats.steelTrim);
    post.position.set(px, 1.2, 0);
    g.add(post);

    const panel = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.14, 2.1), mats.solarPanel);
    panel.position.set(px, 2.8, 0);
    panel.rotation.x = 0.42;
    g.add(panel);
  }
  return g;
}

export function buildTrackSegmentMesh(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const len = CONFIG.CHUNK_LENGTH;
  const w = CONFIG.TRACK_WIDTH;

  const deck = new THREE.Mesh(new THREE.PlaneGeometry(w, len), mats.trackDeck);
  deck.rotation.x = -Math.PI / 2;
  deck.receiveShadow = true;
  g.add(deck);

  const slab = new THREE.Mesh(new THREE.BoxGeometry(w + 1.0, 2.3, len + 0.08), mats.trackSide);
  slab.position.y = -1.16;
  slab.receiveShadow = true;
  g.add(slab);

  const curbSegs = 6;
  const curbLen = len / curbSegs;
  for (let i = 0; i < curbSegs; i++) {
    const mat = i % 2 === 0 ? mats.curbA : mats.curbB;
    const z = -len * 0.5 + curbLen * (i + 0.5);
    for (const side of [-1, 1]) {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.44, curbLen - 0.05), mat);
      curb.position.set(side * (w * 0.5 + 0.16), 0.18, z);
      curb.receiveShadow = true;
      g.add(curb);
    }
  }

  for (const pz of [-len * 0.25, len * 0.25]) {
    for (const side of [-1, 1]) {
      const pier = new THREE.Mesh(SHARED_GEO.pier, mats.rockSecondary);
      pier.position.set(side * (w * 0.36), -15, pz);
      g.add(pier);

      const foam = new THREE.Mesh(SHARED_GEO.foam, mats.foamMat);
      foam.rotation.x = -Math.PI / 2;
      foam.position.set(side * (w * 0.36), -23.1, pz);
      g.add(foam);
    }
  }

  const cablePts: THREE.Vector3[] = [];
  for (const side of [-1, 1]) {
    const postX = side * (w * 0.5 + 0.46);
    for (const pz of [-len * 0.5, len * 0.5]) {
      const mast = new THREE.Mesh(SHARED_GEO.mast, mats.steelTrim);
      mast.position.set(postX, 2.1, pz);
      g.add(mast);

      const arm = new THREE.Mesh(SHARED_GEO.arm, mats.steelTrim);
      arm.position.set(postX - side * 0.42, 4.18, pz);
      g.add(arm);

      const lamp = new THREE.Mesh(SHARED_GEO.lamp, mats.lampGlow);
      lamp.position.set(postX - side * 0.78, 4.08, pz);
      g.add(lamp);

      const beacon = new THREE.Mesh(SHARED_GEO.beacon, mats.accent);
      beacon.position.set(postX, 4.42, pz);
      g.add(beacon);
    }

    // Draped catenary wire connecting mast tops
    cablePts.length = 0;
    const segs = 12;
    for (let s = 0; s <= segs; s++) {
      const t = s / segs;
      const z = -len * 0.5 + t * len;
      const sag = Math.sin(t * Math.PI) * 1.45;
      cablePts.push(new THREE.Vector3(postX, 4.15 - sag, z));
    }
    const cableGeo = new THREE.BufferGeometry().setFromPoints(cablePts);
    const cable = new THREE.Line(cableGeo, mats.cableMat);
    g.add(cable);
  }

  return g;
}

/** Ancient multi-arch stone aqueduct span flanking distant canyon valleys. */
export function buildAqueduct(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const pillars = 4;
  const gap = 11;
  for (let i = 0; i < pillars; i++) {
    const z = (i - (pillars - 1) * 0.5) * gap;
    const p = new THREE.Mesh(new THREE.BoxGeometry(2.8, 36, 3.2), mats.rockSecondary);
    p.position.set(0, -6, z);
    p.castShadow = true;
    g.add(p);
  }
  const top = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.2, pillars * gap + 4), mats.rockPrimary);
  top.position.set(0, 11.2, 0);
  top.castShadow = true;
  g.add(top);
  return g;
}

/** Circular sunlit Hangar turntable landing pad with holographic rings (no curve shader). */
export function buildHangarPad(): { group: THREE.Group; ringA: THREE.Mesh; ringB: THREE.Mesh; dispose: () => void } {
  const group = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({
    color: '#202b3d',
    flatShading: true,
    roughness: 0.42,
    metalness: 0.45,
  });
  const topMat = new THREE.MeshStandardMaterial({
    color: '#2b3952',
    flatShading: true,
    roughness: 0.36,
    metalness: 0.35,
  });
  const glowCyan = new THREE.MeshBasicMaterial({
    color: '#3cf2ff',
    transparent: true,
    opacity: 0.85,
  });
  const glowGold = new THREE.MeshBasicMaterial({
    color: '#ffbe3b',
    transparent: true,
    opacity: 0.72,
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(4.1, 4.6, 0.5, 16), baseMat);
  base.position.y = -0.35;
  base.receiveShadow = true;
  group.add(base);

  const deck = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.7, 0.14, 16), topMat);
  deck.position.y = -0.04;
  deck.receiveShadow = true;
  group.add(deck);

  const ringA = new THREE.Mesh(new THREE.TorusGeometry(3.88, 0.07, 6, 40), glowCyan);
  ringA.rotation.x = Math.PI / 2;
  ringA.position.y = 0.05;
  group.add(ringA);

  const ringB = new THREE.Mesh(new THREE.TorusGeometry(4.45, 0.045, 6, 8), glowGold);
  ringB.rotation.x = Math.PI / 2;
  ringB.position.y = 0.18;
  group.add(ringB);

  return {
    group,
    ringA,
    ringB,
    dispose: () => {
      group.traverse((obj) => {
        if (obj instanceof THREE.Mesh) obj.geometry.dispose();
      });
      baseMat.dispose();
      topMat.dispose();
      glowCyan.dispose();
      glowGold.dispose();
    },
  };
}
