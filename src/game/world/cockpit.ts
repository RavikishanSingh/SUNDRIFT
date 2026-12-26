import * as THREE from 'three';
import { CraftId, HazardAlertKind, LiveryDef } from '../types';

export interface CockpitUpdateState {
  dt: number;
  elapsed: number;
  visible: boolean;
  aspect: number;
  fovDeg: number;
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
  hangarOffsetX?: number;
  skyColorHex?: string;
  sunColorHex?: string;
  lightningFlash01?: number;
  weatherEvent?: string;
  driftCharge01?: number;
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
  speedBar?: THREE.Mesh;
  boostBar?: THREE.Mesh;
  warnLamps: THREE.Mesh[];
  buttons: ButtonHandle[];
  hudGlassMat: THREE.MeshBasicMaterial;
  shiftLeds: THREE.Mesh[];
  dialNeedles: THREE.Group[];
  paddles: THREE.Mesh[];
  fluxMats: THREE.MeshBasicMaterial[];
  designHalfW: number;
  designHalfH: number;
  accentHex: string;
  themeStyle: CraftId;
  baseSteerZ: number;
  baseThrottleZ: number;
}

// --- Procedural Aerospace PBR Textures ---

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
      ctx.fillStyle = diag ? '#1e2634' : '#0f141e';
      ctx.fillRect(x, y, step, step);
      ctx.fillStyle = diag ? 'rgba(130, 170, 220, 0.14)' : 'rgba(255, 255, 255, 0.03)';
      ctx.fillRect(x + 1, y + 1, step - 2, step * 0.45);
      bctx.fillStyle = diag ? '#dadada' : '#2e2e2e';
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

function makeBrushedMetalTexture(base = '#9aa6b5'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, c.width, c.height);
  for (let y = 0; y < c.height; y++) {
    const shade = Math.floor(Math.sin(y * 1.9) * 14 + (Math.random() - 0.5) * 16);
    ctx.fillStyle = shade > 0 ? `rgba(255,255,255,${shade / 240})` : `rgba(0,0,0,${-shade / 220})`;
    ctx.fillRect(0, y, c.width, 1);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeWoodGrainTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#4e2b18';
  ctx.fillRect(0, 0, 256, 64);
  for (let y = 0; y < 64; y += 2) {
    const v = 0.08 + Math.abs(Math.sin(y * 0.28)) * 0.16;
    ctx.fillStyle = y % 4 === 0 ? `rgba(255,180,105,${v})` : `rgba(20,8,2,${v + 0.08})`;
    ctx.fillRect(0, y, 256, 2);
  }
  const t = new THREE.CanvasTexture(c);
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
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.28)';
    ctx.fillRect(Math.random() * 128, Math.random() * 128, 2, 2);
  }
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

