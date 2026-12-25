import * as THREE from 'three';

export interface GameTextures {
  trackDeck: THREE.CanvasTexture;
  trackBump: THREE.CanvasTexture;
  trackRoughness: THREE.CanvasTexture;
  rockStratified: THREE.CanvasTexture;
  rockBump: THREE.CanvasTexture;
  hullMetal: THREE.CanvasTexture;
  hullBump: THREE.CanvasTexture;
  solarPanel: THREE.CanvasTexture;
  boostPad: THREE.CanvasTexture;
  hazardStripe: THREE.CanvasTexture;
  jumpCue: THREE.CanvasTexture;
  dodgeCue: THREE.CanvasTexture;
  duckHeader: THREE.CanvasTexture;
  duckCurtain: THREE.CanvasTexture;
  crateFace: THREE.CanvasTexture;
  rampDeck: THREE.CanvasTexture;
  dispose: () => void;
}

export function createGameTextures(): GameTextures {
  const trackDeck = buildTrackDeckTexture();
  const trackBump = buildTrackBumpTexture();
  const trackRoughness = buildTrackRoughnessTexture();
  const rockStratified = buildRockStratifiedTexture();
  const rockBump = buildRockBumpTexture();
  const hullMetal = buildHullMetalTexture();
  const hullBump = buildHullBumpTexture();
  const solarPanel = buildSolarPanelTexture();
  const boostPad = buildBoostPadTexture();
  const hazardStripe = buildHazardStripeTexture();
  const jumpCue = buildJumpCueTexture();
  const dodgeCue = buildDodgeCueTexture();
  const duckHeader = buildDuckHeaderTexture();
  const duckCurtain = buildDuckCurtainTexture();
  const crateFace = buildCrateTexture();
  const rampDeck = buildRampTexture();

  const all = [
    trackDeck, trackBump, trackRoughness, rockStratified, rockBump,
    hullMetal, hullBump, solarPanel, boostPad, hazardStripe,
    jumpCue, dodgeCue, duckHeader, duckCurtain, crateFace, rampDeck,
  ];

  return {
    trackDeck,
    trackBump,
    trackRoughness,
    rockStratified,
    rockBump,
    hullMetal,
    hullBump,
    solarPanel,
    boostPad,
    hazardStripe,
    jumpCue,
    dodgeCue,
    duckHeader,
    duckCurtain,
    crateFace,
    rampDeck,
    dispose: () => all.forEach((t) => t.dispose()),
  };
}

function setupTex(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  isColor = true,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  return tex;
}

/** Detailed weathered sandstone/concrete roadway tinted per biome. */
function buildTrackDeckTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#f2efe9';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle tonal asphalt/stone slab variation
  for (let row = 0; row < 4; row++) {
    ctx.fillStyle = row % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(60,40,30,0.04)';
    ctx.fillRect(0, row * 128, 512, 128);
    // Recessed expansion joint seam
    ctx.fillStyle = 'rgba(30, 22, 18, 0.14)';
    ctx.fillRect(0, row * 128, 512, 5);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
    ctx.fillRect(0, row * 128 + 5, 512, 2);
  }

  // Subtle longitudinal hover-wake streaks per lane
  const lanePositions = [108, 256, 404];
  for (const cx of lanePositions) {
    const grad = ctx.createLinearGradient(cx - 58, 0, cx + 58, 0);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(0.28, 'rgba(80,60,45,0.045)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0.22)');
    grad.addColorStop(0.72, 'rgba(80,60,45,0.045)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(cx - 58, 0, 116, 512);
  }

  // Embedded road chevrons pointing forward
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (const cx of lanePositions) {
    for (let y = 64; y < 512; y += 256) {
      ctx.beginPath();
      ctx.moveTo(cx - 24, y + 16);
      ctx.lineTo(cx, y - 8);
      ctx.lineTo(cx + 24, y + 16);
      ctx.stroke();
    }
  }

  // Crisp shoulder rumble lines
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.fillRect(24, 0, 11, 512);
  ctx.fillRect(477, 0, 11, 512);

  // Diagonal micro-hash shoulder strips
  ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
  for (let y = 0; y < 512; y += 32) {
    ctx.fillRect(10, y, 10, 14);
    ctx.fillRect(492, y, 10, 14);
  }

  // Dashed lane divider lines
  for (const dx of [179, 325]) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    for (let y = 14; y < 512; y += 128) {
      ctx.beginPath();
      ctx.roundRect(dx, y, 9, 72, 4);
      ctx.fill();
    }
  }

  // Aggregate mineral speckle for tactile high-speed flow
  for (let i = 0; i < 1400; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const s = 1 + Math.random() * 2.2;
    ctx.fillStyle = Math.random() > 0.48 ? 'rgba(255,255,255,0.16)' : 'rgba(55,40,30,0.06)';
    ctx.fillRect(x, y, s, s);
  }

  return setupTex(c, 1, 3, true);
}

function buildTrackBumpTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 512, 512);

  // Recessed joints
  for (let y = 0; y < 512; y += 128) {
    ctx.fillStyle = '#303030';
    ctx.fillRect(0, y, 512, 6);
  }
  // Micro-surface pebble grit
  for (let i = 0; i < 2400; i++) {
    const v = 104 + Math.floor(Math.random() * 56);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2.2, 2.2);
  }
  return setupTex(c, 1, 3, false);
}

function buildTrackRoughnessTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#d2d2d2';
  ctx.fillRect(0, 0, 512, 512);

  // Slightly smoother polished wear strips inside each lane
  for (const cx of [108, 256, 404]) {
    const grad = ctx.createLinearGradient(cx - 50, 0, cx + 50, 0);
    grad.addColorStop(0, 'rgba(210,210,210,0)');
    grad.addColorStop(0.5, 'rgba(135,135,135,0.65)');
    grad.addColorStop(1, 'rgba(210,210,210,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(cx - 50, 0, 100, 512);
  }
  // Slightly glossy painted lane lines
  ctx.fillStyle = '#787878';
  for (const dx of [179, 325]) {
    for (let y = 14; y < 512; y += 128) ctx.fillRect(dx, y, 9, 72);
  }
  return setupTex(c, 1, 3, false);
}

/** Stratified sedimentary rock layers tinted by biome rock color. */
function buildRockStratifiedTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#ededed';
  ctx.fillRect(0, 0, 256, 512);

  let y = 0;
  while (y < 512) {
    const bandH = 12 + Math.random() * 34;
    const tone = 205 + Math.floor(Math.random() * 48);
    ctx.fillStyle = `rgb(${tone},${Math.max(170, tone - 8)},${Math.max(160, tone - 14)})`;
    ctx.fillRect(0, y, 256, bandH);
    // Thin darker crevice line between sedimentary strata
    ctx.fillStyle = 'rgba(40, 20, 10, 0.22)';
    ctx.fillRect(0, y, 256, 2);
    y += bandH;
  }

  // Subtle vertical erosion streaks
  for (let i = 0; i < 65; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.08)';
    ctx.fillRect(Math.random() * 256, 0, 2 + Math.random() * 6, 512);
  }
  return setupTex(c, 2, 1, true);
}

function buildRockBumpTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 512);
  for (let y = 0; y < 512; y += 22) {
    const tone = 80 + Math.floor(Math.random() * 110);
    ctx.fillStyle = `rgb(${tone},${tone},${tone})`;
    ctx.fillRect(0, y, 256, 18);
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(0, y, 256, 3);
  }
  return setupTex(c, 2, 1, false);
}

/** Brushed aerospace panel seams + rivets for gliders and industrial structures. */
function buildHullMetalTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f5f5f5';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle panel grid seams
  ctx.strokeStyle = 'rgba(20, 30, 50, 0.14)';
  ctx.lineWidth = 2;
  ctx.strokeRect(4, 4, 248, 248);
  ctx.beginPath();
  ctx.moveTo(0, 128);
  ctx.lineTo(256, 128);
  ctx.moveTo(128, 0);
  ctx.lineTo(128, 256);
  ctx.stroke();

  // Corner micro rivets
  ctx.fillStyle = 'rgba(20, 30, 50, 0.22)';
  for (const x of [14, 118, 138, 242]) {
    for (const y of [14, 118, 138, 242]) {
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return setupTex(c, 1, 1, true);
}

function buildHullBumpTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#888888';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#404040';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 128);
  ctx.lineTo(256, 128);
  ctx.moveTo(128, 0);
  ctx.lineTo(128, 256);
  ctx.stroke();
  return setupTex(c, 1, 1, false);
}

