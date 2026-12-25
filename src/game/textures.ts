import * as THREE from 'three';

export interface GameTextures {
  trackDeck: THREE.CanvasTexture;
  trackBump: THREE.CanvasTexture;
  trackNormal: THREE.CanvasTexture;
  trackRoughness: THREE.CanvasTexture;
  rockStratified: THREE.CanvasTexture;
  rockBump: THREE.CanvasTexture;
  rockNormal: THREE.CanvasTexture;
  hullMetal: THREE.CanvasTexture;
  hullBump: THREE.CanvasTexture;
  aircraftPanel: THREE.CanvasTexture;
  aircraftBump: THREE.CanvasTexture;
  aircraftNormal: THREE.CanvasTexture;
  aircraftRoughness: THREE.CanvasTexture;
  foliageCard: THREE.CanvasTexture;
  palmFrond: THREE.CanvasTexture;
  barkTex: THREE.CanvasTexture;
  barkNormal: THREE.CanvasTexture;
  masonryStone: THREE.CanvasTexture;
  masonryNormal: THREE.CanvasTexture;
  heritageFacade: THREE.CanvasTexture;
  heritageNormal: THREE.CanvasTexture;
  hangarDeck: THREE.CanvasTexture;
  cityWindows: THREE.CanvasTexture;
  cityWindowsNormal: THREE.CanvasTexture;
  clockFace: THREE.CanvasTexture;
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
  const trackNormal = buildNormalFromCanvas(trackBump.image as HTMLCanvasElement, 2.6, 1, 3);
  const trackRoughness = buildTrackRoughnessTexture();
  const rockStratified = buildRockStratifiedTexture();
  const rockBump = buildRockBumpTexture();
  const rockNormal = buildNormalFromCanvas(rockBump.image as HTMLCanvasElement, 3.2, 2, 1);
  const hullMetal = buildHullMetalTexture();
  const hullBump = buildHullBumpTexture();
  const aircraftPanel = buildAircraftPanelTexture();
  const aircraftBump = buildAircraftBumpTexture();
  const aircraftNormal = buildNormalFromCanvas(aircraftBump.image as HTMLCanvasElement, 2.2, 1, 1);
  const aircraftRoughness = buildAircraftRoughnessTexture();
  const foliageCard = buildFoliageCardTexture();
  const palmFrond = buildPalmFrondTexture();
  const barkTex = buildBarkTexture();
  const barkNormal = buildNormalFromCanvas(barkTex.image as HTMLCanvasElement, 3.0, 1, 2);
  const masonryStone = buildMasonryStoneTexture();
  const masonryNormal = buildNormalFromCanvas(masonryStone.image as HTMLCanvasElement, 2.8, 2, 2);
  const heritageFacade = buildHeritageFacadeTexture();
  const heritageNormal = buildNormalFromCanvas(heritageFacade.image as HTMLCanvasElement, 3.0, 1, 1);
  const hangarDeck = buildHangarDeckTexture();
  const cityWindows = buildCityWindowsTexture();
  const cityWindowsNormal = buildNormalFromCanvas(cityWindows.image as HTMLCanvasElement, 2.4, 1, 2);
  const clockFace = buildClockFaceTexture();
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
    trackDeck, trackBump, trackNormal, trackRoughness, rockStratified, rockBump, rockNormal,
    hullMetal, hullBump, aircraftPanel, aircraftBump, aircraftNormal, aircraftRoughness,
    foliageCard, palmFrond, barkTex, barkNormal, masonryStone, masonryNormal,
    heritageFacade, heritageNormal, hangarDeck, cityWindows, cityWindowsNormal,
    clockFace, solarPanel, boostPad, hazardStripe,
    jumpCue, dodgeCue, duckHeader, duckCurtain, crateFace, rampDeck,
  ];

  return {
    trackDeck,
    trackBump,
    trackNormal,
    trackRoughness,
    rockStratified,
    rockBump,
    rockNormal,
    hullMetal,
    hullBump,
    aircraftPanel,
    aircraftBump,
    aircraftNormal,
    aircraftRoughness,
    foliageCard,
    palmFrond,
    barkTex,
    barkNormal,
    masonryStone,
    masonryNormal,
    heritageFacade,
    heritageNormal,
    hangarDeck,
    cityWindows,
    cityWindowsNormal,
    clockFace,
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

/** Detailed weathered architectural roadway deck tinted per biome. */
function buildTrackDeckTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#f0ece4';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle weathered concrete/asphalt slab variation + bolted expansion plates
  for (let row = 0; row < 4; row++) {
    ctx.fillStyle = row % 2 === 0 ? 'rgba(255,255,255,0.09)' : 'rgba(48,36,28,0.045)';
    ctx.fillRect(0, row * 128, 512, 128);
    // Recessed bolted expansion joint seam
    ctx.fillStyle = 'rgba(28, 24, 22, 0.22)';
    ctx.fillRect(0, row * 128, 512, 6);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
    ctx.fillRect(0, row * 128 + 6, 512, 2);
    // Subtle steel expansion tooth notches along seams
    ctx.fillStyle = 'rgba(30, 41, 59, 0.16)';
    for (let x = 24; x < 490; x += 28) {
      ctx.fillRect(x, row * 128 + 1, 10, 4);
    }
  }

  // Subtle hover-wake scorch & polished airflow strips per lane
  const lanePositions = [108, 256, 404];
  for (const cx of lanePositions) {
    const grad = ctx.createLinearGradient(cx - 60, 0, cx + 60, 0);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(0.24, 'rgba(72,54,42,0.065)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0.28)');
    grad.addColorStop(0.76, 'rgba(72,54,42,0.065)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(cx - 60, 0, 120, 512);
  }

  // Embedded road chevrons pointing forward
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const cx of lanePositions) {
    for (let y = 64; y < 512; y += 256) {
      ctx.beginPath();
      ctx.moveTo(cx - 24, y + 16);
      ctx.lineTo(cx, y - 8);
      ctx.lineTo(cx + 24, y + 16);
      ctx.stroke();
    }
  }

  // Crisp double-edge shoulder safety stripes & tactile rumble notches
  ctx.fillStyle = 'rgba(30, 41, 59, 0.14)';
  ctx.fillRect(0, 0, 32, 512);
  ctx.fillRect(480, 0, 32, 512);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.fillRect(28, 0, 10, 512);
  ctx.fillRect(474, 0, 10, 512);

  for (let y = 0; y < 512; y += 32) {
    ctx.fillStyle = (y / 32) % 2 === 0 ? 'rgba(255, 255, 255, 0.52)' : 'rgba(255, 160, 90, 0.25)';
    ctx.fillRect(8, y, 13, 18);
    ctx.fillRect(491, y, 13, 18);
  }

  // Dashed lane divider lines
  for (const dx of [179, 325]) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    for (let y = 14; y < 512; y += 128) {
      ctx.beginPath();
      ctx.roundRect(dx, y, 9, 72, 4);
      ctx.fill();
    }
  }

  // Fine stone/asphalt mineral aggregate grit for crisp speed flow
  for (let i = 0; i < 2000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const s = 1 + Math.random() * 2.2;
    ctx.fillStyle = Math.random() > 0.48 ? 'rgba(255,255,255,0.2)' : 'rgba(45,35,28,0.08)';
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
  // Subtle micro-aggregate asphalt grain (silky architectural concrete feel)
  for (let i = 0; i < 2000; i++) {
    const v = 121 + Math.floor(Math.random() * 14);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 1.3, 1.3);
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

/** Natural weathered sedimentary sandstone with wavy strata, fractures & mineral grain. */
function buildRockStratifiedTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#ece8e2';
  ctx.fillRect(0, 0, 512, 512);

  // Organic wavy horizontal sedimentary beds
  let y = 0;
  while (y < 512) {
    const bandH = 14 + Math.random() * 34;
    const tone = 192 + Math.floor(Math.random() * 60);
    const wave = Math.sin(y * 0.04) * 6;
    ctx.fillStyle = `rgb(${tone},${Math.max(162, tone - 10)},${Math.max(150, tone - 18)})`;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= 512; x += 64) {
      ctx.lineTo(x, y + Math.sin(x * 0.025 + y * 0.05) * 5 + wave * 0.3);
    }
    ctx.lineTo(512, y + bandH);
    ctx.lineTo(0, y + bandH);
    ctx.closePath();
    ctx.fill();

    // Soft eroded crevice shadow line between rock strata
    ctx.strokeStyle = 'rgba(42, 22, 14, 0.24)';
    ctx.lineWidth = 2 + Math.random() * 2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= 512; x += 64) {
      ctx.lineTo(x, y + Math.sin(x * 0.025 + y * 0.05) * 5 + wave * 0.3);
    }
    ctx.stroke();
    y += bandH;
  }

  // Vertical rain-wash erosion streaks & angular geological fracture fissures
  for (let i = 0; i < 110; i++) {
    ctx.fillStyle = Math.random() > 0.45 ? 'rgba(30,18,12,0.08)' : 'rgba(255,255,255,0.09)';
    ctx.fillRect(Math.random() * 512, Math.random() * 120, 2 + Math.random() * 8, 220 + Math.random() * 290);
  }
  ctx.strokeStyle = 'rgba(30, 18, 12, 0.2)';
  ctx.lineWidth = 1.6;
  for (let f = 0; f < 16; f++) {
    let fx = Math.random() * 512;
    let fy = Math.random() * 340;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    for (let seg = 0; seg < 4; seg++) {
      fx += (Math.random() - 0.5) * 26;
      fy += 18 + Math.random() * 28;
      ctx.lineTo(fx, fy);
    }
    ctx.stroke();
  }

  // Mineral rock speckle
  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(40,24,18,0.1)';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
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