function makeAnalogDialTexture(label: string, color: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#090e13';
  ctx.beginPath();
  ctx.arc(64, 64, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.stroke();
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
    ctx.strokeStyle = i >= 8 ? '#ff5a43' : '#d8e4ec';
    ctx.lineWidth = i % 2 === 0 ? 3 : 1.5;
    ctx.beginPath();
    ctx.moveTo(64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44);
    ctx.lineTo(64 + Math.cos(a) * 54, 64 + Math.sin(a) * 54);
    ctx.stroke();
  }
  // Crisp static needle + label
  ctx.strokeStyle = '#ffcb42';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(64, 64);
  ctx.lineTo(64 + Math.cos(-0.6) * 42, 64 + Math.sin(-0.6) * 42);
  ctx.stroke();
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(label, 64, 96);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeSideScreenTexture(accentHex: string, secondaryHex: string, variant: 'radar' | 'core' | 'stealth'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 144;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = variant === 'stealth' ? '#090412' : '#050d17';
  ctx.fillRect(0, 0, 256, 144);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 3;
  ctx.strokeRect(4, 4, 248, 136);

  if (variant === 'radar') {
    for (const r of [18, 36, 54]) {
      ctx.strokeStyle = 'rgba(255,203,66,0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(128, 76, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = secondaryHex;
    ctx.beginPath();
    ctx.arc(108, 48, 4.5, 0, Math.PI * 2);
    ctx.arc(154, 64, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = accentHex;
    ctx.font = 'bold 13px monospace';
    ctx.fillText('TCAS RADAR', 14, 22);
  } else if (variant === 'stealth') {
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(128, 22);
    ctx.lineTo(188, 72);
    ctx.lineTo(128, 122);
    ctx.lineTo(68, 72);
    ctx.closePath();
    ctx.stroke();
    ctx.strokeStyle = secondaryHex;
    ctx.beginPath();
    ctx.moveTo(128, 40);
    ctx.lineTo(164, 72);
    ctx.lineTo(128, 104);
    ctx.lineTo(92, 72);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = accentHex;
    ctx.font = 'bold 12px monospace';
    ctx.fillText('EW THREAT', 12, 22);
  } else {
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(128, 76, 34, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 === 0 ? accentHex : secondaryHex;
      ctx.fillRect(16, 38 + i * 20, 48 - i * 4, 8);
      ctx.fillRect(192, 38 + i * 20, 38 + (i % 2) * 10, 8);
    }
    ctx.fillStyle = accentHex;
    ctx.font = 'bold 13px monospace';
    ctx.fillText('FLUX CORE', 14, 22);
  }

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// --- 5 COMPLETELY UNIQUE Live Cockpit OS Display Renderers ---

function drawAlertStrip(ctx: CanvasRenderingContext2D, s: CockpitUpdateState, cx: number, y: number, w = 172): void {
  if (s.hazardAlert === 'none' || Math.floor(s.elapsed * 9) % 2 !== 0) return;
  const label =
    s.hazardAlert === 'jump'
      ? '▲ JUMP'
      : s.hazardAlert === 'duck'
        ? '▼ DUCK'
        : s.hazardAlert === 'smash'
          ? '⚡ SMASH'
          : '◀ DODGE ▶';
  ctx.fillStyle = s.hazardAlert === 'smash' ? '#fbbf24' : '#ff4d4d';
  ctx.fillRect(cx - w / 2, y, w, 28);
  ctx.fillStyle = '#070c14';
  ctx.font = '900 18px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, cx, y + 20);
}

/** 1. VALKYRIE: Military Green-Cyan CRT Fighter Tape HUD */
function drawValkyrieCrt(h: InteriorHandles, s: CockpitUpdateState): void {
  const ctx = h.pfdCtx;
  const w = h.pfdCanvas.width;
  const ht = h.pfdCanvas.height;
  const col = s.overdrive ? '#ff6b6b' : '#2ef29f';

  ctx.fillStyle = '#04120c';
  ctx.fillRect(0, 0, w, ht);
  // Subtle CRT scanlines
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  for (let y = 0; y < ht; y += 6) ctx.fillRect(0, y, w, 2);

  ctx.strokeStyle = col;
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, w - 8, ht - 8);

  // Scrolling vertical speed ladder on left
  ctx.strokeStyle = col;
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 26, 98, 168);
  ctx.fillStyle = col;
  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'left';
  const baseSpd = Math.floor(s.speedKmh / 10) * 10;
  for (let i = -3; i <= 3; i++) {
    const val = Math.max(0, baseSpd + i * 10);
    const ly = 110 - (val - s.speedKmh) * 2.2;
    if (ly > 36 && ly < 188) {
      ctx.fillText(String(val), 30, ly + 4);
      ctx.fillRect(88, ly, 24, 2);
    }
  }
  ctx.fillStyle = '#04120c';
  ctx.fillRect(14, 92, 110, 36);
  ctx.strokeStyle = col;
  ctx.strokeRect(14, 92, 110, 36);
  ctx.fillStyle = '#eafff5';
  ctx.font = '900 28px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.round(s.speedKmh)), 68, 119);

  // Center fighter pitch ladder
  ctx.save();
  ctx.translate(w / 2, 108);
  ctx.rotate(-s.steerNorm * 0.28);
  ctx.translate(0, s.pitchNorm * 14);
  ctx.strokeStyle = col;
  ctx.lineWidth = 2;
  for (const dy of [-40, 0, 40]) {
    ctx.beginPath();
    ctx.moveTo(-64, dy);
    ctx.lineTo(-22, dy);
    ctx.moveTo(22, dy);
    ctx.lineTo(64, dy);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#eafff5';
  ctx.font = 'bold 16px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`DIST ${s.distance}M  ·  ×${s.combo}`, w / 2, 30);
  ctx.fillText('KM/H', 68, 184);

  // Right vertical fuel / boost ticks
  ctx.strokeRect(w - 118, 26, 98, 168);
  const bars = 10;
  const lit = Math.round((s.overdrive ? 1 : s.boostEnergy01) * bars);
  for (let i = 0; i < bars; i++) {
    ctx.fillStyle = i < lit ? (s.overdrive ? '#ff6b6b' : i >= 5 ? col : '#fbbf24') : 'rgba(46,242,159,0.14)';
    ctx.fillRect(w - 104, 174 - i * 14, 70, 9);
  }
  ctx.fillStyle = col;
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(s.overdrive ? 'AFTERBURN' : `BST ${Math.round(s.boostEnergy01 * 100)}%`, w - 69, 44);

  // Bottom heading compass tape
  ctx.fillStyle = col;
  ctx.font = 'bold 13px monospace';
  ctx.fillText(`HDG ${String(Math.round(360 + s.steerNorm * 28) % 360).padStart(3, '0')}°  ${s.shieldActive ? 'AEGIS' : s.ejectReady ? 'EJT RDY' : 'NO EJT'}`, w / 2, ht - 18);
  drawAlertStrip(ctx, s, w / 2, 146);
  h.pfdTex.needsUpdate = true;
}

/** 2. ZEPHYR: Formula-1 Italic Telemetry Display + Steering Wheel LCD */
function drawZephyrF1(h: InteriorHandles, s: CockpitUpdateState): void {
  const ctx = h.pfdCtx;
  const w = h.pfdCanvas.width;
  const ht = h.pfdCanvas.height;
  const hot = s.overdrive || s.sonicZone ? '#ff3b7f' : '#ff5a36';

  ctx.fillStyle = '#0d0f14';
  ctx.fillRect(0, 0, w, ht);
  // Diagonal race stripe accent
  ctx.fillStyle = 'rgba(255,90,54,0.18)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(130, 0);
  ctx.lineTo(75, ht);
  ctx.lineTo(0, ht);
  ctx.fill();

  // Horizontal checkered RPM / Speed bar across top!
  const segs = 16;
  const lit = Math.ceil((s.overdrive ? 1 : s.speedRatio01) * segs);
  for (let i = 0; i < segs; i++) {
    const x = 18 + i * 30;
    ctx.fillStyle = i < lit ? (i >= 13 ? '#ff2e93' : i >= 9 ? '#ffd447' : i >= 5 ? '#38bdf8' : '#2be69a') : 'rgba(255,255,255,0.1)';
    ctx.fillRect(x, 14, 24, 22);
  }

  // Huge italic F1 gear + speed numbers!
  const gear = s.overdrive ? 'OD' : `G${Math.min(8, Math.max(1, 1 + Math.floor(s.speedRatio01 * 7)))}`;
  ctx.fillStyle = '#ffd447';
  ctx.font = 'italic 900 74px "Segoe UI", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(gear, 26, 134);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'italic 900 96px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.round(s.speedKmh)), 286, 142);

  ctx.fillStyle = hot;
  ctx.font = 'italic 900 22px "Segoe UI", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('KM/H', w - 22, 138);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 17px monospace';
  ctx.fillText(`×${s.combo}  ${s.distance}m`, w - 22, 192);

  // Horizontal DRS/Boost bar bottom left
  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  ctx.fillRect(22, 168, 250, 22);
  ctx.fillStyle = s.overdrive ? '#ff2e93' : s.boostEnergy01 >= 0.5 ? '#2be69a' : '#ffd447';
  ctx.fillRect(22, 168, Math.round(250 * Math.min(1, s.overdrive ? 1 : s.boostEnergy01)), 22);
  ctx.fillStyle = '#070a0f';
  ctx.font = '900 15px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(s.boostEnergy01 >= 0.5 ? 'DRS READY' : `BOOST ${Math.round(s.boostEnergy01 * 100)}%`, 30, 184);

  drawAlertStrip(ctx, s, w / 2, 52);
  h.pfdTex.needsUpdate = true;

  if (h.miniCtx && h.miniCanvas && h.miniTex) {
    const mc = h.miniCtx;
    mc.fillStyle = '#0d0f14';
    mc.fillRect(0, 0, h.miniCanvas.width, h.miniCanvas.height);
    mc.fillStyle = hot;
    mc.fillRect(0, 0, h.miniCanvas.width, 8);
    mc.fillStyle = '#ffffff';
    mc.font = 'italic 900 46px "Segoe UI", sans-serif';
    mc.textAlign = 'center';
    mc.fillText(String(Math.round(s.speedKmh)), h.miniCanvas.width / 2, 54);
    mc.fillStyle = '#ffd447';
    mc.font = 'bold 14px monospace';
    mc.fillText(`${gear} · ×${s.combo}`, h.miniCanvas.width / 2, 76);
    h.miniTex.needsUpdate = true;
  }
}

/** 3. SOLARIS: Minimalist Bioluminescent Concentric Orb OS */
function drawSolarisOrb(h: InteriorHandles, s: CockpitUpdateState): void {
  const ctx = h.pfdCtx;
  const w = h.pfdCanvas.width;
  const ht = h.pfdCanvas.height;
  const mint = s.overdrive ? '#ff6ec7' : '#2be6b5';

  ctx.fillStyle = '#041418';
  ctx.fillRect(0, 0, w, ht);
  const cx = w / 2;
  const cy = ht / 2;

  // Triple concentric floating flux rings
  ctx.strokeStyle = 'rgba(43,230,181,0.16)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, 88, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = mint;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy, 88, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, s.overdrive ? 1 : s.speedRatio01));
  ctx.stroke();

  ctx.strokeStyle = '#38e8f5';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, 70, Math.PI / 2, Math.PI / 2 + Math.PI * 2 * Math.min(1, s.overdrive ? 1 : s.boostEnergy01));
  ctx.stroke();
  ctx.lineCap = 'butt';

  // Left & right flowing orb bank waves
  for (let i = 0; i < 4; i++) {
    const r = 8 + i * 2.5;
    const activeL = s.steerNorm < -0.15 * (i + 1);
    const activeR = s.steerNorm > 0.15 * (i + 1);
    ctx.fillStyle = activeL ? mint : 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.arc(46 + i * 26, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = activeR ? '#38e8f5' : 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.arc(w - 46 - i * 26, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#ffffff';
  ctx.font = '300 64px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.round(s.speedKmh)), cx, cy + 16);
  ctx.fillStyle = mint;
  ctx.font = '600 15px "Segoe UI", sans-serif';
  ctx.fillText(`KM/H · ×${s.combo}`, cx, cy + 40);
  ctx.fillStyle = '#a7f3d0';
  ctx.font = '500 14px "Segoe UI", sans-serif';
  ctx.fillText(`${s.distance} M`, cx, 36);

  drawAlertStrip(ctx, s, cx, ht - 34, 156);
  h.pfdTex.needsUpdate = true;
}

/** 4. TITAN: Classic Heavy Executive Airliner ADI Ball + Warm Amber Tape */
function drawTitanAvi(h: InteriorHandles, s: CockpitUpdateState): void {
  const ctx = h.pfdCtx;
  const w = h.pfdCanvas.width;
  const ht = h.pfdCanvas.height;

  ctx.fillStyle = '#110d08';
  ctx.fillRect(0, 0, w, ht);
  ctx.strokeStyle = '#d9b56c';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, w - 8, ht - 8);

  // Classic Blue Sky / Warm Earth Attitude Sphere (ADI Ball)!
  ctx.save();
  ctx.beginPath();
  ctx.arc(w / 2, ht / 2 + 8, 72, 0, Math.PI * 2);
  ctx.clip();
  ctx.translate(w / 2, ht / 2 + 8);
  ctx.rotate(-s.steerNorm * 0.35);
  ctx.translate(0, s.pitchNorm * 18);
  ctx.fillStyle = '#1d5b9e';
  ctx.fillRect(-100, -100, 200, 100);
  ctx.fillStyle = '#7c441c';
  ctx.fillRect(-100, 0, 200, 100);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-90, 0);
  ctx.lineTo(90, 0);
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(w / 2, ht / 2 + 8, 72, 0, Math.PI * 2);
  ctx.stroke();

  // Left giant amber speed readout box
  ctx.fillStyle = '#1c150c';
  ctx.fillRect(18, 48, 138, 124);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(18, 48, 138, 124);
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('AIRSPEED', 87, 74);
  ctx.fillStyle = '#fff8e1';
  ctx.font = '900 50px "Segoe UI", sans-serif';
  ctx.fillText(String(Math.round(s.speedKmh)), 87, 128);
  ctx.font = 'bold 14px monospace';
  ctx.fillText('KM/H', 87, 156);

  // Right PWR & annunciator panel
  ctx.fillStyle = '#1c150c';
  ctx.fillRect(w - 156, 48, 138, 124);
  ctx.strokeRect(w - 156, 48, 138, 124);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 14px monospace';
  ctx.fillText(`DIST ${s.distance}M`, w - 87, 74);
  ctx.fillStyle = '#2be69a';
  ctx.fillText(`PWR ${Math.round(s.boostEnergy01 * 100)}%`, w - 87, 108);
  ctx.fillStyle = s.shieldActive ? '#38e8f5' : s.ejectReady ? '#fbbf24' : '#94a3b8';
  ctx.fillText(s.shieldActive ? 'SHLD ON' : s.ejectReady ? 'EJT RDY' : 'EJT USED', w - 87, 138);
  ctx.fillStyle = '#fde68a';
  ctx.fillText(`COMBO ×${s.combo}`, w - 87, 162);

  drawAlertStrip(ctx, s, w / 2, 16);
  h.pfdTex.needsUpdate = true;
}

/** 5. APEX: 6th-Gen Stealth Hex/Diamond Tactical OS */
function drawApexStealth(h: InteriorHandles, s: CockpitUpdateState): void {
  const ctx = h.pfdCtx;
  const w = h.pfdCanvas.width;
  const ht = h.pfdCanvas.height;
  const mag = '#ff2e93';
  const cyn = '#00f0ff';

  ctx.fillStyle = '#090312';
  ctx.fillRect(0, 0, w, ht);

  // Skewed dual angled stealth frames
  ctx.strokeStyle = mag;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(26, 12);
  ctx.lineTo(w - 10, 12);
  ctx.lineTo(w - 26, ht - 12);
  ctx.lineTo(10, ht - 12);
  ctx.closePath();
  ctx.stroke();

  // Giant diamond lock reticle pulsing subtly around speed
  ctx.save();
  ctx.translate(w / 2, ht / 2 + 4);
  ctx.rotate(s.hazardAlert !== 'none' ? s.elapsed * 2.2 : 0);
  ctx.strokeStyle = s.hazardAlert !== 'none' ? '#ff2e93' : 'rgba(0,240,255,0.45)';
  ctx.lineWidth = 3;
  const d = 74;
  ctx.beginPath();
  ctx.moveTo(0, -d);
  ctx.lineTo(d, 0);
  ctx.lineTo(0, d);
  ctx.lineTo(-d, 0);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();

  // Giant sharp stealth speed + dual diagonal twin capacitor bars
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 76px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.round(s.speedKmh)), w / 2, ht / 2 + 26);
  ctx.fillStyle = cyn;
  ctx.font = '800 15px monospace';
  ctx.fillText(`M ${(s.speedKmh / 240).toFixed(2)}  ·  KM/H`, w / 2, ht / 2 + 48);

  // Left cyan & right magenta twin power columns
  const fillL = Math.round(140 * Math.min(1, s.overdrive ? 1 : s.speedRatio01));
  const fillR = Math.round(140 * Math.min(1, s.overdrive ? 1 : s.boostEnergy01));
  ctx.fillStyle = 'rgba(0,240,255,0.14)';
  ctx.fillRect(36, 40, 26, 140);
  ctx.fillStyle = cyn;
  ctx.fillRect(36, 180 - fillL, 26, fillL);

  ctx.fillStyle = 'rgba(255,46,147,0.14)';
  ctx.fillRect(w - 62, 40, 26, 140);
  ctx.fillStyle = mag;
  ctx.fillRect(w - 62, 180 - fillR, 26, fillR);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`${s.distance}M`, 74, 34);
  ctx.textAlign = 'right';
  ctx.fillStyle = mag;
  ctx.fillText(s.overdrive ? 'HYPER' : `×${s.combo}`, w - 74, 34);

  drawAlertStrip(ctx, s, w / 2, 18);
  h.pfdTex.needsUpdate = true;
}

