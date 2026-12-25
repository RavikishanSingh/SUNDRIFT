import * as THREE from 'three';
import { GameTextures } from '../textures';
import { applyWorldCurve } from './curveShader';

export interface CityMaterials {
  nyGlass: THREE.MeshStandardMaterial;
  nyStone: THREE.MeshStandardMaterial;
  nyDark: THREE.MeshStandardMaterial;
  nyBeacon: THREE.MeshBasicMaterial;
  libertyCopper: THREE.MeshStandardMaterial;
  torchGlow: THREE.MeshBasicMaterial;
  londonStone: THREE.MeshStandardMaterial;
  londonSlate: THREE.MeshStandardMaterial;
  londonBrick: THREE.MeshStandardMaterial;
  clockMat: THREE.MeshBasicMaterial;
  shardGlass: THREE.MeshStandardMaterial;
  eyeSteel: THREE.MeshStandardMaterial;
  eyePod: THREE.MeshBasicMaterial;
  marbleWhite: THREE.MeshStandardMaterial;
  sandstoneWarm: THREE.MeshStandardMaterial;
  sandstoneRed: THREE.MeshStandardMaterial;
  goldFinial: THREE.MeshStandardMaterial;
  marigoldGlow: THREE.MeshBasicMaterial;
  archDark: THREE.MeshBasicMaterial;
  palmTrunk: THREE.MeshStandardMaterial;
  palmLeaf: THREE.MeshStandardMaterial;
  foamMat: THREE.MeshBasicMaterial;
  dispose: () => void;
}

