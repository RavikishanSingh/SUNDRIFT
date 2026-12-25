import * as THREE from 'three';
import { GameTextures } from '../textures';
import { applyFoliageWind, applyWorldCurve } from './curveShader';

export interface CityMaterials {
  nyGlass: THREE.MeshStandardMaterial;
  nyStone: THREE.MeshStandardMaterial;
  nyDark: THREE.MeshStandardMaterial;
  nyChrome: THREE.MeshStandardMaterial;
  nyBeacon: THREE.MeshBasicMaterial;
  libertyCopper: THREE.MeshStandardMaterial;
  torchGlow: THREE.MeshBasicMaterial;
  parkGrass: THREE.MeshStandardMaterial;
  mapleGreen: THREE.MeshStandardMaterial;
  mapleAmber: THREE.MeshStandardMaterial;
  mapleCrimson: THREE.MeshStandardMaterial;
  mapleGreenCard: THREE.MeshStandardMaterial;
  mapleAmberCard: THREE.MeshStandardMaterial;
  mapleCrimsonCard: THREE.MeshStandardMaterial;
  londonStone: THREE.MeshStandardMaterial;
  londonSlate: THREE.MeshStandardMaterial;
  londonBrick: THREE.MeshStandardMaterial;
  londonFacade: THREE.MeshStandardMaterial;
  clockMat: THREE.MeshBasicMaterial;
  shardGlass: THREE.MeshStandardMaterial;
  eyeSteel: THREE.MeshStandardMaterial;
  eyePod: THREE.MeshBasicMaterial;
  redBox: THREE.MeshStandardMaterial;
  planeLeaf: THREE.MeshStandardMaterial;
  planeLeafCard: THREE.MeshStandardMaterial;
  marbleWhite: THREE.MeshStandardMaterial;
  sandstoneWarm: THREE.MeshStandardMaterial;
  sandstoneRed: THREE.MeshStandardMaterial;
  sandstonePink: THREE.MeshStandardMaterial;
  goldFinial: THREE.MeshStandardMaterial;
  marigoldGlow: THREE.MeshBasicMaterial;
  archDark: THREE.MeshBasicMaterial;
  palmTrunk: THREE.MeshStandardMaterial;
  palmLeaf: THREE.MeshStandardMaterial;
  cypressDark: THREE.MeshStandardMaterial;
  cypressCard: THREE.MeshStandardMaterial;
  gulmoharRed: THREE.MeshStandardMaterial;
  gulmoharCard: THREE.MeshStandardMaterial;
  barkDark: THREE.MeshStandardMaterial;
  lampWarm: THREE.MeshBasicMaterial;
  cableMat: THREE.LineBasicMaterial;
  sakuraPink: THREE.MeshStandardMaterial;
  sakuraCard: THREE.MeshStandardMaterial;
  tokyoCyan: THREE.MeshBasicMaterial;
  tokyoPink: THREE.MeshBasicMaterial;
  dubaiGold: THREE.MeshStandardMaterial;
  burjSilver: THREE.MeshStandardMaterial;
  eiffelBronze: THREE.MeshStandardMaterial;
  parisStone: THREE.MeshStandardMaterial;
  parisFacade: THREE.MeshStandardMaterial;
  indiaFacade: THREE.MeshStandardMaterial;
  fujiRock: THREE.MeshStandardMaterial;
  fujiSnow: THREE.MeshStandardMaterial;
  bambooGreen: THREE.MeshStandardMaterial;
  lavenderPurple: THREE.MeshStandardMaterial;
  foamMat: THREE.MeshBasicMaterial;
  dispose: () => void;
}

export function createCityMaterials(tex: GameTextures): CityMaterials {
  const nyGlass = new THREE.MeshStandardMaterial({
    map: tex.cityWindows,
    normalMap: tex.cityWindowsNormal,
    normalScale: new THREE.Vector2(0.7, 0.7),
    emissive: new THREE.Color('#ffd380'),
    emissiveMap: tex.cityWindows,
    emissiveIntensity: 0.44,
    roughness: 0.16,
    metalness: 0.8,
    envMapIntensity: 1.48,
  });
  const nyStone = new THREE.MeshStandardMaterial({
    color: '#5a6880',
    map: tex.masonryStone,
    normalMap: tex.masonryNormal,
    normalScale: new THREE.Vector2(0.6, 0.6),
    roughness: 0.68,
    metalness: 0.18,
  });
  const nyDark = new THREE.MeshStandardMaterial({ color: '#1f293d', roughness: 0.5, metalness: 0.54 });
  const nyChrome = new THREE.MeshStandardMaterial({ color: '#d8e3f0', roughness: 0.18, metalness: 0.92, envMapIntensity: 1.6 });
  const nyBeacon = new THREE.MeshBasicMaterial({ color: '#ff3b5c' });
  const libertyCopper = new THREE.MeshStandardMaterial({ color: '#58b0a1', roughness: 0.54, metalness: 0.36 });
  const torchGlow = new THREE.MeshBasicMaterial({ color: '#ffd966' });
  const parkGrass = new THREE.MeshStandardMaterial({ color: '#397d4d', roughness: 0.9 });
  const mapleGreen = new THREE.MeshStandardMaterial({ color: '#2d7a47', flatShading: true, roughness: 0.85 });
  const mapleAmber = new THREE.MeshStandardMaterial({ color: '#e68c2e', flatShading: true, roughness: 0.82 });
  const mapleCrimson = new THREE.MeshStandardMaterial({ color: '#c44536', flatShading: true, roughness: 0.84 });
  const mapleGreenCard = new THREE.MeshStandardMaterial({ color: '#3ea35f', map: tex.foliageCard, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.72 });
  const mapleAmberCard = new THREE.MeshStandardMaterial({ color: '#f29f3a', map: tex.foliageCard, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.7 });
  const mapleCrimsonCard = new THREE.MeshStandardMaterial({ color: '#e05344', map: tex.foliageCard, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.72 });

  const londonStone = new THREE.MeshStandardMaterial({
    color: '#d4c2a3',
    map: tex.masonryStone,
    normalMap: tex.masonryNormal,
    normalScale: new THREE.Vector2(0.65, 0.65),
    roughness: 0.72,
    metalness: 0.08,
  });
  const londonSlate = new THREE.MeshStandardMaterial({ color: '#2b405c', roughness: 0.46, metalness: 0.4 });
  const londonBrick = new THREE.MeshStandardMaterial({
    color: '#9e594f',
    map: tex.masonryStone,
    normalMap: tex.masonryNormal,
    normalScale: new THREE.Vector2(0.7, 0.7),
    roughness: 0.82,
    metalness: 0.06,
  });
  const londonFacade = new THREE.MeshStandardMaterial({
    color: '#a8655a',
    map: tex.heritageFacade,
    normalMap: tex.heritageNormal,
    normalScale: new THREE.Vector2(0.78, 0.78),
    roughness: 0.68,
    metalness: 0.12,
  });
  const clockMat = new THREE.MeshBasicMaterial({ map: tex.clockFace });
  const shardGlass = new THREE.MeshStandardMaterial({
    color: '#8cc4e8',
    emissive: '#1e3a5f',
    emissiveIntensity: 0.28,
    roughness: 0.11,
    metalness: 0.92,
    envMapIntensity: 1.65,
  });
  const eyeSteel = new THREE.MeshStandardMaterial({ color: '#eef4fa', roughness: 0.3, metalness: 0.68 });
  const eyePod = new THREE.MeshBasicMaterial({ color: '#7dd3fc' });
  const redBox = new THREE.MeshStandardMaterial({ color: '#cf2a2a', roughness: 0.38, metalness: 0.2 });
  const planeLeaf = new THREE.MeshStandardMaterial({ color: '#367d4f', flatShading: true, roughness: 0.85 });
  const planeLeafCard = new THREE.MeshStandardMaterial({ color: '#4ca66c', map: tex.foliageCard, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.74 });

  const marbleWhite = new THREE.MeshStandardMaterial({
    color: '#fffdf8',
    normalMap: tex.masonryNormal,
    normalScale: new THREE.Vector2(0.14, 0.14),
    roughness: 0.3,
    metalness: 0.08,
  });
  const sandstoneWarm = new THREE.MeshStandardMaterial({
    color: '#e09a6e',
    map: tex.masonryStone,
    normalMap: tex.masonryNormal,
    normalScale: new THREE.Vector2(0.72, 0.72),
    roughness: 0.76,
    metalness: 0.06,
  });
  const sandstoneRed = new THREE.MeshStandardMaterial({
    color: '#ba5646',
    map: tex.masonryStone,
    normalMap: tex.masonryNormal,
    normalScale: new THREE.Vector2(0.78, 0.78),
    roughness: 0.78,
    metalness: 0.06,
  });
  const sandstonePink = new THREE.MeshStandardMaterial({
    color: '#eb8d80',
    map: tex.masonryStone,
    normalMap: tex.masonryNormal,
    normalScale: new THREE.Vector2(0.72, 0.72),
    roughness: 0.76,
    metalness: 0.05,
  });
  const indiaFacade = new THREE.MeshStandardMaterial({
    color: '#cf6b58',
    map: tex.heritageFacade,
    normalMap: tex.heritageNormal,
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughness: 0.72,
    metalness: 0.08,
  });
  const goldFinial = new THREE.MeshStandardMaterial({ color: '#f5b942', roughness: 0.24, metalness: 0.88 });
  const marigoldGlow = new THREE.MeshBasicMaterial({ color: '#ffb32e' });
  const archDark = new THREE.MeshBasicMaterial({ color: '#3b2421' });
  const palmTrunk = new THREE.MeshStandardMaterial({
    color: '#825f45',
    map: tex.barkTex,
    normalMap: tex.barkNormal,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughness: 0.9,
  });
  const palmLeaf = new THREE.MeshStandardMaterial({
    color: '#46a868',
    map: tex.palmFrond,
    alphaTest: 0.4,
    roughness: 0.7,
    side: THREE.DoubleSide,
  });
  const cypressDark = new THREE.MeshStandardMaterial({ color: '#1f5e3e', flatShading: true, roughness: 0.88 });
  const cypressCard = new THREE.MeshStandardMaterial({
    color: '#2c7d51',
    map: tex.foliageCard,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    roughness: 0.74,
  });
  const gulmoharRed = new THREE.MeshStandardMaterial({ color: '#e65539', flatShading: true, roughness: 0.82 });
  const gulmoharCard = new THREE.MeshStandardMaterial({ color: '#f76445', map: tex.foliageCard, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.7 });
  const barkDark = new THREE.MeshStandardMaterial({
    color: '#634634',
    map: tex.barkTex,
    normalMap: tex.barkNormal,
    normalScale: new THREE.Vector2(0.9, 0.9),
    roughness: 0.92,
  });
  const lampWarm = new THREE.MeshBasicMaterial({ color: '#ffe299' });
  const cableMat = new THREE.LineBasicMaterial({ color: '#cbd5e1', transparent: true, opacity: 0.78 });
  const sakuraPink = new THREE.MeshStandardMaterial({ color: '#ff9ec4', flatShading: true, roughness: 0.8 });
  const sakuraCard = new THREE.MeshStandardMaterial({ color: '#ffb8d4', map: tex.foliageCard, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.68 });
  const tokyoCyan = new THREE.MeshBasicMaterial({ color: '#38e8f5' });
  const tokyoPink = new THREE.MeshBasicMaterial({ color: '#ff4d94' });
  const dubaiGold = new THREE.MeshStandardMaterial({ color: '#f5b942', roughness: 0.18, metalness: 0.92, envMapIntensity: 1.6 });
  const burjSilver = new THREE.MeshStandardMaterial({
    color: '#d4e8f7',
    emissive: '#1e3a5f',
    emissiveIntensity: 0.18,
    roughness: 0.14,
    metalness: 0.92,
    envMapIntensity: 1.65,
  });
  const eiffelBronze = new THREE.MeshStandardMaterial({ color: '#6e5847', roughness: 0.56, metalness: 0.62 });
  const parisStone = new THREE.MeshStandardMaterial({
    color: '#ede3d2',
    map: tex.masonryStone,
    normalMap: tex.masonryNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughness: 0.74,
    metalness: 0.06,
  });
  const parisFacade = new THREE.MeshStandardMaterial({
    color: '#f0e7d8',
    map: tex.heritageFacade,
    normalMap: tex.heritageNormal,
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughness: 0.68,
    metalness: 0.08,
  });
  const fujiRock = new THREE.MeshStandardMaterial({ color: '#465178', roughness: 0.9, metalness: 0.04 });
  const fujiSnow = new THREE.MeshStandardMaterial({ color: '#fff0f5', roughness: 0.55, metalness: 0.04 });
  const bambooGreen = new THREE.MeshStandardMaterial({ color: '#3b8c4e', roughness: 0.52, metalness: 0.05 });
  const lavenderPurple = new THREE.MeshStandardMaterial({ color: '#8a62c9', roughness: 0.86, metalness: 0.02 });
  const foamMat = new THREE.MeshBasicMaterial({
    color: '#eefcff',
    transparent: true,
    opacity: 0.38,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const all = [
    nyGlass, nyStone, nyDark, nyChrome, nyBeacon, libertyCopper, torchGlow,
    parkGrass, mapleGreen, mapleAmber, mapleCrimson,
    londonStone, londonSlate, londonBrick, londonFacade, clockMat, shardGlass, eyeSteel, eyePod, redBox, planeLeaf,
    marbleWhite, sandstoneWarm, sandstoneRed, sandstonePink, indiaFacade, goldFinial, marigoldGlow, archDark,
    palmTrunk, cypressDark, gulmoharRed, barkDark, lampWarm, cableMat,
    sakuraPink, tokyoCyan, tokyoPink, dubaiGold, burjSilver, eiffelBronze, parisStone, parisFacade,
    fujiRock, fujiSnow, bambooGreen, lavenderPurple, foamMat,
  ];
  for (const m of all) applyWorldCurve(m);
  const windCards = [
    mapleGreenCard, mapleAmberCard, mapleCrimsonCard, planeLeafCard,
    gulmoharCard, sakuraCard, cypressCard, palmLeaf,
  ];
  for (const m of windCards) applyFoliageWind(m);
  const allWithCards = [...all, ...windCards];

  return {
    nyGlass, nyStone, nyDark, nyChrome, nyBeacon, libertyCopper, torchGlow,
    parkGrass, mapleGreen, mapleAmber, mapleCrimson, mapleGreenCard, mapleAmberCard, mapleCrimsonCard,
    londonStone, londonSlate, londonBrick, londonFacade, clockMat, shardGlass, eyeSteel, eyePod, redBox, planeLeaf, planeLeafCard,
    marbleWhite, sandstoneWarm, sandstoneRed, sandstonePink, indiaFacade, goldFinial, marigoldGlow, archDark,
    palmTrunk, palmLeaf, cypressDark, cypressCard, gulmoharRed, gulmoharCard, barkDark, lampWarm, cableMat,
    sakuraPink, sakuraCard, tokyoCyan, tokyoPink, dubaiGold, burjSilver, eiffelBronze, parisStone, parisFacade,
    fujiRock, fujiSnow, bambooGreen, lavenderPurple, foamMat,
    dispose: () => allWithCards.forEach((m) => m.dispose()),
  };
}

function share<T extends THREE.BufferGeometry>(g: T): T {
  g.userData.shared = true;
  return g;
}

function displaceLeaf<T extends THREE.BufferGeometry>(geo: T, amp: number): T {
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n = 1 + Math.sin(x * 3.7 + y * 2.9) * Math.cos(z * 3.1) * amp;
    pos.setXYZ(i, x * n, y * n, z * n);
  }
  geo.computeVertexNormals();
  return share(geo);
}

// Graceful arched drooping palm frond ribbon with exact (0..1) UVs for serrated alpha leaflets!
function makePalmFrondGeo(): THREE.BufferGeometry {
  const segs = 10;
  const hw = 0.96;
  const length = 4.95;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const z = t * length * 0.88;
    const y = Math.sin(t * 1.4) * 1.15 - t * t * 2.45;
    positions.push(-hw, y, z, hw, y, z);
    uvs.push(0, t, 1, t);
    if (i < segs) {
      const b = i * 2;
      indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return share(geo);
}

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
  return share(geo);
}

const CITY_GEO = {
  box: share(new THREE.BoxGeometry(1, 1, 1)),
  cyl: share(new THREE.CylinderGeometry(1, 1, 1, 10)),
  cone: share(new THREE.ConeGeometry(1, 1, 8)),
  sphere: share(new THREE.SphereGeometry(1, 10, 8)),
  clockPlane: share(new THREE.PlaneGeometry(3.4, 3.4)),
  trunk: share(new THREE.CylinderGeometry(0.15, 0.36, 4.2, 7)),
  branch: share(new THREE.CylinderGeometry(0.08, 0.16, 2.2, 6)),
  rootFlare: share(new THREE.ConeGeometry(0.58, 1.15, 6)),
  leafBlob: displaceLeaf(new THREE.IcosahedronGeometry(1.05, 1), 0.17),
  leafCardCluster: makeBotanicalCardCluster(2.65, 2.35),
  cypressGeo: displaceLeaf(new THREE.ConeGeometry(0.75, 6.2, 7).scale(1, 1, 1), 0.08),
  palmSeg: share(new THREE.CylinderGeometry(0.24, 0.32, 2.45, 7)),
  palmFrondArc: makePalmFrondGeo(),
  onionDome: share(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.76, 0.0),
        new THREE.Vector2(1.0, 0.42),
        new THREE.Vector2(0.95, 0.9),
        new THREE.Vector2(0.55, 1.38),
        new THREE.Vector2(0.14, 1.72),
        new THREE.Vector2(0.0, 1.85),
      ],
      16,
    ),
  ),
  gherkin: share(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(5.2, 0),
        new THREE.Vector2(6.8, 12),
        new THREE.Vector2(7.6, 26),
        new THREE.Vector2(7.1, 40),
        new THREE.Vector2(5.2, 52),
        new THREE.Vector2(2.6, 59),
        new THREE.Vector2(0.0, 62),
      ],
      18,
    ),
  ),
  minaret: share(new THREE.CylinderGeometry(0.45, 0.78, 1, 10)),
  foamRing: share(new THREE.RingGeometry(1.1, 1.5, 16)),
};

