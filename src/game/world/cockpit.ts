import * as THREE from 'three';
import { CraftId, HazardAlertKind, LiveryDef } from '../types';

export interface CockpitUpdateState {
  dt: number;
  elapsed: number;
  visible: boolean;
  aspect: number;
  steerNorm: number; // -1 (left) .. +1 (right)
  pitchNorm: number; // -1 (duck/down) .. +1 (climb/up)
  speedKmh: number;
  speedRatio01: number;
  distance: number;
  combo: number;
  boostEnergy01: number;
  overdrive: boolean;
  sonicZone: boolean;
  shieldActive: boolean;
  ejectReady: boolean;
  jumping: boolean;
  ducking: boolean;
  hazardAlert: HazardAlertKind;
}

export interface CockpitRig {
  group: THREE.Group;
  setCraftAndLivery: (craftId: CraftId, livery: LiveryDef) => void;
  update: (state: CockpitUpdateState) => void;
  dispose: () => void;
}

interface ButtonHandle {
  mesh: THREE.Mesh;
  baseY: number;
  baseZ: number;
  axis: 'y' | 'z';
  activeMat: THREE.MeshBasicMaterial;
  idleMat: THREE.Material;
  kind: 'boost' | 'jump' | 'duck' | 'shield' | 'eject';
}

interface InteriorHandles {
  root: THREE.Group;
  steerGroup: THREE.Group;
  steerMode: 'stick' | 'yoke' | 'wheel' | 'ring' | 'stealth';
  throttleGroup: THREE.Group;
  pfdCanvas: HTMLCanvasElement;
  pfdCtx: CanvasRenderingContext2D;
  pfdTex: THREE.CanvasTexture;
  miniCanvas?: HTMLCanvasElement;
  miniCtx?: CanvasRenderingContext2D;
  miniTex?: THREE.CanvasTexture;
  speedBar: THREE.Mesh;
  boostBar: THREE.Mesh;
  warnLamps: THREE.Mesh[];
  buttons: ButtonHandle[];
  hudGlassMat: THREE.MeshBasicMaterial;
  shiftLeds: THREE.Mesh[];
  accentHex: string;
  secondaryHex: string;
  themeStyle: CraftId;
  baseSteerY: number;
  baseSteerZ: number;
  baseThrottleZ: number;
}

// --- Procedural Aerospace PBR Textures (zero external downloads!) ---

function makeCarbonWeaveTextures(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const bc = document.createElement('canvas');
  bc.width = size;
  bc.height = size;
  const bctx = bc.getContext('2d')!;

  const step = 8;
  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      const diag = ((x + y) / step) % 2 === 0;
      ctx.fillStyle = diag ? '#1b2330' : '#0f141d';
      ctx.fillRect(x, y, step, step);
      ctx.fillStyle = diag ? 'rgba(130, 165, 210, 0.14)' : 'rgba(255, 255, 255, 0.03)';
      ctx.fillRect(x + 1, y + 1, step - 2, step * 0.45);
      bctx.fillStyle = diag ? '#d8d8d8' : '#303030';
      bctx.fillRect(x, y, step, step);
    }
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(4, 2);
  map.colorSpace = THREE.SRGBColorSpace;
  const bump = new THREE.CanvasTexture(bc);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(4, 2);
  return { map, bump };
}

function makeBrushedMetalTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#9aa6b5';
  ctx.fillRect(0, 0, c.width, c.height);
  for (let y = 0; y < c.height; y++) {
    const shade = 138 + Math.floor(Math.sin(y * 1.9) * 14 + (Math.random() - 0.5) * 16);
    ctx.fillStyle = `rgb(${shade},${shade + 4},${shade + 10})`;
    ctx.fillRect(0, y, c.width, 1);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeAlcantaraTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#1e232c';
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 650; i++) {
    const x = Math.random() * 128;
    const y = Math.random() * 128;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.28)';
    ctx.fillRect(x, y, 2, 2);
  }
  // Subtle micro-perforation dots like luxury sport steering grips
  ctx.fillStyle = 'rgba(0,0,0,0.52)';
  for (let y = 6; y < 128; y += 10) {
    for (let x = 6; x < 128; x += 10) {
      ctx.fillRect(x, y, 2, 2);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeStaticMfdTexture(accentHex: string, secondaryHex: string, variant: 'radar' | 'core'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 144;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#040b16';
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.strokeStyle = 'rgba(130, 215, 255, 0.14)';
  ctx.lineWidth = 1;
  for (let x = 16; x < c.width; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, c.height);
    ctx.stroke();
  }
  for (let y = 16; y < c.height; y += 24) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(c.width, y);
    ctx.stroke();
  }

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 3;
  ctx.strokeRect(4, 4, c.width - 8, c.height - 8);

  if (variant === 'radar') {
    const cx = 128;
    const cy = 74;
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 1.6;
    for (const r of [18, 36, 54]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx - 42, cy - 42);
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + 42, cy - 42);
    ctx.stroke();
    ctx.fillStyle = secondaryHex;
    for (const [bx, by] of [
      [cx - 18, cy - 26],
      [cx + 22, cy - 14],
      [cx + 8, cy - 38],
    ]) {
      ctx.beginPath();
      ctx.arc(bx, by, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = accentHex;
    ctx.font = 'bold 13px monospace';
    ctx.fillText('TRACK RADAR', 12, 22);
  } else {
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(128, 76, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = secondaryHex;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(128, 76, 21, -Math.PI * 0.4, Math.PI * 1.15);
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 === 0 ? accentHex : secondaryHex;
      ctx.fillRect(16, 38 + i * 20, 48 - i * 4, 8);
      ctx.fillRect(192, 38 + i * 20, 38 + (i % 2) * 10, 8);
    }
    ctx.fillStyle = accentHex;
    ctx.font = 'bold 13px monospace';
    ctx.fillText('SOLAR CORE', 12, 22);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Draws crisp, high-contrast live OLED avionics & giant digital KM/H speedometer (~15 Hz). */
function drawLivePfd(h: InteriorHandles, s: CockpitUpdateState): void {
  const ctx = h.pfdCtx;
  const w = h.pfdCanvas.width;
  const ht = h.pfdCanvas.height;
  const accent = s.overdrive ? '#ff4ca6' : s.sonicZone ? '#ff80c8' : h.accentHex;
  const sec = h.secondaryHex;

  ctx.fillStyle =
    h.themeStyle === 'apex'
      ? '#0a0513'
      : h.themeStyle === 'titan'
        ? '#120c05'
        : h.themeStyle === 'solaris'
          ? '#041417'
          : '#040e1a';
  ctx.fillRect(0, 0, w, ht);

  // Subtle tilting artificial horizon
  ctx.save();
  ctx.translate(w / 2, ht / 2);
  ctx.rotate(-s.steerNorm * 0.24);
  ctx.translate(0, s.pitchNorm * 14);
  ctx.fillStyle = h.themeStyle === 'titan' ? 'rgba(255, 196, 66, 0.08)' : 'rgba(56, 232, 245, 0.075)';
  ctx.fillRect(-w, -ht, w * 2, ht);
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-w * 0.44, 0);
  ctx.lineTo(-w * 0.2, 0);
  ctx.moveTo(w * 0.2, 0);
  ctx.lineTo(w * 0.44, 0);
  ctx.stroke();
  ctx.restore();

  // Sharp dual border bezel
  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  ctx.strokeRect(4, 4, w - 8, ht - 8);
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(11, 11, w - 22, ht - 22);

  // Top telemetry bar
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fillRect(10, 10, w - 20, 28);
  ctx.font = 'bold 17px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = sec;
  ctx.textAlign = 'left';
  ctx.fillText(`${s.distance} M`, 22, 30);
  ctx.textAlign = 'center';
  ctx.fillStyle = s.overdrive ? '#ff80c8' : s.combo > 1 ? '#fde047' : '#e2e8f0';
  ctx.fillText(s.overdrive ? 'OVERDRIVE' : s.sonicZone ? 'SONIC 2×' : `COMBO ×${s.combo}`, w / 2, 30);
  ctx.textAlign = 'right';
  ctx.fillStyle = s.shieldActive ? '#38e8f5' : s.ejectReady ? '#fbbf24' : '#64748b';
  ctx.fillText(s.shieldActive ? 'SHIELD ON' : s.ejectReady ? 'EJECT RDY' : 'EJECT 0', w - 22, 30);

  // Curved radial speedometer arc
  const cx = w / 2;
  const cy = ht * 0.65;
  const r = 68;
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI * 0.88, Math.PI * 2.12);
  ctx.stroke();

  const spdFrac = Math.min(1, s.overdrive ? 1 : Math.max(0.06, s.speedRatio01));
  ctx.strokeStyle = accent;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI * 0.88, Math.PI * (0.88 + 1.24 * spdFrac));
  ctx.stroke();
  ctx.lineCap = 'butt';

  // High-contrast center digital speed readout
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 72px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.round(s.speedKmh)), cx, cy + 16);
  ctx.fillStyle = accent;
  ctx.font = '800 16px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('KM/H', cx, cy + 38);

  // Left vertical Boost Energy Bar
  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  ctx.fillRect(28, 56, 26, 118);
  const bH = Math.round(118 * Math.min(1, s.overdrive ? 1 : s.boostEnergy01));
  ctx.fillStyle = s.overdrive ? '#ff4ca6' : s.boostEnergy01 >= 0.5 ? '#2be69a' : '#ffcb42';
  ctx.fillRect(28, 174 - bH, 26, bH);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('BST', 28, 50);
  ctx.fillText(`${Math.round(s.boostEnergy01 * 100)}%`, 62, 170);

  // Right vertical G-Force / Bank ladder
  ctx.textAlign = 'right';
  ctx.fillStyle = '#e2e8f0';
  ctx.fillText('BANK', w - 26, 50);
  for (let i = 0; i < 5; i++) {
    const active = Math.abs(s.steerNorm) >= (i + 1) * 0.18;
    const by = 64 + i * 22;
    ctx.fillStyle = active ? (s.steerNorm > 0 ? '#38e8f5' : '#ffcb42') : 'rgba(255,255,255,0.12)';
    ctx.fillRect(w - 58, by, 32, 12);
  }

  // Blinking hazard alert chip right inside the OLED screen
  if (s.hazardAlert !== 'none' && Math.floor(s.elapsed * 9) % 2 === 0) {
    const label =
      s.hazardAlert === 'jump'
        ? '▲ JUMP'
        : s.hazardAlert === 'duck'
          ? '▼ DUCK'
          : s.hazardAlert === 'smash'
            ? '⚡ SMASH'
            : '◀ DODGE ▶';
    ctx.fillStyle = s.hazardAlert === 'smash' ? '#fbbf24' : '#ff5a43';
    ctx.fillRect(cx - 88, ht - 34, 176, 26);
    ctx.fillStyle = '#090f1a';
    ctx.font = '900 17px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, cx, ht - 15);
  }

  h.pfdTex.needsUpdate = true;

  if (h.miniCtx && h.miniCanvas && h.miniTex) {
    const mc = h.miniCtx;
    mc.fillStyle = '#040b16';
    mc.fillRect(0, 0, h.miniCanvas.width, h.miniCanvas.height);
    mc.strokeStyle = accent;
    mc.lineWidth = 3;
    mc.strokeRect(2, 2, h.miniCanvas.width - 4, h.miniCanvas.height - 4);
    mc.fillStyle = '#ffffff';
    mc.font = '900 44px "Segoe UI", sans-serif';
    mc.textAlign = 'center';
    mc.fillText(String(Math.round(s.speedKmh)), h.miniCanvas.width / 2, 52);
    mc.fillStyle = accent;
    mc.font = 'bold 14px monospace';
    mc.fillText(`×${s.combo}  ${Math.round(s.boostEnergy01 * 100)}%`, h.miniCanvas.width / 2, 74);
    h.miniTex.needsUpdate = true;
  }
}

/**
 * Builds 5 high-visibility, PBR-textured, tiered luxury 3D jet cockpit interiors:
 * - Upper ~75% of the windshield is wide open for crystal-clear lane & obstacle visibility!
 * - Higher-tier crafts progressively feature richer carbon/ceramic/gold trim, larger glass suites, and glowing controls.
 */