/** Realistic photovoltaic solar cell array grid. */
function buildSolarPanelTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#0f2854');
  grad.addColorStop(0.5, '#194787');
  grad.addColorStop(1, '#0e254c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#9cd0ff';
  ctx.lineWidth = 3;
  for (let x = 0; x <= 256; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  for (let y = 0; y <= 256; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(200, 232, 255, 0.35)';
  ctx.lineWidth = 1;
  for (let x = 16; x < 256; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  return setupTex(c, 1, 1, true);
}

/** Luminous plasma-chevron boost pad plate. */
function buildBoostPadTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, 0, 512);
  bg.addColorStop(0, '#063d5c');
  bg.addColorStop(0.5, '#0c9ab5');
  bg.addColorStop(1, '#063d5c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 512);

  ctx.strokeStyle = '#7efcff';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 240, 496);

  for (let i = 0; i < 3; i++) {
    const y = 120 + i * 135;
    ctx.strokeStyle = i === 0 ? '#fff6bd' : '#73fff3';
    ctx.lineWidth = 30;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(46, y + 66);
    ctx.lineTo(128, y - 16);
    ctx.lineTo(210, y + 66);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(46, y + 66);
    ctx.lineTo(128, y - 16);
    ctx.lineTo(210, y + 66);
    ctx.stroke();
  }

  return setupTex(c, 1, 1, true);
}

/** Weathered industrial caution stripe plating with bolts. */
function buildHazardStripeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#fff5e4';
  ctx.fillRect(0, 0, 256, 128);

  ctx.fillStyle = '#ea4c3d';
  for (let x = -128; x < 384; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 128);
    ctx.lineTo(x + 34, 128);
    ctx.lineTo(x + 86, 0);
    ctx.lineTo(x + 52, 0);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = '#334054';
  ctx.fillRect(0, 0, 256, 12);
  ctx.fillRect(0, 116, 256, 12);

  // Subtle metallic bolts
  ctx.fillStyle = '#d4dce6';
  for (let x = 20; x < 256; x += 54) {
    ctx.beginPath();
    ctx.arc(x, 6, 3, 0, Math.PI * 2);
    ctx.arc(x, 122, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  return setupTex(c, 2, 1, true);
}

/** High-contrast amber caution plate with crisp upward ▲▲▲ JUMP chevrons for Jersey Barriers. */
function buildJumpCueTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, '#ff981a');
  grad.addColorStop(0.5, '#ea580c');
  grad.addColorStop(1, '#c2410c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 128);

  // Dark steel border rails
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 512, 14);
  ctx.fillRect(0, 114, 512, 14);

  // Three bold upward white-gold chevron arrows signaling JUMP OVER
  for (const cx of [104, 256, 408]) {
    ctx.strokeStyle = '#431407';
    ctx.lineWidth = 24;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 46, 86);
    ctx.lineTo(cx, 38);
    ctx.lineTo(cx + 46, 86);
    ctx.stroke();

    ctx.strokeStyle = '#fff9db';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(cx - 46, 86);
    ctx.lineTo(cx, 38);
    ctx.lineTo(cx + 46, 86);
    ctx.stroke();
  }

  return setupTex(c, 1, 1, true);
}

/** Crimson-slate hazard panel with outward ◀ ▶ DODGE lane-switch arrows for Blast Gantries. */
function buildDodgeCueTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 512, 256);

  // Diagonal crimson caution stripes along top & bottom bands
  ctx.fillStyle = '#ef4444';
  for (let x = -128; x < 640; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 60);
    ctx.lineTo(x + 34, 60);
    ctx.lineTo(x + 70, 0);
    ctx.lineTo(x + 36, 0);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x, 256);
    ctx.lineTo(x + 34, 256);
    ctx.lineTo(x + 70, 196);
    ctx.lineTo(x + 36, 196);
    ctx.closePath();
    ctx.fill();
  }

  // Center high-contrast slate band
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(0, 62, 512, 132);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 72, 512, 112);

  // Outward twin arrows (◀  |  ▶) clearly signaling SWITCH LANES
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // Left double chevron
  for (const ox of [158, 96]) {
    ctx.strokeStyle = ox === 96 ? '#fef08a' : '#fca5a5';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(ox + 26, 94);
    ctx.lineTo(ox - 16, 128);
    ctx.lineTo(ox + 26, 162);
    ctx.stroke();
  }
  // Right double chevron
  for (const ox of [354, 416]) {
    ctx.strokeStyle = ox === 416 ? '#fef08a' : '#fca5a5';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(ox - 26, 94);
    ctx.lineTo(ox + 16, 128);
    ctx.lineTo(ox - 26, 162);
    ctx.stroke();
  }

  // Bold center stop diamond / X bar
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.moveTo(228, 100);
  ctx.lineTo(284, 156);
  ctx.moveTo(284, 100);
  ctx.lineTo(228, 156);
  ctx.stroke();

  // Rivets on top/bottom dividers
  ctx.fillStyle = '#cbd5e1';
  for (let x = 28; x < 512; x += 64) {
    ctx.beginPath();
    ctx.arc(x, 67, 4, 0, Math.PI * 2);
    ctx.arc(x, 189, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  return setupTex(c, 1, 1, true);
}

/** Teal industrial overhead gantry plate with bright cyan downward ▼▼▼ DUCK chevrons. */
function buildDuckHeaderTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#0f172a');
  grad.addColorStop(0.5, '#0e3f54');
  grad.addColorStop(1, '#0891b2');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Diagonal warning teal/white upper cornice stripe
  ctx.fillStyle = '#22d3ee';
  for (let x = -64; x < 576; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 38);
    ctx.lineTo(x + 28, 38);
    ctx.lineTo(x + 56, 0);
    ctx.lineTo(x + 28, 0);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 38, 512, 10);
  ctx.fillStyle = '#67e8f9';
  ctx.fillRect(0, 232, 512, 24);

  // Three huge bright downward chevrons signaling DUCK UNDER
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const cx of [108, 256, 404]) {
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.35)';
    ctx.lineWidth = 34;
    ctx.beginPath();
    ctx.moveTo(cx - 46, 98);
    ctx.lineTo(cx, 152);
    ctx.lineTo(cx + 46, 98);
    ctx.stroke();

    ctx.strokeStyle = '#ecfeff';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(cx - 46, 98);
    ctx.lineTo(cx, 152);
    ctx.lineTo(cx + 46, 98);
    ctx.stroke();

    // Lower smaller echo chevron
    ctx.strokeStyle = '#67e8f9';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(cx - 28, 168);
    ctx.lineTo(cx, 200);
    ctx.lineTo(cx + 28, 168);
    ctx.stroke();
  }

  return setupTex(c, 1, 1, true);
}