// === NATURAL BOTANICAL CITY TREES ===

/** Branched Central Park Oak / Maple tree (emerald, amber, or crimson autumn hues). */
export function buildParkMapleTree(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const palette = [mats.mapleGreenCard, mats.mapleAmberCard, mats.mapleCrimsonCard];
  const primary = palette[Math.floor(Math.random() * palette.length)];
  const secondary = primary === mats.mapleAmberCard ? mats.mapleCrimsonCard : mats.mapleGreenCard;

  const root = new THREE.Mesh(CITY_GEO.rootFlare, mats.barkDark);
  root.position.y = 0.4;
  g.add(root);

  const trunk = new THREE.Mesh(CITY_GEO.trunk, mats.barkDark);
  trunk.position.y = 1.95;
  trunk.rotation.z = (Math.random() - 0.5) * 0.14;
  g.add(trunk);

  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3 + Math.random() * 0.4;
    const br = new THREE.Mesh(CITY_GEO.branch, mats.barkDark);
    br.position.set(Math.cos(a) * 0.52, 3.65, Math.sin(a) * 0.52);
    br.rotation.z = -Math.cos(a) * 0.54;
    br.rotation.x = Math.sin(a) * 0.54;
    g.add(br);

    const lobe = new THREE.Mesh(CITY_GEO.leafCardCluster, i === 2 ? secondary : primary);
    lobe.position.set(Math.cos(a) * 1.12, 4.75 + (i % 2) * 0.35, Math.sin(a) * 1.12);
    lobe.rotation.y = Math.random() * Math.PI;
    lobe.scale.setScalar(1.02 + Math.random() * 0.34);
    g.add(lobe);
  }
  const top = new THREE.Mesh(CITY_GEO.leafCardCluster, primary);
  top.position.set(0, 5.55, 0);
  top.scale.set(1.42, 1.12, 1.32);
  g.add(top);
  return g;
}

/** Lush broad-canopy London Plane Tree lining Thames embankment gardens. */
export function buildLondonPlaneTree(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const root = new THREE.Mesh(CITY_GEO.rootFlare, mats.barkDark);
  root.position.y = 0.38;
  g.add(root);

  const trunk = new THREE.Mesh(CITY_GEO.trunk, mats.barkDark);
  trunk.position.y = 2.05;
  g.add(trunk);

  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + 0.35;
    const lobe = new THREE.Mesh(CITY_GEO.leafCardCluster, i % 2 === 0 ? mats.planeLeafCard : mats.mapleGreenCard);
    lobe.position.set(Math.cos(a) * 0.95, 4.85 + (i % 2) * 0.3, Math.sin(a) * 0.95);
    lobe.rotation.y = a;
    lobe.scale.setScalar(1.1 + Math.random() * 0.25);
    g.add(lobe);
  }
  const top = new THREE.Mesh(CITY_GEO.leafCardCluster, mats.planeLeafCard);
  top.position.set(0, 5.75, 0);
  top.scale.set(1.32, 1.05, 1.32);
  g.add(top);
  return g;
}

/** Curved segmented coconut/date palm with coconuts & 9 arching drooping ribbon fronds. */
export function buildPalmTree(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const lean = (Math.random() - 0.5) * 0.24;
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < 4; i++) {
    const seg = new THREE.Mesh(CITY_GEO.palmSeg, mats.palmTrunk);
    const tilt = lean * (i * 0.65 + 0.6);
    const sc = 1 - i * 0.1;
    seg.scale.set(sc, 1, sc);
    seg.rotation.z = tilt;
    seg.position.set(cx - Math.sin(tilt) * 1.1, cy + Math.cos(tilt) * 1.1, 0);
    g.add(seg);
    cx -= Math.sin(tilt) * 2.15;
    cy += Math.cos(tilt) * 2.15;
  }

  const crown = new THREE.Group();
  crown.position.set(cx, cy + 0.1, 0);

  // Small coconut cluster nested beneath fronds
  for (let c = 0; c < 3; c++) {
    const ca = (c * Math.PI * 2) / 3;
    const nut = new THREE.Mesh(CITY_GEO.sphere, mats.barkDark);
    nut.scale.setScalar(0.24);
    nut.position.set(Math.cos(ca) * 0.34, -0.22, Math.sin(ca) * 0.34);
    crown.add(nut);
  }

  // 9 gracefully drooping arched palm fronds in two overlapping whorls
  for (let i = 0; i < 9; i++) {
    const a = (i * Math.PI * 2) / 9 + Math.random() * 0.12;
    const frond = new THREE.Mesh(CITY_GEO.palmFrondArc, mats.palmLeaf);
    frond.rotation.y = a;
    frond.rotation.x = i % 2 === 0 ? -0.22 : 0.08;
    const fs = 0.88 + (i % 3) * 0.14;
    frond.scale.set(fs, fs, fs);
    crown.add(frond);
  }
  g.add(crown);
  return g;
}

/** Slender Mughal Charbagh garden cypress built from stacked tapering botanical leaf-card tufts. */
export function buildCypressTree(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const stem = new THREE.Mesh(CITY_GEO.cyl, mats.barkDark);
  stem.scale.set(0.16, 1.6, 0.16);
  stem.position.y = 0.72;
  g.add(stem);

  const tiers: [number, number, number][] = [
    [1.8, 0.62, 1.15],
    [3.15, 0.56, 1.25],
    [4.55, 0.44, 1.18],
    [5.75, 0.3, 0.96],
  ];
  for (let i = 0; i < tiers.length; i++) {
    const [y, sx, sy] = tiers[i];
    const tuft = new THREE.Mesh(CITY_GEO.leafCardCluster, mats.cypressCard);
    tuft.position.y = y;
    tuft.rotation.y = i * 0.75;
    tuft.scale.set(sx, sy, sx);
    g.add(tuft);
  }
  return g;
}

