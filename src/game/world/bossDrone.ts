import * as THREE from 'three';

export interface BossDroneRig {
  group: THREE.Group;
  beamGroup: THREE.Group;
  telegraphMat: THREE.MeshBasicMaterial;
  railMat: THREE.MeshBasicMaterial;
  sightMat: THREE.MeshBasicMaterial;
  laserMat: THREE.MeshBasicMaterial;
  laserCoreMat: THREE.MeshBasicMaterial;
  muzzleMat: THREE.MeshBasicMaterial;
  muzzleMesh: THREE.Mesh;
  reticleMesh: THREE.Mesh;
  reticleMat: THREE.MeshBasicMaterial;
  hazardTex: THREE.CanvasTexture;
  rotors: THREE.Mesh[];
  coreMat: THREE.MeshBasicMaterial;
  wavePipMats: THREE.MeshBasicMaterial[];
  setWavesRemaining: (remaining: number) => void;
  setChargeVisual: (phase: 'enter' | 'telegraph' | 'fire' | 'recover', progress01: number, elapsed: number) => void;
  dispose: () => void;
}

function buildHazardStripeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, c.width, c.height);

  // Subtle crimson floor tint
  ctx.fillStyle = 'rgba(255, 36, 78, 0.28)';
  ctx.fillRect(0, 0, c.width, c.height);

  // Bold bright chevrons pointing downward (+Z toward pilot)
  ctx.strokeStyle = 'rgba(255, 224, 130, 0.92)';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let y = -64; y < 320; y += 64) {
    ctx.beginPath();
    ctx.moveTo(16, y);
    ctx.lineTo(64, y + 36);
    ctx.lineTo(112, y);
    ctx.stroke();
  }

  // Thin inner red warning rails near texture sides
  ctx.fillStyle = 'rgba(255, 46, 99, 0.72)';
  ctx.fillRect(0, 0, 8, c.height);
  ctx.fillRect(c.width - 8, 0, 8, c.height);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 8);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Giant Rival Sky-Interceptor Boss Drone that stalks 48m ahead on the skyway,
 * clearly telegraphs one locked lane with scrolling chevrons + shrinking reticle + sightline,
 * displays 3 wave pips on its hull, and bursts into shards when survived or rammed in Overdrive!
 */