/** Translucent holographic downward-chevron scan curtain for Solar Truss Gates (scrolls downward!). */
function buildDuckCurtainTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;

  ctx.clearRect(0, 0, 256, 128);

  const glow = ctx.createLinearGradient(0, 0, 0, 128);
  glow.addColorStop(0, 'rgba(45, 242, 224, 0.72)');
  glow.addColorStop(0.55, 'rgba(6, 182, 212, 0.36)');
  glow.addColorStop(1, 'rgba(6, 182, 212, 0.12)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 256, 128);

  ctx.strokeStyle = 'rgba(236, 254, 255, 0.92)';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const cx of [48, 128, 208]) {
    ctx.beginPath();
    ctx.moveTo(cx - 20, 22);
    ctx.lineTo(cx, 48);
    ctx.lineTo(cx + 20, 22);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx - 20, 78);
    ctx.lineTo(cx, 104);
    ctx.lineTo(cx + 20, 78);
    ctx.stroke();
  }

  return setupTex(c, 1, 1, true);
}

/** Armored glowing energy supply crate face. */
function buildCrateTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#fbbf24');
  grad.addColorStop(1, '#d97706');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Ribbed reinforcement slats
  ctx.fillStyle = 'rgba(92, 38, 6, 0.28)';
  for (let y = 36; y < 256; y += 36) {
    ctx.fillRect(20, y, 216, 6);
  }

  // Diagonal reinforced gold/steel cross straps
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 30;
  ctx.beginPath();
  ctx.moveTo(22, 22);
  ctx.lineTo(234, 234);
  ctx.moveTo(234, 22);
  ctx.lineTo(22, 234);
  ctx.stroke();

  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(22, 22);
  ctx.lineTo(234, 234);
  ctx.moveTo(234, 22);
  ctx.lineTo(22, 234);
  ctx.stroke();

  ctx.strokeStyle = '#29201a';
  ctx.lineWidth = 26;
  ctx.strokeRect(12, 12, 232, 232);

  // Corner metal bracket rivets
  ctx.fillStyle = '#e2e8f0';
  for (const x of [16, 240]) {
    for (const y of [16, 240]) {
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Glowing white-gold lightning diamond seal signaling "SMASH FOR BONUS!"
  ctx.fillStyle = '#fef9c3';
  ctx.beginPath();
  ctx.moveTo(128, 62);
  ctx.lineTo(190, 128);
  ctx.lineTo(128, 194);
  ctx.lineTo(66, 128);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 8;
  ctx.stroke();

  // Crisp lightning bolt inside diamond
  ctx.fillStyle = '#b45309';
  ctx.beginPath();
  ctx.moveTo(136, 86);
  ctx.lineTo(106, 134);
  ctx.lineTo(128, 134);
  ctx.lineTo(120, 170);
  ctx.lineTo(152, 120);
  ctx.lineTo(129, 120);
  ctx.closePath();
  ctx.fill();

  return setupTex(c, 1, 1, true);
}

/** Striped golden launch ramp deck. */
function buildRampTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#ff9938';
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = '#fff4c9';
  for (let i = 0; i < 4; i++) {
    const y = i * 64 + 14;
    ctx.beginPath();
    ctx.moveTo(28, y + 36);
    ctx.lineTo(128, y);
    ctx.lineTo(228, y + 36);
    ctx.lineTo(228, y + 52);
    ctx.lineTo(128, y + 16);
    ctx.lineTo(28, y + 52);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = '#cf5221';
  ctx.fillRect(0, 0, 18, 256);
  ctx.fillRect(238, 0, 18, 256);

  return setupTex(c, 1, 1, true);
}