/** Flowering Indian Gulmohar flame tree bursting with coral-vermilion blossoms. */
export function buildGulmoharTree(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const root = new THREE.Mesh(CITY_GEO.rootFlare, mats.barkDark);
  root.position.y = 0.38;
  g.add(root);

  const trunk = new THREE.Mesh(CITY_GEO.trunk, mats.barkDark);
  trunk.position.y = 1.9;
  trunk.rotation.z = (Math.random() - 0.5) * 0.18;
  g.add(trunk);

  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3;
    const br = new THREE.Mesh(CITY_GEO.branch, mats.barkDark);
    br.position.set(Math.cos(a) * 0.6, 3.6, Math.sin(a) * 0.6);
    br.rotation.z = -Math.cos(a) * 0.62;
    br.rotation.x = Math.sin(a) * 0.62;
    g.add(br);

    const bloom = new THREE.Mesh(CITY_GEO.leafCardCluster, i === 1 ? mats.mapleGreenCard : mats.gulmoharCard);
    bloom.position.set(Math.cos(a) * 1.15, 4.65, Math.sin(a) * 1.15);
    bloom.rotation.y = a;
    bloom.scale.set(1.32, 0.78, 1.24);
    g.add(bloom);
  }
  const crown = new THREE.Mesh(CITY_GEO.leafCardCluster, mats.gulmoharCard);
  crown.position.set(0, 5.25, 0);
  crown.scale.set(1.52, 0.82, 1.4);
  g.add(crown);
  return g;
}

// === NEW YORK LANDMARKS ===

export function buildSkyscraper(h: number, w: number, mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  // Grounded stone podium base
  const podium = new THREE.Mesh(CITY_GEO.box, mats.nyStone);
  podium.scale.set(w * 1.12, 18, w * 1.05);
  podium.position.y = -15;
  g.add(podium);

  const body = new THREE.Mesh(CITY_GEO.box, mats.nyGlass);
  body.scale.set(w, h + 18, w * 0.92);
  body.position.y = h * 0.5 - 9;
  g.add(body);

  // Corner vertical pilasters giving architectural silhouette relief
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const pil = new THREE.Mesh(CITY_GEO.box, mats.nyStone);
      pil.scale.set(0.65, h + 16, 0.65);
      pil.position.set(sx * w * 0.49, h * 0.5 - 8, sz * w * 0.45);
      g.add(pil);
    }
  }

  // Stepped Art-Deco crown setback + glowing cornice lip
  const crown = new THREE.Mesh(CITY_GEO.box, mats.nyStone);
  crown.scale.set(w * 0.7, 4.6, w * 0.64);
  crown.position.y = h + 2.3;
  g.add(crown);

  const rim = new THREE.Mesh(CITY_GEO.box, mats.torchGlow);
  rim.scale.set(w * 0.74, 0.45, w * 0.68);
  rim.position.y = h + 4.3;
  g.add(rim);

  if (h < 38) {
    // Classic NYC wooden barrel water tank on rooftop stilts!
    const legs = new THREE.Mesh(CITY_GEO.cyl, mats.nyDark);
    legs.scale.set(0.95, 2.2, 0.95);
    legs.position.set(w * 0.14, h + 5.6, 0);
    g.add(legs);
    const barrel = new THREE.Mesh(CITY_GEO.cyl, mats.palmTrunk);
    barrel.scale.set(1.15, 2.2, 1.15);
    barrel.position.set(w * 0.14, h + 7.6, 0);
    g.add(barrel);
    const roof = new THREE.Mesh(CITY_GEO.cone, mats.nyDark);
    roof.scale.set(1.25, 1.1, 1.25);
    roof.position.set(w * 0.14, h + 9.2, 0);
    g.add(roof);
  } else {
    const spire = new THREE.Mesh(CITY_GEO.cyl, mats.nyChrome);
    spire.scale.set(0.24, 7.2, 0.24);
    spire.position.y = h + 8.0;
    g.add(spire);
    const light = new THREE.Mesh(CITY_GEO.sphere, mats.nyBeacon);
    light.scale.setScalar(0.45);
    light.position.y = h + 11.8;
    g.add(light);
  }
  return g;
}

export function buildEmpireSpire(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const tiers: [number, number, number][] = [
    [15, 36, 6],
    [10.8, 24, 36],
    [7.2, 15, 55],
    [4.4, 7.5, 66],
  ];
  for (const [w, h, yCenter] of tiers) {
    const t = new THREE.Mesh(CITY_GEO.box, yCenter < 50 ? mats.nyGlass : mats.nyStone);
    t.scale.set(w, h, w * 0.88);
    t.position.y = yCenter - 12;
    g.add(t);
  }
  // Glowing golden Art-Deco observation halo
  const halo = new THREE.Mesh(CITY_GEO.box, mats.torchGlow);
  halo.scale.set(5.2, 1.1, 4.8);
  halo.position.y = 57.5;
  g.add(halo);

  const mast = new THREE.Mesh(CITY_GEO.cyl, mats.nyChrome);
  mast.scale.set(0.4, 18, 0.4);
  mast.position.y = 66;
  g.add(mast);
  const tip = new THREE.Mesh(CITY_GEO.sphere, mats.nyBeacon);
  tip.scale.setScalar(0.75);
  tip.position.y = 75.5;
  g.add(tip);
  return g;
}

/** Iconic stepped Art-Deco Chrysler Tower with radiant stainless sunburst crown. */
export function buildChryslerTower(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(CITY_GEO.box, mats.nyGlass);
  shaft.scale.set(11.5, 58, 11.5);
  shaft.position.y = 5;
  g.add(shaft);

  // Stacked curved metallic sunburst crown domes with illuminated trim rings
  for (let i = 0; i < 4; i++) {
    const r = 5.4 - i * 1.15;
    const h = 5.6 - i * 0.65;
    const dome = new THREE.Mesh(CITY_GEO.onionDome, mats.nyChrome);
    dome.scale.set(r, h * 0.65, r);
    dome.position.y = 33.5 + i * 3.8;
    g.add(dome);

    const glow = new THREE.Mesh(CITY_GEO.box, mats.torchGlow);
    glow.scale.set(r * 1.75, 0.55, r * 1.75);
    glow.position.y = 34.4 + i * 3.8;
    g.add(glow);
  }
  const needle = new THREE.Mesh(CITY_GEO.cone, mats.nyChrome);
  needle.scale.set(0.6, 16, 0.6);
  needle.position.y = 55;
  g.add(needle);
  return g;
}

/** Elevated Central Park-style waterfront park terrace lined with emerald/autumn maples & warm lamps. */
export function buildCentralParkTerrace(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const wall = new THREE.Mesh(CITY_GEO.box, mats.nyStone);
  wall.scale.set(10, 24, 34);
  wall.position.y = -13.2;
  g.add(wall);

  const lawn = new THREE.Mesh(CITY_GEO.box, mats.parkGrass);
  lawn.scale.set(9.4, 0.85, 33.2);
  lawn.position.y = -1.0;
  g.add(lawn);

  for (let i = 0; i < 3; i++) {
    const tree = buildParkMapleTree(mats);
    tree.position.set((Math.random() - 0.5) * 4.2, -0.55, (i - 1) * 10.5);
    tree.scale.setScalar(0.95 + Math.random() * 0.35);
    g.add(tree);

    const lampPost = new THREE.Mesh(CITY_GEO.cyl, mats.nyDark);
    lampPost.scale.set(0.12, 3.8, 0.12);
    lampPost.position.set(0, 1.3, (i - 1) * 10.5 + 5.2);
    g.add(lampPost);
    const bulb = new THREE.Mesh(CITY_GEO.sphere, mats.lampWarm);
    bulb.scale.setScalar(0.32);
    bulb.position.set(0, 3.4, (i - 1) * 10.5 + 5.2);
    g.add(bulb);
  }
  return g;
}

export function buildLibertyBeacon(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(CITY_GEO.box, mats.nyStone);
  base.scale.set(10, 14, 10);
  base.position.y = -17;
  g.add(base);

  const pedestal = new THREE.Mesh(CITY_GEO.box, mats.londonStone);
  pedestal.scale.set(5.6, 10.5, 5.6);
  pedestal.position.y = -4.8;
  g.add(pedestal);

  const robe = new THREE.Mesh(CITY_GEO.cyl, mats.libertyCopper);
  robe.scale.set(1.65, 13.0, 1.55);
  robe.position.y = 6.4;
  g.add(robe);

  const head = new THREE.Mesh(CITY_GEO.sphere, mats.libertyCopper);
  head.scale.setScalar(1.3);
  head.position.y = 13.8;
  g.add(head);

  const arm = new THREE.Mesh(CITY_GEO.cyl, mats.libertyCopper);
  arm.scale.set(0.45, 7.2, 0.45);
  arm.position.set(1.6, 14.8, 0);
  arm.rotation.z = -0.22;
  g.add(arm);

  const torch = new THREE.Mesh(CITY_GEO.sphere, mats.torchGlow);
  torch.scale.setScalar(1.2);
  torch.position.set(2.4, 19.0, 0);
  g.add(torch);

  const foam = new THREE.Mesh(CITY_GEO.foamRing, mats.foamMat);
  foam.rotation.x = -Math.PI / 2;
  foam.scale.setScalar(6.4);
  foam.position.y = -23.1;
  g.add(foam);
  return g;
}

export function buildSuspensionTower(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const wallShape = new THREE.Shape();
  wallShape.moveTo(-7.8, -24);
  wallShape.lineTo(7.8, -24);
  wallShape.lineTo(6.6, 35);
  wallShape.lineTo(-6.6, 35);
  wallShape.closePath();

  for (const cx of [-3.1, 3.1]) {
    const arch = new THREE.Path();
    arch.moveTo(cx + 1.9, 4);
    arch.lineTo(cx + 1.9, 22.5);
    arch.absarc(cx, 22.5, 1.9, 0, Math.PI, false);
    arch.lineTo(cx - 1.9, 4);
    arch.closePath();
    wallShape.holes.push(arch);
  }
  const towerGeo = new THREE.ExtrudeGeometry(wallShape, { depth: 3.6, bevelEnabled: false });
  towerGeo.translate(0, 0, -1.8);
  const mesh = new THREE.Mesh(towerGeo, mats.nyStone);
  g.add(mesh);

  const cap = new THREE.Mesh(CITY_GEO.box, mats.nyDark);
  cap.scale.set(14.8, 2.2, 4.6);
  cap.position.y = 35.8;
  g.add(cap);

  // Sweeping catenary steel suspension cables anchored to deck (shared curved material!)
  for (const sx of [-5.8, 5.8]) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const z = (t - 0.5) * 56;
      const sag = 34 * (1 - Math.pow(Math.abs(t - 0.5) * 2, 1.35));
      pts.push(new THREE.Vector3(sx, Math.max(-2, sag), z));
    }
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mats.cableMat);
    g.add(line);
  }
  return g;
}

// === LONDON LANDMARKS ===