/**
 * Builds 5 radically distinct, high-visibility, PBR-textured 3D jet cockpit interiors
 * with exact real-time frustum-fitted responsive framing for EVERY screen aspect ratio!
 */
export function buildCockpitRig(initialCraft: CraftId, initialLivery: LiveryDef): CockpitRig {
  const group = new THREE.Group();
  group.visible = false;

  const inertial = new THREE.Group();
  group.add(inertial);

  const topFill = new THREE.PointLight('#eef8ff', 2.45, 5.8, 1.3);
  topFill.position.set(0, 0.3, -0.44);
  inertial.add(topFill);

  const mfdBounce = new THREE.PointLight('#38e8f5', 1.4, 2.8, 1.5);
  mfdBounce.position.set(0, -0.28, -0.68);
  inertial.add(mfdBounce);

  const skyTintColor = new THREE.Color('#eef8ff');
  const tmpLightColor = new THREE.Color();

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

  // --- Floating 3D Diegetic Holographic HUD Combiner (tilting pitch ladder + velocity vector + drift arc!) ---
  const holoCanvas = document.createElement('canvas');
  holoCanvas.width = 256;
  holoCanvas.height = 160;
  const holoCtx = holoCanvas.getContext('2d')!;
  const holoTex = new THREE.CanvasTexture(holoCanvas);
  holoTex.colorSpace = THREE.SRGBColorSpace;
  ownedTex.push(holoTex);
  const holoMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: holoTex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  const holoMesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.46, 0.28)), holoMat);
  holoMesh.position.set(0, -0.02, -0.88);
  inertial.add(holoMesh);

  // Subtle curved canopy windshield glass highlight sheen at very top rim
  const glassSheenMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#dff6ff',
      transparent: true,
      opacity: 0.032,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  const glassSheen = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.86, 0.06, 6, 42, Math.PI * 0.72)), glassSheenMat);
  glassSheen.rotation.z = Math.PI * 0.14;
  glassSheen.position.set(0, 0.06, -0.84);
  inertial.add(glassSheen);

  // Live Windshield Rain / Sand / Crosswind / Overdrive Spark Streaks!
  const streaksGroup = new THREE.Group();
  const streakMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#bae6fd',
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    }),
  );
  const streakGeo = trackGeo(new THREE.BoxGeometry(0.0055, 0.085, 0.004));
  const streaks: { mesh: THREE.Mesh; vx: number; vy: number; seed: number }[] = [];
  for (let i = 0; i < 18; i++) {
    const m = new THREE.Mesh(streakGeo, streakMat);
    m.position.set((Math.random() - 0.5) * 1.45, (Math.random() - 0.5) * 0.85, -0.81);
    streaksGroup.add(m);
    streaks.push({
      mesh: m,
      vx: (Math.random() - 0.5) * 0.3,
      vy: 1.4 + Math.random() * 1.2,
      seed: Math.random() * 10,
    });
  }
  streaksGroup.visible = false;
  inertial.add(streaksGroup);

  // Procedural PBR materials
  const carbon = makeCarbonWeaveTextures();
  const brushedMetalTex = makeBrushedMetalTexture('#b8c4d3');
  const gunmetalTex = makeBrushedMetalTexture('#4e5968');
  const woodTex = makeWoodGrainTexture();
  const alcantaraTex = makeAlcantaraTexture();
  ownedTex.push(carbon.map, carbon.bump, brushedMetalTex, gunmetalTex, woodTex, alcantaraTex);

  const hullPrimary = trackMat(new THREE.MeshPhysicalMaterial({ color: initialLivery.primary, roughness: 0.32, metalness: 0.28, clearcoat: 0.62 }));
  const hullSecondary = trackMat(new THREE.MeshPhysicalMaterial({ color: initialLivery.secondary, roughness: 0.32, metalness: 0.42, clearcoat: 0.56 }));
  const hullAccent = trackMat(new THREE.MeshPhysicalMaterial({ color: initialLivery.accent, roughness: 0.28, metalness: 0.28, clearcoat: 0.62 }));

  const militarySlate = trackMat(new THREE.MeshStandardMaterial({ color: '#2b3338', map: gunmetalTex, roughness: 0.72, metalness: 0.48 }));
  const carbonDashMat = trackMat(new THREE.MeshPhysicalMaterial({ map: carbon.map, bumpMap: carbon.bump, bumpScale: 0.014, roughness: 0.42, metalness: 0.3, clearcoat: 0.38 }));
  const stealthCarbonMat = trackMat(new THREE.MeshPhysicalMaterial({ color: '#141926', map: carbon.map, bumpMap: carbon.bump, bumpScale: 0.018, roughness: 0.5, metalness: 0.52, clearcoat: 0.25 }));
  const woodTrimMat = trackMat(new THREE.MeshPhysicalMaterial({ map: woodTex, roughness: 0.3, metalness: 0.08, clearcoat: 0.65 }));
  const pearlLacquer = trackMat(new THREE.MeshPhysicalMaterial({ color: '#f3f7fb', roughness: 0.14, metalness: 0.1, clearcoat: 0.92, clearcoatRoughness: 0.06 }));
  const brushedTitanium = trackMat(new THREE.MeshStandardMaterial({ color: '#c4cfdc', map: brushedMetalTex, roughness: 0.25, metalness: 0.88 }));
  const champagneGold = trackMat(new THREE.MeshPhysicalMaterial({ color: '#e2bb6e', map: brushedMetalTex, roughness: 0.24, metalness: 0.86, clearcoat: 0.48 }));
  const stealthGoldEdge = trackMat(new THREE.MeshPhysicalMaterial({ color: '#3b311e', roughness: 0.26, metalness: 0.92, clearcoat: 0.65 }));
  const alcantaraGrip = trackMat(new THREE.MeshStandardMaterial({ map: alcantaraTex, roughness: 0.9, metalness: 0.06 }));
  const deepTub = trackMat(new THREE.MeshStandardMaterial({ color: '#0b1018', roughness: 0.86, metalness: 0.22 }));
  const gloveSuitMat = trackMat(new THREE.MeshStandardMaterial({ color: '#1c2432', map: alcantaraTex, roughness: 0.78, metalness: 0.12 }));
  const gloveArmMat = trackMat(new THREE.MeshStandardMaterial({ color: '#2b3546', roughness: 0.8, metalness: 0.16 }));
  const knuckleArmorMat = trackMat(new THREE.MeshPhysicalMaterial({ color: '#566780', roughness: 0.32, metalness: 0.72, clearcoat: 0.42 }));

  const warnOffMat = trackMat(new THREE.MeshBasicMaterial({ color: '#334155' }));
  const warnOnMat = trackMat(new THREE.MeshBasicMaterial({ color: '#ff4d4d' }));
  const cyanGlow = trackMat(new THREE.MeshBasicMaterial({ color: '#00f0ff' }));
  const greenGlow = trackMat(new THREE.MeshBasicMaterial({ color: '#2ef29f' }));
  const goldGlow = trackMat(new THREE.MeshBasicMaterial({ color: '#ffcb42' }));
  const coralGlow = trackMat(new THREE.MeshBasicMaterial({ color: '#ff5a36' }));
  const magentaGlow = trackMat(new THREE.MeshBasicMaterial({ color: '#ff2e93' }));
  const whiteFlare = trackMat(new THREE.MeshBasicMaterial({ color: '#ffffff' }));

  const makeStaticScreen = (accent: string, sec: string, variant: 'radar' | 'core' | 'stealth'): THREE.MeshBasicMaterial => {
    const t = makeSideScreenTexture(accent, sec, variant);
    ownedTex.push(t);
    return trackMat(new THREE.MeshBasicMaterial({ map: t }));
  };

  const makeDial = (label: string, color: string): THREE.MeshBasicMaterial => {
    const t = makeAnalogDialTexture(label, color);
    ownedTex.push(t);
    return trackMat(new THREE.MeshBasicMaterial({ map: t }));
  };

  const makeLivePfdSurface = (): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; tex: THREE.CanvasTexture; mat: THREE.MeshBasicMaterial } => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 220;
    const ctx = canvas.getContext('2d')!;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    ownedTex.push(tex);
    return { canvas, ctx, tex, mat: trackMat(new THREE.MeshBasicMaterial({ map: tex })) };
  };

  const buildPilotHand = (side: -1 | 1, pose: 'gripVertical' | 'gripThrottle', cuffMat: THREE.Material): THREE.Group => {
    const hand = new THREE.Group();
    const s = side;
    if (pose === 'gripVertical') {
      const palm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.048, 0.064, 0.042)), gloveSuitMat);
      palm.position.set(s * 0.012, 0, 0.01);
      hand.add(palm);
      const knuckles = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.052, 0.02, 0.018)), knuckleArmorMat);
      knuckles.position.set(s * 0.015, 0.016, 0.03);
      hand.add(knuckles);
      for (let i = 0; i < 4; i++) {
        const f = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.0068, 0.022, 4, 6)), alcantaraGrip);
        f.rotation.z = Math.PI / 2;
        f.position.set(s * -0.01, 0.02 - i * 0.014, -0.016);
        hand.add(f);
      }
      const thumb = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.0075, 0.018, 4, 6)), gloveSuitMat);
      thumb.position.set(s * -0.016, 0.028, 0.02);
      thumb.rotation.z = s * 0.48;
      hand.add(thumb);
      const cuff = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.032, 0.035, 0.024, 12)), cuffMat);
      cuff.rotation.set(Math.PI / 2, 0, s * -0.35);
      cuff.position.set(s * 0.035, -0.034, 0.064);
      hand.add(cuff);
      const sleeve = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.033, 0.048, 0.36, 12)), gloveArmMat);
      sleeve.rotation.set(Math.PI / 2 - 0.25, 0, s * -0.38);
      sleeve.position.set(s * 0.108, -0.095, 0.205);
      hand.add(sleeve);
    } else {
      const palm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.068, 0.026, 0.064)), gloveSuitMat);
      palm.position.set(0, 0.02, 0.014);
      hand.add(palm);
      for (let i = 0; i < 4; i++) {
        const f = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.0065, 0.018, 4, 6)), alcantaraGrip);
        f.position.set(-0.022 + i * 0.015, 0.012, -0.024);
        hand.add(f);
      }
      const cuff = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.032, 0.035, 0.024, 12)), cuffMat);
      cuff.rotation.x = Math.PI / 2;
      cuff.position.set(-0.012, 0.004, 0.072);
      hand.add(cuff);
      const sleeve = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.035, 0.05, 0.34, 12)), gloveArmMat);
      sleeve.rotation.set(Math.PI / 2 - 0.22, 0, 0.22);
      sleeve.position.set(-0.054, -0.042, 0.225);
      hand.add(sleeve);
    }
    return hand;
  };

  const makeHudGlass = (root: THREE.Group, color: string, w: number, h: number, y: number, z: number): THREE.MeshBasicMaterial => {
    const m = trackMat(new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.045, side: THREE.DoubleSide, depthWrite: false }));
    const pane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(w, h)), m);
    pane.position.set(0, y, z);
    pane.rotation.x = -0.22;
    root.add(pane);
    return m;
  };

  const buildInterior = (id: CraftId): InteriorHandles => {
    const root = new THREE.Group();
    const steerGroup = new THREE.Group();
    const throttleGroup = new THREE.Group();
    const warnLamps: THREE.Mesh[] = [];
    const shiftLeds: THREE.Mesh[] = [];
    const buttons: ButtonHandle[] = [];
    const dialNeedles: THREE.Group[] = [];
    const paddles: THREE.Mesh[] = [];
    const fluxMats: THREE.MeshBasicMaterial[] = [];
    const pfd = makeLivePfdSurface();
    let miniCanvas: HTMLCanvasElement | undefined;
    let miniCtx: CanvasRenderingContext2D | undefined;
    let miniTex: THREE.CanvasTexture | undefined;
    let hudGlassMat: THREE.MeshBasicMaterial;
    let steerMode: InteriorHandles['steerMode'] = 'stick';
    let accentHex = '#2ef29f';
    let designHalfW = 0.88;
    let designHalfH = 0.5;

    if (id === 'valkyrie') {
      // === 1. VALKYRIE MK-I: Military Jet Fighter (Curved Bow + 3 Analog Chrome Dials + CRT HUD + Round Toggles!) ===
      steerMode = 'stick';
      accentHex = '#2ef29f';
      designHalfW = 0.84;

      // Classic fighter rounded bubble hoop (totally different silhouette from straight pillars!)
      const hoop = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.84, 0.024, 10, 40, Math.PI)), militarySlate);
      hoop.position.set(0, -0.04, -0.78);
      root.add(hoop);
      const mirrorBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.022, 0.026)), brushedTitanium);
      mirrorBar.position.set(0, 0.52, -0.78);
      root.add(mirrorBar);

      // Sloped riveted olive-slate glareshield + 3 recessed 3D circular analog dial bezels!
      const dash = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.18, 0.2, 0.36)), militarySlate);
      dash.position.set(0, -0.45, -0.98);
      dash.rotation.x = 0.16;
      root.add(dash);
      const nose = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.24, 0.9, 10)), hullPrimary);
      nose.rotation.x = -Math.PI / 2;
      nose.scale.set(1.1, 1, 0.3);
      nose.position.set(0, -0.46, -1.62);
      root.add(nose);

      // Center CRT green military screen
      const crt = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.35, 0.15)), pfd.mat);
      crt.position.set(0, -0.37, -0.79);
      crt.rotation.x = -0.18;
      root.add(crt);

      // Flanking round riveted analog dial gauges (Airspeed / G-Load / Fuel)!
      const dialSpecs: Array<[number, number, string, string]> = [
        [-0.31, -0.37, 'KTS', '#2ef29f'],
        [-0.44, -0.39, 'ALT', '#ffcb42'],
        [0.31, -0.37, 'BST', '#ff5a43'],
        [0.44, -0.39, 'G-LD', '#38e8f5'],
      ];
      for (const [dx, dy, lbl, col] of dialSpecs) {
        const bezel = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.056, 0.009, 8, 20)), brushedTitanium);
        bezel.position.set(dx, dy, -0.79);
        root.add(bezel);
        const face = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.052, 20)), makeDial(lbl, col));
        face.position.set(dx, dy, -0.792);
        root.add(face);
        // Live rotating 3D analog needle pivoting around dial center!
        const needlePivot = new THREE.Group();
        needlePivot.position.set(dx, dy, -0.786);
        const needle = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.006, 0.04, 0.004)), hullAccent);
        needle.position.set(0, 0.017, 0);
        needlePivot.add(needle);
        const pin = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.008, 0.008, 0.008, 8)), brushedTitanium);
        pin.rotation.x = Math.PI / 2;
        needlePivot.add(pin);
        root.add(needlePivot);
        dialNeedles.push(needlePivot);
      }

      // Red missile flip-guard collar flanking center BOOST button + left avionics switch bank!
      const guard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.048, 0.012, 0.022)), hullAccent);
      guard.position.set(0, -0.442, -0.742);
      guard.rotation.x = -0.35;
      root.add(guard);
      for (let i = 0; i < 4; i++) {
        const led = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.009, 8, 8)), i % 2 === 0 ? greenGlow : goldGlow);
        led.position.set(-0.46 + i * 0.026, -0.32, -0.805);
        root.add(led);
      }

      // Classic round military toggles + red safety-guarded BOOST push-cap!
      const toggleDefs: Array<[number, ButtonHandle['kind'], THREE.MeshBasicMaterial, THREE.Material]> = [
        [-0.18, 'jump', greenGlow, warnOffMat],
        [-0.09, 'duck', cyanGlow, warnOffMat],
        [0, 'boost', whiteFlare, hullAccent],
        [0.09, 'shield', cyanGlow, warnOffMat],
        [0.18, 'eject', goldGlow, warnOffMat],
      ];
      for (const [bx, kind, act, idle] of toggleDefs) {
        const b = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.018, 0.022, 0.022, 12)), idle);
        b.rotation.x = Math.PI / 2 - 0.18;
        b.position.set(bx, -0.468, -0.758);
        root.add(b);
        buttons.push({ mesh: b, baseY: -0.468, baseZ: -0.758, axis: 'z', activeMat: act, idleMat: idle, kind });
      }
      const warn = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.09, 0.022, 0.014)), warnOffMat);
      warn.position.set(0.32, -0.31, -0.81);
      root.add(warn);
      warnLamps.push(warn);

      hudGlassMat = makeHudGlass(root, '#2ef29f', 0.25, 0.09, -0.26, -0.96);

      // Left dual-rail fighter throttle + left pilot hand
      const tRail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.04, 0.34)), deepTub);
      tRail.position.set(-0.38, -0.46, -0.72);
      root.add(tRail);
      const tGrip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.06, 0.065)), alcantaraGrip);
      tGrip.position.set(0, 0.04, 0);
      throttleGroup.add(tGrip);
      const valkLeftHand = buildPilotHand(-1, 'gripThrottle', greenGlow);
      valkLeftHand.position.set(0, 0.065, 0.01);
      throttleGroup.add(valkLeftHand);
      throttleGroup.position.set(-0.38, -0.44, -0.68);
      root.add(throttleGroup);

      // Right-hand center HOTAS fighter stick + pilot hand
      const shaft = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.025, 0.18, 12)), brushedTitanium);
      shaft.position.set(0, 0.08, 0);
      steerGroup.add(shaft);
      const grip = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.028, 0.024, 0.14, 12)), alcantaraGrip);
      grip.position.set(0, 0.175, 0.01);
      grip.rotation.x = 0.2;
      steerGroup.add(grip);
      const rightHand = buildPilotHand(1, 'gripVertical', greenGlow);
      rightHand.position.set(0.014, 0.175, 0.02);
      steerGroup.add(rightHand);
      steerGroup.position.set(0.11, -0.5, -0.68);
      root.add(steerGroup);
    } else if (id === 'zephyr') {
      // === 2. ZEPHYR DART: Ultra-Minimal F1 Monocoque Racer (NO Box Dash! Titanium Halo + Wheel LCD!) ===
      steerMode = 'yoke';
      accentHex = '#ff5a36';
      designHalfW = 0.78;

      // Sleek curved titanium F1 Halo side-bars framing upper outer edges (zero bulky straight pillars!)
      for (const side of [-1, 1]) {
        const stay = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.76, 0.016, 8, 32, Math.PI * 0.45)), brushedTitanium);
        stay.rotation.z = side > 0 ? Math.PI * 0.02 : Math.PI * 0.53;
        stay.position.set(side * 0.06, -0.05, -0.8);
        root.add(stay);
        // Sculpted carbon side monocoque tub sweeping far back
        const tub = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.14, 0.92)), carbonDashMat);
        tub.position.set(side * 0.56, -0.45, -0.82);
        tub.rotation.y = side * -0.14;
        root.add(tub);
        // Exposed front racing wing + aggressive swept canards!
        const canard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.018, 0.2)), hullAccent);
        canard.position.set(side * 0.46, -0.42, -1.5);
        canard.rotation.y = side * -0.32;
        root.add(canard);
      }

      // Narrow formula nose cone + needle pitot spear
      const nose = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.16, 1.15, 8)), hullPrimary);
      nose.rotation.x = -Math.PI / 2;
      nose.scale.set(1.0, 1, 0.34);
      nose.position.set(0, -0.43, -1.68);
      root.add(nose);
      const pitot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.007, 0.015, 0.58, 8)), brushedTitanium);
      pitot.rotation.x = Math.PI / 2;
      pitot.position.set(0, -0.38, -2.36);
      root.add(pitot);

      // Compact slanted F1 dash cowl hugging just behind the butterfly wheel!
      const pod = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.165, 0.24)), carbonDashMat);
      pod.position.set(0, -0.36, -0.92);
      pod.rotation.x = 0.22;
      root.add(pod);
      const f1Screen = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.38, 0.16)), pfd.mat);
      f1Screen.position.set(0, -0.335, -0.8);
      f1Screen.rotation.x = -0.22;
      root.add(f1Screen);
      hudGlassMat = makeHudGlass(root, '#ff5a36', 0.22, 0.06, -0.22, -0.94);

      const warn = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.09, 0.016, 0.014)), warnOffMat);
      warn.position.set(0, -0.245, -0.815);
      root.add(warn);
      warnLamps.push(warn);

      // Prominent Carbon Butterfly F1 Wheel with integrated mini-LCD, 9 RPM shift LEDs & 4 color-coded rotary dials!
      const core = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.25, 0.115, 0.032)), carbonDashMat);
      steerGroup.add(core);

      miniCanvas = document.createElement('canvas');
      miniCanvas.width = 160;
      miniCanvas.height = 88;
      miniCtx = miniCanvas.getContext('2d')!;
      miniTex = new THREE.CanvasTexture(miniCanvas);
      miniTex.colorSpace = THREE.SRGBColorSpace;
      ownedTex.push(miniTex);
      const miniLcd = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.125, 0.066)), trackMat(new THREE.MeshBasicMaterial({ map: miniTex })));
      miniLcd.position.set(0, -0.01, 0.018);
      steerGroup.add(miniLcd);

      for (let i = 0; i < 9; i++) {
        const led = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.014, 0.012, 0.01)), warnOffMat);
        led.position.set(-0.064 + i * 0.016, 0.044, 0.019);
        steerGroup.add(led);
        shiftLeds.push(led);
      }

      // Color-coded F1 thumb rotary buttons directly on the steering wheel!
      const dialDefs: Array<[number, number, ButtonHandle['kind'], THREE.MeshBasicMaterial, THREE.Material]> = [
        [-0.088, 0.014, 'jump', greenGlow, greenGlow],
        [-0.088, -0.022, 'duck', cyanGlow, cyanGlow],
        [0.088, 0.014, 'boost', whiteFlare, coralGlow],
        [0.088, -0.022, 'eject', goldGlow, goldGlow],
      ];
      for (const [bx, by, kind, act, idle] of dialDefs) {
        const d = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.016, 10)), idle);
        d.rotation.x = Math.PI / 2;
        d.position.set(bx, by, 0.02);
        steerGroup.add(d);
        buttons.push({ mesh: d, baseY: by, baseZ: 0.02, axis: 'z', activeMat: act, idleMat: idle, kind });
      }

      for (const side of [-1, 1]) {
        const grip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.044, 0.16, 0.04)), alcantaraGrip);
        grip.position.set(side * 0.148, 0, 0.004);
        grip.rotation.z = side * 0.22;
        steerGroup.add(grip);
        // Sculpted carbon F1 paddle shifters mounted behind butterfly wheel!
        const paddle = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.056, 0.072, 0.009)), carbonDashMat);
        paddle.position.set(side * 0.112, 0.018, -0.028);
        paddle.rotation.y = side * -0.18;
        steerGroup.add(paddle);
        paddles.push(paddle);
        const hnd = buildPilotHand(side as -1 | 1, 'gripVertical', coralGlow);
        hnd.position.set(side * 0.15, -0.008, 0.014);
        hnd.rotation.z = side * 0.22;
        steerGroup.add(hnd);
      }
      // Subtle translucent wind-deflector glass lip above nose cowl + glowing aero intakes
      const lipMat = trackMat(new THREE.MeshBasicMaterial({ color: '#bae6fd', transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false }));
      const windLip = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.46, 0.045)), lipMat);
      windLip.position.set(0, -0.25, -0.84);
      windLip.rotation.x = -0.35;
      root.add(windLip);
      for (const side of [-1, 1]) {
        const scoop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.04, 0.022, 0.24)), coralGlow);
        scoop.position.set(side * 0.28, -0.42, -1.48);
        root.add(scoop);
      }
      steerGroup.position.set(0, -0.39, -0.66);
      root.add(steerGroup);

      // Tiny sleek auto-throttle tab on far left
      const tTab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.036, 0.04)), coralGlow);
      throttleGroup.add(tTab);
      throttleGroup.position.set(-0.46, -0.43, -0.74);
      root.add(throttleGroup);
    } else if (id === 'solaris') {
      // === 3. SOLARIS RING: Frameless Zen Pearl Crescent Wing + Floating Double-Ring Gyro Yoke (ZERO Pillars!) ===
      steerMode = 'ring';
      accentHex = '#2be6b5';
      designHalfW = 0.78;

      // Pure frameless bubble canopy — only a whisper-thin overhead glowing ring edge!
      const haloArch = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.95, 0.014, 12, 64, Math.PI * 0.86)), pearlLacquer);
      haloArch.rotation.z = Math.PI * 0.07;
      haloArch.position.set(0, -0.02, -0.82);
      root.add(haloArch);

      // Sculpted pearl-white curved crescent console wrapping beneath the windshield (zero flat boxes!)
      const crescent = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.76, 0.08, 14, 48, Math.PI * 0.78)), pearlLacquer);
      crescent.rotation.x = Math.PI / 2 - 0.12;
      crescent.rotation.z = Math.PI * 0.11;
      crescent.scale.set(1.05, 0.42, 0.6);
      crescent.position.set(0, -0.42, -0.62);
      root.add(crescent);
      const glowArc = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.71, 0.012, 10, 48, Math.PI * 0.78)), greenGlow);
      glowArc.rotation.x = Math.PI / 2 - 0.12;
      glowArc.rotation.z = Math.PI * 0.11;
      glowArc.scale.set(1.05, 0.42, 0.6);
      glowArc.position.set(0, -0.37, -0.64);
      root.add(glowArc);

      // Luminous smooth ceramic nose orb + floating side energy rails
      const orbNose = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.32, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5)), pearlLacquer);
      orbNose.scale.set(1.3, 0.36, 1.9);
      orbNose.position.set(0, -0.52, -1.55);
      root.add(orbNose);
      for (const side of [-1, 1]) {
        const rail = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.55, 0.014, 8, 32, Math.PI * 0.42)), greenGlow);
        rail.rotation.x = Math.PI / 2;
        rail.rotation.z = side > 0 ? -0.4 : Math.PI + 0.4;
        rail.position.set(side * 0.18, -0.42, -1.28);
        root.add(rail);
      }

      // Curved floating transparent glass holo-orb screen (ZERO bulky frame!)
      const holoOrb = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.42, 0.18)), pfd.mat);
      holoOrb.position.set(0, -0.36, -0.82);
      holoOrb.rotation.x = -0.16;
      root.add(holoOrb);
      hudGlassMat = makeHudGlass(root, '#2be6b5', 0.28, 0.08, -0.22, -0.96);

      // Flush glowing circular touch-orb capacitive pads along the crescent arc!
      const orbDefs: Array<[number, number, ButtonHandle['kind'], THREE.MeshBasicMaterial]> = [
        [-0.3, -0.435, 'jump', greenGlow],
        [-0.19, -0.455, 'duck', cyanGlow],
        [0, -0.465, 'boost', whiteFlare],
        [0.19, -0.455, 'shield', cyanGlow],
        [0.3, -0.435, 'eject', goldGlow],
      ];
      for (const [ox, oy, kind, act] of orbDefs) {
        const orb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.018, 12, 12)), warnOffMat);
        orb.scale.set(1, 0.5, 1);
        orb.position.set(ox, oy, -0.76);
        root.add(orb);
        buttons.push({ mesh: orb, baseY: oy, baseZ: -0.76, axis: 'y', activeMat: act, idleMat: warnOffMat, kind });
      }
      const lamp = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.016, 12, 12)), warnOffMat);
      lamp.position.set(0.28, -0.31, -0.81);
      root.add(lamp);
      warnLamps.push(lamp);

      // Iconic Detached Floating Double-Ring Gyroscope Yoke (zero bulky steering shaft!)
      const outer = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.155, 0.017, 14, 44)), pearlLacquer);
      steerGroup.add(outer);
      const inner = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.125, 0.008, 8, 36)), greenGlow);
      steerGroup.add(inner);
      const core = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.028, 14, 14)), champagneGold);
      steerGroup.add(core);
      for (const side of [-1, 1]) {
        const hnd = buildPilotHand(side as -1 | 1, 'gripVertical', greenGlow);
        hnd.position.set(side * 0.16, -0.01, 0.01);
        steerGroup.add(hnd);
      }
      const fluxMat = trackMat(new THREE.MeshBasicMaterial({ color: '#2be6b5', transparent: true, opacity: 0.42, depthWrite: false }));
      fluxMats.push(fluxMat);
      // Translucent magnetic plasma struts softly tethering the floating gyro yoke to the crescent!
      for (const side of [-1, 1]) {
        const strut = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.008, 0.016, 0.12, 8)), fluxMat);
        strut.position.set(side * 0.11, -0.14, -0.02);
        strut.rotation.z = side * -0.4;
        steerGroup.add(strut);
        const rib = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.032, 0.014, 0.22)), champagneGold);
        rib.position.set(side * 0.56, -0.38, -0.76);
        rib.rotation.y = side * -0.25;
        root.add(rib);
      }
      // Ambient emerald floating ring compass hugging outer screen rim
      const compRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.24, 0.006, 8, 48, Math.PI * 0.72)), fluxMat);
      compRing.rotation.z = Math.PI * 0.14;
      compRing.position.set(0, -0.35, -0.825);
      root.add(compRing);
      steerGroup.position.set(0, -0.38, -0.68);
      root.add(steerGroup);

      const sOrb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.028, 14, 14)), greenGlow);
      throttleGroup.add(sOrb);
      throttleGroup.position.set(-0.46, -0.4, -0.72);
      root.add(throttleGroup);
    } else if (id === 'titan') {
      // === 4. TITAN HORIZON: Heavy Executive Airliner Bridge (Mahogany Wood + Brass + Wide 3-Screen Suite + Overhead Switches!) ===
      steerMode = 'wheel';
      accentHex = '#fbbf24';
      designHalfW = 0.92;

      // Armored brushed-titanium frame + overhead sun-visor eyebrow with subtle backlit switch caps!
      for (const side of [-1, 1]) {
        const pillar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.044, 1.15, 0.06)), brushedTitanium);
        pillar.position.set(side * 0.9, 0.04, -0.8);
        pillar.rotation.z = side * 0.12;
        root.add(pillar);
      }
      const eyebrow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.88, 0.07, 0.16)), brushedTitanium);
      eyebrow.position.set(0, 0.56, -0.78);
      root.add(eyebrow);
      for (const sx of [-0.34, -0.11, 0.11, 0.34]) {
        const sw = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.016, 0.028)), sx < 0 ? goldGlow : cyanGlow);
        sw.position.set(sx, 0.525, -0.72);
        root.add(sw);
        // Protruding overhead metallic toggle stems!
        const stem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.005, 0.005, 0.028, 6)), brushedTitanium);
        stem.position.set(sx, 0.51, -0.72);
        stem.rotation.x = 0.25;
        root.add(stem);
      }

      // Rich walnut/mahogany & champagne-gold wide executive bridge deck!
      const deck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.56, 0.24, 0.44)), carbonDashMat);
      deck.position.set(0, -0.45, -0.98);
      deck.rotation.x = 0.1;
      root.add(deck);
      const woodBand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.56, 0.036, 0.12)), woodTrimMat);
      woodBand.position.set(0, -0.32, -0.8);
      root.add(woodBand);
      const brassLip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.56, 0.01, 0.02)), champagneGold);
      brassLip.position.set(0, -0.3, -0.76);
      root.add(brassLip);

      const bow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.92, 0.14, 0.85)), hullPrimary);
      bow.position.set(0, -0.5, -1.62);
      root.add(bow);

      // Angled 3-screen panoramic glass suite (RADAR + Giant ADI Ball PFD + SOLAR CORE)
      const sL = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.25, 0.14)), makeStaticScreen('#fbbf24', '#38e8f5', 'radar'));
      sL.position.set(-0.39, -0.375, -0.755);
      sL.rotation.set(-0.14, 0.2, 0);
      root.add(sL);
      const sC = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.4, 0.17)), pfd.mat);
      sC.position.set(0, -0.365, -0.748);
      sC.rotation.x = -0.14;
      root.add(sC);
      const sR = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.25, 0.14)), makeStaticScreen('#fbbf24', '#2be6b5', 'core'));
      sR.position.set(0.39, -0.375, -0.755);
      sR.rotation.set(-0.14, -0.2, 0);
      root.add(sR);

      // Heavy backlit square aviation annunciator pushbuttons
      const sqDefs: Array<[number, ButtonHandle['kind'], THREE.MeshBasicMaterial, THREE.Material]> = [
        [-0.26, 'jump', greenGlow, warnOffMat],
        [-0.14, 'duck', cyanGlow, warnOffMat],
        [0, 'boost', whiteFlare, champagneGold],
        [0.14, 'shield', cyanGlow, warnOffMat],
        [0.26, 'eject', goldGlow, warnOffMat],
      ];
      for (const [bx, kind, act, idle] of sqDefs) {
        const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.056, 0.026, 0.018)), idle);
        cap.position.set(bx, -0.468, -0.72);
        cap.rotation.x = -0.16;
        root.add(cap);
        buttons.push({ mesh: cap, baseY: -0.468, baseZ: -0.72, axis: 'z', activeMat: act, idleMat: idle, kind });
      }
      for (const sx of [-0.56, 0.56]) {
        const lmp = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.068, 0.024, 0.014)), warnOffMat);
        lmp.position.set(sx, -0.325, -0.76);
        root.add(lmp);
        warnLamps.push(lmp);
      }

      hudGlassMat = makeHudGlass(root, '#fbbf24', 0.3, 0.08, -0.23, -0.95);

      // Right-hand twin machined brass & wood thrust quadrant!
      const qBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 0.06, 0.3)), woodTrimMat);
      qBase.position.set(0.45, -0.46, -0.68);
      root.add(qBase);
      // Machined brass thrust detent notch ticks (IDLE / CRZ / MAX / OD)
      for (let i = 0; i < 4; i++) {
        const tick = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.008, 0.01)), i === 3 ? magentaGlow : champagneGold);
        tick.position.set(0.45, -0.428, -0.58 - i * 0.065);
        root.add(tick);
      }
      // Subtle stitched leather coaming lip + far-right executive bridge trim bar
      const stitchLip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.58, 0.018, 0.024)), alcantaraGrip);
      stitchLip.position.set(0, -0.34, -0.785);
      root.add(stitchLip);
      for (const lx of [-0.032, 0.032]) {
        const st = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.014, 0.075, 0.016)), brushedTitanium);
        st.position.set(lx, 0.036, 0);
        throttleGroup.add(st);
        const bar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.052, 0.026, 0.038)), champagneGold);
        bar.position.set(lx, 0.074, 0);
        throttleGroup.add(bar);
      }
      throttleGroup.position.set(0.45, -0.43, -0.66);
      root.add(throttleGroup);

      // Heavy Bomber/Airliner Dual-Horn Control Yoke on twin chrome hydraulic rams
      for (const rx of [-0.04, 0.04]) {
        const ram = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.016, 0.02, 0.34, 10)), brushedTitanium);
        ram.rotation.x = Math.PI / 2;
        ram.position.set(rx, -0.42, -0.8);
        root.add(ram);
      }
      const tBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.042, 0.038)), woodTrimMat);
      tBar.position.set(0, -0.04, 0);
      steerGroup.add(tBar);
      const boss = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.13, 0.082, 0.05)), champagneGold);
      boss.position.set(0, -0.02, 0.01);
      steerGroup.add(boss);
      for (const side of [-1, 1]) {
        const horn = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.024, 0.026, 0.2, 12)), alcantaraGrip);
        horn.position.set(side * 0.21, 0.045, 0.012);
        horn.rotation.z = side * 0.08;
        steerGroup.add(horn);
        const hnd = buildPilotHand(side as -1 | 1, 'gripVertical', goldGlow);
        hnd.position.set(side * 0.214, 0.04, 0.016);
        steerGroup.add(hnd);
      }
      steerGroup.position.set(0, -0.385, -0.66);
      root.add(steerGroup);
    } else {
      // === 5. APEX TRI-JET: 6th-Gen Stealth Diamond Hyper-Jet (Sawtooth Frame + 4-Zone Hex Glass + Split Tri-Throttle!) ===
      steerMode = 'stealth';
      accentHex = '#ff2e93';
      designHalfW = 0.88;

      // Angular stealth sawtooth canopy bow in gold-iridescent radar-absorbing finish!
      for (const side of [-1, 1]) {
        const p = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.032, 1.15, 0.05)), stealthCarbonMat);
        p.position.set(side * 0.86, 0.04, -0.8);
        p.rotation.z = side * 0.26;
        root.add(p);
        const edge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.012, 1.1, 0.018)), stealthGoldEdge);
        edge.position.set(side * 0.84, 0.04, -0.785);
        edge.rotation.z = side * 0.26;
        root.add(edge);
        const brow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.84, 0.03, 0.05)), stealthCarbonMat);
        brow.position.set(side * 0.39, 0.56, -0.82);
        brow.rotation.z = side * -0.14;
        root.add(brow);
      }

      // Faceted stealth diamond nose chines glowing magenta left & cyan right
      const nose = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.32, 1.1, 4)), stealthCarbonMat);
      nose.rotation.set(-Math.PI / 2, 0, Math.PI / 4);
      nose.scale.set(1.3, 1, 0.24);
      nose.position.set(0, -0.45, -1.66);
      root.add(nose);
      const cL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.022, 0.012, 0.9)), magentaGlow);
      cL.position.set(-0.27, -0.41, -1.52);
      cL.rotation.y = -0.35;
      root.add(cL);
      const cR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.022, 0.012, 0.9)), cyanGlow);
      cR.position.set(0.27, -0.41, -1.52);
      cR.rotation.y = 0.35;
      root.add(cR);

      // Angled gull-wing stealth console wrapping outward around the pilot
      const centerPod = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.6, 0.2, 0.38)), stealthCarbonMat);
      centerPod.position.set(0, -0.44, -0.96);
      centerPod.rotation.x = 0.16;
      root.add(centerPod);
      for (const side of [-1, 1]) {
        const wing = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.18, 0.36)), stealthCarbonMat);
        wing.position.set(side * 0.45, -0.42, -0.88);
        wing.rotation.set(0.16, side * -0.36, side * 0.14);
        root.add(wing);
      }

      const mL = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.24, 0.135)), makeStaticScreen('#00f0ff', '#ff2e93', 'stealth'));
      mL.position.set(-0.37, -0.375, -0.76);
      mL.rotation.set(-0.16, 0.24, 0);
      root.add(mL);
      const cPfd = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.41, 0.175)), pfd.mat);
      cPfd.position.set(0, -0.365, -0.755);
      cPfd.rotation.x = -0.16;
      root.add(cPfd);
      const mR = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.24, 0.135)), makeStaticScreen('#ff2e93', '#00f0ff', 'core'));
      mR.position.set(0.37, -0.375, -0.76);
      mR.rotation.set(-0.16, -0.24, 0);
      root.add(mR);

      // Diamond stealth keycaps asymmetrically glowing magenta & cyan
      const hexDefs: Array<[number, ButtonHandle['kind'], THREE.MeshBasicMaterial, THREE.Material]> = [
        [-0.22, 'jump', greenGlow, warnOffMat],
        [-0.11, 'duck', cyanGlow, warnOffMat],
        [0, 'boost', whiteFlare, magentaGlow],
        [0.11, 'shield', cyanGlow, warnOffMat],
        [0.22, 'eject', goldGlow, warnOffMat],
      ];
      for (const [bx, kind, act, idle] of hexDefs) {
        const cap = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.02, 0)), idle);
        cap.scale.set(1.3, 0.85, 0.65);
        cap.position.set(bx, -0.468, -0.725);
        root.add(cap);
        buttons.push({ mesh: cap, baseY: -0.468, baseZ: -0.725, axis: 'z', activeMat: act, idleMat: idle, kind });
      }
      for (const sx of [-0.52, 0.52]) {
        const lmp = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.018, 0)), warnOffMat);
        lmp.position.set(sx, -0.32, -0.76);
        root.add(lmp);
        warnLamps.push(lmp);
      }

      hudGlassMat = makeHudGlass(root, '#ff2e93', 0.32, 0.085, -0.22, -0.95);

      // Triple-nozzle split stealth throttle quadrant on left
      const tDeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 0.044, 0.32)), deepTub);
      tDeck.position.set(-0.46, -0.45, -0.72);
      root.add(tDeck);
      for (const [lx, mat] of [
        [-0.04, magentaGlow],
        [0, whiteFlare],
        [0.04, cyanGlow],
      ] as const) {
        const b = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.032, 0.064, 0.044)), alcantaraGrip);
        b.position.set(lx, 0.042, 0);
        b.rotation.x = -0.24;
        throttleGroup.add(b);
        const s = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.028, 0.01, 0.01)), mat);
        s.position.set(lx, 0.075, -0.016);
        throttleGroup.add(s);
      }
      throttleGroup.position.set(-0.46, -0.42, -0.7);
      root.add(throttleGroup);

      // Illuminated stealth diamond combat hyper-yoke
      const diamond = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.055, 0)), stealthCarbonMat);
      diamond.scale.set(1.6, 0.8, 0.45);
      steerGroup.add(diamond);
      const glowBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 0.014, 0.032)), magentaGlow);
      glowBar.position.set(0, 0.038, 0.008);
      steerGroup.add(glowBar);
      for (const side of [-1, 1]) {
        const wing = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.026, 0.024)), stealthCarbonMat);
        wing.position.set(side * 0.1, 0.008, 0);
        wing.rotation.z = side * -0.18;
        steerGroup.add(wing);
        const blade = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.044, 0.15, 0.04)), alcantaraGrip);
        blade.position.set(side * 0.168, 0.012, 0.01);
        blade.rotation.z = side * -0.34;
        steerGroup.add(blade);
        const edge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.012, 0.125, 0.016)), side < 0 ? magentaGlow : cyanGlow);
        edge.position.set(side * 0.182, 0.012, 0.024);
        edge.rotation.z = side * -0.34;
        steerGroup.add(edge);
        const hnd = buildPilotHand(side as -1 | 1, 'gripVertical', side < 0 ? magentaGlow : cyanGlow);
        hnd.position.set(side * 0.168, 0.004, 0.016);
        hnd.rotation.z = side * -0.34;
        steerGroup.add(hnd);
      }
      // Recessed stealth HUD projector lens + angled hexagonal intake vent louvers + trigger pod!
      const lens = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.055, 0.02, 16)), cyanGlow);
      lens.position.set(0, -0.33, -0.84);
      root.add(lens);
      const lensRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.052, 0.008, 8, 16)), stealthGoldEdge);
      lensRing.rotation.x = Math.PI / 2;
      lensRing.position.set(0, -0.324, -0.84);
      root.add(lensRing);
      for (const side of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          const vent = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.075, 0.01, 0.02)), i === 1 ? magentaGlow : stealthGoldEdge);
          vent.position.set(side * 0.56, -0.35 - i * 0.024, -0.79);
          vent.rotation.y = side * -0.36;
          root.add(vent);
        }
      }
      // Gold-iridescent visor edge highlight strip along sawtooth bow
      for (const side of [-1, 1]) {
        const visor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.84, 0.012, 0.018)), goldGlow);
        visor.position.set(side * 0.39, 0.542, -0.808);
        visor.rotation.z = side * -0.14;
        root.add(visor);
      }
      steerGroup.position.set(0, -0.385, -0.66);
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
      warnLamps,
      buttons,
      hudGlassMat,
      shiftLeds,
      dialNeedles,
      paddles,
      fluxMats,
      designHalfW,
      designHalfH,
      accentHex,
      themeStyle: id,
      baseSteerZ: steerGroup.position.z,
      baseThrottleZ: throttleGroup.position.z,
    };
  };

  const interiors: Record<CraftId, InteriorHandles> = {
    valkyrie: buildInterior('valkyrie'),
    zephyr: buildInterior('zephyr'),
    solaris: buildInterior('solaris'),
    titan: buildInterior('titan'),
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

    const { dt, elapsed, aspect, fovDeg, steerNorm, pitchNorm, speedRatio01, overdrive, sonicZone, hazardAlert } = state;
    const h = interiors[activeCraft];

    // Exact trigonometric frustum-fitted framing for EVERY device (phones, foldables, tablets, desktop, ultrawide!)
    const refZ = 0.8;
    const halfH = refZ * Math.tan(THREE.MathUtils.degToRad(fovDeg * 0.5));
    const halfW = halfH * aspect;
    const isPortrait = aspect < 0.92;
    const isShortLand = aspect > 1.8 && halfH < 0.52;

    const scaleX = isPortrait
      ? THREE.MathUtils.clamp(halfW / 0.52, 0.44, 0.78)
      : THREE.MathUtils.clamp(halfW / h.designHalfW, 0.82, 1.38);
    const scaleY = isPortrait
      ? THREE.MathUtils.clamp(halfH / 0.62, 0.76, 1.05)
      : THREE.MathUtils.clamp(halfH / h.designHalfH, 0.9, 1.18);
    const scaleZ = isPortrait ? 0.9 : 1.0;

    group.scale.set(scaleX, scaleY, scaleZ);
    // Lift steering & PFD slightly on portrait phones so touch buttons never overlap them!
    group.position.set(state.hangarOffsetX ?? 0, isPortrait ? 0.14 : isShortLand ? -0.02 : 0, isPortrait ? -0.14 : 0);

    steerSmooth = THREE.MathUtils.lerp(steerSmooth, THREE.MathUtils.clamp(steerNorm, -1, 1), Math.min(1, dt * 13));
    pitchSmooth = THREE.MathUtils.lerp(pitchSmooth, THREE.MathUtils.clamp(pitchNorm, -1, 1), Math.min(1, dt * 11));
    const throttleTarget = overdrive ? 1.0 : sonicZone ? 0.95 : THREE.MathUtils.clamp(0.2 + speedRatio01 * 0.68, 0.12, 0.92);
    throttleSmooth = THREE.MathUtils.lerp(throttleSmooth, throttleTarget, Math.min(1, dt * 7));

    // Physical G-force head pushback on boost/Overdrive + braking dip on duck!
    const gPushZ = overdrive ? 0.032 : sonicZone ? 0.022 : state.ducking ? -0.024 : 0;
    inertial.position.x = -steerSmooth * 0.026;
    inertial.position.y = -pitchSmooth * 0.016 + Math.sin(elapsed * 14) * (overdrive || sonicZone ? 0.004 : 0.0015);
    inertial.position.z = THREE.MathUtils.lerp(inertial.position.z, gPushZ, Math.min(1, dt * 6));
    inertial.rotation.z = -steerSmooth * 0.032;
    inertial.rotation.x = pitchSmooth * 0.018;

    // Real-time city sky / sun / storm lightning interior light bounce!
    if (state.skyColorHex) {
      skyTintColor.set(state.skyColorHex).lerp(tmpLightColor.set('#ffffff'), 0.45);
      if (state.sunColorHex) skyTintColor.lerp(tmpLightColor.set(state.sunColorHex), 0.25);
      if ((state.lightningFlash01 ?? 0) > 0.05) {
        skyTintColor.lerp(tmpLightColor.set('#e0f2fe'), Math.min(1, state.lightningFlash01! * 2.2));
        topFill.intensity = 2.45 + state.lightningFlash01! * 3.8;
      } else {
        topFill.intensity = overdrive ? 2.85 : 2.35;
      }
      topFill.color.copy(skyTintColor);
    }

    // Live Windshield Rain / Sand / Crosswind / Overdrive Warp Streaks!
    const wEv = state.weatherEvent ?? 'clear';
    const showStreaks = wEv === 'storm' || wEv === 'sandstorm' || wEv === 'crosswind' || overdrive || sonicZone;
    streaksGroup.visible = showStreaks;
    if (showStreaks) {
      const isRain = wEv === 'storm';
      const isSand = wEv === 'sandstorm';
      const isWind = wEv === 'crosswind';
      streakMat.color.set(
        overdrive ? '#ff6ec7' : sonicZone ? '#6cf4ff' : isSand ? '#fde68a' : isRain ? '#bae6fd' : '#e0f2fe',
      );
      streakMat.opacity = overdrive || sonicZone ? 0.42 : isSand ? 0.5 : isRain ? 0.56 : 0.36;
      const rotZ = isWind ? Math.PI * 0.46 : isSand ? Math.PI * 0.36 : isRain ? 0.22 : 0;
      for (const s of streaks) {
        s.mesh.rotation.z = rotZ;
        if (isWind || isSand) {
          s.mesh.position.x += (isSand ? 1.8 : 2.1) * dt;
          s.mesh.position.y -= (isSand ? 0.32 : 0.14) * dt;
        } else if (isRain) {
          s.mesh.position.x -= 0.48 * dt;
          s.mesh.position.y -= s.vy * dt;
        } else {
          // Radial Overdrive warp sparks streaming past canopy edges
          const ang = Math.atan2(s.mesh.position.y, s.mesh.position.x);
          s.mesh.rotation.z = ang - Math.PI / 2;
          s.mesh.position.x += Math.cos(ang) * 1.9 * dt;
          s.mesh.position.y += Math.sin(ang) * 1.4 * dt;
        }
        if (
          Math.abs(s.mesh.position.x) > 0.85 ||
          Math.abs(s.mesh.position.y) > 0.54
        ) {
          if (overdrive || sonicZone) {
            const a = Math.random() * Math.PI * 2;
            s.mesh.position.set(Math.cos(a) * 0.22, Math.sin(a) * 0.14, -0.81);
          } else {
            s.mesh.position.set((Math.random() - 0.5) * 1.5, isRain ? 0.48 : (Math.random() - 0.5) * 0.72, -0.81);
          }
        }
      }
    }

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
    mfdBounce.color.set(overdrive ? '#ff4ca6' : h.accentHex);

    for (const btn of h.buttons) {
      const pressed =
        (btn.kind === 'boost' && (overdrive || sonicZone)) ||
        (btn.kind === 'jump' && state.jumping) ||
        (btn.kind === 'duck' && state.ducking) ||
        (btn.kind === 'shield' && state.shieldActive) ||
        (btn.kind === 'eject' && state.ejectReady);
      btn.mesh.material = pressed ? btn.activeMat : btn.idleMat;
      const off = pressed ? -0.008 : 0;
      if (btn.axis === 'z') btn.mesh.position.z = btn.baseZ + off;
      else btn.mesh.position.y = btn.baseY + off;
    }

    const alertBlink = hazardAlert !== 'none' && Math.floor(elapsed * 9) % 2 === 0;
    for (const lamp of h.warnLamps) {
      lamp.material = alertBlink ? warnOnMat : warnOffMat;
    }

    if (h.shiftLeds.length > 0) {
      const lit = Math.ceil((overdrive ? 1 : speedRatio01) * h.shiftLeds.length);
      for (let i = 0; i < h.shiftLeds.length; i++) {
        h.shiftLeds[i].material = i < lit ? (i >= 6 ? magentaGlow : i >= 3 ? goldGlow : greenGlow) : warnOffMat;
      }
    }

    // Live animated analog dial needles (Valkyrie KTS / ALT / BST / G-LD)
    if (h.dialNeedles.length > 0) {
      const vals = [speedRatio01, Math.min(1, state.distance / 1500), state.boostEnergy01, Math.min(1, Math.abs(steerSmooth))];
      for (let i = 0; i < h.dialNeedles.length; i++) {
        const targetAng = Math.PI * 0.72 - (vals[i] ?? 0.3) * Math.PI * 1.44;
        h.dialNeedles[i].rotation.z = THREE.MathUtils.lerp(h.dialNeedles[i].rotation.z, targetAng, Math.min(1, dt * 8));
      }
    }

    // F1 paddle shifter tactile flick on hard steering/boost (Zephyr)
    if (h.paddles.length === 2) {
      h.paddles[0].rotation.y = 0.18 + (steerSmooth < -0.25 ? 0.25 : 0);
      h.paddles[1].rotation.y = -0.18 - (steerSmooth > 0.25 || overdrive ? 0.25 : 0);
    }

    // Breathing plasma flux struts & compass ring (Solaris)
    for (const fm of h.fluxMats) {
      fm.opacity = overdrive ? 0.78 : 0.3 + Math.sin(elapsed * 4.5) * 0.12 + state.boostEnergy01 * 0.2;
      fm.color.set(overdrive ? '#ff6ec7' : '#2be6b5');
    }

    h.hudGlassMat.opacity = overdrive ? 0.13 : sonicZone ? 0.1 : 0.045;

    // Dispatch to each jet's UNIQUE live cockpit OS renderer + floating 3D holographic HUD
    // Throttle VRAM canvas uploads slightly on mobile to eliminate stutter (~7.5 Hz mobile / ~15 Hz desktop)
    const pfdInterval = isPortrait || aspect < 1.1 ? 0.13 : 0.066;
    pfdAccum += dt;
    if (pfdAccum >= pfdInterval) {
      pfdAccum = 0;
      if (h.themeStyle === 'valkyrie') drawValkyrieCrt(h, state);
      else if (h.themeStyle === 'zephyr') drawZephyrF1(h, state);
      else if (h.themeStyle === 'solaris') drawSolarisOrb(h, state);
      else if (h.themeStyle === 'titan') drawTitanAvi(h, state);
      else drawApexStealth(h, state);

      // Redraw floating 3D diegetic holographic pitch ladder & drift charge arc!
      const hc = holoCtx;
      hc.clearRect(0, 0, 256, 160);
      const hCol = overdrive ? '#ff6ec7' : sonicZone ? '#6cf4ff' : h.accentHex;
      hc.save();
      hc.translate(128, 80);
      hc.rotate(-steerSmooth * 0.22);
      hc.translate(0, pitchSmooth * 18);
      hc.strokeStyle = hCol;
      hc.lineWidth = 2;
      hc.globalAlpha = 0.68;
      // Horizon + subtle pitch ladder bars
      for (const [dy, gap, w] of [
        [-26, 22, 18],
        [0, 14, 34],
        [26, 22, 18],
      ] as const) {
        hc.beginPath();
        hc.moveTo(-gap - w, dy);
        hc.lineTo(-gap, dy);
        hc.moveTo(gap, dy);
        hc.lineTo(gap + w, dy);
        hc.stroke();
      }
      // Velocity vector circle at dead center
      hc.beginPath();
      hc.arc(0, 0, 7, 0, Math.PI * 2);
      hc.stroke();
      hc.restore();

      // Aero Drift Charge arc hugging lower combiner edge when drifting!
      const dc = state.driftCharge01 ?? 0;
      if (dc > 0.02) {
        hc.strokeStyle = dc >= 0.85 ? '#ffbe3b' : '#38e8f5';
        hc.lineWidth = 5;
        hc.beginPath();
        hc.arc(128, 80, 58, Math.PI * 0.2, Math.PI * (0.2 + 0.6 * Math.min(1, dc)));
        hc.stroke();
      }
      holoTex.needsUpdate = true;
    }
  };

  const dispose = (): void => {
    for (const g of ownedGeos) g.dispose();
    for (const m of ownedMats) m.dispose();
    for (const t of ownedTex) t.dispose();
  };

  return { group, setCraftAndLivery, update, dispose };
}