export function buildCockpitRig(initialCraft: CraftId, initialLivery: LiveryDef): CockpitRig {
  const group = new THREE.Group();
  group.visible = false;

  const inertial = new THREE.Group();
  group.add(inertial);

  // Subtle balanced cockpit lighting (bright enough to catch carbon weave, brushed metal & pilot armor)
  const topFill = new THREE.PointLight('#eef8ff', 2.4, 5.8, 1.3);
  topFill.position.set(0, 0.3, -0.45);
  inertial.add(topFill);

  const mfdBounce = new THREE.PointLight('#38e8f5', 1.4, 2.8, 1.5);
  mfdBounce.position.set(0, -0.28, -0.68);
  inertial.add(mfdBounce);

  const ownedGeos: THREE.BufferGeometry[] = [];
  const ownedMats: THREE.Material[] = [];
  const ownedTex: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    ownedGeos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    ownedMats.push(m);
    return m;
  };

  // Procedural Aerospace PBR Textures
  const carbon = makeCarbonWeaveTextures();
  const brushedMetalTex = makeBrushedMetalTexture();
  const alcantaraTex = makeAlcantaraTexture();
  ownedTex.push(carbon.map, carbon.bump, brushedMetalTex, alcantaraTex);

  const hullPrimary = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: initialLivery.primary,
      roughness: 0.32,
      metalness: 0.28,
      clearcoat: 0.62,
      clearcoatRoughness: 0.18,
    }),
  );
  const hullSecondary = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: initialLivery.secondary,
      roughness: 0.32,
      metalness: 0.42,
      clearcoat: 0.56,
      clearcoatRoughness: 0.2,
    }),
  );
  const hullAccent = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: initialLivery.accent,
      roughness: 0.28,
      metalness: 0.28,
      clearcoat: 0.62,
    }),
  );
  const carbonDashMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: carbon.map,
      bumpMap: carbon.bump,
      bumpScale: 0.012,
      roughness: 0.44,
      metalness: 0.28,
      clearcoat: 0.35,
      clearcoatRoughness: 0.28,
    }),
  );
  const stealthCarbonMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#181e2c',
      map: carbon.map,
      bumpMap: carbon.bump,
      bumpScale: 0.016,
      roughness: 0.52,
      metalness: 0.48,
      clearcoat: 0.22,
    }),
  );
  const deepTub = trackMat(
    new THREE.MeshStandardMaterial({ color: '#0b1018', roughness: 0.86, metalness: 0.22 }),
  );
  const alcantaraGrip = trackMat(
    new THREE.MeshStandardMaterial({ map: alcantaraTex, roughness: 0.9, metalness: 0.06 }),
  );
  const brushedTitanium = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#b4c0cf',
      map: brushedMetalTex,
      roughness: 0.26,
      metalness: 0.88,
    }),
  );
  const champagneGold = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#d9b56c',
      map: brushedMetalTex,
      roughness: 0.24,
      metalness: 0.86,
      clearcoat: 0.45,
    }),
  );
  const pearlLacquer = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#f1f6fa',
      roughness: 0.16,
      metalness: 0.12,
      clearcoat: 0.9,
      clearcoatRoughness: 0.08,
    }),
  );
  const stealthGoldEdge = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#322b1e',
      roughness: 0.28,
      metalness: 0.9,
      clearcoat: 0.6,
    }),
  );
  const gloveSuitMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#1b2432', map: alcantaraTex, roughness: 0.78, metalness: 0.12 }),
  );
  const gloveArmMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#2b3546', roughness: 0.8, metalness: 0.16 }),
  );
  const knuckleArmorMat = trackMat(
    new THREE.MeshPhysicalMaterial({ color: '#52627a', roughness: 0.34, metalness: 0.72, clearcoat: 0.4 }),
  );

  const barBgMat = trackMat(new THREE.MeshBasicMaterial({ color: '#08111e' }));
  const speedBarMat = trackMat(new THREE.MeshBasicMaterial({ color: '#38e8f5' }));
  const boostBarMat = trackMat(new THREE.MeshBasicMaterial({ color: '#ffbe3b' }));
  const warnOffMat = trackMat(new THREE.MeshBasicMaterial({ color: '#334155' }));
  const warnOnMat = trackMat(new THREE.MeshBasicMaterial({ color: '#ff5a43' }));
  const cyanGlow = trackMat(new THREE.MeshBasicMaterial({ color: '#38e8f5' }));
  const goldGlow = trackMat(new THREE.MeshBasicMaterial({ color: '#ffcb42' }));
  const emeraldGlow = trackMat(new THREE.MeshBasicMaterial({ color: '#2be6b5' }));
  const magentaGlow = trackMat(new THREE.MeshBasicMaterial({ color: '#ff4ca6' }));
  const whiteFlare = trackMat(new THREE.MeshBasicMaterial({ color: '#ffffff' }));

  const makeStaticMfd = (accent: string, sec: string, variant: 'radar' | 'core'): THREE.MeshBasicMaterial => {
    const t = makeStaticMfdTexture(accent, sec, variant);
    ownedTex.push(t);
    return trackMat(new THREE.MeshBasicMaterial({ map: t }));
  };

  /** Sculpted articulated pilot hand with armored knuckle plate & telemetry wrist cuff on higher tiers. */
  const buildPilotHand = (side: -1 | 1, pose: 'gripVertical' | 'gripThrottle', luxuryTier: number): THREE.Group => {
    const hand = new THREE.Group();
    const s = side;
    const cuffMat = luxuryTier >= 4 ? magentaGlow : luxuryTier >= 3 ? goldGlow : luxuryTier >= 2 ? emeraldGlow : hullAccent;

    if (pose === 'gripVertical') {
      const palm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 0.066, 0.044)), gloveSuitMat);
      palm.position.set(s * 0.012, 0, 0.01);
      hand.add(palm);

      const knuckles = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.054, 0.022, 0.02)), luxuryTier >= 3 ? brushedTitanium : knuckleArmorMat);
      knuckles.position.set(s * 0.015, 0.018, 0.032);
      hand.add(knuckles);

      for (let i = 0; i < 4; i++) {
        const finger = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.007, 0.022, 4, 6)), alcantaraGrip);
        finger.rotation.z = Math.PI / 2;
        finger.position.set(s * -0.01, 0.022 - i * 0.014, -0.017);
        hand.add(finger);
      }

      const thumb = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.008, 0.02, 4, 6)), gloveSuitMat);
      thumb.position.set(s * -0.016, 0.03, 0.02);
      thumb.rotation.z = s * 0.48;
      hand.add(thumb);

      const cuff = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.033, 0.036, 0.024, 12)), cuffMat);
      cuff.rotation.x = Math.PI / 2;
      cuff.rotation.z = s * -0.35;
      cuff.position.set(s * 0.036, -0.036, 0.066);
      hand.add(cuff);

      const sleeve = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.034, 0.048, 0.36, 12)), gloveArmMat);
      sleeve.rotation.x = Math.PI / 2 - 0.25;
      sleeve.rotation.z = s * -0.38;
      sleeve.position.set(s * 0.11, -0.098, 0.21);
      hand.add(sleeve);
    } else {
      const palm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.07, 0.026, 0.066)), gloveSuitMat);
      palm.position.set(0, 0.02, 0.015);
      hand.add(palm);

      const knuckles = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.064, 0.015, 0.02)), knuckleArmorMat);
      knuckles.position.set(0, 0.034, -0.008);
      hand.add(knuckles);

      for (let i = 0; i < 4; i++) {
        const finger = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.0065, 0.018, 4, 6)), alcantaraGrip);
        finger.position.set(-0.024 + i * 0.016, 0.012, -0.026);
        hand.add(finger);
      }

      const cuff = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.033, 0.036, 0.024, 12)), cuffMat);
      cuff.rotation.x = Math.PI / 2;
      cuff.position.set(-0.012, 0.004, 0.076);
      hand.add(cuff);

      const sleeve = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.036, 0.05, 0.34, 12)), gloveArmMat);
      sleeve.rotation.x = Math.PI / 2 - 0.22;
      sleeve.rotation.z = 0.22;
      sleeve.position.set(-0.056, -0.045, 0.23);
      hand.add(sleeve);
    }

    return hand;
  };

  /** Tactile illuminated cockpit button bank positioned neatly under the PFD — zero visibility loss! */
  const addConsoleButtons = (
    parent: THREE.Group,
    buttons: ButtonHandle[],
    y: number,
    z: number,
    rotX: number,
    spread: number,
  ): void => {
    const specs: Array<{ x: number; w: number; h: number; idle: THREE.Material; active: THREE.MeshBasicMaterial; kind: ButtonHandle['kind'] }> = [
      { x: -spread, w: 0.05, h: 0.022, idle: warnOffMat, active: emeraldGlow, kind: 'jump' },
      { x: -spread * 0.52, w: 0.05, h: 0.022, idle: warnOffMat, active: cyanGlow, kind: 'duck' },
      { x: 0, w: 0.076, h: 0.026, idle: hullAccent, active: whiteFlare, kind: 'boost' },
      { x: spread * 0.52, w: 0.05, h: 0.022, idle: warnOffMat, active: cyanGlow, kind: 'shield' },
      { x: spread, w: 0.05, h: 0.022, idle: warnOffMat, active: goldGlow, kind: 'eject' },
    ];
    for (const sp of specs) {
      const bezel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(sp.w + 0.014, sp.h + 0.01, 0.012)), deepTub);
      bezel.position.set(sp.x, y, z - 0.004);
      bezel.rotation.x = rotX;
      parent.add(bezel);

      const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(sp.w, sp.h, 0.016)), sp.idle);
      cap.position.set(sp.x, y, z + 0.006);
      cap.rotation.x = rotX;
      parent.add(cap);
      buttons.push({
        mesh: cap,
        baseY: y,
        baseZ: z + 0.006,
        axis: 'z',
        activeMat: sp.active,
        idleMat: sp.idle,
        kind: sp.kind,
      });
    }
  };

  /** Ultra-wide open canopy arch pushed tightly to screen edges for maximum unobstructed view! */
  const buildWideCanopyFrame = (
    root: THREE.Group,
    mat: THREE.Material,
    trimMat: THREE.Material,
    edgeX: number,
    topY: number,
    pillarW: number,
    zDepth: number,
    tilt: number,
    faceted = false,
  ): void => {
    for (const side of [-1, 1]) {
      const p = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(pillarW, 1.15, 0.048)), mat);
      p.position.set(side * edgeX, 0.04, zDepth);
      p.rotation.z = side * tilt;
      p.rotation.y = side * -0.18;
      root.add(p);

      // Machined bolt/latch pins for photorealistic aerospace detailing
      for (const ly of [-0.08, 0.18]) {
        const rivet = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.01, 0.01, 0.025, 8)), trimMat);
        rivet.rotation.z = Math.PI / 2;
        rivet.position.set(side * (edgeX - side * 0.01), ly, zDepth + 0.014);
        root.add(rivet);
      }
    }
    if (faceted) {
      for (const side of [-1, 1]) {
        const brow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.84, pillarW * 0.85, 0.048)), mat);
        brow.position.set(side * (edgeX * 0.44), topY + 0.02, zDepth - 0.04);
        brow.rotation.z = side * -0.1;
        root.add(brow);
      }
    } else {
      const top = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(edgeX * 2.04, pillarW * 0.8, 0.048)), mat);
      top.position.set(0, topY, zDepth - 0.03);
      root.add(top);
    }
  };

  /** Low-slung cockpit side sills tucked gracefully at lower outer corners. */
  const addLowSideTub = (root: THREE.Group, mat: THREE.Material, trimMat: THREE.Material, xSpan: number): void => {
    for (const side of [-1, 1]) {
      const sill = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.2, 0.68)), mat);
      sill.position.set(side * xSpan, -0.45, -0.78);
      sill.rotation.z = side * -0.22;
      sill.rotation.y = side * -0.18;
      root.add(sill);
      const rail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.028, 0.016, 0.66)), trimMat);
      rail.position.set(side * (xSpan - 0.06), -0.35, -0.78);
      rail.rotation.y = side * -0.18;
      root.add(rail);
    }
  };

  const addGaugeStrip = (
    parent: THREE.Group,
    x: number,
    y: number,
    z: number,
    width: number,
    rotX: number,
  ): { speedBar: THREE.Mesh; boostBar: THREE.Mesh } => {
    const bgA = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(width, 0.015, 0.01)), barBgMat);
    bgA.position.set(x, y + 0.012, z);
    bgA.rotation.x = rotX;
    parent.add(bgA);
    const speedBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(width * 0.96, 0.009, 0.012)), speedBarMat);
    speedBar.position.set(x, y + 0.012, z + 0.002);
    speedBar.rotation.x = rotX;
    parent.add(speedBar);

    const bgB = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(width, 0.015, 0.01)), barBgMat);
    bgB.position.set(x, y - 0.009, z);
    bgB.rotation.x = rotX;
    parent.add(bgB);
    const boostBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(width * 0.96, 0.009, 0.012)), boostBarMat);
    boostBar.position.set(x, y - 0.009, z + 0.002);
    boostBar.rotation.x = rotX;
    parent.add(boostBar);

    return { speedBar, boostBar };
  };

  const makeLivePfdSurface = (): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; tex: THREE.CanvasTexture; mat: THREE.MeshBasicMaterial } => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 220;
    const ctx = canvas.getContext('2d')!;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    ownedTex.push(tex);
    const mat = trackMat(new THREE.MeshBasicMaterial({ map: tex }));
    return { canvas, ctx, tex, mat };
  };

  const buildInterior = (id: CraftId): InteriorHandles => {
    const root = new THREE.Group();
    const steerGroup = new THREE.Group();
    const throttleGroup = new THREE.Group();
    const warnLamps: THREE.Mesh[] = [];
    const shiftLeds: THREE.Mesh[] = [];
    const buttons: ButtonHandle[] = [];
    const pfd = makeLivePfdSurface();
    let miniCanvas: HTMLCanvasElement | undefined;
    let miniCtx: CanvasRenderingContext2D | undefined;
    let miniTex: THREE.CanvasTexture | undefined;
    let speedBar: THREE.Mesh;
    let boostBar: THREE.Mesh;
    let hudGlassMat: THREE.MeshBasicMaterial;
    let steerMode: InteriorHandles['steerMode'] = 'stick';
    let accentHex = '#38e8f5';
    let secondaryHex = '#ffcb42';

    // Subtle non-obstructive clear combiner edge tint (opacity 0.055 so track stays razor-sharp!)
    const makeHudGlass = (color: string, w: number, h: number, y: number, z: number): THREE.MeshBasicMaterial => {
      const m = trackMat(
        new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: 0.05,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      );
      const pane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(w, h)), m);
      pane.position.set(0, y, z);
      pane.rotation.x = -0.22;
      root.add(pane);
      const rim = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(w + 0.02, 0.012, 0.014)),
        color === '#ff4ca6' ? magentaGlow : color === '#ffcb42' ? goldGlow : cyanGlow,
      );
      rim.position.set(0, y - h * 0.5, z + 0.01);
      root.add(rim);
      return m;
    };

    if (id === 'valkyrie') {
      // === TIER 1 · VALKYRIE MK-I (0 ◆): Tactical Fighter HOTAS Stick + Wide Clear Bubble ===
      steerMode = 'stick';
      accentHex = '#38e8f5';
      secondaryHex = '#ffcb42';
      buildWideCanopyFrame(root, carbonDashMat, brushedTitanium, 0.88, 0.56, 0.032, -0.78, 0.22);
      addLowSideTub(root, carbonDashMat, hullSecondary, 0.72);

      // Low-profile nose peeking softly beneath horizon
      const nose = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.28, 0.94, 8)), hullPrimary);
      nose.rotation.x = -Math.PI / 2;
      nose.scale.set(1.18, 1, 0.3);
      nose.position.set(0, -0.44, -1.62);
      root.add(nose);
      const stripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.068, 0.018, 0.74)), hullAccent);
      stripe.position.set(0, -0.365, -1.52);
      root.add(stripe);

      // Low-slung anti-glare carbon dashboard (top edge sits cleanly at y = -0.27!)
      const dash = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.42, 0.22, 0.38)), carbonDashMat);
      dash.position.set(0, -0.44, -1.0);
      dash.rotation.x = 0.14;
      root.add(dash);
      const trimBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.4, 0.018, 0.03)), hullSecondary);
      trimBar.position.set(0, -0.325, -0.82);
      root.add(trimBar);

      const centerPfd = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.36, 0.155)), pfd.mat);
      centerPfd.position.set(0, -0.37, -0.8);
      centerPfd.rotation.x = -0.18;
      root.add(centerPfd);

      const sideRadar = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.22, 0.12)), makeStaticMfd('#38e8f5', '#ff5a43', 'radar'));
      sideRadar.position.set(0.34, -0.385, -0.805);
      sideRadar.rotation.set(-0.18, -0.2, 0);
      root.add(sideRadar);

      addConsoleButtons(root, buttons, -0.465, -0.77, -0.22, 0.18);
      ({ speedBar, boostBar } = addGaugeStrip(root, -0.32, -0.37, -0.805, 0.22, -0.18));
      hudGlassMat = makeHudGlass('#6cf4ff', 0.28, 0.1, -0.26, -0.96);

      for (const sx of [-0.46, 0.46]) {
        const lamp = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.058, 0.02, 0.014)), warnOffMat);
        lamp.position.set(sx, -0.33, -0.815);
        root.add(lamp);
        warnLamps.push(lamp);
      }

      // Left HOTAS throttle + pilot left hand
      const tRail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.038, 0.34)), deepTub);
      tRail.position.set(-0.4, -0.46, -0.72);
      root.add(tRail);
      const tGrip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.115, 0.062, 0.068)), alcantaraGrip);
      tGrip.position.set(0, 0.04, 0);
      throttleGroup.add(tGrip);
      const tCap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.042, 0.016, 0.02)), cyanGlow);
      tCap.position.set(0, 0.072, -0.02);
      throttleGroup.add(tCap);
      const leftHand = buildPilotHand(-1, 'gripThrottle', 1);
      leftHand.position.set(0, 0.068, 0.01);
      throttleGroup.add(leftHand);
      throttleGroup.position.set(-0.4, -0.44, -0.68);
      root.add(throttleGroup);

      // Right-hand Center Fighter HOTAS Stick (tucked lower & clean!)
      const shaft = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.026, 0.18, 12)), brushedTitanium);
      shaft.position.set(0, 0.08, 0);
      steerGroup.add(shaft);
      const grip = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.028, 0.024, 0.14, 12)), alcantaraGrip);
      grip.position.set(0, 0.175, 0.01);
      grip.rotation.x = 0.2;
      steerGroup.add(grip);
      const head = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.068, 0.044, 0.048)), carbonDashMat);
      head.position.set(0, 0.245, 0.02);
      steerGroup.add(head);
      const fireBtn = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.015, 8, 8)), hullAccent);
      fireBtn.position.set(0.012, 0.268, 0.04);
      steerGroup.add(fireBtn);
      buttons.push({ mesh: fireBtn, baseY: 0.268, baseZ: 0.04, axis: 'z', activeMat: whiteFlare, idleMat: hullAccent, kind: 'boost' });
      const rightHand = buildPilotHand(1, 'gripVertical', 1);
      rightHand.position.set(0.014, 0.178, 0.022);
      steerGroup.add(rightHand);

      steerGroup.position.set(0.11, -0.51, -0.68);
      root.add(steerGroup);
    } else if (id === 'zephyr') {
      // === TIER 2 · ZEPHYR DART (150 ◆): Exposed Carbon F1 Hyper-Racer + Butterfly Yoke ===
      steerMode = 'yoke';
      accentHex = '#38bdf8';
      secondaryHex = '#ffcb42';
      buildWideCanopyFrame(root, brushedTitanium, hullAccent, 0.84, 0.56, 0.022, -0.8, 0.26);
      addLowSideTub(root, carbonDashMat, hullAccent, 0.68);

      const nose = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.22, 1.05, 8)), hullPrimary);
      nose.rotation.x = -Math.PI / 2;
      nose.scale.set(1.0, 1, 0.28);
      nose.position.set(0, -0.44, -1.65);
      root.add(nose);
      const pitot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.008, 0.016, 0.56, 8)), brushedTitanium);
      pitot.rotation.x = Math.PI / 2;
      pitot.position.set(0, -0.39, -2.3);
      root.add(pitot);
      for (const side of [-1, 1]) {
        const canard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.48, 0.02, 0.22)), hullAccent);
        canard.position.set(side * 0.44, -0.44, -1.55);
        canard.rotation.y = side * -0.35;
        root.add(canard);
      }

      const dash = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.36, 0.2, 0.36)), carbonDashMat);
      dash.position.set(0, -0.44, -1.0);
      dash.rotation.x = 0.16;
      root.add(dash);
      const livePfd = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.4, 0.172)), pfd.mat);
      livePfd.position.set(0, -0.36, -0.815);
      livePfd.rotation.x = -0.18;
      root.add(livePfd);
      addConsoleButtons(root, buttons, -0.462, -0.785, -0.2, 0.18);
      ({ speedBar, boostBar } = addGaugeStrip(root, 0, -0.268, -0.83, 0.36, -0.18));
      hudGlassMat = makeHudGlass('#7dd3fc', 0.26, 0.09, -0.22, -0.96);

      for (const sx of [-0.34, 0.34]) {
        const lamp = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.055, 0.02, 0.014)), warnOffMat);
        lamp.position.set(sx, -0.34, -0.815);
        root.add(lamp);
        warnLamps.push(lamp);
      }

      const tPad = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.07, 0.036, 0.24)), deepTub);
      tPad.position.set(-0.42, -0.44, -0.76);
      root.add(tPad);
      const tKnob = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.082, 0.044, 0.048)), hullAccent);
      throttleGroup.add(tKnob);
      throttleGroup.position.set(-0.42, -0.41, -0.74);
      root.add(throttleGroup);

      // Sleek Carbon Butterfly Racing Yoke with live mini LCD & 9-LED RPM Shift Strip!
      const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.032, 0.038, 0.22, 12)), brushedTitanium);
      col.rotation.x = Math.PI / 2 - 0.16;
      col.position.set(0, -0.4, -0.82);
      root.add(col);
      const core = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.11, 0.032)), carbonDashMat);
      steerGroup.add(core);

      miniCanvas = document.createElement('canvas');
      miniCanvas.width = 160;
      miniCanvas.height = 88;
      miniCtx = miniCanvas.getContext('2d')!;
      miniTex = new THREE.CanvasTexture(miniCanvas);
      miniTex.colorSpace = THREE.SRGBColorSpace;
      ownedTex.push(miniTex);
      const miniLcd = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.12, 0.065)), trackMat(new THREE.MeshBasicMaterial({ map: miniTex })));
      miniLcd.position.set(0, -0.008, 0.018);
      steerGroup.add(miniLcd);

      for (let i = 0; i < 9; i++) {
        const led = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.014, 0.011, 0.01)), warnOffMat);
        led.position.set(-0.064 + i * 0.016, 0.042, 0.019);
        steerGroup.add(led);
        shiftLeds.push(led);
      }

      const wBoost = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.013, 0.013, 0.014, 10)), hullAccent);
      wBoost.rotation.x = Math.PI / 2;
      wBoost.position.set(0.088, 0.01, 0.019);
      steerGroup.add(wBoost);
      buttons.push({ mesh: wBoost, baseY: 0.01, baseZ: 0.019, axis: 'z', activeMat: whiteFlare, idleMat: hullAccent, kind: 'boost' });

      for (const side of [-1, 1]) {
        const grip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.044, 0.155, 0.038)), alcantaraGrip);
        grip.position.set(side * 0.146, 0, 0.005);
        grip.rotation.z = side * 0.22;
        steerGroup.add(grip);
        const tip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.046, 0.034, 0.04)), hullAccent);
        tip.position.set(side * 0.134, 0.068, 0.006);
        tip.rotation.z = side * 0.22;
        steerGroup.add(tip);
        const hnd = buildPilotHand(side as -1 | 1, 'gripVertical', 2);
        hnd.position.set(side * 0.15, -0.01, 0.014);
        hnd.rotation.z = side * 0.22;
        steerGroup.add(hnd);
      }
      steerGroup.position.set(0, -0.375, -0.68);
      root.add(steerGroup);
    } else if (id === 'solaris') {
      // === TIER 3 · SOLARIS RING (260 ◆): Frameless Luxury Pearl-Ceramic Glass Glider ===
      steerMode = 'ring';
      accentHex = '#2be6b5';
      secondaryHex = '#38e8f5';
      // Seamless near-invisible panoramic dome ring pushed far to edges!
      const domeArch = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.92, 0.018, 12, 64, Math.PI * 1.1)), pearlLacquer);
      domeArch.rotation.z = -Math.PI * 0.05;
      domeArch.position.set(0, 0.02, -0.82);
      root.add(domeArch);
      addLowSideTub(root, pearlLacquer, champagneGold, 0.7);

      const nose = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.38, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5)), pearlLacquer);
      nose.scale.set(1.22, 0.38, 1.9);
      nose.position.set(0, -0.52, -1.56);
      root.add(nose);
      const fluxRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.24, 0.014, 8, 36)), emeraldGlow);
      fluxRing.rotation.x = Math.PI / 2;
      fluxRing.position.set(0, -0.39, -1.56);
      root.add(fluxRing);

      const dash = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.42, 0.18, 0.34)), pearlLacquer);
      dash.position.set(0, -0.45, -1.0);
      dash.rotation.x = 0.16;
      root.add(dash);
      const goldTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.4, 0.014, 0.024)), champagneGold);
      goldTrim.position.set(0, -0.355, -0.83);
      root.add(goldTrim);
      const holoPfd = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.46, 0.195)), pfd.mat);
      holoPfd.position.set(0, -0.355, -0.81);
      holoPfd.rotation.x = -0.18;
      root.add(holoPfd);
      addConsoleButtons(root, buttons, -0.465, -0.775, -0.18, 0.18);
      ({ speedBar, boostBar } = addGaugeStrip(root, 0, -0.255, -0.825, 0.36, -0.18));
      hudGlassMat = makeHudGlass('#2be6b5', 0.32, 0.095, -0.21, -0.96);

      for (const sx of [-0.38, 0.38]) {
        const lamp = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.018, 12, 12)), warnOffMat);
        lamp.position.set(sx, -0.335, -0.815);
        root.add(lamp);
        warnLamps.push(lamp);
      }

      const sBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.032, 0.28)), pearlLacquer);
      sBase.position.set(-0.42, -0.44, -0.74);
      root.add(sBase);
      const sOrb = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.036, 0.036, 0.03, 18)), emeraldGlow);
      sOrb.rotation.z = Math.PI / 2;
      throttleGroup.add(sOrb);
      throttleGroup.position.set(-0.42, -0.4, -0.72);
      root.add(throttleGroup);

      // Double-Ring Floating Illuminated Halo Steering Yoke
      const halo = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.15, 0.018, 14, 42)), pearlLacquer);
      steerGroup.add(halo);
      const innerRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.125, 0.008, 8, 36)), emeraldGlow);
      steerGroup.add(innerRing);
      const accentArc = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.15, 0.022, 10, 20, Math.PI * 0.4)), champagneGold);
      accentArc.rotation.z = Math.PI * 0.3;
      steerGroup.add(accentArc);
      const centerPod = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.032, 14, 14)), champagneGold);
      centerPod.scale.set(1, 0.7, 0.55);
      steerGroup.add(centerPod);
      for (const side of [-1, 1]) {
        const hnd = buildPilotHand(side as -1 | 1, 'gripVertical', 2);
        hnd.position.set(side * 0.155, -0.01, 0.012);
        steerGroup.add(hnd);
      }
      steerGroup.position.set(0, -0.375, -0.68);
      root.add(steerGroup);
    } else if (id === 'titan') {
      // === TIER 4 · TITAN HORIZON (320 ◆): Executive Wide 3-Screen Titanium & Gold Command Bridge ===
      steerMode = 'wheel';
      accentHex = '#ffcb42';
      secondaryHex = '#38e8f5';
      buildWideCanopyFrame(root, brushedTitanium, champagneGold, 0.9, 0.56, 0.036, -0.8, 0.15);
      addLowSideTub(root, carbonDashMat, champagneGold, 0.74);

      const bow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.92, 0.14, 0.85)), hullPrimary);
      bow.position.set(0, -0.49, -1.6);
      root.add(bow);
      for (const side of [-1, 1]) {
        const boom = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.075, 0.92)), champagneGold);
        boom.position.set(side * 0.56, -0.44, -1.56);
        root.add(boom);
      }

      const dash = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.56, 0.25, 0.44)), carbonDashMat);
      dash.position.set(0, -0.45, -0.98);
      dash.rotation.x = 0.12;
      root.add(dash);
      const coam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.56, 0.024, 0.12)), champagneGold);
      coam.position.set(0, -0.32, -0.82);
      root.add(coam);

      const mLeft = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.25, 0.14)), makeStaticMfd('#ffcb42', '#38e8f5', 'radar'));
      mLeft.position.set(-0.37, -0.375, -0.76);
      mLeft.rotation.set(-0.14, 0.16, 0);
      root.add(mLeft);
      const mCenter = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.4, 0.17)), pfd.mat);
      mCenter.position.set(0, -0.365, -0.755);
      mCenter.rotation.x = -0.14;
      root.add(mCenter);
      const mRight = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.25, 0.14)), makeStaticMfd('#ffcb42', '#2be6b5', 'core'));
      mRight.position.set(0.37, -0.375, -0.76);
      mRight.rotation.set(-0.14, -0.16, 0);
      root.add(mRight);

      addConsoleButtons(root, buttons, -0.468, -0.725, -0.18, 0.2);
      ({ speedBar, boostBar } = addGaugeStrip(root, 0, -0.275, -0.77, 0.38, -0.14));
      hudGlassMat = makeHudGlass('#ffcb42', 0.34, 0.1, -0.22, -0.96);

      for (const sx of [-0.56, 0.56]) {
        const lamp = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.024, 0.014)), warnOffMat);
        lamp.position.set(sx, -0.33, -0.765);
        root.add(lamp);
        warnLamps.push(lamp);
      }

      const qBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.055, 0.3)), deepTub);
      qBase.position.set(0.44, -0.46, -0.68);
      root.add(qBase);
      for (const lx of [-0.03, 0.03]) {
        const stalk = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.014, 0.075, 0.016)), brushedTitanium);
        stalk.position.set(lx, 0.036, 0);
        throttleGroup.add(stalk);
        const bar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.048, 0.024, 0.036)), champagneGold);
        bar.position.set(lx, 0.074, 0);
        throttleGroup.add(bar);
      }
      throttleGroup.position.set(0.44, -0.43, -0.66);
      root.add(throttleGroup);

      const shaft = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.026, 0.03, 0.36, 12)), brushedTitanium);
      shaft.rotation.x = Math.PI / 2;
      shaft.position.set(0, -0.42, -0.82);
      root.add(shaft);
      const tBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.4, 0.04, 0.036)), carbonDashMat);
      tBar.position.set(0, -0.04, 0);
      steerGroup.add(tBar);
      const boss = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.08, 0.052)), champagneGold);
      boss.position.set(0, -0.02, 0.01);
      steerGroup.add(boss);
      for (const side of [-1, 1]) {
        const horn = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.023, 0.025, 0.2, 12)), alcantaraGrip);
        horn.position.set(side * 0.2, 0.045, 0.012);
        horn.rotation.z = side * 0.08;
        steerGroup.add(horn);
        const cap = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.025, 10, 10)), goldGlow);
        cap.position.set(side * 0.194, 0.145, 0.012);
        steerGroup.add(cap);
        const hnd = buildPilotHand(side as -1 | 1, 'gripVertical', 3);
        hnd.position.set(side * 0.205, 0.04, 0.016);
        steerGroup.add(hnd);
      }
      steerGroup.position.set(0, -0.38, -0.66);
      root.add(steerGroup);
    } else {
      // === TIER 5 · APEX TRI-JET (420 ◆): Flagship 6th-Gen Stealth Hyper-Jet (4-Zone Glass Array!) ===
      steerMode = 'stealth';
      accentHex = '#ff4ca6';
      secondaryHex = '#6cf4ff';
      buildWideCanopyFrame(root, stealthCarbonMat, stealthGoldEdge, 0.88, 0.56, 0.03, -0.8, 0.25, true);
      addLowSideTub(root, stealthCarbonMat, magentaGlow, 0.72);

      const nose = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.32, 1.05, 4)), stealthCarbonMat);
      nose.rotation.x = -Math.PI / 2;
      nose.rotation.z = Math.PI / 4;
      nose.scale.set(1.26, 1, 0.26);
      nose.position.set(0, -0.45, -1.66);
      root.add(nose);
      const chineL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.022, 0.012, 0.86)), magentaGlow);
      chineL.position.set(-0.26, -0.41, -1.52);
      chineL.rotation.y = -0.34;
      root.add(chineL);
      const chineR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.022, 0.012, 0.86)), cyanGlow);
      chineR.position.set(0.26, -0.41, -1.52);
      chineR.rotation.y = 0.34;
      root.add(chineR);

      // Flagship 4-Zone Stealth Glass Suite (Left Radar + Giant Center PFD + Right Core + Combiner)
      const dash = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.52, 0.24, 0.4)), stealthCarbonMat);
      dash.position.set(0, -0.45, -0.98);
      dash.rotation.x = 0.14;
      root.add(dash);
      const mLeft = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.24, 0.135)), makeStaticMfd('#6cf4ff', '#ff4ca6', 'core'));
      mLeft.position.set(-0.37, -0.375, -0.77);
      mLeft.rotation.set(-0.16, 0.18, 0);
      root.add(mLeft);
      const livePfd = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.42, 0.178)), pfd.mat);
      livePfd.position.set(0, -0.365, -0.76);
      livePfd.rotation.x = -0.16;
      root.add(livePfd);
      const mRight = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.24, 0.135)), makeStaticMfd('#ff4ca6', '#6cf4ff', 'radar'));
      mRight.position.set(0.37, -0.375, -0.77);
      mRight.rotation.set(-0.16, -0.18, 0);
      root.add(mRight);

      addConsoleButtons(root, buttons, -0.468, -0.735, -0.18, 0.19);
      ({ speedBar, boostBar } = addGaugeStrip(root, 0, -0.268, -0.775, 0.38, -0.16));
      hudGlassMat = makeHudGlass('#ff4ca6', 0.34, 0.1, -0.215, -0.96);

      for (const sx of [-0.54, 0.54]) {
        const lamp = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.018, 0)), warnOffMat);
        lamp.position.set(sx, -0.33, -0.775);
        root.add(lamp);
        warnLamps.push(lamp);
      }

      // Triple-Nozzle Stealth Split Throttle Quadrant
      const tDeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 0.044, 0.32)), deepTub);
      tDeck.position.set(-0.44, -0.45, -0.72);
      root.add(tDeck);
      for (const [lx, mat] of [
        [-0.04, magentaGlow],
        [0, whiteFlare],
        [0.04, cyanGlow],
      ] as const) {
        const blade = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.032, 0.064, 0.044)), alcantaraGrip);
        blade.position.set(lx, 0.042, 0);
        blade.rotation.x = -0.24;
        throttleGroup.add(blade);
        const strip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.028, 0.01, 0.01)), mat);
        strip.position.set(lx, 0.075, -0.016);
        throttleGroup.add(strip);
      }
      throttleGroup.position.set(-0.44, -0.42, -0.7);
      root.add(throttleGroup);

      // Flagship Illuminated Stealth Octagon Hyper-Yoke
      const stem = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.052, 0.17, 0.05)), stealthCarbonMat);
      stem.position.set(0, -0.08, -0.02);
      steerGroup.add(stem);
      const shield = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.29, 0.07, 0.032)), stealthCarbonMat);
      shield.position.set(0, 0.01, 0);
      steerGroup.add(shield);
      const coreTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 0.016, 0.038)), magentaGlow);
      coreTrim.position.set(0, 0.044, 0.004);
      steerGroup.add(coreTrim);
      for (const side of [-1, 1]) {
        const blade = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.044, 0.15, 0.04)), alcantaraGrip);
        blade.position.set(side * 0.162, 0.014, 0.01);
        blade.rotation.z = side * -0.32;
        steerGroup.add(blade);
        const edge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.012, 0.125, 0.016)), side < 0 ? magentaGlow : cyanGlow);
        edge.position.set(side * 0.178, 0.014, 0.024);
        edge.rotation.z = side * -0.32;
        steerGroup.add(edge);
        const hnd = buildPilotHand(side as -1 | 1, 'gripVertical', 4);
        hnd.position.set(side * 0.164, 0.006, 0.016);
        hnd.rotation.z = side * -0.32;
        steerGroup.add(hnd);
      }
      steerGroup.position.set(0, -0.38, -0.67);
      root.add(steerGroup);
    }

    return {
      root,
      steerGroup,
      steerMode,
      throttleGroup,
      pfdCanvas: pfd.canvas,
      pfdCtx: pfd.ctx,
      pfdTex: pfd.tex,
      miniCanvas,
      miniCtx,
      miniTex,
      speedBar,
      boostBar,
      warnLamps,
      buttons,
      hudGlassMat,
      shiftLeds,
      accentHex,
      secondaryHex,
      themeStyle: id,
      baseSteerY: steerGroup.position.y,
      baseSteerZ: steerGroup.position.z,
      baseThrottleZ: throttleGroup.position.z,
    };
  };

  const interiors: Record<CraftId, InteriorHandles> = {
    valkyrie: buildInterior('valkyrie'),
    zephyr: buildInterior('zephyr'),
    titan: buildInterior('titan'),
    solaris: buildInterior('solaris'),
    apex: buildInterior('apex'),
  };

  (Object.keys(interiors) as CraftId[]).forEach((id) => {
    interiors[id].root.visible = id === initialCraft;
    inertial.add(interiors[id].root);
  });

  let activeCraft: CraftId = initialCraft;
  let steerSmooth = 0;
  let pitchSmooth = 0;
  let throttleSmooth = 0;
  let pfdAccum = 0.2;

  const setCraftAndLivery = (craftId: CraftId, livery: LiveryDef): void => {
    activeCraft = craftId;
    (Object.keys(interiors) as CraftId[]).forEach((id) => {
      interiors[id].root.visible = id === craftId;
    });
    hullPrimary.color.set(livery.primary);
    hullSecondary.color.set(livery.secondary);
    hullAccent.color.set(livery.accent);
    mfdBounce.color.set(interiors[craftId].accentHex);
    pfdAccum = 0.2;
  };

  const update = (state: CockpitUpdateState): void => {
    group.visible = state.visible;
    if (!state.visible) return;

    const { dt, elapsed, aspect, steerNorm, pitchNorm, speedRatio01, boostEnergy01, overdrive, sonicZone, hazardAlert } = state;
    const h = interiors[activeCraft];

    // Keep low-slung cockpit framing crystal clear on BOTH desktop widescreen & narrow portrait phones!
    const isNarrow = aspect < 0.9;
    group.scale.set(isNarrow ? 0.56 : 1.0, isNarrow ? 0.86 : 1.0, isNarrow ? 0.9 : 1.0);
    group.position.set(0, isNarrow ? 0.02 : 0, isNarrow ? -0.14 : 0);

    steerSmooth = THREE.MathUtils.lerp(steerSmooth, THREE.MathUtils.clamp(steerNorm, -1, 1), Math.min(1, dt * 13));
    pitchSmooth = THREE.MathUtils.lerp(pitchSmooth, THREE.MathUtils.clamp(pitchNorm, -1, 1), Math.min(1, dt * 11));
    const throttleTarget = overdrive ? 1.0 : sonicZone ? 0.95 : THREE.MathUtils.clamp(0.2 + speedRatio01 * 0.68, 0.12, 0.92);
    throttleSmooth = THREE.MathUtils.lerp(throttleSmooth, throttleTarget, Math.min(1, dt * 7));

    inertial.position.x = -steerSmooth * 0.026;
    inertial.position.y = -pitchSmooth * 0.016 + Math.sin(elapsed * 14) * (overdrive || sonicZone ? 0.004 : 0.0015);
    inertial.rotation.z = -steerSmooth * 0.032;
    inertial.rotation.x = pitchSmooth * 0.018;

    if (h.steerMode === 'stick') {
      h.steerGroup.rotation.z = -steerSmooth * 0.44;
      h.steerGroup.rotation.x = -pitchSmooth * 0.28;
    } else if (h.steerMode === 'yoke') {
      h.steerGroup.rotation.z = -steerSmooth * 0.72;
      h.steerGroup.rotation.x = -pitchSmooth * 0.16;
    } else if (h.steerMode === 'wheel') {
      h.steerGroup.rotation.z = -steerSmooth * 0.58;
      h.steerGroup.position.z = h.baseSteerZ - pitchSmooth * 0.05;
    } else if (h.steerMode === 'ring') {
      h.steerGroup.rotation.z = -steerSmooth * 0.74;
      h.steerGroup.rotation.x = -pitchSmooth * 0.2;
      h.steerGroup.rotation.y = steerSmooth * 0.16;
    } else {
      h.steerGroup.rotation.z = -steerSmooth * 0.56;
      h.steerGroup.rotation.x = -pitchSmooth * 0.22;
    }

    h.throttleGroup.position.z = h.baseThrottleZ - throttleSmooth * 0.1;
    h.throttleGroup.rotation.x = -throttleSmooth * 0.24;

    h.speedBar.scale.x = Math.max(0.05, Math.min(1, overdrive ? 1 : speedRatio01));
    speedBarMat.color.set(overdrive ? '#ff4ca6' : sonicZone ? '#ff80c8' : speedRatio01 > 0.65 ? '#ffcb42' : h.accentHex);
    h.boostBar.scale.x = Math.max(0.04, Math.min(1, overdrive ? 1 : boostEnergy01));
    boostBarMat.color.set(overdrive ? '#ff4ca6' : boostEnergy01 >= 0.5 ? '#2be69a' : '#ffcb42');
    mfdBounce.color.set(overdrive ? '#ff4ca6' : h.accentHex);

    for (const btn of h.buttons) {
      const pressed =
        (btn.kind === 'boost' && (overdrive || sonicZone)) ||
        (btn.kind === 'jump' && state.jumping) ||
        (btn.kind === 'duck' && state.ducking) ||
        (btn.kind === 'shield' && state.shieldActive) ||
        (btn.kind === 'eject' && state.ejectReady);
      btn.mesh.material = pressed ? btn.activeMat : btn.idleMat;
      const offset = pressed ? -0.008 : 0;
      if (btn.axis === 'z') btn.mesh.position.z = btn.baseZ + offset;
      else btn.mesh.position.y = btn.baseY + offset;
    }

    const alertBlink = hazardAlert !== 'none' && Math.floor(elapsed * 9) % 2 === 0;
    for (const lamp of h.warnLamps) {
      lamp.material = alertBlink ? warnOnMat : warnOffMat;
    }

    if (h.shiftLeds.length > 0) {
      const lit = Math.ceil((overdrive ? 1 : speedRatio01) * h.shiftLeds.length);
      for (let i = 0; i < h.shiftLeds.length; i++) {
        h.shiftLeds[i].material = i < lit ? (i >= 6 ? magentaGlow : i >= 3 ? goldGlow : emeraldGlow) : warnOffMat;
      }
    }

    h.hudGlassMat.opacity = overdrive ? 0.14 : sonicZone ? 0.11 : 0.05;

    pfdAccum += dt;
    if (pfdAccum >= 0.066) {
      pfdAccum = 0;
      drawLivePfd(h, state);
    }
  };

  const dispose = (): void => {
    for (const g of ownedGeos) g.dispose();
    for (const m of ownedMats) m.dispose();
    for (const t of ownedTex) t.dispose();
  };

  return { group, setCraftAndLivery, update, dispose };
}
