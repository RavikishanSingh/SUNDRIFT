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
  const crateFace = buildCrateTexture();
  const rampDeck = buildRampTexture();

  const all = [
    trackDeck, trackBump, trackRoughness, rockStratified, rockBump,
    hullMetal, hullBump, solarPanel, boostPad, hazardStripe, crateFace, rampDeck,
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

/** Armored glowing energy supply crate face. */
function buildCrateTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#f7a538');
  grad.addColorStop(1, '#d9761c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Ribbed reinforcement slats
  ctx.fillStyle = 'rgba(92, 38, 6, 0.25)';
  for (let y = 36; y < 256; y += 36) {
    ctx.fillRect(20, y, 216, 6);
  }

  // Diagonal reinforced steel frame
  ctx.strokeStyle = '#ffd573';
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.moveTo(22, 22);
  ctx.lineTo(234, 234);
  ctx.moveTo(234, 22);
  ctx.lineTo(22, 234);
  ctx.stroke();

  ctx.strokeStyle = '#47362b';
  ctx.lineWidth = 24;
  ctx.strokeRect(12, 12, 232, 232);

  // Corner metal bracket rivets
  ctx.fillStyle = '#d4d8dc';
  for (const x of [16, 240]) {
    for (const y of [16, 240]) {
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Glowing diamond energy seal signaling "SMASH ME"
  ctx.fillStyle = '#fff9d6';
  ctx.beginPath();
  ctx.moveTo(128, 72);
  ctx.lineTo(180, 128);
  ctx.lineTo(128, 184);
  ctx.lineTo(76, 128);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#ff9d00';
  ctx.lineWidth = 6;
  ctx.stroke();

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