/** High-detail 512px aerospace composite skin: staggered panels, rivets, brushed grain, stencils. */
function buildAircraftPanelTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#f8f9fb';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle tonal panel variation like real riveted aircraft aluminum/carbon skin
  const panels = [
    [0, 0, 172, 160, 'rgba(15, 23, 42, 0.03)'],
    [172, 0, 180, 160, 'rgba(255, 255, 255, 0.35)'],
    [352, 0, 160, 160, 'rgba(15, 23, 42, 0.045)'],
    [0, 160, 256, 176, 'rgba(255, 255, 255, 0.25)'],
    [256, 160, 256, 176, 'rgba(15, 23, 42, 0.035)'],
    [0, 336, 152, 176, 'rgba(15, 23, 42, 0.04)'],
    [152, 336, 208, 176, 'rgba(255, 255, 255, 0.22)'],
    [360, 336, 152, 176, 'rgba(15, 23, 42, 0.03)'],
  ] as const;
  for (const [x, y, w, h, col] of panels) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, h);
  }

  // Subtle longitudinal airflow brushed micro-streaks
  for (let i = 0; i < 420; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const len = 18 + Math.random() * 56;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(30,41,59,0.025)';
    ctx.fillRect(x, y, 1.2, len);
  }

  // Crisp staggered structural seam lines
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.22)';
  ctx.lineWidth = 2;
  const hLines = [160, 336];
  for (const y of hLines) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  const vSegs = [
    [172, 0, 160],
    [352, 0, 160],
    [256, 160, 336],
    [152, 336, 512],
    [360, 336, 512],
  ] as const;
  for (const [x, y1, y2] of vSegs) {
    ctx.beginPath();
    ctx.moveTo(x, y1);
    ctx.lineTo(x, y2);
    ctx.stroke();
  }

  // Recessed maintenance inspection hatch with rounded corners
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(198, 206, 44, 62, 6);
  ctx.stroke();
  ctx.fillStyle = 'rgba(239, 68, 68, 0.36)';
  ctx.fillRect(204, 214, 10, 4); // tiny "NO STEP" / latch accent mark

  // Micro flush rivets along horizontal seams
  ctx.fillStyle = 'rgba(15, 23, 42, 0.26)';
  for (const y of [152, 168, 328, 344]) {
    for (let x = 14; x < 512; x += 24) {
      ctx.beginPath();
      ctx.arc(x, y, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return setupTex(c, 1, 1, true);
}

function buildAircraftBumpTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#888888';
  ctx.fillRect(0, 0, 512, 512);

  // Recessed panel joints
  ctx.strokeStyle = '#323232';
  ctx.lineWidth = 3;
  for (const y of [160, 336]) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(172, 0); ctx.lineTo(172, 160);
  ctx.moveTo(352, 0); ctx.lineTo(352, 160);
  ctx.moveTo(256, 160); ctx.lineTo(256, 336);
  ctx.moveTo(152, 336); ctx.lineTo(152, 512);
  ctx.moveTo(360, 336); ctx.lineTo(360, 512);
  ctx.roundRect(198, 206, 44, 62, 6);
  ctx.stroke();

  // Subtle dimpled rivets
  ctx.fillStyle = '#505050';
  for (const y of [152, 168, 328, 344]) {
    for (let x = 14; x < 512; x += 24) {
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return setupTex(c, 1, 1, false);
}

function buildAircraftRoughnessTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  // Mostly satin-gloss painted composite (darker = shinier)
  ctx.fillStyle = '#4c4c4c';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle matte panel variations
  ctx.fillStyle = '#626262';
  ctx.fillRect(352, 0, 160, 160);
  ctx.fillRect(256, 160, 256, 176);

  // Matte recessed panel seams
  ctx.strokeStyle = '#c8c8c8';
  ctx.lineWidth = 4;
  for (const y of [160, 336]) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(172, 0); ctx.lineTo(172, 160);
  ctx.moveTo(352, 0); ctx.lineTo(352, 160);
  ctx.moveTo(256, 160); ctx.lineTo(256, 336);
  ctx.stroke();
  return setupTex(c, 1, 1, false);
}

/** Precision circular aerospace launch turntable deck decal texture (512x512). */
function buildHangarDeckTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const cx = 256;
  const cy = 256;

  // Radial brushed dark titanium floor
  const bg = ctx.createRadialGradient(cx, cy, 18, cx, cy, 256);
  bg.addColorStop(0, '#1e2c42');
  bg.addColorStop(0.55, '#172235');
  bg.addColorStop(1, '#0f172a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 512);

  // Concentric technical rings
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
  ctx.lineWidth = 2;
  for (const r of [64, 128, 188, 224, 242]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Cyan docking ring + compass degree ticks
  ctx.strokeStyle = 'rgba(56, 232, 245, 0.65)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 198, 0, Math.PI * 2);
  ctx.stroke();

  for (let deg = 0; deg < 360; deg += 5) {
    const a = (deg * Math.PI) / 180;
    const major = deg % 30 === 0;
    const mid = deg % 15 === 0;
    const r1 = major ? 204 : mid ? 210 : 214;
    const r2 = 222;
    ctx.strokeStyle = major ? 'rgba(251, 191, 36, 0.85)' : 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = major ? 3 : 1.4;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
    ctx.stroke();
  }

  // 8 radial hydraulic floor sector seams
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.72)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 64, cy + Math.sin(a) * 64);
    ctx.lineTo(cx + Math.cos(a) * 242, cy + Math.sin(a) * 242);
    ctx.stroke();
  }

  // Amber/dark outer warning hash segments
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.58)';
  ctx.lineWidth = 10;
  ctx.setLineDash([14, 14]);
  ctx.beginPath();
  ctx.arc(cx, cy, 236, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Forward runway launch chevron pointing toward -Z (top of UV)
  ctx.fillStyle = 'rgba(56, 232, 245, 0.72)';
  ctx.beginPath();
  ctx.moveTo(cx, 74);
  ctx.lineTo(cx + 28, 112);
  ctx.lineTo(cx + 14, 112);
  ctx.lineTo(cx, 93);
  ctx.lineTo(cx - 14, 112);
  ctx.lineTo(cx - 28, 112);
  ctx.closePath();
  ctx.fill();

  // Crisp aerospace bay markings
  ctx.fillStyle = 'rgba(226, 232, 240, 0.52)';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BAY 01', cx, 404);
  ctx.font = 'bold 12px sans-serif';
  ctx.fillStyle = 'rgba(251, 191, 36, 0.65)';
  ctx.fillText('SUNDRIFT LAUNCH PAD', cx, 422);

  // Center holographic reticle cross
  ctx.strokeStyle = 'rgba(56, 232, 245, 0.42)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 42, cy); ctx.lineTo(cx + 42, cy);
  ctx.moveTo(cx, cy - 42); ctx.lineTo(cx, cy + 42);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Illuminated glass-office skyscraper window facade texture for New York / London skylines. */
function buildCityWindowsTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  // Architectural brushed dark anodized curtain-wall framing
  ctx.fillStyle = '#182235';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle vertical steel structural columns
  for (let x = 0; x < 512; x += 64) {
    ctx.fillStyle = '#25334a';
    ctx.fillRect(x, 0, 8, 512);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x + 8, 0, 3, 512);
  }

  // Floor slabs + recessed spandrel glass + office bay suites with soft blinds
  for (let row = 0; row < 16; row++) {
    const y = row * 32;
    const isMech = row === 5 || row === 12;
    // Spandrel band separating floors
    ctx.fillStyle = isMech ? '#0f172a' : '#243147';
    ctx.fillRect(0, y, 512, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(0, y, 512, 2);

    for (let col = 0; col < 16; col++) {
      const x = col * 32 + 4;
      if (isMech) {
        // Louvered mechanical ventilation floor
        ctx.fillStyle = '#121b2b';
        ctx.fillRect(x, y + 12, 24, 17);
        ctx.fillStyle = '#1e2c42';
        for (let ly = y + 14; ly < y + 28; ly += 4) ctx.fillRect(x + 1, ly, 22, 1.5);
        continue;
      }

      const r = Math.random();
      if (r < 0.24) {
        // Warm illuminated office bay with soft ceiling glow
        const g = ctx.createLinearGradient(0, y + 11, 0, y + 29);
        g.addColorStop(0, '#fff2c2');
        g.addColorStop(1, '#e6b15c');
        ctx.fillStyle = g;
      } else if (r < 0.36) {
        const g = ctx.createLinearGradient(0, y + 11, 0, y + 29);
        g.addColorStop(0, '#cdeeff');
        g.addColorStop(1, '#60a5d8');
        ctx.fillStyle = g;
      } else if (r < 0.43) {
        ctx.fillStyle = '#fbd38d';
      } else {
        // Sky-reflecting cool architectural glass
        const g = ctx.createLinearGradient(0, y + 11, 0, y + 29);
        g.addColorStop(0, '#364d73');
        g.addColorStop(1, '#1e2d48');
        ctx.fillStyle = g;
      }
      ctx.fillRect(x, y + 11, 24, 18);

      // Subtle half-drawn Venetian blind / mullion line
      if (Math.random() < 0.45) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.36)';
        ctx.fillRect(x, y + 11, 24, 6);
      }
      ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
      ctx.fillRect(x + 11.5, y + 11, 1.5, 18);
    }
  }
  return setupTex(c, 1, 2, true);
}

