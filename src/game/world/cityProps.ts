import * as THREE from 'three';
import { GameTextures } from '../textures';
import { applyWorldCurve } from './curveShader';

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
  londonStone: THREE.MeshStandardMaterial;
  londonSlate: THREE.MeshStandardMaterial;
  londonBrick: THREE.MeshStandardMaterial;
  clockMat: THREE.MeshBasicMaterial;
  shardGlass: THREE.MeshStandardMaterial;
  eyeSteel: THREE.MeshStandardMaterial;
  eyePod: THREE.MeshBasicMaterial;
  redBox: THREE.MeshStandardMaterial;
  planeLeaf: THREE.MeshStandardMaterial;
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
  gulmoharRed: THREE.MeshStandardMaterial;
  barkDark: THREE.MeshStandardMaterial;
  lampWarm: THREE.MeshBasicMaterial;
  cableMat: THREE.LineBasicMaterial;
  foamMat: THREE.MeshBasicMaterial;
  dispose: () => void;
}

export function createCityMaterials(tex: GameTextures): CityMaterials {
  const nyGlass = new THREE.MeshStandardMaterial({
    map: tex.cityWindows,
    emissive: new THREE.Color('#ffd380'),
    emissiveMap: tex.cityWindows,
    emissiveIntensity: 0.44,
    roughness: 0.24,
    metalness: 0.65,
  });
  const nyStone = new THREE.MeshStandardMaterial({ color: '#4d5b73', roughness: 0.72, metalness: 0.18 });
  const nyDark = new THREE.MeshStandardMaterial({ color: '#1f293d', roughness: 0.56, metalness: 0.48 });
  const nyChrome = new THREE.MeshStandardMaterial({ color: '#cfd9e6', roughness: 0.22, metalness: 0.88 });
  const nyBeacon = new THREE.MeshBasicMaterial({ color: '#ff3b5c' });
  const libertyCopper = new THREE.MeshStandardMaterial({ color: '#58b0a1', roughness: 0.54, metalness: 0.36 });
  const torchGlow = new THREE.MeshBasicMaterial({ color: '#ffd966' });
  const parkGrass = new THREE.MeshStandardMaterial({ color: '#397d4d', roughness: 0.9 });
  const mapleGreen = new THREE.MeshStandardMaterial({ color: '#2d7a47', flatShading: true, roughness: 0.85 });
  const mapleAmber = new THREE.MeshStandardMaterial({ color: '#e68c2e', flatShading: true, roughness: 0.82 });
  const mapleCrimson = new THREE.MeshStandardMaterial({ color: '#c44536', flatShading: true, roughness: 0.84 });

  const londonStone = new THREE.MeshStandardMaterial({ color: '#c9b697', roughness: 0.74, metalness: 0.08 });
  const londonSlate = new THREE.MeshStandardMaterial({ color: '#2b405c', roughness: 0.46, metalness: 0.4 });
  const londonBrick = new THREE.MeshStandardMaterial({ color: '#8f4f47', roughness: 0.86, metalness: 0.05 });
  const clockMat = new THREE.MeshBasicMaterial({ map: tex.clockFace });
  const shardGlass = new THREE.MeshStandardMaterial({
    color: '#8cc4e8',
    emissive: '#1e3a5f',
    emissiveIntensity: 0.26,
    roughness: 0.14,
    metalness: 0.88,
  });
  const eyeSteel = new THREE.MeshStandardMaterial({ color: '#eef4fa', roughness: 0.3, metalness: 0.68 });
  const eyePod = new THREE.MeshBasicMaterial({ color: '#7dd3fc' });
  const redBox = new THREE.MeshStandardMaterial({ color: '#cf2a2a', roughness: 0.38, metalness: 0.2 });
  const planeLeaf = new THREE.MeshStandardMaterial({ color: '#367d4f', flatShading: true, roughness: 0.85 });

  const marbleWhite = new THREE.MeshStandardMaterial({ color: '#fffbf2', roughness: 0.36, metalness: 0.08 });
  const sandstoneWarm = new THREE.MeshStandardMaterial({ color: '#dc9367', roughness: 0.78, metalness: 0.06 });
  const sandstoneRed = new THREE.MeshStandardMaterial({ color: '#b04e40', roughness: 0.8, metalness: 0.06 });
  const sandstonePink = new THREE.MeshStandardMaterial({ color: '#e38276', roughness: 0.78, metalness: 0.05 });
  const goldFinial = new THREE.MeshStandardMaterial({ color: '#f5b942', roughness: 0.24, metalness: 0.88 });
  const marigoldGlow = new THREE.MeshBasicMaterial({ color: '#ffb32e' });
  const archDark = new THREE.MeshBasicMaterial({ color: '#3b2421' });
  const palmTrunk = new THREE.MeshStandardMaterial({ color: '#6b4d37', roughness: 0.94 });
  const palmLeaf = new THREE.MeshStandardMaterial({ color: '#2d8a56', roughness: 0.78, side: THREE.DoubleSide });
  const cypressDark = new THREE.MeshStandardMaterial({ color: '#1f5e3e', flatShading: true, roughness: 0.88 });
  const gulmoharRed = new THREE.MeshStandardMaterial({ color: '#e65539', flatShading: true, roughness: 0.82 });
  const barkDark = new THREE.MeshStandardMaterial({ color: '#4d3627', roughness: 0.94 });
  const lampWarm = new THREE.MeshBasicMaterial({ color: '#ffe299' });
  const cableMat = new THREE.LineBasicMaterial({ color: '#cbd5e1', transparent: true, opacity: 0.78 });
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
    londonStone, londonSlate, londonBrick, clockMat, shardGlass, eyeSteel, eyePod, redBox, planeLeaf,
    marbleWhite, sandstoneWarm, sandstoneRed, sandstonePink, goldFinial, marigoldGlow, archDark,
    palmTrunk, palmLeaf, cypressDark, gulmoharRed, barkDark, lampWarm, cableMat, foamMat,
  ];
  for (const m of all) applyWorldCurve(m);

  return {
    nyGlass, nyStone, nyDark, nyChrome, nyBeacon, libertyCopper, torchGlow,
    parkGrass, mapleGreen, mapleAmber, mapleCrimson,
    londonStone, londonSlate, londonBrick, clockMat, shardGlass, eyeSteel, eyePod, redBox, planeLeaf,
    marbleWhite, sandstoneWarm, sandstoneRed, sandstonePink, goldFinial, marigoldGlow, archDark,
    palmTrunk, palmLeaf, cypressDark, gulmoharRed, barkDark, lampWarm, cableMat, foamMat,
    dispose: () => all.forEach((m) => m.dispose()),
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

// Graceful arched drooping palm frond ribbon (ExtrudeGeometry along curve!)
function makePalmFrondGeo(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(0.42, 1.35, 0.28, 3.0);
  shape.quadraticCurveTo(0.08, 4.1, 0, 4.75);
  shape.quadraticCurveTo(-0.08, 4.1, -0.28, 3.0);
  shape.quadraticCurveTo(-0.42, 1.35, 0, 0);
  const geo = new THREE.ShapeGeometry(shape, 10);
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  // Bend gracefully downward along its length like a real coconut palm frond!
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const t = y / 4.75;
    const droop = -t * t * 2.35;
    const z = y * 0.88;
    const ny = Math.sin(t * 1.4) * 1.05 + droop;
    pos.setXYZ(i, pos.getX(i), ny, z);
  }
  geo.computeVertexNormals();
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
  const palette = [mats.mapleGreen, mats.mapleAmber, mats.mapleCrimson];
  const primary = palette[Math.floor(Math.random() * palette.length)];
  const secondary = primary === mats.mapleAmber ? mats.mapleCrimson : mats.mapleGreen;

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

    const lobe = new THREE.Mesh(CITY_GEO.leafBlob, i === 2 ? secondary : primary);
    lobe.position.set(Math.cos(a) * 1.12, 4.75 + (i % 2) * 0.35, Math.sin(a) * 1.12);
    lobe.scale.setScalar(0.95 + Math.random() * 0.32);
    g.add(lobe);
  }
  const top = new THREE.Mesh(CITY_GEO.leafBlob, primary);
  top.position.set(0, 5.55, 0);
  top.scale.set(1.38, 1.05, 1.25);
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
    const lobe = new THREE.Mesh(CITY_GEO.leafBlob, i % 2 === 0 ? mats.planeLeaf : mats.mapleGreen);
    lobe.position.set(Math.cos(a) * 0.95, 4.85 + (i % 2) * 0.3, Math.sin(a) * 0.95);
    lobe.scale.setScalar(1.05 + Math.random() * 0.25);
    g.add(lobe);
  }
  const top = new THREE.Mesh(CITY_GEO.leafBlob, mats.planeLeaf);
  top.position.set(0, 5.75, 0);
  top.scale.set(1.25, 0.95, 1.25);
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

