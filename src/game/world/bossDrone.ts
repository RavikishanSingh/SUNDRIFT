import * as THREE from 'three';

export interface BossDroneRig {
  group: THREE.Group;
  beamGroup: THREE.Group;
  telegraphMat: THREE.MeshBasicMaterial;
  laserMat: THREE.MeshBasicMaterial;
  rotors: THREE.Mesh[];
  coreMat: THREE.MeshBasicMaterial;
  dispose: () => void;
}

/**
 * Giant Rival Sky-Interceptor Boss Drone that stalks ahead on the skyway,
 * telegraphs lane laser sweeps, and bursts into shards when survived or rammed in Overdrive!
 */
export function buildBossDrone(): BossDroneRig {
  const group = new THREE.Group();
  group.visible = false;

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

  const armorDark = mat(new THREE.MeshPhysicalMaterial({ color: '#1b1d28', roughness: 0.36, metalness: 0.72, clearcoat: 0.45 }));
  const armorCrimson = mat(new THREE.MeshPhysicalMaterial({ color: '#b91c1c', roughness: 0.28, metalness: 0.54, clearcoat: 0.6 }));
  const coreMat = mat(new THREE.MeshBasicMaterial({ color: '#ff2e63' }));
  const whiteCore = mat(new THREE.MeshBasicMaterial({ color: '#fff0f5' }));
  const rotors: THREE.Mesh[] = [];

  // Central octagonal armored hull
  const hull = new THREE.Mesh(geo(new THREE.CylinderGeometry(2.1, 2.55, 1.35, 8)), armorDark);
  hull.rotation.x = Math.PI / 2;
  hull.scale.set(1.35, 1, 0.72);
  group.add(hull);

  // Dorsal crimson armor crest
  const crest = new THREE.Mesh(geo(new THREE.BoxGeometry(2.6, 0.48, 2.4)), armorCrimson);
  crest.position.set(0, 0.85, 0.1);
  group.add(crest);

  // Menacing glowing optic eye facing back toward the pilot (+Z)
  const eyeOuter = new THREE.Mesh(geo(new THREE.SphereGeometry(0.68, 16, 16)), coreMat);
  eyeOuter.scale.set(1.35, 0.72, 0.55);
  eyeOuter.position.set(0, -0.05, 1.15);
  group.add(eyeOuter);
  const eyePupil = new THREE.Mesh(geo(new THREE.SphereGeometry(0.32, 12, 12)), whiteCore);
  eyePupil.position.set(0, -0.05, 1.44);
  group.add(eyePupil);

  // Twin swept gunship wings & spinning turbine rotor pods
  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(geo(new THREE.BoxGeometry(3.4, 0.34, 1.9)), armorDark);
    wing.position.set(side * 3.5, 0.12, -0.1);
    wing.rotation.z = side * -0.18;
    wing.rotation.y = side * 0.18;
    group.add(wing);

    const trim = new THREE.Mesh(geo(new THREE.BoxGeometry(2.6, 0.12, 0.36)), armorCrimson);
    trim.position.set(side * 3.6, 0.32, 0.58);
    trim.rotation.z = side * -0.18;
    group.add(trim);

    const shroud = new THREE.Mesh(geo(new THREE.TorusGeometry(1.12, 0.16, 8, 24)), armorDark);
    shroud.rotation.x = Math.PI / 2;
    shroud.position.set(side * 4.85, 0.15, -0.15);
    group.add(shroud);

    const glowRing = new THREE.Mesh(geo(new THREE.TorusGeometry(0.95, 0.055, 6, 20)), coreMat);
    glowRing.rotation.x = Math.PI / 2;
    glowRing.position.set(side * 4.85, 0.05, -0.15);
    group.add(glowRing);

    const blade = new THREE.Mesh(geo(new THREE.BoxGeometry(1.9, 0.06, 0.24)), armorCrimson);
    blade.position.set(side * 4.85, 0.15, -0.15);
    group.add(blade);
    rotors.push(blade);
  }

  // Forward-firing lane telegraph warning strip & firing laser beam (positioned independently in world X!)
  const beamGroup = new THREE.Group();
  beamGroup.visible = false;

  const telegraphMat = mat(
    new THREE.MeshBasicMaterial({
      color: '#ff2e63',
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  const floorWarn = new THREE.Mesh(geo(new THREE.PlaneGeometry(3.2, 46)), telegraphMat);
  floorWarn.rotation.x = -Math.PI / 2;
  floorWarn.position.set(0, 0.11, 21);
  beamGroup.add(floorWarn);

  const laserMat = mat(
    new THREE.MeshBasicMaterial({
      color: '#ff4d6d',
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    }),
  );
  const laser = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.42, 0.42, 46, 10)), laserMat);
  laser.rotation.x = Math.PI / 2;
  laser.position.set(0, 1.45, 21);
  beamGroup.add(laser);

  const dispose = (): void => {
    for (const g of ownedGeo) g.dispose();
    for (const m of ownedMat) m.dispose();
  };

  return { group, beamGroup, telegraphMat, laserMat, rotors, coreMat, dispose };
}