export function buildBigBen(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  // Attached Palace of Westminster riverside wing
  const wing = new THREE.Mesh(CITY_GEO.box, mats.londonStone);
  wing.scale.set(8.5, 36, 36);
  wing.position.set(0, -6, 18);
  g.add(wing);
  const wingRoof = new THREE.Mesh(CITY_GEO.box, mats.londonSlate);
  wingRoof.scale.set(8.8, 3.6, 36.6);
  wingRoof.position.set(0, 13.8, 18);
  g.add(wingRoof);
  const glowBand = new THREE.Mesh(CITY_GEO.box, mats.lampWarm);
  glowBand.scale.set(8.8, 1.4, 34);
  glowBand.position.set(0, 4.5, 18);
  g.add(glowBand);

  const shaft = new THREE.Mesh(CITY_GEO.box, mats.londonStone);
  shaft.scale.set(6.8, 56, 6.8);
  shaft.position.y = 4;
  g.add(shaft);

  const clockBox = new THREE.Mesh(CITY_GEO.box, mats.londonStone);
  clockBox.scale.set(7.8, 8.6, 7.8);
  clockBox.position.y = 32;
  g.add(clockBox);

  // Corner Gothic pinnacles framing the clock belfry
  for (const sx of [-3.6, 3.6]) {
    for (const sz of [-3.6, 3.6]) {
      const pin = new THREE.Mesh(CITY_GEO.cone, mats.goldFinial);
      pin.scale.set(0.58, 4.2, 0.58);
      pin.position.set(sx, 38.2, sz);
      g.add(pin);
    }
  }

  for (let i = 0; i < 4; i++) {
    const face = new THREE.Mesh(CITY_GEO.clockPlane, mats.clockMat);
    const a = (i * Math.PI) / 2;
    face.position.set(Math.sin(a) * 3.98, 32, Math.cos(a) * 3.98);
    face.rotation.y = a;
    g.add(face);
  }

  const spire = new THREE.Mesh(CITY_GEO.cone, mats.londonSlate);
  spire.scale.set(5.2, 16.5, 5.2);
  spire.position.y = 44.2;
  spire.rotation.y = Math.PI / 4;
  g.add(spire);

  const finial = new THREE.Mesh(CITY_GEO.cyl, mats.goldFinial);
  finial.scale.set(0.24, 5.2, 0.24);
  finial.position.y = 54;
  g.add(finial);
  return g;
}

export function buildGherkinTower(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(CITY_GEO.gherkin, mats.shardGlass);
  body.position.y = -18;
  g.add(body);
  // Iconic horizontal diagrid steel bands wrapping the bullet silhouette
  for (const y of [4, 16, 28, 38]) {
    const r = y === 16 ? 7.62 : y === 4 ? 7.1 : y === 28 ? 6.6 : 4.8;
    const band = new THREE.Mesh(new THREE.TorusGeometry(r, 0.24, 6, 24), mats.londonSlate);
    band.rotation.x = Math.PI / 2;
    band.position.y = y;
    g.add(band);
  }
  return g;
}

export function buildStPaulsDome(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(CITY_GEO.box, mats.londonStone);
  base.scale.set(22, 26, 22);
  base.position.y = -10;
  g.add(base);

  const drum = new THREE.Mesh(CITY_GEO.cyl, mats.londonStone);
  drum.scale.set(9.4, 10, 9.4);
  drum.position.y = 8;
  g.add(drum);

  // Colonnaded ring parapet
  const collar = new THREE.Mesh(CITY_GEO.cyl, mats.eyeSteel);
  collar.scale.set(10.0, 1.4, 10.0);
  collar.position.y = 12.8;
  g.add(collar);

  const dome = new THREE.Mesh(new THREE.SphereGeometry(8.9, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), mats.londonSlate);
  dome.position.y = 12.6;
  g.add(dome);

  const lantern = new THREE.Mesh(CITY_GEO.cyl, mats.londonStone);
  lantern.scale.set(1.5, 5.2, 1.5);
  lantern.position.y = 22.8;
  g.add(lantern);

  const cross = new THREE.Mesh(CITY_GEO.sphere, mats.goldFinial);
  cross.scale.setScalar(1.0);
  cross.position.y = 26.2;
  g.add(cross);
  return g;
}

/** Victorian Thames stone embankment garden terrace lined with London Plane trees & red phone booth. */
export function buildThamesGardenBank(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const wall = new THREE.Mesh(CITY_GEO.box, mats.londonStone);
  wall.scale.set(9.5, 24, 34);
  wall.position.y = -13.2;
  g.add(wall);

  const grass = new THREE.Mesh(CITY_GEO.box, mats.parkGrass);
  grass.scale.set(8.8, 0.8, 33.2);
  grass.position.y = -1.0;
  g.add(grass);

  for (let i = 0; i < 3; i++) {
    const t = buildLondonPlaneTree(mats);
    t.position.set((Math.random() - 0.5) * 3.5, -0.55, (i - 1) * 11);
    t.scale.setScalar(0.92 + Math.random() * 0.3);
    g.add(t);
  }
  // Classic bright red British telephone booth accent on embankment edge!
  const booth = new THREE.Mesh(CITY_GEO.box, mats.redBox);
  booth.scale.set(1.15, 2.7, 1.15);
  booth.position.set(2.4, 0.75, 4.5);
  g.add(booth);

  // Warm wrought-iron Victorian streetlamps
  for (const lz of [-8, 8]) {
    const post = new THREE.Mesh(CITY_GEO.cyl, mats.nyDark);
    post.scale.set(0.12, 3.8, 0.12);
    post.position.set(-2.6, 1.3, lz);
    g.add(post);
    const globe = new THREE.Mesh(CITY_GEO.sphere, mats.lampWarm);
    globe.scale.setScalar(0.36);
    globe.position.set(-2.6, 3.4, lz);
    g.add(globe);
  }
  return g;
}

export function buildLondonEye(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(CITY_GEO.box, mats.londonSlate);
  base.scale.set(14, 6, 8);
  base.position.y = -21;
  g.add(base);

  for (const sx of [-1, 1]) {
    const leg = new THREE.Mesh(CITY_GEO.cyl, mats.eyeSteel);
    leg.scale.set(0.58, 34, 0.58);
    leg.position.set(sx * 6.5, -2.5, 4.5);
    leg.rotation.z = sx * 0.28;
    leg.rotation.x = -0.14;
    g.add(leg);
  }

  const wheel = new THREE.Group();
  wheel.position.set(0, 12.5, 0);
  wheel.add(new THREE.Mesh(new THREE.TorusGeometry(20, 0.62, 8, 36), mats.eyeSteel));
  wheel.add(new THREE.Mesh(new THREE.TorusGeometry(18.6, 0.28, 6, 36), mats.eyePod));

  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI * 2) / 12;
    const spoke = new THREE.Mesh(CITY_GEO.cyl, mats.eyeSteel);
    spoke.scale.set(0.14, 40, 0.14);
    spoke.rotation.z = a;
    wheel.add(spoke);

    const pod = new THREE.Mesh(CITY_GEO.sphere, mats.eyePod);
    pod.scale.set(1.35, 0.95, 1.1);
    pod.position.set(Math.cos(a) * 20.6, Math.sin(a) * 20.6, 0);
    wheel.add(pod);
  }
  g.add(wheel);
  g.userData.rotor = wheel;
  g.rotation.y = Math.PI / 2;
  return g;
}

export function buildTowerBridge(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  for (const sx of [-1, 1]) {
    const tower = new THREE.Mesh(CITY_GEO.box, mats.londonStone);
    tower.scale.set(6.8, 46, 6.8);
    tower.position.set(sx * 11.5, -1, 0);
    g.add(tower);

    const roof = new THREE.Mesh(CITY_GEO.cone, mats.londonSlate);
    roof.scale.set(5.2, 11.8, 5.2);
    roof.position.set(sx * 11.5, 27.6, 0);
    roof.rotation.y = Math.PI / 4;
    g.add(roof);

    for (const cx of [-2.8, 2.8]) {
      const turret = new THREE.Mesh(CITY_GEO.cone, mats.londonSlate);
      turret.scale.set(1.2, 6.2, 1.2);
      turret.position.set(sx * 11.5 + cx, 24.5, 2.8);
      g.add(turret);
    }
  }
  const walkway = new THREE.Mesh(CITY_GEO.box, mats.londonSlate);
  walkway.scale.set(23, 2.4, 4.2);
  walkway.position.y = 18;
  g.add(walkway);

  const deck = new THREE.Mesh(CITY_GEO.box, mats.londonStone);
  deck.scale.set(36, 2.4, 5.4);
  deck.position.y = -4;
  g.add(deck);

  g.rotation.y = Math.PI / 2;
  return g;
}

export function buildShardTower(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const shard = new THREE.Mesh(new THREE.ConeGeometry(8.5, 86, 4), mats.shardGlass);
  shard.position.y = 19;
  shard.rotation.y = Math.PI / 4;
  g.add(shard);
  return g;
}

export function buildLondonTerrace(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  // Ground-floor stone shopfront podium
  const base = new THREE.Mesh(CITY_GEO.box, mats.londonStone);
  base.scale.set(14.3, 14, 8.3);
  base.position.y = -17;
  g.add(base);
  // Brick & tall-window Victorian terrace facade
  const block = new THREE.Mesh(CITY_GEO.box, mats.londonFacade);
  block.scale.set(14, 14.5, 8);
  block.position.y = -2.8;
  g.add(block);
  // Carved limestone cornice ledge
  const cornice = new THREE.Mesh(CITY_GEO.box, mats.londonStone);
  cornice.scale.set(14.9, 0.85, 8.8);
  cornice.position.y = 4.65;
  g.add(cornice);
  // Pitched slate mansard roof
  const roof = new THREE.Mesh(CITY_GEO.box, mats.londonSlate);
  roof.scale.set(14.4, 2.8, 8.2);
  roof.position.y = 6.2;
  g.add(roof);
  // Twin classic London brick chimney stacks + dormer accents
  for (const cx of [-4.6, 4.6]) {
    const chim = new THREE.Mesh(CITY_GEO.box, mats.londonBrick);
    chim.scale.set(1.5, 2.8, 1.2);
    chim.position.set(cx, 8.6, -1.8);
    g.add(chim);
    const pot = new THREE.Mesh(CITY_GEO.cyl, mats.sandstoneWarm);
    pot.scale.set(0.28, 0.85, 0.28);
    pot.position.set(cx, 10.2, -1.8);
    g.add(pot);
  }
  for (const dx of [-3.8, 0, 3.8]) {
    const dormer = new THREE.Mesh(CITY_GEO.box, mats.londonStone);
    dormer.scale.set(1.4, 1.35, 0.9);
    dormer.position.set(dx, 6.2, 4.1);
    g.add(dormer);
  }
  return g;
}

// === INDIA HERITAGE LANDMARKS ===