/** Glowing illuminated Elizabeth Tower (Big Ben) clock face texture. */
function buildClockFaceTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#4a3d31';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#fff5d1';
  ctx.beginPath();
  ctx.arc(64, 64, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a24b';
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.strokeStyle = '#1f2937';
  ctx.lineWidth = 3;
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ctx.beginPath();
    ctx.moveTo(64 + Math.cos(a) * 38, 64 + Math.sin(a) * 38);
    ctx.lineTo(64 + Math.cos(a) * 46, 64 + Math.sin(a) * 46);
    ctx.stroke();
  }
  // Hands pointing near 10:10
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(64, 64); ctx.lineTo(42, 46);
  ctx.stroke();
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(64, 64); ctx.lineTo(94, 42);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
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

/**
 * Fast 3x3 Sobel filter converting any procedural height canvas into a true
 * tangent-space RGB normal map so low sunlight angles carve crisp surface relief.
 */
function buildNormalFromCanvas(
  src: HTMLCanvasElement,
  strength: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const w = src.width;
  const h = src.height;
  const srcCtx = src.getContext('2d')!;
  const srcData = srcCtx.getImageData(0, 0, w, h).data;

  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const outCtx = out.getContext('2d')!;
  const dstImg = outCtx.createImageData(w, h);
  const dst = dstImg.data;

  const sample = (x: number, y: number): number => {
    const cx = ((x % w) + w) % w;
    const cy = ((y % h) + h) % h;
    return srcData[(cy * w + cx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dz = 1.0;
      const len = Math.hypot(dx, dy, dz) || 1;
      const idx = (y * w + x) * 4;
      dst[idx] = Math.round(((-dx / len) * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round(((-dy / len) * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round(((dz / len) * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }
  outCtx.putImageData(dstImg, 0, 0);
  return setupTex(out, repeatX, repeatY, false);
}

/**
 * Neutral white/shaded painted botanical leaf-cluster cutout texture with crisp
 * overlapping leaf silhouettes & central veins. Tinted cleanly by material.color.
 */
function buildFoliageCardTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 256);

  // Inner subtle twig skeleton anchoring leaves organically
  ctx.strokeStyle = 'rgba(130, 120, 108, 0.9)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(128, 224);
  ctx.quadraticCurveTo(122, 165, 128, 102);
  ctx.moveTo(126, 178);
  ctx.lineTo(74, 134);
  ctx.moveTo(128, 162);
  ctx.lineTo(182, 122);
  ctx.stroke();

  // Layered botanical leaves shaded dark inside -> bright sunlit tips
  const leaves: [number, number, number, number, number, number][] = [];
  for (let i = 0; i < 42; i++) {
    const angle = (i / 42) * Math.PI * 2 + (i % 5) * 0.17;
    const ring = 20 + (i % 4) * 19 + Math.sin(i * 3.1) * 10;
    const lx = 128 + Math.cos(angle) * ring * 1.12;
    const ly = 126 + Math.sin(angle) * ring * 0.92;
    const rot = angle + Math.sin(i * 2.3) * 0.45;
    const len = 24 + (i % 3) * 8;
    const wid = 13 + (i % 2) * 5;
    const shade = 148 + Math.round((1 - ly / 256) * 88) + ((i % 3) - 1) * 12;
    leaves.push([lx, ly, rot, len, wid, Math.min(252, Math.max(120, shade))]);
  }
  // Sort back-to-front by vertical height for natural layered depth
  leaves.sort((a, b) => b[1] - a[1]);

  for (const [lx, ly, rot, len, wid, shade] of leaves) {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(rot);
    const grad = ctx.createLinearGradient(-len * 0.5, 0, len * 0.85, 0);
    grad.addColorStop(0, `rgb(${Math.max(90, shade - 38)},${Math.max(90, shade - 34)},${Math.max(88, shade - 42)})`);
    grad.addColorStop(0.65, `rgb(${shade},${shade},${Math.min(255, shade - 6)})`);
    grad.addColorStop(1, `rgb(${Math.min(255, shade + 20)},${Math.min(255, shade + 22)},${Math.min(255, shade + 10)})`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-len * 0.45, 0);
    ctx.quadraticCurveTo(0, -wid, len * 0.82, 0);
    ctx.quadraticCurveTo(0, wid, -len * 0.45, 0);
    ctx.closePath();
    ctx.fill();

    // Subtle sunlit midrib leaf vein
    ctx.strokeStyle = `rgba(255, 255, 245, ${0.18 + (shade / 255) * 0.2})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-len * 0.35, 0);
    ctx.lineTo(len * 0.68, 0);
    ctx.stroke();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 4;
  return tex;
}

/** Neutral ashlar carved stone masonry texture tinted by marble, limestone, brick, or sandstone. */
function buildMasonryStoneTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#8d8b86';
  ctx.fillRect(0, 0, 512, 512);

  const rows = 16;
  const rowH = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    const offset = (r % 2) * 32;
    const cols = 8;
    const colW = 512 / cols;
    for (let col = -1; col <= cols; col++) {
      const x = col * colW + offset;
      const tone = 198 + Math.floor(Math.random() * 44);
      const warm = Math.floor(Math.random() * 8) - 4;
      ctx.fillStyle = `rgb(${Math.min(250, tone + warm)},${tone},${Math.max(170, tone - warm)})`;
      ctx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);
      // Soft top-edge bevel highlight
      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      ctx.fillRect(x + 2, y + 2, colW - 4, 2);
      // Bottom crevice shadow
      ctx.fillStyle = 'rgba(40,36,32,0.16)';
      ctx.fillRect(x + 2, y + rowH - 4, colW - 4, 2);
    }
  }

  // Subtle rain weathering streaks & mineral speckle
  for (let i = 0; i < 65; i++) {
    ctx.fillStyle = Math.random() > 0.4 ? 'rgba(55,48,42,0.06)' : 'rgba(255,255,255,0.07)';
    ctx.fillRect(Math.random() * 512, Math.random() * 200, 3 + Math.random() * 10, 120 + Math.random() * 310);
  }
  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(45,40,35,0.09)';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  return setupTex(c, 2, 2, true);
}

/** Architectural heritage facade: arched windows, stone lintels, balconies & cornices (London/Paris/India). */
function buildHeritageFacadeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  // Neutral stone/brick base tinted by material color
  ctx.fillStyle = '#e8e4dc';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle coursed ashlar lines
  for (let y = 0; y < 512; y += 16) {
    ctx.fillStyle = 'rgba(45,40,36,0.08)';
    ctx.fillRect(0, y, 512, 1.5);
  }

  const floors = 4;
  const fh = 512 / floors;
  for (let f = 0; f < floors; f++) {
    const fy = f * fh;
    // Carved horizontal cornice ledge between floors
    ctx.fillStyle = '#c8c3ba';
    ctx.fillRect(0, fy, 512, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(0, fy + 1, 512, 3);
    ctx.fillStyle = 'rgba(25,20,18,0.28)';
    ctx.fillRect(0, fy + 10, 512, 5);

    const bays = 4;
    const bw = 512 / bays;
    for (let b = 0; b < bays; b++) {
      const cx = b * bw + bw * 0.5;
      const wy = fy + 28;
      const ww = 54;
      const wh = 76;

      // Recessed stone arch surround / lintel
      ctx.fillStyle = 'rgba(40,34,28,0.28)';
      ctx.beginPath();
      ctx.moveTo(cx - ww * 0.5 - 6, wy + wh + 4);
      ctx.lineTo(cx - ww * 0.5 - 6, wy + 22);
      ctx.arc(cx, wy + 22, ww * 0.5 + 6, Math.PI, 0, false);
      ctx.lineTo(cx + ww * 0.5 + 6, wy + wh + 4);
      ctx.closePath();
      ctx.fill();

      // Window glass pane (mix of warm lit rooms & cool dark panes)
      const lit = Math.random() < 0.34;
      const g = ctx.createLinearGradient(0, wy, 0, wy + wh);
      if (lit) {
        g.addColorStop(0, '#fff0b8');
        g.addColorStop(1, '#d89b44');
      } else {
        g.addColorStop(0, '#2a3b57');
        g.addColorStop(1, '#121c2e');
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(cx - ww * 0.5, wy + wh);
      ctx.lineTo(cx - ww * 0.5, wy + 22);
      ctx.arc(cx, wy + 22, ww * 0.5, Math.PI, 0, false);
      ctx.lineTo(cx + ww * 0.5, wy + wh);
      ctx.closePath();
      ctx.fill();

      // Cross mullions & stone sill
      ctx.fillStyle = 'rgba(245,242,235,0.72)';
      ctx.fillRect(cx - 1.5, wy + 2, 3, wh - 2);
      ctx.fillRect(cx - ww * 0.5, wy + 40, ww, 3);
      ctx.fillStyle = '#cfcbc2';
      ctx.fillRect(cx - ww * 0.5 - 8, wy + wh, ww + 16, 7);

      // Wrought-iron balcony railing across middle floors
      if (f === 1 || f === 2) {
        ctx.strokeStyle = '#1e2430';
        ctx.lineWidth = 3;
        ctx.strokeRect(cx - ww * 0.5 - 4, wy + wh - 18, ww + 8, 18);
        for (let rx = cx - ww * 0.5 + 4; rx < cx + ww * 0.5; rx += 9) {
          ctx.beginPath();
          ctx.moveTo(rx, wy + wh - 18);
          ctx.lineTo(rx, wy + wh);
          ctx.stroke();
        }
      }
    }
  }
  return setupTex(c, 1, 1, true);
}

/** Deep furrowed vertical tree bark texture (tinted by barkDark/barkMat/palmTrunk). */
function buildBarkTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#b4aba2';
  ctx.fillRect(0, 0, 256, 256);

  for (let x = 0; x < 256; x += 10) {
    const furrow = 75 + Math.floor(Math.random() * 65);
    ctx.fillStyle = `rgb(${furrow},${furrow - 4},${furrow - 10})`;
    ctx.fillRect(x, 0, 4 + Math.random() * 4, 256);
    ctx.fillStyle = 'rgba(255,250,240,0.22)';
    ctx.fillRect(x + 5, 0, 2, 256);
  }
  // Horizontal bark cracks & palm growth rings
  for (let i = 0; i < 45; i++) {
    ctx.fillStyle = 'rgba(40,32,26,0.22)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 18 + Math.random() * 28, 3);
  }
  return setupTex(c, 1, 2, true);
}

/** Airy alpha-cutout pinnate feather palm frond texture with central spine & ~34 leaflets. */
function buildPalmFrondTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 512);

  // Central woody sunlit rachis stem running bottom -> tip
  const stemGrad = ctx.createLinearGradient(128, 512, 128, 12);
  stemGrad.addColorStop(0, '#5a6e38');
  stemGrad.addColorStop(1, '#98ba5a');
  ctx.strokeStyle = stemGrad;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(128, 510);
  ctx.lineTo(128, 18);
  ctx.stroke();

  // Individual feathered pinnate leaflets tapering gracefully near base & apex
  const pairs = 20;
  for (let i = 0; i < pairs; i++) {
    const t = i / (pairs - 1);
    const y = 478 - t * 448;
    const taper = Math.sin(t * Math.PI * 0.92 + 0.14);
    const len = 34 + taper * 90;
    const wid = 8 + taper * 6;
    for (const side of [-1, 1]) {
      const shade = 135 + Math.round(t * 72) + (i % 2) * 14;
      const g = ctx.createLinearGradient(128, y, 128 + side * len, y - 22);
      g.addColorStop(0, `rgb(${Math.round(shade * 0.72)},${shade},${Math.round(shade * 0.56)})`);
      g.addColorStop(1, `rgb(${Math.round(shade * 0.88)},${Math.min(255, shade + 24)},${Math.round(shade * 0.62)})`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(128, y + 4);
      ctx.quadraticCurveTo(128 + side * len * 0.52, y - wid * 1.4, 128 + side * len, y - 22 - t * 10);
      ctx.quadraticCurveTo(128 + side * len * 0.45, y + wid * 0.6, 128, y - 3);
      ctx.closePath();
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 4;
  return tex;
}
