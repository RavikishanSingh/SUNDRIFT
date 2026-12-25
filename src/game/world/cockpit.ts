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
  kind: 'boost' | 'jump' | 'duck' | 'shield' | 'eject' | 'warn';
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

function makeStaticMfdTexture(accentHex: string, secondaryHex: string, variant: 'radar' | 'core'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 144;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#050e1a';
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.strokeStyle = 'rgba(120, 210, 255, 0.14)';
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
    const cy = 72;
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 1.6;
    for (const r of [18, 36, 54]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx - 44, cy - 42);
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + 44, cy - 42);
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
    ctx.fillText('RADAR', 12, 22);
  } else {
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(128, 74, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = secondaryHex;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(128, 74, 21, -Math.PI * 0.4, Math.PI * 1.15);
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 === 0 ? accentHex : secondaryHex;
      ctx.fillRect(16, 36 + i * 20, 48 - i * 4, 8);
      ctx.fillRect(192, 36 + i * 20, 38 + (i % 2) * 10, 8);
    }
    ctx.fillStyle = accentHex;
    ctx.font = 'bold 13px monospace';
    ctx.fillText('FLUX CORE', 12, 22);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Renders the real-time razor-sharp live PFD / digital speedometer inside the jet's 3D dashboard! */
function drawLivePfd(h: InteriorHandles, s: CockpitUpdateState): void {
  const ctx = h.pfdCtx;
  const w = h.pfdCanvas.width;
  const ht = h.pfdCanvas.height;
  const accent = s.overdrive ? '#ff4ca6' : s.sonicZone ? '#ff80c8' : h.accentHex;
  const sec = h.secondaryHex;

  // Deep cockpit OLED glass backdrop
  ctx.fillStyle = h.themeStyle === 'apex' ? '#090611' : h.themeStyle === 'titan' ? '#120d06' : '#05101d';
  ctx.fillRect(0, 0, w, ht);

  // Tilting artificial horizon line subtly in background
  ctx.save();
  ctx.translate(w / 2, ht / 2);
  ctx.rotate(-s.steerNorm * 0.22);
  ctx.translate(0, s.pitchNorm * 16);
  ctx.fillStyle = h.themeStyle === 'titan' ? 'rgba(255, 190, 66, 0.08)' : 'rgba(56, 232, 245, 0.07)';
  ctx.fillRect(-w, -ht, w * 2, ht);
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-w * 0.45, 0);
  ctx.lineTo(-w * 0.19, 0);
  ctx.moveTo(w * 0.19, 0);
  ctx.lineTo(w * 0.45, 0);
  ctx.stroke();
  ctx.restore();

  // Outer aerospace bezel frame
  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  ctx.strokeRect(4, 4, w - 8, ht - 8);

  // Top telemetry header strip
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fillRect(8, 8, w - 16, 30);
  ctx.font = 'bold 18px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = sec;
  ctx.textAlign = 'left';
  ctx.fillText(`DIST ${s.distance}M`, 20, 29);
  ctx.textAlign = 'center';
  ctx.fillStyle = s.combo > 1 ? '#fde047' : '#cbd5e1';
  ctx.fillText(s.overdrive ? 'OVERDRIVE' : s.sonicZone ? 'SONIC 2×' : `COMBO ×${s.combo}`, w / 2, 29);
  ctx.textAlign = 'right';
  ctx.fillStyle = s.shieldActive ? '#38e8f5' : s.ejectReady ? '#fbbf24' : '#64748b';
  ctx.fillText(s.shieldActive ? 'SHLD ON' : s.ejectReady ? 'EJECT RDY' : 'EJECT 0', w - 20, 29);

  // Left circular speed-arc gauge
  const cx = w / 2;
  const cy = ht * 0.62;
  const r = 68;
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI * 0.88, Math.PI * 2.12);
  ctx.stroke();

  const spdFrac = Math.min(1, s.overdrive ? 1 : Math.max(0.06, s.speedRatio01));
  ctx.strokeStyle = accent;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI * 0.88, Math.PI * (0.88 + 1.24 * spdFrac));
  ctx.stroke();
  ctx.lineCap = 'butt';

  // GIANT Razor-Sharp Center Digital Speed Readout!
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 72px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.round(s.speedKmh)), cx, cy + 16);
  ctx.fillStyle = accent;
  ctx.font = '800 18px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('KM/H', cx, cy + 40);

  // Left vertical Boost Energy Bar
  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  ctx.fillRect(28, 56, 28, 120);
  const bH = Math.round(120 * Math.min(1, s.overdrive ? 1 : s.boostEnergy01));
  ctx.fillStyle = s.overdrive ? '#ff4ca6' : s.boostEnergy01 >= 0.5 ? '#2be69a' : '#ffcb42';
  ctx.fillRect(28, 176 - bH, 28, bH);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('BST', 28, 50);
  ctx.fillText(`${Math.round(s.boostEnergy01 * 100)}%`, 64, 172);

  // Right vertical Bank / G-Indicator / Hazard Banner
  ctx.textAlign = 'right';
  ctx.fillStyle = '#e2e8f0';
  ctx.fillText('HDG', w - 28, 50);
  for (let i = 0; i < 5; i++) {
    const active = Math.abs(s.steerNorm) >= (i + 1) * 0.18;
    const isRight = s.steerNorm > 0;
    const by = 64 + i * 22;
    ctx.fillStyle = active ? (isRight ? '#38e8f5' : '#ffcb42') : 'rgba(255,255,255,0.12)';
    ctx.fillRect(w - 58, by, 30, 12);
  }

  // Flashing hazard alert pill right at bottom of center display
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

  // Update Zephyr mini racing wheel LCD if present
  if (h.miniCtx && h.miniCanvas && h.miniTex) {
    const mc = h.miniCtx;
    mc.fillStyle = '#040c18';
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

/** Builds all 5 bespoke 3D First-Person Jet Cockpit interiors with articulated pilot hands, buttons & live speed PFD. */
export function buildCockpitRig(initialCraft: CraftId, initialLivery: LiveryDef): CockpitRig {
  const group = new THREE.Group();
  group.visible = false;

  const inertial = new THREE.Group();
  group.add(inertial);

  // Tactile cockpit lighting so pilot gloves, metal bezels, rivets & buttons read sharply in EVERY city/TOD!
  const topFill = new THREE.PointLight('#e8f7ff', 2.2, 5.8, 1.3);
  topFill.position.set(0, 0.28, -0.45);
  inertial.add(topFill);

  const mfdBounce = new THREE.PointLight('#38e8f5', 1.35, 2.8, 1.5);
  mfdBounce.position.set(0, -0.2, -0.66);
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

  // Shared tactile interior materials (NO worldCurveShader so cockpit stays rock-solid!)
  const hullPrimary = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: initialLivery.primary,
      roughness: 0.34,
      metalness: 0.25,
      clearcoat: 0.52,
      clearcoatRoughness: 0.22,
    }),
  );
  const hullSecondary = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: initialLivery.secondary,
      roughness: 0.36,
      metalness: 0.38,
      clearcoat: 0.5,
      clearcoatRoughness: 0.24,
    }),
  );
  const hullAccent = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: initialLivery.accent,
      roughness: 0.3,
      metalness: 0.24,
      clearcoat: 0.56,
    }),
  );
  const darkCarbon = trackMat(
    new THREE.MeshStandardMaterial({ color: '#141b26', roughness: 0.65, metalness: 0.34 }),
  );
  const deepTub = trackMat(
    new THREE.MeshStandardMaterial({ color: '#0d121a', roughness: 0.85, metalness: 0.2 }),
  );
  const leatherGrip = trackMat(
    new THREE.MeshStandardMaterial({ color: '#222730', roughness: 0.88, metalness: 0.08 }),
  );
  const gloveSuitMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#1f2836', roughness: 0.78, metalness: 0.12 }),
  );
  const gloveArmMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#2c3647', roughness: 0.82, metalness: 0.15 }),
  );
  const knuckleMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.42, metalness: 0.58 }),
  );
  const brushedSteel = trackMat(
    new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.26, metalness: 0.88 }),
  );
  const pearlWhite = trackMat(
    new THREE.MeshPhysicalMaterial({ color: '#edf3f8', roughness: 0.24, metalness: 0.14, clearcoat: 0.74 }),
  );
  const matteStealth = trackMat(
    new THREE.MeshStandardMaterial({ color: '#171d28', roughness: 0.82, metalness: 0.45 }),
  );
  const barBgMat = trackMat(new THREE.MeshBasicMaterial({ color: '#091321' }));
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

  /** Builds a sculpted articulated pilot hand + forearm flight sleeve gripping a stick, yoke, or throttle! */
  const buildPilotHand = (side: -1 | 1, pose: 'gripVertical' | 'gripThrottle'): THREE.Group => {
    const hand = new THREE.Group();
    const s = side;

    if (pose === 'gripVertical') {
      // Palm wrapped smoothly around grip cylinder
      const palm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.052, 0.068, 0.044)), gloveSuitMat);
      palm.position.set(s * 0.012, 0, 0.01);
      hand.add(palm);

      // Armored knuckle plate
      const knuckles = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.054, 0.022, 0.022)), knuckleMat);
      knuckles.position.set(s * 0.016, 0.02, 0.032);
      hand.add(knuckles);

      // 4 wrapped gloved fingers curled cleanly around the front of the grip
      for (let i = 0; i < 4; i++) {
        const finger = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.036, 0.013, 0.026)), leatherGrip);
        finger.position.set(s * -0.008, 0.022 - i * 0.015, -0.018);
        hand.add(finger);
      }

      // Thumb reaching up toward grip boost/trim button!
      const thumb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.018, 0.034, 0.022)), gloveSuitMat);
      thumb.position.set(s * -0.016, 0.032, 0.022);
      thumb.rotation.z = s * 0.45;
      hand.add(thumb);

      // Wrist cuff accent ring matching active jet livery
      const cuff = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.034, 0.036, 0.026, 10)), hullAccent);
      cuff.rotation.x = Math.PI / 2;
      cuff.rotation.z = s * -0.35;
      cuff.position.set(s * 0.038, -0.036, 0.068);
      hand.add(cuff);

      // Forearm flight-suit sleeve angled naturally outward toward pilot shoulders
      const sleeve = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.036, 0.05, 0.38, 10)), gloveArmMat);
      sleeve.rotation.x = Math.PI / 2 - 0.25;
      sleeve.rotation.z = s * -0.38;
      sleeve.position.set(s * 0.11, -0.1, 0.22);
      hand.add(sleeve);
    } else {
      // Palm flat over sliding HOTAS throttle handle
      const palm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.072, 0.028, 0.068)), gloveSuitMat);
      palm.position.set(0, 0.02, 0.015);
      hand.add(palm);

      const knuckles = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.066, 0.016, 0.022)), knuckleMat);
      knuckles.position.set(0, 0.035, -0.008);
      hand.add(knuckles);

      for (let i = 0; i < 4; i++) {
        const finger = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.014, 0.026, 0.022)), leatherGrip);
        finger.position.set(-0.024 + i * 0.016, 0.01, -0.028);
        hand.add(finger);
      }

      const cuff = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.034, 0.038, 0.026, 10)), hullAccent);
      cuff.rotation.x = Math.PI / 2;
      cuff.position.set(-0.015, 0.005, 0.078);
      hand.add(cuff);

      const sleeve = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.038, 0.052, 0.36, 10)), gloveArmMat);
      sleeve.rotation.x = Math.PI / 2 - 0.22;
      sleeve.rotation.z = 0.22;
      sleeve.position.set(-0.06, -0.045, 0.24);
      hand.add(sleeve);
    }

    return hand;
  };

  /** Builds physical backlit cockpit buttons that press down & flare bright during live flight actions! */
  const addConsoleButtons = (
    parent: THREE.Group,
    buttons: ButtonHandle[],
    y: number,
    z: number,
    rotX: number,
    spread: number,
  ): void => {
    const specs: Array<{ x: number; w: number; h: number; idle: THREE.Material; active: THREE.MeshBasicMaterial; kind: ButtonHandle['kind'] }> = [
      { x: -spread, w: 0.052, h: 0.024, idle: warnOffMat, active: emeraldGlow, kind: 'jump' },
      { x: -spread * 0.52, w: 0.052, h: 0.024, idle: warnOffMat, active: cyanGlow, kind: 'duck' },
      { x: 0, w: 0.074, h: 0.028, idle: hullAccent, active: whiteFlare, kind: 'boost' },
      { x: spread * 0.52, w: 0.052, h: 0.024, idle: warnOffMat, active: cyanGlow, kind: 'shield' },
      { x: spread, w: 0.052, h: 0.024, idle: warnOffMat, active: goldGlow, kind: 'eject' },
    ];
    for (const sp of specs) {
      const bezel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(sp.w + 0.012, sp.h + 0.01, 0.012)), deepTub);
      bezel.position.set(sp.x, y, z - 0.004);
      bezel.rotation.x = rotX;
      parent.add(bezel);

      const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(sp.w, sp.h, 0.018)), sp.idle);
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

  /** Builds sculpted cockpit tub side walls/armrests so the interior feels truly enclosed & grounded! */
  const addSideTubWalls = (root: THREE.Group, mat: THREE.Material, trimMat: THREE.Material, xSpan: number): void => {
    for (const side of [-1, 1]) {
      const sill = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 0.24, 0.72)), mat);
      sill.position.set(side * xSpan, -0.34, -0.78);
      sill.rotation.z = side * -0.18;
      sill.rotation.y = side * -0.16;
      root.add(sill);
      const rail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.032, 0.022, 0.68)), trimMat);
      rail.position.set(side * (xSpan - 0.06), -0.22, -0.78);
      rail.rotation.y = side * -0.16;
      root.add(rail);
    }
  };

  const buildCanopyArch = (
    root: THREE.Group,
    mat: THREE.Material,
    leftX: number,
    topY: number,
    pillarW: number,
    zDepth: number,
    tilt: number,
    faceted = false,
  ): void => {
    for (const side of [-1, 1]) {
      const p = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(pillarW, 0.96, 0.06)), mat);
      p.position.set(side * leftX, 0.04, zDepth);
      p.rotation.z = side * tilt;
      p.rotation.y = side * -0.14;
      root.add(p);
      // Canopy lock latch detail on inner pillars
      const latch = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(pillarW * 1.4, 0.032, 0.03)), brushedSteel);
      latch.position.set(side * (leftX + 0.015), 0.14, zDepth + 0.015);
      latch.rotation.z = side * tilt;
      root.add(latch);
    }
    if (faceted) {
      for (const side of [-1, 1]) {
        const brow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.58, pillarW * 0.95, 0.06)), mat);
        brow.position.set(side * (leftX * 0.42), topY + 0.02, zDepth - 0.04);
        brow.rotation.z = side * -0.16;
        root.add(brow);
      }
    } else {
      const top = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(leftX * 1.92, pillarW * 0.92, 0.06)), mat);
      top.position.set(0, topY, zDepth - 0.03);
      root.add(top);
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
    const bgA = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(width, 0.018, 0.012)), barBgMat);
    bgA.position.set(x, y + 0.014, z);
    bgA.rotation.x = rotX;
    parent.add(bgA);
    const speedBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(width * 0.95, 0.011, 0.014)), speedBarMat);
    speedBar.position.set(x, y + 0.014, z + 0.002);
    speedBar.rotation.x = rotX;
    parent.add(speedBar);

    const bgB = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(width, 0.018, 0.012)), barBgMat);
    bgB.position.set(x, y - 0.011, z);
    bgB.rotation.x = rotX;
    parent.add(bgB);
    const boostBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(width * 0.95, 0.011, 0.014)), boostBarMat);
    boostBar.position.set(x, y - 0.011, z + 0.002);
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

    const makeHudGlass = (color: string, w: number, h: number, y: number, z: number): THREE.MeshBasicMaterial => {
      const m = trackMat(
        new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: 0.11,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      );
      const pane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(w, h)), m);
      pane.position.set(0, y, z);
      pane.rotation.x = -0.22;
      root.add(pane);
      const rim = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(w + 0.02, 0.014, 0.018)),
        color === '#ff4ca6' ? magentaGlow : color === '#ffcb42' ? goldGlow : cyanGlow,
      );
      rim.position.set(0, y - h * 0.5, z + 0.012);
      root.add(rim);
      return m;
    };

    if (id === 'valkyrie') {
      // === VALKYRIE MK-I: Fighter HOTAS Stick (Right Hand) + Left Throttle Hand + Live PFD ===
      steerMode = 'stick';
      accentHex = '#38e8f5';
      secondaryHex = '#ffcb42';
      buildCanopyArch(root, darkCarbon, 0.62, 0.45, 0.036, -0.82, 0.24);
      addSideTubWalls(root, darkCarbon, hullSecondary, 0.56);

      const nose = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.3, 0.96, 8)), hullPrimary);
      nose.rotation.x = -Math.PI / 2;
      nose.scale.set(1.18, 1, 0.34);
      nose.position.set(0, -0.23, -1.56);
      root.add(nose);
      const stripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.07, 0.02, 0.78)), hullAccent);
      stripe.position.set(0, -0.145, -1.48);
      stripe.rotation.x = 0.05;
      root.add(stripe);

      // Hooded anti-glare dashboard bezel framing the giant LIVE speedometer PFD!
      const dash = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.16, 0.25, 0.4)), darkCarbon);
      dash.position.set(0, -0.34, -0.98);
      dash.rotation.x = 0.14;
      root.add(dash);
      const hood = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.62, 0.025, 0.16)), deepTub);
      hood.position.set(0, -0.175, -0.86);
      root.add(hood);

      const centerPfd = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.38, 0.163)), pfd.mat);
      centerPfd.position.set(0, -0.268, -0.77);
      centerPfd.rotation.x = -0.14;
      root.add(centerPfd);

      const sideRadar = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.21, 0.118)), makeStaticMfd('#38e8f5', '#ff5a43', 'radar'));
      sideRadar.position.set(0.335, -0.282, -0.775);
      sideRadar.rotation.x = -0.14;
      sideRadar.rotation.y = -0.18;
      root.add(sideRadar);

      addConsoleButtons(root, buttons, -0.365, -0.755, -0.18, 0.16);
      ({ speedBar, boostBar } = addGaugeStrip(root, -0.32, -0.265, -0.775, 0.2, -0.14));
      hudGlassMat = makeHudGlass('#6cf4ff', 0.28, 0.15, -0.075, -0.95);

      for (const sx of [-0.42, 0.42]) {
        const lamp = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.022, 0.015)), warnOffMat);
        lamp.position.set(sx, -0.215, -0.785);
        root.add(lamp);
        warnLamps.push(lamp);
      }

      // Left HOTAS throttle lever WITH pilot's LEFT hand physically gripping it!
      const tRail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.04, 0.34)), deepTub);
      tRail.position.set(-0.38, -0.37, -0.74);
      root.add(tRail);
      const tGrip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.115, 0.068, 0.07)), leatherGrip);
      tGrip.position.set(0, 0.042, 0);
      throttleGroup.add(tGrip);
      const tCap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.042, 0.016, 0.022)), cyanGlow);
      tCap.position.set(0, 0.078, -0.02);
      throttleGroup.add(tCap);
      const leftHand = buildPilotHand(-1, 'gripThrottle');
      leftHand.position.set(0, 0.074, 0.01);
      throttleGroup.add(leftHand);
      throttleGroup.position.set(-0.38, -0.35, -0.7);
      root.add(throttleGroup);

      // Center Fighter HOTAS Stick WITH pilot's RIGHT hand physically gripping it!
      const boot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.074, 0.07, 12)), leatherGrip);
      boot.position.set(0, -0.45, -0.7);
      root.add(boot);
      const shaft = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.022, 0.028, 0.2, 10)), brushedSteel);
      shaft.position.set(0, 0.09, 0);
      steerGroup.add(shaft);
      const grip = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.029, 0.024, 0.145, 10)), leatherGrip);
      grip.position.set(0, 0.19, 0.01);
      grip.rotation.x = 0.2;
      steerGroup.add(grip);
      const head = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.072, 0.05, 0.052)), darkCarbon);
      head.position.set(0, 0.265, 0.022);
      steerGroup.add(head);
      const fireBtn = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.016, 8, 8)), hullAccent);
      fireBtn.position.set(0.012, 0.292, 0.042);
      steerGroup.add(fireBtn);
      buttons.push({ mesh: fireBtn, baseY: 0.292, baseZ: 0.042, axis: 'z', activeMat: whiteFlare, idleMat: hullAccent, kind: 'boost' });
      const hatSw = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.018, 6)), cyanGlow);
      hatSw.rotation.x = Math.PI / 2;
      hatSw.position.set(-0.015, 0.278, 0.048);
      steerGroup.add(hatSw);

      const rightHand = buildPilotHand(1, 'gripVertical');
      rightHand.position.set(0.014, 0.195, 0.022);
      steerGroup.add(rightHand);

      steerGroup.position.set(0.08, -0.45, -0.7);
      root.add(steerGroup);
    } else if (id === 'zephyr') {
      // === ZEPHYR DART: F1 Butterfly Racing Yoke (BOTH Hands!) + Mini Wheel LCD + Live PFD ===
      steerMode = 'yoke';
      accentHex = '#38bdf8';
      secondaryHex = '#ffcb42';
      buildCanopyArch(root, hullSecondary, 0.56, 0.44, 0.026, -0.84, 0.28);
      addSideTubWalls(root, darkCarbon, hullAccent, 0.52);

      const nose = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.22, 1.05, 8)), hullPrimary);
      nose.rotation.x = -Math.PI / 2;
      nose.scale.set(1.0, 1, 0.32);
      nose.position.set(0, -0.22, -1.62);
      root.add(nose);
      const pitot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.008, 0.016, 0.52, 8)), brushedSteel);
      pitot.rotation.x = Math.PI / 2;
      pitot.position.set(0, -0.17, -2.25);
      root.add(pitot);
      for (const side of [-1, 1]) {
        const canard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.48, 0.022, 0.22)), hullAccent);
        canard.position.set(side * 0.42, -0.24, -1.52);
        canard.rotation.y = side * -0.35;
        root.add(canard);
      }

      const dash = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.98, 0.2, 0.36)), darkCarbon);
      dash.position.set(0, -0.34, -0.98);
      dash.rotation.x = 0.16;
      root.add(dash);
      const livePfd = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.42, 0.18)), pfd.mat);
      livePfd.position.set(0, -0.255, -0.81);
      livePfd.rotation.x = -0.15;
      root.add(livePfd);
      addConsoleButtons(root, buttons, -0.36, -0.785, -0.18, 0.16);
      ({ speedBar, boostBar } = addGaugeStrip(root, 0, -0.158, -0.825, 0.34, -0.15));
      hudGlassMat = makeHudGlass('#7dd3fc', 0.26, 0.13, -0.07, -0.96);

      for (const sx of [-0.31, 0.31]) {
        const lamp = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.055, 0.022, 0.015)), warnOffMat);
        lamp.position.set(sx, -0.23, -0.81);
        root.add(lamp);
        warnLamps.push(lamp);
      }

      // Auto-throttle servo rail on far left
      const tPad = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.07, 0.036, 0.24)), deepTub);
      tPad.position.set(-0.37, -0.34, -0.76);
      root.add(tPad);
      const tKnob = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.082, 0.044, 0.048)), hullAccent);
      throttleGroup.add(tKnob);
      throttleGroup.position.set(-0.37, -0.31, -0.74);
      root.add(throttleGroup);

      // Cut-top Butterfly Racing Yoke with live mini KM/H screen, 7 RPM shift LEDs & BOTH Hands!
      const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.034, 0.04, 0.24, 10)), brushedSteel);
      col.rotation.x = Math.PI / 2 - 0.14;
      col.position.set(0, -0.31, -0.82);
      root.add(col);

      const core = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.115, 0.034)), darkCarbon);
      steerGroup.add(core);

      miniCanvas = document.createElement('canvas');
      miniCanvas.width = 160;
      miniCanvas.height = 88;
      miniCtx = miniCanvas.getContext('2d')!;
      miniTex = new THREE.CanvasTexture(miniCanvas);
      miniTex.colorSpace = THREE.SRGBColorSpace;
      ownedTex.push(miniTex);
      const miniLcd = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.125, 0.068)), trackMat(new THREE.MeshBasicMaterial({ map: miniTex })));
      miniLcd.position.set(0, -0.008, 0.019);
      steerGroup.add(miniLcd);

      for (let i = 0; i < 7; i++) {
        const led = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.016, 0.012, 0.01)), warnOffMat);
        led.position.set(-0.06 + i * 0.02, 0.044, 0.02);
        steerGroup.add(led);
        shiftLeds.push(led);
      }

      // Thumb boost button right on steering wheel face!
      const wBoost = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.014, 10)), hullAccent);
      wBoost.rotation.x = Math.PI / 2;
      wBoost.position.set(0.088, 0.012, 0.02);
      steerGroup.add(wBoost);
      buttons.push({ mesh: wBoost, baseY: 0.012, baseZ: 0.02, axis: 'z', activeMat: whiteFlare, idleMat: hullAccent, kind: 'boost' });

      for (const side of [-1, 1]) {
        const grip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.046, 0.16, 0.04)), leatherGrip);
        grip.position.set(side * 0.148, 0, 0.005);
        grip.rotation.z = side * 0.22;
        steerGroup.add(grip);
        const accentTip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.048, 0.038, 0.042)), hullAccent);
        accentTip.position.set(side * 0.136, 0.072, 0.006);
        accentTip.rotation.z = side * 0.22;
        steerGroup.add(accentTip);
        const spoke = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.03, 0.024)), hullSecondary);
        spoke.position.set(side * 0.1, -0.055, 0);
        spoke.rotation.z = side * -0.4;
        steerGroup.add(spoke);

        const hnd = buildPilotHand(side as -1 | 1, 'gripVertical');
        hnd.position.set(side * 0.15, -0.01, 0.015);
        hnd.rotation.z = side * 0.22;
        steerGroup.add(hnd);
      }
      steerGroup.position.set(0, -0.285, -0.68);
      root.add(steerGroup);
    } else if (id === 'titan') {
      // === TITAN HORIZON: Wide 3-Screen Solar Bridge + Heavy Dual-Horn Yoke (BOTH Hands!) ===
      steerMode = 'wheel';
      accentHex = '#ffcb42';
      secondaryHex = '#38e8f5';
      buildCanopyArch(root, brushedSteel, 0.68, 0.43, 0.056, -0.84, 0.16);
      addSideTubWalls(root, darkCarbon, brushedSteel, 0.62);

      const bow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.86, 0.16, 0.85)), hullPrimary);
      bow.position.set(0, -0.29, -1.55);
      bow.rotation.x = 0.05;
      root.add(bow);
      for (const side of [-1, 1]) {
        const boom = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.08, 0.92)), hullSecondary);
        boom.position.set(side * 0.52, -0.24, -1.52);
        root.add(boom);
      }

      const dash = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.42, 0.28, 0.44)), darkCarbon);
      dash.position.set(0, -0.35, -0.96);
      dash.rotation.x = 0.1;
      root.add(dash);
      const coam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.42, 0.036, 0.16)), brushedSteel);
      coam.position.set(0, -0.195, -0.82);
      root.add(coam);

      const mLeft = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.24, 0.135)), makeStaticMfd('#ffcb42', '#38e8f5', 'radar'));
      mLeft.position.set(-0.36, -0.285, -0.735);
      mLeft.rotation.x = -0.1;
      root.add(mLeft);
      const mCenter = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.39, 0.168)), pfd.mat);
      mCenter.position.set(0, -0.275, -0.73);
      mCenter.rotation.x = -0.1;
      root.add(mCenter);
      const mRight = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.24, 0.135)), makeStaticMfd('#ffcb42', '#2be6b5', 'core'));
      mRight.position.set(0.36, -0.285, -0.735);
      mRight.rotation.x = -0.1;
      root.add(mRight);

      addConsoleButtons(root, buttons, -0.378, -0.715, -0.16, 0.19);
      ({ speedBar, boostBar } = addGaugeStrip(root, 0, -0.18, -0.745, 0.36, -0.1));
      hudGlassMat = makeHudGlass('#ffcb42', 0.34, 0.15, -0.065, -0.95);

      for (const sx of [-0.54, 0.54]) {
        const lamp = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.065, 0.028, 0.015)), warnOffMat);
        lamp.position.set(sx, -0.23, -0.74);
        root.add(lamp);
        warnLamps.push(lamp);
      }

      const qBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.06, 0.3)), deepTub);
      qBase.position.set(0.38, -0.38, -0.68);
      root.add(qBase);
      for (const lx of [-0.03, 0.03]) {
        const stalk = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.014, 0.08, 0.016)), brushedSteel);
        stalk.position.set(lx, 0.04, 0);
        throttleGroup.add(stalk);
        const bar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.048, 0.026, 0.038)), goldGlow);
        bar.position.set(lx, 0.08, 0);
        throttleGroup.add(bar);
      }
      throttleGroup.position.set(0.38, -0.35, -0.66);
      root.add(throttleGroup);

      const shaft = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.028, 0.032, 0.38, 12)), brushedSteel);
      shaft.rotation.x = Math.PI / 2;
      shaft.position.set(0, -0.36, -0.82);
      root.add(shaft);
      const tBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.4, 0.044, 0.038)), darkCarbon);
      tBar.position.set(0, -0.04, 0);
      steerGroup.add(tBar);
      const boss = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.09, 0.055)), hullAccent);
      boss.position.set(0, -0.02, 0.01);
      steerGroup.add(boss);
      for (const side of [-1, 1]) {
        const horn = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.024, 0.026, 0.21, 10)), leatherGrip);
        horn.position.set(side * 0.2, 0.05, 0.012);
        horn.rotation.z = side * 0.08;
        steerGroup.add(horn);
        const cap = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.028, 8, 8)), goldGlow);
        cap.position.set(side * 0.194, 0.155, 0.012);
        steerGroup.add(cap);

        const hnd = buildPilotHand(side as -1 | 1, 'gripVertical');
        hnd.position.set(side * 0.205, 0.045, 0.018);
        steerGroup.add(hnd);
      }
      steerGroup.position.set(0, -0.3, -0.65);
      root.add(steerGroup);
    } else if (id === 'solaris') {
      // === SOLARIS RING: Pearl-White Curved Dome + Floating Illuminated Ring Yoke (BOTH Hands!) ===
      steerMode = 'ring';
      accentHex = '#2be6b5';
      secondaryHex = '#38e8f5';
      const domeArch = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.68, 0.03, 12, 48, Math.PI * 1.15)), pearlWhite);
      domeArch.rotation.z = -Math.PI * 0.075;
      domeArch.position.set(0, -0.02, -0.82);
      root.add(domeArch);
      addSideTubWalls(root, pearlWhite, emeraldGlow, 0.54);

      const nose = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.36, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5)), pearlWhite);
      nose.scale.set(1.18, 0.42, 1.9);
      nose.position.set(0, -0.34, -1.52);
      root.add(nose);
      const fluxRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.22, 0.016, 8, 32)), emeraldGlow);
      fluxRing.rotation.x = Math.PI / 2;
      fluxRing.position.set(0, -0.19, -1.52);
      root.add(fluxRing);

      const dash = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.14, 0.18, 0.34)), pearlWhite);
      dash.position.set(0, -0.35, -0.96);
      dash.rotation.x = 0.16;
      root.add(dash);
      const holoPfd = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.46, 0.196)), pfd.mat);
      holoPfd.position.set(0, -0.25, -0.79);
      holoPfd.rotation.x = -0.14;
      root.add(holoPfd);
      addConsoleButtons(root, buttons, -0.365, -0.76, -0.16, 0.16);
      ({ speedBar, boostBar } = addGaugeStrip(root, 0, -0.145, -0.81, 0.34, -0.14));
      hudGlassMat = makeHudGlass('#2be6b5', 0.32, 0.14, -0.065, -0.96);

      for (const sx of [-0.36, 0.36]) {
        const lamp = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.02, 10, 10)), warnOffMat);
        lamp.position.set(sx, -0.24, -0.8);
        root.add(lamp);
        warnLamps.push(lamp);
      }

      const sBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.032, 0.28)), pearlWhite);
      sBase.position.set(-0.37, -0.34, -0.74);
      root.add(sBase);
      const sOrb = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.038, 0.038, 0.032, 16)), emeraldGlow);
      sOrb.rotation.z = Math.PI / 2;
      throttleGroup.add(sOrb);
      throttleGroup.position.set(-0.37, -0.3, -0.72);
      root.add(throttleGroup);

      // Floating Glowing Halo Steering Ring with BOTH hands cleanly gripping left & right rim!
      const halo = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.155, 0.02, 12, 36)), pearlWhite);
      steerGroup.add(halo);
      const glowInner = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.128, 0.008, 8, 32)), emeraldGlow);
      steerGroup.add(glowInner);
      const centerPod = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.034, 12, 12)), hullAccent);
      centerPod.scale.set(1, 0.7, 0.6);
      steerGroup.add(centerPod);
      for (const side of [-1, 1]) {
        const spoke = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.016, 0.016)), brushedSteel);
        spoke.position.set(side * 0.09, -0.02, 0);
        spoke.rotation.z = side * -0.18;
        steerGroup.add(spoke);

        const hnd = buildPilotHand(side as -1 | 1, 'gripVertical');
        hnd.position.set(side * 0.16, -0.01, 0.012);
        steerGroup.add(hnd);
      }
      steerGroup.position.set(0, -0.285, -0.68);
      root.add(steerGroup);
    } else {
      // === APEX TRI-JET: Matte-Carbon Stealth Canopy + Faceted Angular Yoke (BOTH Hands!) ===
      steerMode = 'stealth';
      accentHex = '#ff4ca6';
      secondaryHex = '#6cf4ff';
      buildCanopyArch(root, matteStealth, 0.6, 0.43, 0.042, -0.82, 0.27, true);
      addSideTubWalls(root, matteStealth, magentaGlow, 0.56);

      const nose = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.32, 1.05, 4)), matteStealth);
      nose.rotation.x = -Math.PI / 2;
      nose.rotation.z = Math.PI / 4;
      nose.scale.set(1.25, 1, 0.28);
      nose.position.set(0, -0.25, -1.62);
      root.add(nose);
      const chineL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.024, 0.014, 0.84)), magentaGlow);
      chineL.position.set(-0.24, -0.2, -1.48);
      chineL.rotation.y = -0.34;
      root.add(chineL);
      const chineR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.024, 0.014, 0.84)), cyanGlow);
      chineR.position.set(0.24, -0.2, -1.48);
      chineR.rotation.y = 0.34;
      root.add(chineR);

      const dash = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.24, 0.24, 0.38)), matteStealth);
      dash.position.set(0, -0.35, -0.96);
      dash.rotation.x = 0.14;
      root.add(dash);
      const livePfd = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.4, 0.17)), pfd.mat);
      livePfd.position.set(0, -0.275, -0.76);
      livePfd.rotation.x = -0.14;
      root.add(livePfd);
      const sideR = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.21, 0.118)), makeStaticMfd('#ff4ca6', '#6cf4ff', 'radar'));
      sideR.position.set(0.35, -0.285, -0.765);
      sideR.rotation.x = -0.14;
      sideR.rotation.y = -0.18;
      root.add(sideR);
      addConsoleButtons(root, buttons, -0.37, -0.74, -0.16, 0.165);
      ({ speedBar, boostBar } = addGaugeStrip(root, -0.33, -0.27, -0.77, 0.2, -0.14));
      hudGlassMat = makeHudGlass('#ff4ca6', 0.3, 0.15, -0.07, -0.95);

      for (const sx of [-0.42, 0.42]) {
        const lamp = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.02, 0)), warnOffMat);
        lamp.position.set(sx, -0.225, -0.77);
        root.add(lamp);
        warnLamps.push(lamp);
      }

      const tDeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.045, 0.32)), matteStealth);
      tDeck.position.set(-0.39, -0.36, -0.73);
      root.add(tDeck);
      for (const lx of [-0.03, 0.03]) {
        const blade = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.042, 0.068, 0.048)), leatherGrip);
        blade.position.set(lx, 0.045, 0);
        blade.rotation.x = -0.24;
        throttleGroup.add(blade);
        const strip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.04, 0.012, 0.012)), lx < 0 ? magentaGlow : cyanGlow);
        strip.position.set(lx, 0.08, -0.018);
        throttleGroup.add(strip);
      }
      throttleGroup.position.set(-0.39, -0.33, -0.71);
      root.add(throttleGroup);

      // Stealth Octagon Yoke with BOTH hands gripping angled magenta/cyan blades!
      const stem = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.055, 0.18, 0.055)), matteStealth);
      stem.position.set(0, -0.08, -0.02);
      steerGroup.add(stem);
      const shield = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.075, 0.034)), matteStealth);
      shield.position.set(0, 0.01, 0);
      steerGroup.add(shield);
      const coreTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.018, 0.04)), magentaGlow);
      coreTrim.position.set(0, 0.046, 0.004);
      steerGroup.add(coreTrim);
      for (const side of [-1, 1]) {
        const blade = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.046, 0.155, 0.042)), leatherGrip);
        blade.position.set(side * 0.16, 0.015, 0.01);
        blade.rotation.z = side * -0.32;
        steerGroup.add(blade);
        const edge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.012, 0.12, 0.016)), side < 0 ? magentaGlow : cyanGlow);
        edge.position.set(side * 0.175, 0.015, 0.025);
        edge.rotation.z = side * -0.32;
        steerGroup.add(edge);

        const hnd = buildPilotHand(side as -1 | 1, 'gripVertical');
        hnd.position.set(side * 0.162, 0.008, 0.018);
        hnd.rotation.z = side * -0.32;
        steerGroup.add(hnd);
      }
      steerGroup.position.set(0, -0.295, -0.68);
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

    // Adapt cockpit framing so BOTH desktop widescreen & narrow portrait phones show hands + steering + speed PFD!
    const isNarrow = aspect < 0.9;
    group.scale.set(isNarrow ? 0.62 : 1.0, isNarrow ? 0.8 : 1.0, isNarrow ? 0.88 : 1.0);
    group.position.set(0, isNarrow ? -0.02 : 0.02, isNarrow ? -0.14 : 0);

    steerSmooth = THREE.MathUtils.lerp(steerSmooth, THREE.MathUtils.clamp(steerNorm, -1, 1), Math.min(1, dt * 13));
    pitchSmooth = THREE.MathUtils.lerp(pitchSmooth, THREE.MathUtils.clamp(pitchNorm, -1, 1), Math.min(1, dt * 11));
    const throttleTarget = overdrive ? 1.0 : sonicZone ? 0.95 : THREE.MathUtils.clamp(0.2 + speedRatio01 * 0.68, 0.12, 0.92);
    throttleSmooth = THREE.MathUtils.lerp(throttleSmooth, throttleTarget, Math.min(1, dt * 7));

    // Inertial G-force head sway inside the cockpit
    inertial.position.x = -steerSmooth * 0.028;
    inertial.position.y = -pitchSmooth * 0.018 + Math.sin(elapsed * 14) * (overdrive || sonicZone ? 0.005 : 0.0018);
    inertial.rotation.z = -steerSmooth * 0.036;
    inertial.rotation.x = pitchSmooth * 0.02;

    // Live steering movement (with articulated pilot hands locked solidly to grips!)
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

    // Live sliding throttle lever pushing forward (with pilot left hand on Valkyrie!)
    h.throttleGroup.position.z = h.baseThrottleZ - throttleSmooth * 0.1;
    h.throttleGroup.rotation.x = -throttleSmooth * 0.24;

    // Live glowing 3D speed & boost gauge bars
    h.speedBar.scale.x = Math.max(0.05, Math.min(1, overdrive ? 1 : speedRatio01));
    speedBarMat.color.set(overdrive ? '#ff4ca6' : sonicZone ? '#ff80c8' : speedRatio01 > 0.65 ? '#ffcb42' : h.accentHex);
    h.boostBar.scale.x = Math.max(0.04, Math.min(1, overdrive ? 1 : boostEnergy01));
    boostBarMat.color.set(overdrive ? '#ff4ca6' : boostEnergy01 >= 0.5 ? '#2be69a' : '#ffcb42');
    mfdBounce.color.set(overdrive ? '#ff4ca6' : h.accentHex);

    // Physical glowing console & grip button presses reacting to live flight inputs!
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

    // Blinking hazard warning lamps right on the glare shield
    const alertBlink = hazardAlert !== 'none' && Math.floor(elapsed * 9) % 2 === 0;
    for (const lamp of h.warnLamps) {
      lamp.material = alertBlink ? warnOnMat : warnOffMat;
    }

    // Zephyr F1 7-LED RPM shift-light bar
    if (h.shiftLeds.length > 0) {
      const lit = Math.ceil((overdrive ? 1 : speedRatio01) * h.shiftLeds.length);
      for (let i = 0; i < h.shiftLeds.length; i++) {
        h.shiftLeds[i].material = i < lit ? (i >= 5 ? magentaGlow : i >= 3 ? goldGlow : emeraldGlow) : warnOffMat;
      }
    }

    // Subtle glass HUD combiner glow boost during Overdrive / Sonic Zone
    h.hudGlassMat.opacity = overdrive ? 0.22 : sonicZone ? 0.19 : 0.11;

    // Redraw razor-sharp live PFD speedometer canvas (~15 Hz for buttery zero-overhead FPS!)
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