export function buildTajMonument(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  // Elevated white marble plinth + red-sandstone Charbagh terrace
  const plinth = new THREE.Mesh(CITY_GEO.box, mats.marbleWhite);
  plinth.scale.set(32, 26, 28);
  plinth.position.y = -11;
  g.add(plinth);

  const main = new THREE.Mesh(CITY_GEO.box, mats.marbleWhite);
  main.scale.set(18.5, 16.5, 18.5);
  main.position.y = 10.2;
  g.add(main);

  // Recessed central iwans on all 4 facades
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const iwan = new THREE.Mesh(CITY_GEO.box, mats.archDark);
    iwan.scale.set(6.5, 11.4, 0.4);
    iwan.position.set(Math.sin(a) * 9.3, 7.6, Math.cos(a) * 9.3);
    iwan.rotation.y = a;
    g.add(iwan);
  }

  const drum = new THREE.Mesh(CITY_GEO.cyl, mats.marbleWhite);
  drum.scale.set(5.5, 3.2, 5.5);
  drum.position.y = 19.8;
  g.add(drum);

  const dome = new THREE.Mesh(CITY_GEO.onionDome, mats.marbleWhite);
  dome.scale.setScalar(6.3);
  dome.position.y = 20.8;
  g.add(dome);

  const finial = new THREE.Mesh(CITY_GEO.cyl, mats.goldFinial);
  finial.scale.set(0.28, 5.4, 0.28);
  finial.position.y = 33.8;
  g.add(finial);

  // 4 multi-ringed slender corner minarets + corner chhatri domes
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const m = new THREE.Mesh(CITY_GEO.minaret, mats.marbleWhite);
      m.scale.set(1.22, 26, 1.22);
      m.position.set(sx * 13.4, 14, sz * 11.8);
      g.add(m);
      for (const by of [9, 17, 25]) {
        const balc = new THREE.Mesh(CITY_GEO.cyl, mats.sandstoneWarm);
        balc.scale.set(1.25, 0.55, 1.25);
        balc.position.set(sx * 13.4, by, sz * 11.8);
        g.add(balc);
      }
      const cap = new THREE.Mesh(CITY_GEO.onionDome, mats.marbleWhite);
      cap.scale.setScalar(0.95);
      cap.position.set(sx * 13.4, 27.0, sz * 11.8);
      g.add(cap);

      const miniDome = new THREE.Mesh(CITY_GEO.onionDome, mats.marbleWhite);
      miniDome.scale.setScalar(1.95);
      miniDome.position.set(sx * 5.9, 18.2, sz * 5.9);
      g.add(miniDome);
    }
  }

  // Flanking red-sandstone Mosque / Jawab wings with carved arches, cornice & pinnacles!
  for (const sz of [-19, 19]) {
    const mosque = new THREE.Mesh(CITY_GEO.box, mats.indiaFacade);
    mosque.scale.set(12.2, 10.2, 8.2);
    mosque.position.set(-4, 7, sz);
    g.add(mosque);
    const mTrim = new THREE.Mesh(CITY_GEO.box, mats.marbleWhite);
    mTrim.scale.set(12.8, 0.9, 8.8);
    mTrim.position.set(-4, 12.1, sz);
    g.add(mTrim);
    const mIwan = new THREE.Mesh(CITY_GEO.box, mats.archDark);
    mIwan.scale.set(0.4, 6.2, 3.6);
    mIwan.position.set(-10.1, 6.2, sz);
    g.add(mIwan);
    const mIwan2 = new THREE.Mesh(CITY_GEO.box, mats.archDark);
    mIwan2.scale.set(3.8, 6.2, 0.4);
    mIwan2.position.set(-4, 6.2, sz > 0 ? sz - 4.1 : sz + 4.1);
    g.add(mIwan2);
    const mdome = new THREE.Mesh(CITY_GEO.onionDome, mats.marbleWhite);
    mdome.scale.setScalar(2.5);
    mdome.position.set(-4, 12.3, sz);
    g.add(mdome);
    for (const px of [-9.4, 1.4]) {
      const fin = new THREE.Mesh(CITY_GEO.cyl, mats.marbleWhite);
      fin.scale.set(0.42, 3.6, 0.42);
      fin.position.set(px, 13.8, sz);
      g.add(fin);
    }
  }
  for (let c = -2; c <= 2; c++) {
    const cy = buildCypressTree(mats);
    cy.position.set(-16.5, 1.5, c * 5.2);
    g.add(cy);
  }

  const foam = new THREE.Mesh(CITY_GEO.foamRing, mats.foamMat);
  foam.rotation.x = -Math.PI / 2;
  foam.scale.setScalar(18.5);
  foam.position.y = -23.1;
  g.add(foam);
  return g;
}

/** Iconic fluted red-sandstone & marble-banded Qutub Minar victory spire. */
export function buildQutubMinar(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(CITY_GEO.box, mats.sandstoneRed);
  base.scale.set(11, 24, 11);
  base.position.y = -12;
  g.add(base);

  const bands: [number, number, number, THREE.Material][] = [
    [4.4, 3.6, 15, mats.sandstoneRed],
    [3.5, 2.8, 12, mats.sandstoneWarm],
    [2.7, 2.2, 10, mats.sandstoneRed],
    [2.1, 1.7, 8, mats.marbleWhite],
    [1.6, 1.1, 6, mats.marbleWhite],
  ];
  let curY = 0;
  for (const [rBot, rTop, h, mat] of bands) {
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, 14), mat);
    seg.position.y = curY + h * 0.5;
    g.add(seg);
    curY += h;
    const balc = new THREE.Mesh(CITY_GEO.cyl, mats.sandstoneWarm);
    balc.scale.set(rTop + 0.55, 0.85, rTop + 0.55);
    balc.position.y = curY;
    g.add(balc);
  }
  const cupola = new THREE.Mesh(CITY_GEO.onionDome, mats.goldFinial);
  cupola.scale.setScalar(1.2);
  cupola.position.y = curY + 0.5;
  g.add(cupola);
  return g;
}

/** Jaipur "Palace of Winds" (Hawa Mahal) pink sandstone honeycomb facade. */
export function buildHawaMahalFacade(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(CITY_GEO.box, mats.sandstonePink);
  base.scale.set(22, 26, 8);
  base.position.y = -10;
  g.add(base);

  for (let row = 0; row < 4; row++) {
    const cols = 5 - Math.floor(row / 2);
    const w = cols * 4.1;
    const tier = new THREE.Mesh(CITY_GEO.box, row % 2 === 0 ? mats.sandstonePink : mats.sandstoneWarm);
    tier.scale.set(w, 4.6, 6.2 - row * 0.5);
    tier.position.y = 5.5 + row * 4.8;
    g.add(tier);
    for (let c = 0; c < cols; c++) {
      const wx = (c - (cols - 1) * 0.5) * 3.8;
      const win = new THREE.Mesh(CITY_GEO.box, mats.archDark);
      win.scale.set(1.3, 2.2, 0.4);
      win.position.set(wx, 5.5 + row * 4.8, 3.2 - row * 0.25);
      g.add(win);
      const dome = new THREE.Mesh(CITY_GEO.onionDome, mats.sandstonePink);
      dome.scale.set(1.05, 0.85, 0.9);
      dome.position.set(wx, 7.6 + row * 4.8, 2.1 - row * 0.25);
      g.add(dome);
    }
  }
  g.rotation.y = Math.PI / 2;
  return g;
}

/** Warm sandstone stepped riverfront ghat terrace lined with diya lamps, Gulmohar & arched palms! */
export function buildSteppedGhatBank(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  for (let s = 0; s < 3; s++) {
    const step = new THREE.Mesh(CITY_GEO.box, s === 0 ? mats.sandstoneRed : mats.sandstoneWarm);
    step.scale.set(11.5 - s * 1.4, 24 - s * 1.8, 36);
    step.position.set(s * 0.9, -13.2 + s * 0.9, 0);
    g.add(step);
  }
  // Glowing marigold diya lamps along the ghat steps
  for (let z = -14; z <= 14; z += 7) {
    const diya = new THREE.Mesh(CITY_GEO.sphere, mats.marigoldGlow);
    diya.scale.setScalar(0.38);
    diya.position.set(3.2, -0.5, z);
    g.add(diya);
  }
  const palm1 = buildPalmTree(mats);
  palm1.position.set(-1.4, -0.35, -10);
  g.add(palm1);

  const gulmohar = buildGulmoharTree(mats);
  gulmohar.position.set(-0.8, -0.35, 1.5);
  gulmohar.scale.setScalar(1.1);
  g.add(gulmohar);

  const palm2 = buildPalmTree(mats);
  palm2.position.set(-1.6, -0.35, 11.5);
  palm2.scale.setScalar(0.92);
  g.add(palm2);
  return g;
}

export function buildIndiaGate(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(-11, -24);
  shape.lineTo(11, -24);
  shape.lineTo(11, 22);
  shape.lineTo(-11, 22);
  shape.closePath();

  const hole = new THREE.Path();
  hole.moveTo(4.8, -24);
  hole.lineTo(4.8, 7.5);
  hole.absarc(0, 7.5, 4.8, 0, Math.PI, false);
  hole.lineTo(-4.8, -24);
  hole.closePath();
  shape.holes.push(hole);

  const archGeo = new THREE.ExtrudeGeometry(shape, { depth: 6.2, bevelEnabled: false });
  archGeo.translate(0, 0, -3.1);
  g.add(new THREE.Mesh(archGeo, mats.sandstoneWarm));

  const cornice1 = new THREE.Mesh(CITY_GEO.box, mats.sandstoneRed);
  cornice1.scale.set(23.5, 2.0, 7.6);
  cornice1.position.y = 22.8;
  g.add(cornice1);

  const cornice2 = new THREE.Mesh(CITY_GEO.box, mats.sandstoneWarm);
  cornice2.scale.set(16.5, 2.2, 5.8);
  cornice2.position.y = 24.8;
  g.add(cornice2);

  // Flanking slender canopy chhatri kiosk
  const kioskBase = new THREE.Mesh(CITY_GEO.cyl, mats.sandstoneWarm);
  kioskBase.scale.set(2.8, 12, 2.8);
  kioskBase.position.set(18, -14, 0);
  g.add(kioskBase);
  const kDome = new THREE.Mesh(CITY_GEO.onionDome, mats.sandstoneWarm);
  kDome.scale.setScalar(2.6);
  kDome.position.set(18, -4.5, 0);
  g.add(kDome);

  const flame = new THREE.Mesh(CITY_GEO.sphere, mats.marigoldGlow);
  flame.scale.setScalar(1.0);
  flame.position.y = 0.6;
  g.add(flame);

  g.rotation.y = Math.PI / 2;
  return g;
}

export function buildChhatriPavilion(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(CITY_GEO.box, mats.sandstoneRed);
  base.scale.set(12, 28, 12);
  base.position.y = -10;
  g.add(base);

  const deck = new THREE.Mesh(CITY_GEO.box, mats.sandstoneWarm);
  deck.scale.set(13.2, 1.8, 13.2);
  deck.position.y = 4.6;
  g.add(deck);

  for (const sx of [-3.6, 3.6]) {
    for (const sz of [-3.6, 3.6]) {
      const dome = new THREE.Mesh(CITY_GEO.onionDome, mats.sandstoneWarm);
      dome.scale.setScalar(1.9);
      dome.position.set(sx, 7.2, sz);
      g.add(dome);
      const pill = new THREE.Mesh(CITY_GEO.cyl, mats.marbleWhite);
      pill.scale.set(0.32, 2.8, 0.32);
      pill.position.set(sx, 6.2, sz);
      g.add(pill);
    }
  }
  const lamp = new THREE.Mesh(CITY_GEO.sphere, mats.marigoldGlow);
  lamp.scale.setScalar(0.95);
  lamp.position.y = 7.4;
  g.add(lamp);
  return g;
}

export function buildLotusTemple(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(CITY_GEO.cyl, mats.sandstoneWarm);
  base.scale.set(13, 24, 13);
  base.position.y = -12;
  g.add(base);

  for (let i = 0; i < 9; i++) {
    const a = (i * Math.PI * 2) / 9;
    const petal = new THREE.Mesh(CITY_GEO.cone, mats.marbleWhite);
    petal.scale.set(3.2, 12.5, 1.1);
    petal.position.set(Math.cos(a) * 5.2, 5.2, Math.sin(a) * 5.2);
    petal.rotation.y = -a + Math.PI / 2;
    petal.rotation.x = -0.32;
    g.add(petal);
  }
  const inner = new THREE.Mesh(CITY_GEO.onionDome, mats.marbleWhite);
  inner.scale.setScalar(3.6);
  inner.position.y = 2.0;
  g.add(inner);
  return g;
}

// === TOKYO NEON LANDMARKS & SAKURA TREES ===

/** Branched Japanese Cherry Blossom (Sakura) tree in full spring pink bloom. */
export function buildSakuraTree(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const root = new THREE.Mesh(CITY_GEO.rootFlare, mats.barkDark);
  root.position.y = 0.38;
  g.add(root);
  const trunk = new THREE.Mesh(CITY_GEO.trunk, mats.barkDark);
  trunk.position.y = 1.9;
  trunk.rotation.z = (Math.random() - 0.5) * 0.22;
  g.add(trunk);

  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3 + 0.2;
    const br = new THREE.Mesh(CITY_GEO.branch, mats.barkDark);
    br.position.set(Math.cos(a) * 0.55, 3.6, Math.sin(a) * 0.55);
    br.rotation.z = -Math.cos(a) * 0.58;
    br.rotation.x = Math.sin(a) * 0.58;
    g.add(br);

    const bloom = new THREE.Mesh(CITY_GEO.leafCardCluster, mats.sakuraCard);
    bloom.position.set(Math.cos(a) * 1.15, 4.65 + (i % 2) * 0.3, Math.sin(a) * 1.15);
    bloom.rotation.y = a;
    bloom.scale.set(1.26, 0.84, 1.2);
    g.add(bloom);
  }
  const crown = new THREE.Mesh(CITY_GEO.leafCardCluster, mats.sakuraCard);
  crown.position.set(0, 5.4, 0);
  crown.scale.set(1.48, 0.96, 1.38);
  g.add(crown);
  return g;
}