/** Slender Mughal Charbagh garden cypress tree flanking Taj Mahal terraces. */
export function buildCypressTree(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const stem = new THREE.Mesh(CITY_GEO.cyl, mats.barkDark);
  stem.scale.set(0.14, 1.4, 0.14);
  stem.position.y = 0.65;
  g.add(stem);

  const spire = new THREE.Mesh(CITY_GEO.cypressGeo, mats.cypressDark);
  spire.position.y = 3.85;
  g.add(spire);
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

    const bloom = new THREE.Mesh(CITY_GEO.leafBlob, i === 1 ? mats.palmLeaf : mats.gulmoharRed);
    bloom.position.set(Math.cos(a) * 1.15, 4.65, Math.sin(a) * 1.15);
    bloom.scale.set(1.25, 0.65, 1.18);
    g.add(bloom);
  }
  const crown = new THREE.Mesh(CITY_GEO.leafBlob, mats.gulmoharRed);
  crown.position.set(0, 5.25, 0);
  crown.scale.set(1.45, 0.72, 1.35);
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
  const block = new THREE.Mesh(CITY_GEO.box, mats.londonBrick);
  block.scale.set(14, 26, 8);
  block.position.y = -11;
  g.add(block);
  const roof = new THREE.Mesh(CITY_GEO.box, mats.londonSlate);
  roof.scale.set(14.8, 3.2, 8.6);
  roof.position.y = 3.2;
  g.add(roof);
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

  // Flanking red-sandstone Mosque / Jawab wings + Mughal cypress rows!
  for (const sz of [-19, 19]) {
    const mosque = new THREE.Mesh(CITY_GEO.box, mats.sandstoneRed);
    mosque.scale.set(12, 10, 8);
    mosque.position.set(-4, 7, sz);
    g.add(mosque);
    const mdome = new THREE.Mesh(CITY_GEO.onionDome, mats.marbleWhite);
    mdome.scale.setScalar(2.4);
    mdome.position.set(-4, 12, sz);
    g.add(mdome);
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