export function buildBossDrone(): BossDroneRig {
  const group = new THREE.Group();
  group.visible = false;
  group.scale.setScalar(1.15);

  const ownedGeo: THREE.BufferGeometry[] = [];
  const ownedMat: THREE.Material[] = [];
  const geo = <T extends THREE.BufferGeometry>(g: T): T => {
    ownedGeo.push(g);
    return g;
  };
  const mat = <T extends THREE.Material>(m: T): T => {
    ownedMat.push(m);
    return m;
  };

  const armorDark = mat(
    new THREE.MeshPhysicalMaterial({ color: '#171923', roughness: 0.34, metalness: 0.76, clearcoat: 0.45 }),
  );
  const armorCrimson = mat(
    new THREE.MeshPhysicalMaterial({ color: '#dc2626', roughness: 0.26, metalness: 0.56, clearcoat: 0.65 }),
  );
  const coreMat = mat(new THREE.MeshBasicMaterial({ color: '#ff2e63' }));
  const whiteCore = mat(new THREE.MeshBasicMaterial({ color: '#fff5f7' }));
  const rotors: THREE.Mesh[] = [];

  // Central octagonal armored hull
  const hull = new THREE.Mesh(geo(new THREE.CylinderGeometry(2.1, 2.55, 1.35, 8)), armorDark);
  hull.rotation.x = Math.PI / 2;
  hull.scale.set(1.35, 1, 0.72);
  group.add(hull);

  // Dorsal crimson armor crest
  const crest = new THREE.Mesh(geo(new THREE.BoxGeometry(2.8, 0.52, 2.4)), armorCrimson);
  crest.position.set(0, 0.92, 0.1);
  group.add(crest);

  // 3 bright floating wave/attack HP pips mounted visibly above the hull facing the pilot
  const wavePipMats: THREE.MeshBasicMaterial[] = [];
  const pipBar = new THREE.Mesh(geo(new THREE.BoxGeometry(4.4, 0.26, 0.34)), armorDark);
  pipBar.position.set(0, 2.05, 0.45);
  group.add(pipBar);
  for (let i = 0; i < 3; i++) {
    const pm = mat(new THREE.MeshBasicMaterial({ color: '#ffbe3b' }));
    wavePipMats.push(pm);
    const pip = new THREE.Mesh(geo(new THREE.BoxGeometry(1.12, 0.28, 0.38)), pm);
    pip.position.set((i - 1) * 1.42, 2.05, 0.55);
    group.add(pip);
  }

  // Menacing glowing optic eye facing back toward the pilot (+Z)
  const eyeOuter = new THREE.Mesh(geo(new THREE.SphereGeometry(0.76, 16, 16)), coreMat);
  eyeOuter.scale.set(1.4, 0.76, 0.55);
  eyeOuter.position.set(0, -0.08, 1.15);
  group.add(eyeOuter);
  const eyePupil = new THREE.Mesh(geo(new THREE.SphereGeometry(0.36, 12, 12)), whiteCore);
  eyePupil.position.set(0, -0.08, 1.46);
  group.add(eyePupil);

  // Twin swept gunship wings & spinning turbine rotor pods
  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(geo(new THREE.BoxGeometry(3.6, 0.36, 1.95)), armorDark);
    wing.position.set(side * 3.55, 0.12, -0.1);
    wing.rotation.z = side * -0.18;
    wing.rotation.y = side * 0.18;
    group.add(wing);

    const trim = new THREE.Mesh(geo(new THREE.BoxGeometry(2.8, 0.14, 0.38)), armorCrimson);
    trim.position.set(side * 3.65, 0.34, 0.6);
    trim.rotation.z = side * -0.18;
    group.add(trim);

    const shroud = new THREE.Mesh(geo(new THREE.TorusGeometry(1.18, 0.17, 8, 24)), armorDark);
    shroud.rotation.x = Math.PI / 2;
    shroud.position.set(side * 5.05, 0.15, -0.15);
    group.add(shroud);

    const glowRing = new THREE.Mesh(geo(new THREE.TorusGeometry(0.98, 0.06, 6, 20)), coreMat);
    glowRing.rotation.x = Math.PI / 2;
    glowRing.position.set(side * 5.05, 0.04, -0.15);
    group.add(glowRing);

    const blade = new THREE.Mesh(geo(new THREE.BoxGeometry(1.98, 0.07, 0.25)), armorCrimson);
    blade.position.set(side * 5.05, 0.15, -0.15);
    group.add(blade);
    rotors.push(blade);
  }

  // Forward-firing lane telegraph warning strip & diagonal laser beam (locked to target lane X!)
  const beamGroup = new THREE.Group();
  beamGroup.visible = false;

  const hazardTex = buildHazardStripeTexture();
  const telegraphMat = mat(
    new THREE.MeshBasicMaterial({
      map: hazardTex,
      color: '#ffbe3b',
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  const floorWarn = new THREE.Mesh(geo(new THREE.PlaneGeometry(2.92, 56)), telegraphMat);
  floorWarn.rotation.x = -Math.PI / 2;
  floorWarn.position.set(0, 0.13, 28);
  beamGroup.add(floorWarn);

  // Crisp glowing left/right rails boxing in the exact danger lane
  const railMat = mat(
    new THREE.MeshBasicMaterial({
      color: '#ff3b6b',
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    }),
  );
  for (const side of [-1, 1]) {
    const rail = new THREE.Mesh(geo(new THREE.BoxGeometry(0.15, 0.09, 56)), railMat);
    rail.position.set(side * 1.48, 0.17, 28);
    beamGroup.add(rail);
  }

  // Target countdown reticle right ahead of the pilot (z = 36 → 12m ahead when boss is at -48m!)
  const reticleMat = mat(
    new THREE.MeshBasicMaterial({
      color: '#ffbe3b',
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    }),
  );
  const reticleMesh = new THREE.Mesh(geo(new THREE.TorusGeometry(1.18, 0.1, 8, 28)), reticleMat);
  reticleMesh.rotation.x = -Math.PI / 2;
  reticleMesh.position.set(0, 0.24, 36);
  beamGroup.add(reticleMesh);

  // Diagonal beam geometry from boss optic eye (0, 5.08, 1.65) down to road center (0, 1.0, 56)
  const muzzlePos = new THREE.Vector3(0, 5.08, 1.65);
  const targetPos = new THREE.Vector3(0, 1.0, 56);
  const beamDelta = new THREE.Vector3().subVectors(targetPos, muzzlePos);
  const beamLen = beamDelta.length();
  const beamMid = new THREE.Vector3().addVectors(muzzlePos, targetPos).multiplyScalar(0.5);
  const beamPitchX = Math.PI / 2 - Math.atan2(beamDelta.y, beamDelta.z);

  const muzzleMat = mat(
    new THREE.MeshBasicMaterial({
      color: '#ffbe3b',
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    }),
  );
  const muzzleMesh = new THREE.Mesh(geo(new THREE.SphereGeometry(0.62, 14, 14)), muzzleMat);
  muzzleMesh.position.copy(muzzlePos);
  beamGroup.add(muzzleMesh);

  // Thin lock-on sightline laser shown during telegraph
  const sightMat = mat(
    new THREE.MeshBasicMaterial({
      color: '#ffbe3b',
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    }),
  );
  const sightLine = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.085, 0.085, beamLen, 8)), sightMat);
  sightLine.rotation.x = beamPitchX;
  sightLine.position.copy(beamMid);
  beamGroup.add(sightLine);

  // Thick blazing crimson plasma beam + white-hot inner core shown during firing
  const laserMat = mat(
    new THREE.MeshBasicMaterial({
      color: '#ff2e63',
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  const laser = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.56, 0.42, beamLen, 12)), laserMat);
  laser.rotation.x = beamPitchX;
  laser.position.copy(beamMid);
  beamGroup.add(laser);

  const laserCoreMat = mat(
    new THREE.MeshBasicMaterial({
      color: '#fff5f7',
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
  );
  const laserCore = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.24, 0.18, beamLen, 8)), laserCoreMat);
  laserCore.rotation.x = beamPitchX;
  laserCore.position.copy(beamMid);
  beamGroup.add(laserCore);

  const setWavesRemaining = (remaining: number): void => {
    for (let i = 0; i < 3; i++) {
      const active = i < remaining;
      wavePipMats[i].color.set(active ? (remaining === 1 ? '#ff2e63' : '#ffbe3b') : '#2a2e3d');
    }
  };

  const setChargeVisual = (
    phase: 'enter' | 'telegraph' | 'fire' | 'recover',
    progress01: number,
    elapsed: number,
  ): void => {
    hazardTex.offset.y = -(elapsed * (phase === 'fire' ? 4.2 : 1.6 + progress01 * 2.4)) % 1;
    if (phase === 'telegraph') {
      beamGroup.visible = true;
      const urgent = progress01 > 0.65;
      const pulse = 0.5 + 0.5 * Math.sin(elapsed * (10 + progress01 * 22));
      telegraphMat.color.set(urgent ? '#ff2e63' : '#ffbe3b');
      telegraphMat.opacity = 0.35 + progress01 * 0.32 + pulse * 0.18;
      railMat.color.set(urgent ? '#ff2e63' : '#ff9f1c');
      railMat.opacity = 0.6 + pulse * 0.35;
      reticleMesh.visible = true;
      reticleMesh.scale.setScalar(1.35 - progress01 * 0.72);
      reticleMat.color.set(urgent ? '#ff2e63' : '#ffbe3b');
      reticleMat.opacity = 0.65 + pulse * 0.35;
      muzzleMesh.visible = true;
      muzzleMesh.scale.setScalar(0.55 + progress01 * 0.9 + pulse * 0.15);
      muzzleMat.color.set(urgent ? '#ff2e63' : '#ffbe3b');
      muzzleMat.opacity = 0.72 + pulse * 0.28;
      sightMat.color.set(urgent ? '#ff2e63' : '#ffbe3b');
      sightMat.opacity = 0.45 + progress01 * 0.48;
      laserMat.opacity = 0;
      laserCoreMat.opacity = 0;
      coreMat.color.set(urgent ? '#ff2e63' : '#ff9f1c');
    } else if (phase === 'fire') {
      beamGroup.visible = true;
      const flicker = 0.88 + 0.12 * Math.sin(elapsed * 48);
      telegraphMat.color.set('#ff2e63');
      telegraphMat.opacity = 0.78;
      railMat.color.set('#fff0f5');
      railMat.opacity = 0.95;
      reticleMesh.visible = true;
      reticleMesh.scale.setScalar(0.68);
      reticleMat.color.set('#fff0f5');
      reticleMat.opacity = 0.95;
      muzzleMesh.visible = true;
      muzzleMesh.scale.setScalar(1.55 * flicker);
      muzzleMat.color.set('#fff5f7');
      muzzleMat.opacity = 0.98;
      sightMat.opacity = 0;
      laserMat.opacity = 0.92 * flicker;
      laserCoreMat.opacity = 0.98;
      coreMat.color.set('#ff2e63');
    } else {
      beamGroup.visible = false;
      coreMat.color.set(phase === 'enter' ? '#ffbe3b' : '#64748b');
    }
  };

  const dispose = (): void => {
    hazardTex.dispose();
    for (const g of ownedGeo) g.dispose();
    for (const m of ownedMat) m.dispose();
  };

  return {
    group,
    beamGroup,
    telegraphMat,
    railMat,
    sightMat,
    laserMat,
    laserCoreMat,
    muzzleMat,
    muzzleMesh,
    reticleMesh,
    reticleMat,
    hazardTex,
    rotors,
    coreMat,
    wavePipMats,
    setWavesRemaining,
    setChargeVisual,
    dispose,
  };
}