export function buildNeonTower(h: number, w: number, mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  // Ground commercial podium base
  const podium = new THREE.Mesh(CITY_GEO.box, mats.nyDark);
  podium.scale.set(w * 1.12, 18, w * 1.06);
  podium.position.y = -15;
  g.add(podium);

  const body = new THREE.Mesh(CITY_GEO.box, mats.nyGlass);
  body.scale.set(w, h + 18, w * 0.92);
  body.position.y = h * 0.5 - 9;
  g.add(body);

  // Corner structural steel fins + upper setback mechanical penthouse
  for (const sx of [-1, 1]) {
    const fin = new THREE.Mesh(CITY_GEO.box, mats.nyDark);
    fin.scale.set(0.65, h + 16, 0.9);
    fin.position.set(sx * w * 0.5, h * 0.5 - 8, w * 0.44);
    g.add(fin);
  }
  const pent = new THREE.Mesh(CITY_GEO.box, mats.nyStone);
  pent.scale.set(w * 0.58, 3.8, w * 0.52);
  pent.position.y = h + 1.9;
  g.add(pent);

  // Glowing cyan/pink Shibuya vertical neon billboard fins & horizontal storefront bar
  for (let i = 0; i < 2; i++) {
    const neon = new THREE.Mesh(CITY_GEO.box, i === 0 ? mats.tokyoCyan : mats.tokyoPink);
    neon.scale.set(0.55, h * 0.58, w * 0.98);
    neon.position.set((i === 0 ? -1 : 1) * w * 0.42, h * 0.54, 0);
    g.add(neon);
  }
  const bandMid = new THREE.Mesh(CITY_GEO.box, mats.tokyoCyan);
  bandMid.scale.set(w * 1.06, 0.55, w * 1.0);
  bandMid.position.y = Math.max(4, h * 0.25);
  g.add(bandMid);
  const roofBand = new THREE.Mesh(CITY_GEO.box, Math.random() > 0.5 ? mats.tokyoPink : mats.tokyoCyan);
  roofBand.scale.set(w * 1.04, 0.85, w * 0.98);
  roofBand.position.y = h + 0.4;
  g.add(roofBand);
  return g;
}

export function buildTokyoTower(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  // Iconic red-and-white banded Eiffel-inspired communications tower
  const bands: [number, number, number, THREE.Material][] = [
    [9.2, 6.4, 22, mats.redBox],
    [6.4, 4.2, 16, mats.marbleWhite],
    [4.2, 2.5, 14, mats.redBox],
    [2.5, 1.4, 10, mats.marbleWhite],
    [1.4, 0.5, 12, mats.redBox],
  ];
  let curY = -12;
  for (const [rb, rt, h, mat] of bands) {
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 4), mat);
    seg.position.y = curY + h * 0.5;
    seg.rotation.y = Math.PI / 4;
    g.add(seg);
    curY += h;
  }
  // Glowing lower & upper observation decks
  for (const [dy, dw] of [[16, 8.8], [39, 4.8]] as const) {
    const deck = new THREE.Mesh(CITY_GEO.box, mats.nyDark);
    deck.scale.set(dw, 2.6, dw);
    deck.position.y = dy;
    g.add(deck);
    const glow = new THREE.Mesh(CITY_GEO.box, mats.torchGlow);
    glow.scale.set(dw + 0.35, 0.7, dw + 0.35);
    glow.position.y = dy;
    g.add(glow);
  }
  const tip = new THREE.Mesh(CITY_GEO.sphere, mats.nyBeacon);
  tip.scale.setScalar(0.65);
  tip.position.y = curY + 0.8;
  g.add(tip);
  return g;
}

export function buildSkytree(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 8.2, 34, 12), mats.eyeSteel);
  base.position.y = -3;
  g.add(base);
  const mid = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 4.5, 36, 12), mats.eyeSteel);
  mid.position.y = 32;
  g.add(mid);
  const deck1 = new THREE.Mesh(CITY_GEO.cyl, mats.tokyoCyan);
  deck1.scale.set(4.8, 1.8, 4.8);
  deck1.position.y = 34;
  g.add(deck1);
  const deck2 = new THREE.Mesh(CITY_GEO.cyl, mats.tokyoPink);
  deck2.scale.set(3.4, 1.4, 3.4);
  deck2.position.y = 50;
  g.add(deck2);
  const needle = new THREE.Mesh(CITY_GEO.cyl, mats.nyChrome);
  needle.scale.set(0.5, 22, 0.5);
  needle.position.y = 61;
  g.add(needle);
  return g;
}

export function buildToriiGate(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const deck = new THREE.Mesh(CITY_GEO.box, mats.nyStone);
  deck.scale.set(14, 24, 12);
  deck.position.y = -12;
  g.add(deck);

  for (const sx of [-3.6, 3.6]) {
    const col = new THREE.Mesh(CITY_GEO.cyl, mats.redBox);
    col.scale.set(0.58, 11.5, 0.58);
    col.position.set(sx, 5.5, 0);
    g.add(col);
  }
  const nuki = new THREE.Mesh(CITY_GEO.box, mats.redBox);
  nuki.scale.set(10.5, 0.9, 0.85);
  nuki.position.y = 9.0;
  g.add(nuki);
  const kasagi = new THREE.Mesh(CITY_GEO.box, mats.redBox);
  kasagi.scale.set(13.2, 1.25, 1.45);
  kasagi.position.y = 11.6;
  g.add(kasagi);
  const cap = new THREE.Mesh(CITY_GEO.box, mats.nyDark);
  cap.scale.set(13.8, 0.45, 1.6);
  cap.position.y = 12.35;
  g.add(cap);

  g.rotation.y = Math.PI / 2;
  return g;
}

export function buildPagoda(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(CITY_GEO.box, mats.nyStone);
  base.scale.set(12, 24, 12);
  base.position.y = -12;
  g.add(base);

  for (let i = 0; i < 5; i++) {
    const s = 1 - i * 0.12;
    const y = i * 4.4;
    const wall = new THREE.Mesh(CITY_GEO.box, mats.redBox);
    wall.scale.set(7.2 * s, 3.2, 7.2 * s);
    wall.position.y = y + 1.6;
    g.add(wall);
    const eave = new THREE.Mesh(CITY_GEO.cone, mats.nyDark);
    eave.scale.set(7.4 * s, 2.2, 7.4 * s);
    eave.position.y = y + 3.8;
    eave.rotation.y = Math.PI / 4;
    g.add(eave);
    const trim = new THREE.Mesh(CITY_GEO.box, mats.lampWarm);
    trim.scale.set(7.4 * s, 0.25, 7.4 * s);
    trim.position.y = y + 2.8;
    g.add(trim);
  }
  const spire = new THREE.Mesh(CITY_GEO.cyl, mats.goldFinial);
  spire.scale.set(0.24, 6.2, 0.24);
  spire.position.y = 25.0;
  g.add(spire);
  return g;
}

export function buildTokyoGardenBank(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const wall = new THREE.Mesh(CITY_GEO.box, mats.nyStone);
  wall.scale.set(9.5, 24, 34);
  wall.position.y = -13.2;
  g.add(wall);
  const grass = new THREE.Mesh(CITY_GEO.box, mats.parkGrass);
  grass.scale.set(8.8, 0.8, 33.2);
  grass.position.y = -1.0;
  g.add(grass);
  for (let i = 0; i < 3; i++) {
    const s = buildSakuraTree(mats);
    s.position.set((Math.random() - 0.5) * 3.6, -0.55, (i - 1) * 10.5);
    s.scale.setScalar(0.95 + Math.random() * 0.25);
    g.add(s);
  }
  return g;
}

// === DUBAI GOLD LANDMARKS ===

export function buildBurjKhalifa(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  // Soaring stepped spiraling silver-blue mega-tower reaching 98m!
  const tiers: [number, number, number][] = [
    [13.5, 28, -4],
    [10.2, 24, 18],
    [7.5, 20, 36],
    [5.2, 18, 52],
    [3.2, 16, 66],
    [1.6, 14, 78],
  ];
  for (let i = 0; i < tiers.length; i++) {
    const [r, h, yc] = tiers[i];
    const seg = new THREE.Mesh(CITY_GEO.cyl, mats.burjSilver);
    seg.scale.set(r, h, r * 0.88);
    seg.position.set(i % 2 === 0 ? 0.6 : -0.6, yc, 0);
    seg.rotation.y = i * 0.7;
    g.add(seg);
  }
  const needle = new THREE.Mesh(CITY_GEO.cyl, mats.nyChrome);
  needle.scale.set(0.35, 22, 0.35);
  needle.position.y = 92;
  g.add(needle);
  const tip = new THREE.Mesh(CITY_GEO.sphere, mats.torchGlow);
  tip.scale.setScalar(0.8);
  tip.position.y = 103.5;
  g.add(tip);
  return g;
}

export function buildBurjAlArab(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const island = new THREE.Mesh(CITY_GEO.cyl, mats.sandstoneWarm);
  island.scale.set(16, 24, 16);
  island.position.y = -12;
  g.add(island);

  // Iconic billowing white sail curved profile
  const sailShape = new THREE.Shape();
  sailShape.moveTo(0, 0);
  sailShape.lineTo(14, 0);
  sailShape.quadraticCurveTo(21, 22, 6, 48);
  sailShape.lineTo(0, 50);
  sailShape.closePath();
  const sailGeo = new THREE.ExtrudeGeometry(sailShape, { depth: 7.5, bevelEnabled: false });
  sailGeo.translate(0, 0, -3.75);
  g.add(new THREE.Mesh(sailGeo, mats.marbleWhite));

  // Diagonal structural exoskeleton mast & sky helipad disc
  const mast = new THREE.Mesh(CITY_GEO.box, mats.nyChrome);
  mast.scale.set(1.6, 54, 1.8);
  mast.position.set(-0.6, 26, 0);
  g.add(mast);
  const pad = new THREE.Mesh(CITY_GEO.cyl, mats.dubaiGold);
  pad.scale.set(3.2, 0.8, 3.2);
  pad.position.set(11.5, 42.5, 0);
  g.add(pad);

  const foam = new THREE.Mesh(CITY_GEO.foamRing, mats.foamMat);
  foam.rotation.x = -Math.PI / 2;
  foam.scale.setScalar(16.8);
  foam.position.y = -23.1;
  g.add(foam);
  return g;
}

export function buildDubaiFrame(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(-13, -12);
  shape.lineTo(13, -12);
  shape.lineTo(13, 44);
  shape.lineTo(-13, 44);
  shape.closePath();

  const hole = new THREE.Path();
  hole.moveTo(-8.8, -12);
  hole.lineTo(8.8, -12);
  hole.lineTo(8.8, 39.2);
  hole.lineTo(-8.8, 39.2);
  hole.closePath();
  shape.holes.push(hole);

  const frameGeo = new THREE.ExtrudeGeometry(shape, { depth: 3.4, bevelEnabled: false });
  frameGeo.translate(0, 0, -1.7);
  g.add(new THREE.Mesh(frameGeo, mats.dubaiGold));
  g.rotation.y = Math.PI / 2;
  return g;
}

export function buildDubaiPalmIsland(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const sand = new THREE.Mesh(CITY_GEO.cyl, mats.sandstoneWarm);
  sand.scale.set(8.5, 24, 16);
  sand.position.y = -12.6;
  g.add(sand);
  for (let i = -1; i <= 1; i++) {
    const palm = buildPalmTree(mats);
    palm.position.set((i === 0 ? -1.5 : 1.5), -0.45, i * 8.5);
    palm.scale.setScalar(0.95 + Math.random() * 0.25);
    g.add(palm);
  }
  const foam = new THREE.Mesh(CITY_GEO.foamRing, mats.foamMat);
  foam.rotation.x = -Math.PI / 2;
  foam.scale.setScalar(10.5);
  foam.position.y = -23.1;
  g.add(foam);
  return g;
}

// === PARIS SEINE LANDMARKS ===