export function createCityMaterials(tex: GameTextures): CityMaterials {
  const nyGlass = new THREE.MeshStandardMaterial({
    map: tex.cityWindows,
    emissive: new THREE.Color('#ffd380'),
    emissiveMap: tex.cityWindows,
    emissiveIntensity: 0.42,
    roughness: 0.25,
    metalness: 0.65,
  });
  const nyStone = new THREE.MeshStandardMaterial({ color: '#4d5b73', roughness: 0.72, metalness: 0.18 });
  const nyDark = new THREE.MeshStandardMaterial({ color: '#1f293d', roughness: 0.6, metalness: 0.45 });
  const nyBeacon = new THREE.MeshBasicMaterial({ color: '#ff3b5c' });
  const libertyCopper = new THREE.MeshStandardMaterial({ color: '#58b0a1', roughness: 0.56, metalness: 0.35 });
  const torchGlow = new THREE.MeshBasicMaterial({ color: '#ffd966' });

  const londonStone = new THREE.MeshStandardMaterial({ color: '#c4b193', roughness: 0.76, metalness: 0.08 });
  const londonSlate = new THREE.MeshStandardMaterial({ color: '#2b405c', roughness: 0.48, metalness: 0.38 });
  const londonBrick = new THREE.MeshStandardMaterial({ color: '#8f4f47', roughness: 0.85, metalness: 0.05 });
  const clockMat = new THREE.MeshBasicMaterial({ map: tex.clockFace });
  const shardGlass = new THREE.MeshStandardMaterial({
    color: '#8cc4e8',
    emissive: '#1e3a5f',
    emissiveIntensity: 0.22,
    roughness: 0.14,
    metalness: 0.85,
  });
  const eyeSteel = new THREE.MeshStandardMaterial({ color: '#eef4fa', roughness: 0.32, metalness: 0.65 });
  const eyePod = new THREE.MeshBasicMaterial({ color: '#7dd3fc' });

  const marbleWhite = new THREE.MeshStandardMaterial({
    color: '#fffbf2',
    roughness: 0.38,
    metalness: 0.08,
  });
  const sandstoneWarm = new THREE.MeshStandardMaterial({ color: '#d98f64', roughness: 0.78, metalness: 0.06 });
  const sandstoneRed = new THREE.MeshStandardMaterial({ color: '#ad4f42', roughness: 0.8, metalness: 0.06 });
  const goldFinial = new THREE.MeshStandardMaterial({ color: '#f5b942', roughness: 0.25, metalness: 0.88 });
  const marigoldGlow = new THREE.MeshBasicMaterial({ color: '#ffb32e' });
  const archDark = new THREE.MeshBasicMaterial({ color: '#3b2421' });
  const palmTrunk = new THREE.MeshStandardMaterial({ color: '#6b4d37', roughness: 0.92 });
  const palmLeaf = new THREE.MeshStandardMaterial({ color: '#2d8a56', roughness: 0.8, side: THREE.DoubleSide });
  const foamMat = new THREE.MeshBasicMaterial({
    color: '#eefcff',
    transparent: true,
    opacity: 0.38,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const all = [
    nyGlass, nyStone, nyDark, nyBeacon, libertyCopper, torchGlow,
    londonStone, londonSlate, londonBrick, clockMat, shardGlass, eyeSteel, eyePod,
    marbleWhite, sandstoneWarm, sandstoneRed, goldFinial, marigoldGlow, archDark,
    palmTrunk, palmLeaf, foamMat,
  ];
  for (const m of all) applyWorldCurve(m);

  return {
    nyGlass, nyStone, nyDark, nyBeacon, libertyCopper, torchGlow,
    londonStone, londonSlate, londonBrick, clockMat, shardGlass, eyeSteel, eyePod,
    marbleWhite, sandstoneWarm, sandstoneRed, goldFinial, marigoldGlow, archDark,
    palmTrunk, palmLeaf, foamMat,
    dispose: () => all.forEach((m) => m.dispose()),
  };
}

function share<T extends THREE.BufferGeometry>(g: T): T {
  g.userData.shared = true;
  return g;
}

const CITY_GEO = {
  box: share(new THREE.BoxGeometry(1, 1, 1)),
  cyl: share(new THREE.CylinderGeometry(1, 1, 1, 10)),
  cone: share(new THREE.ConeGeometry(1, 1, 8)),
  sphere: share(new THREE.SphereGeometry(1, 10, 8)),
  clockPlane: share(new THREE.PlaneGeometry(3.4, 3.4)),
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
  minaret: share(new THREE.CylinderGeometry(0.45, 0.78, 1, 10)),
  foamRing: share(new THREE.RingGeometry(1.1, 1.5, 16)),
  palmFrond: share(new THREE.ConeGeometry(0.55, 4.2, 4).scale(1.0, 1.0, 0.14)),
};

// === NEW YORK LANDMARKS ===

export function buildSkyscraper(h: number, w: number, mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(CITY_GEO.box, mats.nyGlass);
  body.scale.set(w, h + 24, w * 0.92);
  body.position.y = h * 0.5 - 12;
  g.add(body);

  // Stepped Art-Deco crown setback
  const crown = new THREE.Mesh(CITY_GEO.box, mats.nyStone);
  crown.scale.set(w * 0.68, 4.2, w * 0.64);
  crown.position.y = h + 2.1;
  g.add(crown);

  const spire = new THREE.Mesh(CITY_GEO.cyl, mats.nyDark);
  spire.scale.set(0.24, 6.5, 0.24);
  spire.position.y = h + 7.2;
  g.add(spire);

  const light = new THREE.Mesh(CITY_GEO.sphere, mats.nyBeacon);
  light.scale.setScalar(0.42);
  light.position.y = h + 10.6;
  g.add(light);
  return g;
}

export function buildEmpireSpire(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const tiers: [number, number, number][] = [
    [14, 34, 6],
    [10, 24, 38],
    [6.5, 14, 57],
    [3.8, 7, 67],
  ];
  for (const [w, h, yCenter] of tiers) {
    const t = new THREE.Mesh(CITY_GEO.box, yCenter < 50 ? mats.nyGlass : mats.nyStone);
    t.scale.set(w, h, w * 0.88);
    t.position.y = yCenter - 12;
    g.add(t);
  }
  const mast = new THREE.Mesh(CITY_GEO.cyl, mats.nyStone);
  mast.scale.set(0.35, 16, 0.35);
  mast.position.y = 66;
  g.add(mast);

  const tip = new THREE.Mesh(CITY_GEO.sphere, mats.nyBeacon);
  tip.scale.setScalar(0.7);
  tip.position.y = 74.5;
  g.add(tip);
  return g;
}

export function buildLibertyBeacon(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(CITY_GEO.box, mats.nyStone);
  base.scale.set(9, 14, 9);
  base.position.y = -17;
  g.add(base);

  const pedestal = new THREE.Mesh(CITY_GEO.box, mats.londonStone);
  pedestal.scale.set(5.4, 10, 5.4);
  pedestal.position.y = -5;
  g.add(pedestal);

  const robe = new THREE.Mesh(CITY_GEO.cyl, mats.libertyCopper);
  robe.scale.set(1.6, 12.5, 1.5);
  robe.position.y = 6.2;
  g.add(robe);

  const head = new THREE.Mesh(CITY_GEO.sphere, mats.libertyCopper);
  head.scale.setScalar(1.25);
  head.position.y = 13.5;
  g.add(head);

  const arm = new THREE.Mesh(CITY_GEO.cyl, mats.libertyCopper);
  arm.scale.set(0.45, 7.2, 0.45);
  arm.position.set(1.6, 14.5, 0);
  arm.rotation.z = -0.22;
  g.add(arm);

  const torch = new THREE.Mesh(CITY_GEO.sphere, mats.torchGlow);
  torch.scale.setScalar(1.1);
  torch.position.set(2.4, 18.6, 0);
  g.add(torch);

  const foam = new THREE.Mesh(CITY_GEO.foamRing, mats.foamMat);
  foam.rotation.x = -Math.PI / 2;
  foam.scale.setScalar(5.8);
  foam.position.y = -23.1;
  g.add(foam);
  return g;
}

export function buildSuspensionTower(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const wallShape = new THREE.Shape();
  wallShape.moveTo(-7.5, -24);
  wallShape.lineTo(7.5, -24);
  wallShape.lineTo(6.4, 34);
  wallShape.lineTo(-6.4, 34);
  wallShape.closePath();

  for (const cx of [-3.1, 3.1]) {
    const arch = new THREE.Path();
    arch.moveTo(cx + 1.85, 4);
    arch.lineTo(cx + 1.85, 22);
    arch.absarc(cx, 22, 1.85, 0, Math.PI, false);
    arch.lineTo(cx - 1.85, 4);
    arch.closePath();
    wallShape.holes.push(arch);
  }
  const towerGeo = new THREE.ExtrudeGeometry(wallShape, { depth: 3.4, bevelEnabled: false });
  towerGeo.translate(0, 0, -1.7);
  const mesh = new THREE.Mesh(towerGeo, mats.nyStone);
  g.add(mesh);

  const cap = new THREE.Mesh(CITY_GEO.box, mats.nyDark);
  cap.scale.set(14.5, 2.2, 4.4);
  cap.position.y = 34.8;
  g.add(cap);
  return g;
}

// === LONDON LANDMARKS ===

export function buildBigBen(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(CITY_GEO.box, mats.londonStone);
  shaft.scale.set(6.8, 56, 6.8);
  shaft.position.y = 4;
  g.add(shaft);

  const clockBox = new THREE.Mesh(CITY_GEO.box, mats.londonStone);
  clockBox.scale.set(7.6, 8.2, 7.6);
  clockBox.position.y = 32;
  g.add(clockBox);

  // Illuminated clock faces on all 4 sides
  for (let i = 0; i < 4; i++) {
    const face = new THREE.Mesh(CITY_GEO.clockPlane, mats.clockMat);
    const a = (i * Math.PI) / 2;
    face.position.set(Math.sin(a) * 3.88, 32, Math.cos(a) * 3.88);
    face.rotation.y = a;
    g.add(face);
  }

  const spire = new THREE.Mesh(CITY_GEO.cone, mats.londonSlate);
  spire.scale.set(5.2, 16, 5.2);
  spire.position.y = 44;
  spire.rotation.y = Math.PI / 4;
  g.add(spire);

  const finial = new THREE.Mesh(CITY_GEO.cyl, mats.goldFinial);
  finial.scale.set(0.24, 5.2, 0.24);
  finial.position.y = 53.5;
  g.add(finial);
  return g;
}

export function buildLondonEye(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(CITY_GEO.box, mats.londonSlate);
  base.scale.set(14, 6, 8);
  base.position.y = -21;
  g.add(base);

  // Angled white A-frame support legs
  for (const sx of [-1, 1]) {
    const leg = new THREE.Mesh(CITY_GEO.cyl, mats.eyeSteel);
    leg.scale.set(0.58, 34, 0.58);
    leg.position.set(sx * 6.5, -2.5, 4.5);
    leg.rotation.z = sx * 0.28;
    leg.rotation.x = -0.14;
    g.add(leg);
  }

  // Spinning wheel assembly tagged on userData.rotor so TrackManager spins it!
  const wheel = new THREE.Group();
  wheel.position.set(0, 12.5, 0);

  const rimGeo = new THREE.TorusGeometry(20, 0.62, 8, 36);
  const rim = new THREE.Mesh(rimGeo, mats.eyeSteel);
  wheel.add(rim);

  const rimInner = new THREE.Mesh(new THREE.TorusGeometry(18.6, 0.28, 6, 36), mats.eyePod);
  wheel.add(rimInner);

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
    tower.scale.set(6.5, 46, 6.5);
    tower.position.set(sx * 11, -1, 0);
    g.add(tower);

    const roof = new THREE.Mesh(CITY_GEO.cone, mats.londonSlate);
    roof.scale.set(5.1, 11.5, 5.1);
    roof.position.set(sx * 11, 27.5, 0);
    roof.rotation.y = Math.PI / 4;
    g.add(roof);
  }
  const walkway = new THREE.Mesh(CITY_GEO.box, mats.londonSlate);
  walkway.scale.set(22, 2.2, 4.2);
  walkway.position.y = 18;
  g.add(walkway);

  const deck = new THREE.Mesh(CITY_GEO.box, mats.londonStone);
  deck.scale.set(34, 2.4, 5.2);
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
  // Elevated white marble river plinth
  const plinth = new THREE.Mesh(CITY_GEO.box, mats.marbleWhite);
  plinth.scale.set(30, 26, 26);
  plinth.position.y = -11;
  g.add(plinth);

  const main = new THREE.Mesh(CITY_GEO.box, mats.marbleWhite);
  main.scale.set(18, 16, 18);
  main.position.y = 10;
  g.add(main);

  // Dark recessed central iwan arch
  const iwan = new THREE.Mesh(CITY_GEO.box, mats.archDark);
  iwan.scale.set(6.5, 11.2, 0.4);
  iwan.position.set(0, 7.6, 9.1);
  g.add(iwan);
  const iwan2 = iwan.clone();
  iwan2.position.set(9.1, 7.6, 0);
  iwan2.rotation.y = Math.PI / 2;
  g.add(iwan2);

  // Iconic grand white marble onion dome + gilded finial
  const drum = new THREE.Mesh(CITY_GEO.cyl, mats.marbleWhite);
  drum.scale.set(5.4, 3.2, 5.4);
  drum.position.y = 19.6;
  g.add(drum);

  const dome = new THREE.Mesh(CITY_GEO.onionDome, mats.marbleWhite);
  dome.scale.setScalar(6.2);
  dome.position.y = 20.6;
  g.add(dome);

  const finial = new THREE.Mesh(CITY_GEO.cyl, mats.goldFinial);
  finial.scale.set(0.28, 5.2, 0.28);
  finial.position.y = 33.4;
  g.add(finial);

  // 4 slender white corner minarets
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const m = new THREE.Mesh(CITY_GEO.minaret, mats.marbleWhite);
      m.scale.set(1.2, 26, 1.2);
      m.position.set(sx * 12.6, 14, sz * 11.0);
      g.add(m);

      const cap = new THREE.Mesh(CITY_GEO.onionDome, mats.marbleWhite);
      cap.scale.setScalar(0.9);
      cap.position.set(sx * 12.6, 27.0, sz * 11.0);
      g.add(cap);

      const miniDome = new THREE.Mesh(CITY_GEO.onionDome, mats.marbleWhite);
      miniDome.scale.setScalar(1.9);
      miniDome.position.set(sx * 5.8, 18.0, sz * 5.8);
      g.add(miniDome);
    }
  }

  const foam = new THREE.Mesh(CITY_GEO.foamRing, mats.foamMat);
  foam.rotation.x = -Math.PI / 2;
  foam.scale.setScalar(17.5);
  foam.position.y = -23.1;
  g.add(foam);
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
  const arch = new THREE.Mesh(archGeo, mats.sandstoneWarm);
  g.add(arch);

  const cornice1 = new THREE.Mesh(CITY_GEO.box, mats.sandstoneRed);
  cornice1.scale.set(23.5, 2.0, 7.6);
  cornice1.position.y = 22.8;
  g.add(cornice1);

  const cornice2 = new THREE.Mesh(CITY_GEO.box, mats.sandstoneWarm);
  cornice2.scale.set(16.5, 2.2, 5.8);
  cornice2.position.y = 24.8;
  g.add(cornice2);

  // Warm eternal flame glow underneath
  const flame = new THREE.Mesh(CITY_GEO.sphere, mats.marigoldGlow);
  flame.scale.setScalar(0.95);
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
  lamp.scale.setScalar(0.9);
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

  // Blooming radial white marble petals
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

export function buildPalmTree(mats: CityMaterials): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(CITY_GEO.cyl, mats.palmTrunk);
  trunk.scale.set(0.32, 8.8, 0.32);
  trunk.position.y = 4.2;
  trunk.rotation.z = (Math.random() - 0.5) * 0.24;
  g.add(trunk);

  const crown = new THREE.Group();
  crown.position.set(-Math.sin(trunk.rotation.z) * 4.2, 8.4, 0);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI * 2) / 6;
    const frond = new THREE.Mesh(CITY_GEO.palmFrond, mats.palmLeaf);
    frond.position.set(Math.cos(a) * 1.9, -0.3, Math.sin(a) * 1.9);
    frond.rotation.y = -a + Math.PI / 2;
    frond.rotation.x = 1.15;
    crown.add(frond);
  }
  g.add(crown);
  return g;
}