export function buildEiffelTower(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  // Iconic four-legged iron-bronze tapering tower with lower arch & 2 viewing decks
  const tiers: [number, number, number][] = [
    [13.5, 7.6, 20],
    [7.6, 3.8, 22],
    [3.8, 1.3, 28],
    [1.3, 0.35, 18],
  ];
  let curY = -12;
  for (const [rb, rt, h] of tiers) {
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 4), mats.eiffelBronze);
    seg.position.y = curY + h * 0.5;
    seg.rotation.y = Math.PI / 4;
    g.add(seg);
    curY += h;
  }
  // Golden warm illuminated observation platforms
  for (const [dy, dw] of [[8, 13.8], [30, 8.2]] as const) {
    const deck = new THREE.Mesh(CITY_GEO.box, mats.eiffelBronze);
    deck.scale.set(dw, 2.2, dw);
    deck.position.y = dy;
    g.add(deck);
    const glow = new THREE.Mesh(CITY_GEO.box, mats.lampWarm);
    glow.scale.set(dw + 0.3, 0.65, dw + 0.3);
    glow.position.y = dy;
    g.add(glow);
  }
  const beacon = new THREE.Mesh(CITY_GEO.sphere, mats.torchGlow);
  beacon.scale.setScalar(0.95);
  beacon.position.y = curY + 0.6;
  g.add(beacon);
  return g;
}

export function buildArcDeTriomphe(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(-12, -24);
  shape.lineTo(12, -24);
  shape.lineTo(12, 20);
  shape.lineTo(-12, 20);
  shape.closePath();

  const hole = new THREE.Path();
  hole.moveTo(5.0, -24);
  hole.lineTo(5.0, 5.5);
  hole.absarc(0, 5.5, 5.0, 0, Math.PI, false);
  hole.lineTo(-5.0, -24);
  hole.closePath();
  shape.holes.push(hole);

  const archGeo = new THREE.ExtrudeGeometry(shape, { depth: 7.4, bevelEnabled: false });
  archGeo.translate(0, 0, -3.7);
  g.add(new THREE.Mesh(archGeo, mats.parisStone));

  const attic = new THREE.Mesh(CITY_GEO.box, mats.parisStone);
  attic.scale.set(25.2, 4.2, 8.2);
  attic.position.y = 21.8;
  g.add(attic);

  g.rotation.y = Math.PI / 2;
  return g;
}

export function buildLouvrePyramid(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const plaza = new THREE.Mesh(CITY_GEO.box, mats.parisStone);
  plaza.scale.set(28, 24, 28);
  plaza.position.y = -12;
  g.add(plaza);

  const pyr = new THREE.Mesh(new THREE.ConeGeometry(10.5, 13.5, 4), mats.shardGlass);
  pyr.position.y = 6.75;
  pyr.rotation.y = Math.PI / 4;
  g.add(pyr);

  const pool = new THREE.Mesh(CITY_GEO.box, mats.eyePod);
  pool.scale.set(21, 0.3, 21);
  pool.position.y = 0.2;
  g.add(pool);
  return g;
}

export function buildNotreDame(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const main = new THREE.Mesh(CITY_GEO.box, mats.parisStone);
  main.scale.set(19, 24, 26);
  main.position.y = -4;
  g.add(main);
  for (const sx of [-6.4, 6.4]) {
    const tower = new THREE.Mesh(CITY_GEO.box, mats.parisStone);
    tower.scale.set(6.2, 22, 7.2);
    tower.position.set(sx, 18, 9.2);
    g.add(tower);
  }
  const rose = new THREE.Mesh(CITY_GEO.cyl, mats.lampWarm);
  rose.rotation.x = Math.PI / 2;
  rose.scale.set(3.2, 0.4, 3.2);
  rose.position.set(0, 13, 13.1);
  g.add(rose);
  return g;
}

export function buildHaussmannBlock(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(CITY_GEO.box, mats.parisStone);
  base.scale.set(15.2, 14, 9.2);
  base.position.y = -17;
  g.add(base);
  // Classic tall French window facade with wrought-iron balconies
  const wall = new THREE.Mesh(CITY_GEO.box, mats.parisFacade);
  wall.scale.set(15, 14.8, 9);
  wall.position.y = -2.6;
  g.add(wall);
  // Carved cream limestone cornice belt
  const cornice = new THREE.Mesh(CITY_GEO.box, mats.parisStone);
  cornice.scale.set(15.8, 0.95, 9.8);
  cornice.position.y = 4.9;
  g.add(cornice);
  // Slate mansard roof + dormer attic windows + warm terracotta chimneys
  const roof = new THREE.Mesh(CITY_GEO.box, mats.londonSlate);
  roof.scale.set(15.2, 3.2, 8.8);
  roof.position.y = 6.7;
  g.add(roof);
  for (const dx of [-4.4, -1.5, 1.5, 4.4]) {
    const dormer = new THREE.Mesh(CITY_GEO.box, mats.parisStone);
    dormer.scale.set(1.25, 1.45, 0.95);
    dormer.position.set(dx, 6.75, 4.45);
    g.add(dormer);
  }
  for (const cx of [-5.2, 5.2]) {
    const chim = new THREE.Mesh(CITY_GEO.box, mats.parisStone);
    chim.scale.set(1.6, 2.2, 1.2);
    chim.position.set(cx, 9.2, -2.0);
    g.add(chim);
  }
  return g;
}

export function buildParisPromenade(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const wall = new THREE.Mesh(CITY_GEO.box, mats.parisStone);
  wall.scale.set(9.5, 24, 34);
  wall.position.y = -13.2;
  g.add(wall);
  const lawn = new THREE.Mesh(CITY_GEO.box, mats.parkGrass);
  lawn.scale.set(8.8, 0.8, 33.2);
  lawn.position.y = -1.0;
  g.add(lawn);
  for (let i = 0; i < 3; i++) {
    const t = buildLondonPlaneTree(mats);
    t.position.set((Math.random() - 0.5) * 3.4, -0.55, (i - 1) * 11);
    t.scale.setScalar(0.9 + Math.random() * 0.25);
    g.add(t);
  }
  for (const lz of [-8, 8]) {
    const post = new THREE.Mesh(CITY_GEO.cyl, mats.eiffelBronze);
    post.scale.set(0.12, 3.8, 0.12);
    post.position.set(-2.6, 1.3, lz);
    g.add(post);
    const globe = new THREE.Mesh(CITY_GEO.sphere, mats.lampWarm);
    globe.scale.setScalar(0.36);
    globe.position.set(-2.6, 3.4, lz);
    g.add(globe);
  }
  return g;
}


// === NEW YORK EXTRA STRUCTURES & NATURE ===

/** Iconic wedge-shaped Beaux-Arts Flatiron Building with limestone cornice tiers. */
export function buildFlatironBuilding(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const tri = new THREE.Shape();
  tri.moveTo(0, 7.2);
  tri.lineTo(5.6, -5.8);
  tri.lineTo(-5.6, -5.8);
  tri.closePath();

  const bodyGeo = new THREE.ExtrudeGeometry(tri, { depth: 44, bevelEnabled: false });
  bodyGeo.rotateX(-Math.PI / 2);
  const body = new THREE.Mesh(bodyGeo, mats.parisFacade);
  body.position.y = -18;
  g.add(body);

  for (const cy of [-6, 8, 22, 26]) {
    const corniceGeo = new THREE.ExtrudeGeometry(tri, { depth: 1.0, bevelEnabled: false });
    corniceGeo.rotateX(-Math.PI / 2);
    corniceGeo.scale(1.06, 1, 1.06);
    const c = new THREE.Mesh(corniceGeo, mats.londonStone);
    c.position.y = cy;
    g.add(c);
  }
  const pent = new THREE.Mesh(CITY_GEO.box, mats.nyDark);
  pent.scale.set(4.5, 3.2, 4.2);
  pent.position.set(0, 28.4, 2.2);
  g.add(pent);
  return g;
}

/** Central Park white-bark birch & glowing autumn maple grove with stone pond bank. */
export function buildBirchAutumnGrove(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const bank = new THREE.Mesh(CITY_GEO.box, mats.nyStone);
  bank.scale.set(11, 24, 30);
  bank.position.y = -13;
  g.add(bank);
  const lawn = new THREE.Mesh(CITY_GEO.box, mats.parkGrass);
  lawn.scale.set(10.2, 0.8, 29);
  lawn.position.y = -0.8;
  g.add(lawn);
  const pond = new THREE.Mesh(CITY_GEO.cyl, mats.shardGlass);
  pond.scale.set(3.4, 0.25, 5.8);
  pond.position.set(0.6, -0.32, 0);
  g.add(pond);
  for (let i = 0; i < 4; i++) {
    const bz = -11 + i * 7.2;
    const bx = i % 2 === 0 ? -2.8 : 2.6;
    const trunk = new THREE.Mesh(CITY_GEO.trunk, mats.marbleWhite);
    trunk.scale.set(0.75, 1.25, 0.75);
    trunk.position.set(bx, 2.1, bz);
    trunk.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.08;
    g.add(trunk);
    const crown = new THREE.Mesh(
      CITY_GEO.leafCardCluster,
      i % 2 === 0 ? mats.mapleAmberCard : mats.mapleCrimsonCard,
    );
    crown.position.set(bx, 5.1, bz);
    crown.rotation.y = i * 1.1;
    crown.scale.set(1.3, 1.1, 1.25);
    g.add(crown);
  }
  return g;
}

// === LONDON EXTRA STRUCTURES & NATURE ===

/** Iconic red Routemaster double-decker bus parked by a Victorian glass Kew Palm House dome. */
export function buildKewConservatoryBank(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(CITY_GEO.box, mats.londonStone);
  base.scale.set(11.5, 24, 34);
  base.position.y = -13.2;
  g.add(base);
  const lawn = new THREE.Mesh(CITY_GEO.box, mats.parkGrass);
  lawn.scale.set(10.6, 0.8, 33);
  lawn.position.y = -1.0;
  g.add(lawn);

  const glassDome = new THREE.Mesh(CITY_GEO.sphere, mats.shardGlass);
  glassDome.scale.set(3.8, 4.4, 8.8);
  glassDome.position.set(-1.4, -0.4, -5.5);
  g.add(glassDome);
  for (const rz of [-10, -5.5, -1]) {
    const rib = new THREE.Mesh(CITY_GEO.cyl, mats.eyeSteel);
    rib.scale.set(4.0, 0.35, 0.35);
    rib.position.set(-1.4, 1.4, rz);
    g.add(rib);
  }

  const bus = new THREE.Mesh(CITY_GEO.box, mats.redBox);
  bus.scale.set(2.2, 3.6, 7.6);
  bus.position.set(2.4, 1.25, 9.5);
  g.add(bus);
  const winBand = new THREE.Mesh(CITY_GEO.box, mats.shardGlass);
  winBand.scale.set(2.3, 0.72, 6.8);
  winBand.position.set(2.4, 2.25, 9.5);
  g.add(winBand);
  const winBandLow = new THREE.Mesh(CITY_GEO.box, mats.shardGlass);
  winBandLow.scale.set(2.3, 0.65, 5.8);
  winBandLow.position.set(2.4, 0.85, 9.2);
  g.add(winBandLow);
  const plane = buildLondonPlaneTree(mats);
  plane.position.set(-1.8, -0.55, 11);
  g.add(plane);
  return g;
}

/** Iconic Dover-style bright White Chalk Cliff headland topped with meadow grass & coastal trees. */
export function buildWhiteCliffsHeadland(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const cliff = new THREE.Mesh(CITY_GEO.box, mats.marbleWhite);
  cliff.scale.set(22, 34, 34);
  cliff.position.y = -7;
  g.add(cliff);
  const terrace = new THREE.Mesh(CITY_GEO.box, mats.londonStone);
  terrace.scale.set(16, 20, 26);
  terrace.position.set(4, 1, 2);
  g.add(terrace);
  const meadow = new THREE.Mesh(CITY_GEO.box, mats.parkGrass);
  meadow.scale.set(22.4, 1.6, 34.4);
  meadow.position.y = 10.6;
  g.add(meadow);
  for (let i = -1; i <= 1; i++) {
    const tree = buildLondonPlaneTree(mats);
    tree.position.set(-2 + i * 2.5, 11.2, i * 9);
    tree.scale.setScalar(1.1);
    g.add(tree);
  }
  const foam = new THREE.Mesh(CITY_GEO.foamRing, mats.foamMat);
  foam.rotation.x = -Math.PI / 2;
  foam.scale.setScalar(19);
  foam.position.y = -23.1;
  g.add(foam);
  return g;
}

// === INDIA EXTRA STRUCTURES & NATURE ===

/** Mumbai's iconic basalt Gateway of India triumphal arch with domed corner turrets. */
export function buildGatewayOfIndia(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(-12.5, -24);
  shape.lineTo(12.5, -24);
  shape.lineTo(12.5, 17.5);
  shape.lineTo(-12.5, 17.5);
  shape.closePath();

  const hole = new THREE.Path();
  hole.moveTo(4.6, -24);
  hole.lineTo(4.6, 4.5);
  hole.absarc(0, 4.5, 4.6, 0, Math.PI, false);
  hole.lineTo(-4.6, -24);
  hole.closePath();
  shape.holes.push(hole);

  const archGeo = new THREE.ExtrudeGeometry(shape, { depth: 7.4, bevelEnabled: false });
  archGeo.translate(0, 0, -3.7);
  g.add(new THREE.Mesh(archGeo, mats.sandstoneWarm));

  const mainDome = new THREE.Mesh(CITY_GEO.onionDome, mats.sandstoneWarm);
  mainDome.scale.setScalar(4.2);
  mainDome.position.y = 17.5;
  g.add(mainDome);

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const turret = new THREE.Mesh(CITY_GEO.cyl, mats.sandstoneRed);
      turret.scale.set(1.8, 22, 1.8);
      turret.position.set(sx * 11.4, 8, sz * 3.6);
      g.add(turret);
      const cap = new THREE.Mesh(CITY_GEO.onionDome, mats.sandstoneWarm);
      cap.scale.setScalar(1.65);
      cap.position.set(sx * 11.4, 19.2, sz * 3.6);
      g.add(cap);
    }
  }
  g.rotation.y = Math.PI / 2;
  return g;
}

/** Giant sacred Indian Banyan Tree with aerial prop roots beside a blooming Lotus pond bank. */
export function buildSacredBanyanGrove(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(CITY_GEO.box, mats.sandstoneWarm);
  base.scale.set(12, 24, 34);
  base.position.y = -13.2;
  g.add(base);
  const grass = new THREE.Mesh(CITY_GEO.box, mats.parkGrass);
  grass.scale.set(11.2, 0.8, 33);
  grass.position.y = -1.0;
  g.add(grass);

  const pool = new THREE.Mesh(CITY_GEO.cyl, mats.shardGlass);
  pool.scale.set(3.2, 0.25, 6.2);
  pool.position.set(1.2, -0.5, 9);
  g.add(pool);
  for (let i = 0; i < 6; i++) {
    const petal = new THREE.Mesh(CITY_GEO.sphere, i % 2 === 0 ? mats.sakuraPink : mats.marbleWhite);
    petal.scale.set(0.45, 0.18, 0.45);
    petal.position.set(0.2 + (i % 2) * 1.8, -0.32, 5.2 + i * 1.45);
    g.add(petal);
  }

  const trunk = new THREE.Mesh(CITY_GEO.trunk, mats.barkDark);
  trunk.scale.set(2.4, 1.3, 2.4);
  trunk.position.set(-1.2, 1.9, -4.5);
  g.add(trunk);
  for (let r = 0; r < 6; r++) {
    const ra = (r * Math.PI * 2) / 6;
    const propRoot = new THREE.Mesh(CITY_GEO.cyl, mats.barkDark);
    propRoot.scale.set(0.14, 5.2, 0.14);
    propRoot.position.set(-1.2 + Math.cos(ra) * 2.8, 1.8, -4.5 + Math.sin(ra) * 2.8);
    g.add(propRoot);
  }
  for (let c = 0; c < 5; c++) {
    const ca = (c * Math.PI * 2) / 5;
    const canopy = new THREE.Mesh(CITY_GEO.leafCardCluster, c % 2 === 0 ? mats.planeLeafCard : mats.mapleGreenCard);
    canopy.position.set(-1.2 + Math.cos(ca) * 2.8, 5.2 + (c % 2) * 0.6, -4.5 + Math.sin(ca) * 2.8);
    canopy.rotation.y = ca;
    canopy.scale.set(2.05, 1.25, 1.95);
    g.add(canopy);
  }
  return g;
}

// === TOKYO EXTRA STRUCTURES & NATURE ===

/** Unmistakable distant snow-capped Mount Fuji volcano silhouette rising behind Tokyo! */
export function buildMountFujiHorizon(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.ConeGeometry(54, 72, 22), mats.fujiRock);
  base.position.y = 14;
  g.add(base);
  const snow = new THREE.Mesh(new THREE.ConeGeometry(22, 30, 22), mats.fujiSnow);
  snow.position.y = 35.8;
  g.add(snow);
  return g;
}

/** Arashiyama-inspired tall emerald Bamboo Grove with mossy stones & glowing Tōrō lantern. */
export function buildBambooGrove(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const terrace = new THREE.Mesh(CITY_GEO.box, mats.nyStone);
  terrace.scale.set(10, 24, 30);
  terrace.position.y = -13.2;
  g.add(terrace);
  const moss = new THREE.Mesh(CITY_GEO.box, mats.parkGrass);
  moss.scale.set(9.2, 0.8, 29);
  moss.position.y = -1.0;
  g.add(moss);
  for (let i = 0; i < 16; i++) {
    const bx = ((i % 4) - 1.5) * 2.0 + (Math.random() - 0.5) * 0.4;
    const bz = -11 + Math.floor(i / 4) * 7.2 + (Math.random() - 0.5) * 2.2;
    const bh = 10 + Math.random() * 8;
    const stalk = new THREE.Mesh(CITY_GEO.cyl, mats.bambooGreen);
    stalk.scale.set(0.24, bh, 0.24);
    stalk.position.set(bx, bh * 0.5 - 0.6, bz);
    stalk.rotation.z = (Math.random() - 0.5) * 0.09;
    g.add(stalk);
    const leaves = new THREE.Mesh(CITY_GEO.leafCardCluster, mats.planeLeafCard);
    leaves.position.set(bx, bh - 0.8, bz);
    leaves.scale.set(1.05, 0.72, 1.05);
    g.add(leaves);
  }
  const post = new THREE.Mesh(CITY_GEO.cyl, mats.parisStone);
  post.scale.set(0.32, 2.2, 0.32);
  post.position.set(2.6, 0.4, 0);
  g.add(post);
  const glow = new THREE.Mesh(CITY_GEO.box, mats.lampWarm);
  glow.scale.set(0.65, 0.65, 0.65);
  glow.position.set(2.6, 1.75, 0);
  g.add(glow);
  const cap = new THREE.Mesh(CITY_GEO.cone, mats.parisStone);
  cap.scale.set(0.95, 0.65, 0.95);
  cap.position.set(2.6, 2.4, 0);
  g.add(cap);
  return g;
}

// === DUBAI EXTRA STRUCTURES & NATURE ===

/** Iconic gleaming hollow torus ring Museum of the Future with glowing cyan calligraphy accent. */
export function buildMuseumOfTheFuture(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const mound = new THREE.Mesh(CITY_GEO.cyl, mats.parkGrass);
  mound.scale.set(18, 22, 13);
  mound.position.y = -11;
  g.add(mound);

  const ringGeo = new THREE.TorusGeometry(13.5, 4.4, 16, 40);
  ringGeo.scale(1.18, 0.92, 0.85);
  const ring = new THREE.Mesh(ringGeo, mats.burjSilver);
  ring.position.y = 13.5;
  ring.rotation.y = Math.PI / 2;
  g.add(ring);

  const accentGeo = new THREE.TorusGeometry(13.6, 0.55, 8, 40);
  accentGeo.scale(1.19, 0.93, 0.86);
  const glow = new THREE.Mesh(accentGeo, mats.tokyoCyan);
  glow.position.y = 13.5;
  glow.rotation.y = Math.PI / 2;
  g.add(glow);
  return g;
}

/** Sweeping Arabian golden sand dunes cradling a turquoise Oasis lagoon ringed with date palms. */
export function buildDesertOasisDunes(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const dune = new THREE.Mesh(CITY_GEO.sphere, mats.sandstoneWarm);
    const sx = 12 + (i === 1 ? 5 : 0);
    dune.scale.set(sx, 7.5 + i * 2.2, 15);
    dune.position.set((i - 1) * 8, -2, (i - 1) * 14);
    g.add(dune);
  }
  const oasis = new THREE.Mesh(CITY_GEO.cyl, mats.shardGlass);
  oasis.scale.set(6.5, 0.5, 10.5);
  oasis.position.set(0, -0.2, 0);
  g.add(oasis);
  for (let p = 0; p < 4; p++) {
    const pa = (p * Math.PI) / 2 + 0.4;
    const palm = buildPalmTree(mats);
    palm.position.set(Math.cos(pa) * 6.8, -0.2, Math.sin(pa) * 9.5);
    palm.scale.setScalar(0.95 + (p % 2) * 0.28);
    g.add(palm);
  }
  return g;
}

// === PARIS EXTRA STRUCTURES & NATURE ===

/** White travertine Sacré-Cœur Basilica crowning Montmartre hill with ovoid domes & bell tower. */
export function buildSacreCoeur(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const hill = new THREE.Mesh(CITY_GEO.cyl, mats.parkGrass);
  hill.scale.set(22, 26, 20);
  hill.position.y = -11;
  g.add(hill);
  const body = new THREE.Mesh(CITY_GEO.box, mats.marbleWhite);
  body.scale.set(20, 14, 16);
  body.position.y = 8;
  g.add(body);
  const mainDome = new THREE.Mesh(CITY_GEO.onionDome, mats.marbleWhite);
  mainDome.scale.set(5.4, 8.6, 5.4);
  mainDome.position.y = 14.5;
  g.add(mainDome);
  for (const sx of [-7.5, 7.5]) {
    const sideDome = new THREE.Mesh(CITY_GEO.onionDome, mats.marbleWhite);
    sideDome.scale.set(2.8, 5.0, 2.8);
    sideDome.position.set(sx, 14.5, 4.5);
    g.add(sideDome);
  }
  const bellTower = new THREE.Mesh(CITY_GEO.box, mats.marbleWhite);
  bellTower.scale.set(4.5, 18, 4.5);
  bellTower.position.set(0, 18, -9.5);
  g.add(bellTower);
  const spire = new THREE.Mesh(CITY_GEO.onionDome, mats.marbleWhite);
  spire.scale.set(2.4, 4.8, 2.4);
  spire.position.set(0, 26.8, -9.5);
  g.add(spire);
  return g;
}

/** Provence purple Lavender flower terrace lined with Mediterranean cypresses & warm Seine lamps. */
export function buildLavenderGarden(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const wall = new THREE.Mesh(CITY_GEO.box, mats.parisStone);
  wall.scale.set(10.5, 24, 34);
  wall.position.y = -13.2;
  g.add(wall);
  const turf = new THREE.Mesh(CITY_GEO.box, mats.parkGrass);
  turf.scale.set(9.8, 0.8, 33);
  turf.position.y = -1.0;
  g.add(turf);
  for (let r = -1; r <= 1; r++) {
    const row = new THREE.Mesh(CITY_GEO.box, mats.lavenderPurple);
    row.scale.set(1.65, 0.95, 29);
    row.position.set(r * 2.75, -0.35, 0);
    g.add(row);
  }
  for (const cz of [-12, 0, 12]) {
    const cy = buildCypressTree(mats);
    cy.position.set(-3.2, -0.5, cz);
    cy.scale.setScalar(1.05);
    g.add(cy);
  }
  return g;
}
