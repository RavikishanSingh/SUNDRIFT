import './style.css';
import { ACHIEVEMENTS, FLIGHT_CONTRACTS, getDailyChallenge } from './game/achievements';
import { SoundEngine } from './game/audio';
import { GameEngine } from './game/gameEngine';
import { InputController } from './game/input';
import {
  fetchGlobalTotalPlays,
  getInitialCachedPlays,
  incrementGlobalTotalPlays,
} from './game/playCounter';
import { recordCanvasClip } from './game/replayRecorder';
import {
  generateAndShareScoreCard,
  IncomingChallenge,
  parseIncomingChallenge,
} from './game/shareCard';
import { createDefaultSave, getCraftDef, getModeDef, getTrailDef, loadSave } from './game/storage';
import {
  AppPage,
  CRAFTS,
  HudSnapshot,
  LIVERIES,
  PlayerSave,
  ReplayCameraMode,
  TimeOfDayMode,
  ToastEvent,
  TouchLayoutMode,
  TRACK_MODES,
  TRAILS,
  UPGRADE_COSTS,
  WorldPopupEvent,
} from './game/types';

function byId<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing element #${id}`);
  return el as T;
}

const rootEl = byId<HTMLDivElement>('game-root');
const canvas = byId<HTMLCanvasElement>('game-canvas');

const pregameShell = byId<HTMLDivElement>('pregame-shell');
const navShardBank = byId<HTMLSpanElement>('nav-shard-bank');
const homeModeBadge = byId<HTMLSpanElement>('home-mode-badge');
const menuBestEl = byId<HTMLElement>('menu-best');
const globalPlaysHomeEl = byId<HTMLElement>('global-plays-home');
const globalPlaysSettingsEl = byId<HTMLElement>('global-plays-settings');
const globalPlaysOverEl = byId<HTMLElement>('global-plays-over');

const pageEls: Record<AppPage, HTMLElement> = {
  home: byId('page-home'),
  hangar: byId('page-hangar'),
  tracks: byId('page-tracks'),
  guide: byId('page-guide'),
  settings: byId('page-settings'),
};

const hangarTitle = byId<HTMLHeadingElement>('hangar-craft-title');
const hangarTagline = byId<HTMLParagraphElement>('hangar-craft-tagline');
const specRoleEl = byId<HTMLElement>('spec-role');
const specSpanEl = byId<HTMLElement>('spec-span');
const specDriveEl = byId<HTMLElement>('spec-drive');
const hangarLiveryNameEl = byId<HTMLSpanElement>('hangar-livery-name');
const hangarTrailNameEl = byId<HTMLSpanElement>('hangar-trail-name');
const hangarPlayBtn = byId<HTMLButtonElement>('btn-hangar-play');
const hangarCraftsList = byId<HTMLDivElement>('hangar-crafts-list');
const hangarLiveriesList = byId<HTMLDivElement>('hangar-liveries-list');
const hangarTrailsList = byId<HTMLDivElement>('hangar-trails-list');
const hangarUpgradesList = byId<HTMLDivElement>('hangar-upgrades-list');
const tracksGrid = byId<HTMLDivElement>('tracks-grid');
const challengesList = byId<HTMLDivElement>('challenges-list');
const careerStatsGrid = byId<HTMLDivElement>('career-stats-grid');
const dailyChallengeBox = byId<HTMLDivElement>('daily-challenge-box');
const contractsList = byId<HTMLDivElement>('contracts-list');
const contractsCountEl = byId<HTMLElement>('contracts-count');
const topRunsList = byId<HTMLDivElement>('top-runs-list');
const achievementsList = byId<HTMLDivElement>('achievements-list');
const achCountEl = byId<HTMLElement>('ach-count');
const challengeBannerEl = byId<HTMLDivElement>('challenge-banner');
const challengeBannerTitleEl = byId<HTMLElement>('challenge-banner-title');
const challengeBannerSubEl = byId<HTMLElement>('challenge-banner-sub');
const installPwaBtn = byId<HTMLButtonElement>('btn-install-pwa');

const setAudioChk = byId<HTMLInputElement>('set-audio');
const setMusicChk = byId<HTMLInputElement>('set-music');
const setVolumeRange = byId<HTMLInputElement>('set-volume');
const setGraphicsSel = byId<HTMLSelectElement>('set-graphics');
const setCurveChk = byId<HTMLInputElement>('set-curve');
const setFovChk = byId<HTMLInputElement>('set-fov');
const setTodSel = byId<HTMLSelectElement>('set-tod');
const setWeatherChk = byId<HTMLInputElement>('set-weather');
const setGhostChk = byId<HTMLInputElement>('set-ghost');
const setTcLayoutSel = byId<HTMLSelectElement>('set-tc-layout');
const setTcSizeRange = byId<HTMLInputElement>('set-tc-size');
const setTcGapRange = byId<HTMLInputElement>('set-tc-gap');
const setTcBottomRange = byId<HTMLInputElement>('set-tc-bottom');
const setTcEdgeRange = byId<HTMLInputElement>('set-tc-edge');
const setTcOpacityRange = byId<HTMLInputElement>('set-tc-opacity');
const valTcSizeEl = byId<HTMLElement>('val-tc-size');
const valTcGapEl = byId<HTMLElement>('val-tc-gap');
const valTcBottomEl = byId<HTMLElement>('val-tc-bottom');
const valTcEdgeEl = byId<HTMLElement>('val-tc-edge');
const valTcOpacityEl = byId<HTMLElement>('val-tc-opacity');
const tcPreviewBarEl = byId<HTMLDivElement>('tc-preview-bar');

function applyTouchSettings(s: PlayerSave['settings']): void {
  const pxSize = Math.round(56 * s.touchSize);
  for (const el of [rootEl, tcPreviewBarEl]) {
    el.style.setProperty('--tc-size', `${pxSize}px`);
    el.style.setProperty('--tc-gap', `${s.touchGap}px`);
    el.style.setProperty('--tc-bottom', `${s.touchBottom}px`);
    el.style.setProperty('--tc-edge', `${s.touchEdge}px`);
    el.style.setProperty('--tc-opacity', String(s.touchOpacity));
  }
  for (const el of [touchControlsEl, tcPreviewBarEl]) {
    el.classList.toggle('layout-swap', s.touchLayout === 'swap');
    el.classList.toggle('layout-compact', s.touchLayout === 'compact');
  }
  valTcSizeEl.textContent = `${Math.round(s.touchSize * 100)}%`;
  valTcGapEl.textContent = `${s.touchGap}px`;
  valTcBottomEl.textContent = `${s.touchBottom}px`;
  valTcEdgeEl.textContent = `${s.touchEdge}px`;
  valTcOpacityEl.textContent = `${Math.round(s.touchOpacity * 100)}%`;
}

const hudEl = byId<HTMLElement>('hud');
const boostWrapEl = byId<HTMLDivElement>('boost-bar-wrap');
const touchControlsEl = byId<HTMLDivElement>('touch-controls');
const boostBtn = byId<HTMLButtonElement>('btn-boost');
const boostFillEl = byId<HTMLDivElement>('boost-fill');
const boostLabelEl = byId<HTMLSpanElement>('boost-label');
const scoreEl = byId<HTMLDivElement>('hud-score');
const distEl = byId<HTMLSpanElement>('hud-distance');
const flowEl = byId<HTMLSpanElement>('hud-flow');
const speedNumEl = byId<HTMLSpanElement>('hud-speed-num');
const tutBannerEl = byId<HTMLDivElement>('tutorial-banner');
const tutHintEl = byId<HTMLElement>('tut-hint');
const tutSubEl = byId<HTMLElement>('tut-sub');
const tutStepsRow = byId<HTMLDivElement>('tut-steps-row');
const speedArcEl = document.getElementById('hud-speed-arc') as unknown as SVGCircleElement;
const biomeChipEl = byId<HTMLSpanElement>('hud-biome-chip');
const biomeNextEl = byId<HTMLSpanElement>('hud-biome-next');
const biomeFillEl = byId<HTMLDivElement>('hud-biome-fill');
const mobileTrackPillEl = byId<HTMLDivElement>('mobile-track-pill');
const weatherPillEl = byId<HTMLDivElement>('weather-pill');
const driftPillEl = byId<HTMLDivElement>('drift-pill');
const bossPillEl = byId<HTMLDivElement>('boss-pill');
const camViewBtn = byId<HTMLButtonElement>('btn-cam-view');
const cockpitHudEl = byId<HTMLDivElement>('cockpit-hud');
const countdownOverlayEl = byId<HTMLDivElement>('countdown-overlay');
const countdownTextEl = byId<HTMLSpanElement>('countdown-text');
const cockpitReticleEl = byId<HTMLDivElement>('cockpit-reticle');
const cockpitAlertEl = byId<HTMLDivElement>('cockpit-alert');
const cpSpeedEl = byId<HTMLElement>('cp-speed');
const cpBoostEl = byId<HTMLElement>('cp-boost');
const cpDistEl = byId<HTMLElement>('cp-dist');
const cpComboEl = byId<HTMLElement>('cp-combo');
const replayBarEl = byId<HTMLDivElement>('replay-bar');
const replayScoreLiveEl = byId<HTMLElement>('replay-score-live');
const replaySpeedLiveEl = byId<HTMLElement>('replay-speed-live');
const replayProgressFillEl = byId<HTMLSpanElement>('replay-progress-fill');
const replaySlowBtn = byId<HTMLButtonElement>('btn-replay-slow');
const replayClipBtn = byId<HTMLButtonElement>('btn-replay-clip');
const replayHighlightBtn = byId<HTMLButtonElement>('btn-replay-highlight');
const watchReplayBtn = byId<HTMLButtonElement>('btn-watch-replay');
const shardsEl = byId<HTMLSpanElement>('hud-shards');
const comboEl = byId<HTMLDivElement>('hud-combo');
const comboArcEl = document.getElementById('hud-combo-arc') as unknown as SVGCircleElement;
const comboTextEl = byId<HTMLSpanElement>('hud-combo-text');
const powerupsEl = byId<HTMLDivElement>('hud-powerups');

const popupsLayer = byId<HTMLDivElement>('world-popups-layer');
const toastLayer = byId<HTMLDivElement>('toast-layer');
const flashEl = byId<HTMLDivElement>('screen-flash');
const vignetteEl = byId<HTMLDivElement>('speed-vignette');

const pauseOverlay = byId<HTMLElement>('overlay-pause');
const gameoverOverlay = byId<HTMLElement>('overlay-gameover');
const newBestBanner = byId<HTMLDivElement>('new-best-banner');
const medalBanner = byId<HTMLDivElement>('medal-banner');
const overScoreEl = byId<HTMLSpanElement>('over-score');
const overBestEl = byId<HTMLSpanElement>('over-best');
const overDistEl = byId<HTMLSpanElement>('over-distance');
const overShardsEl = byId<HTMLSpanElement>('over-shards');
const overComboEl = byId<HTMLSpanElement>('over-combo');
const overNearMissEl = byId<HTMLSpanElement>('over-nearmiss');
const overSmashedEl = byId<HTMLSpanElement>('over-smashed');
const overCallsignInput = byId<HTMLInputElement>('over-callsign');
const shareCardBtn = byId<HTMLButtonElement>('btn-share-card');

const soundOnHud = byId<HTMLElement>('icon-sound-on');
const soundOffHud = byId<HTMLElement>('icon-sound-off');
const soundOnMenu = document.querySelector('#btn-menu-mute .icon-sound-on') as SVGElement;
const soundOffMenu = document.querySelector('#btn-menu-mute .icon-sound-off') as SVGElement;

const ARC_CIRCUMFERENCE = 2 * Math.PI * 15;
const SPEED_ARC_MAX = 84;
let lastComboValue = 1;
let lastCountdownText = '';
let lastPowerKey = '';
let lastPageRendered: AppPage | null = null;
let engineRef: GameEngine | null = null;
let lastOverSnap: HudSnapshot | null = null;
let deferredInstallPrompt: { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> } | null = null;
const incomingChallenge: IncomingChallenge | null = parseIncomingChallenge();

const initialSave = loadSave();
const audio = new SoundEngine(
  initialSave.settings.muted,
  initialSave.settings.musicEnabled,
  initialSave.settings.sfxVolume,
);

function updateMuteIcons(muted: boolean): void {
  soundOnHud.classList.toggle('hidden', muted);
  soundOffHud.classList.toggle('hidden', !muted);
  soundOnMenu.classList.toggle('hidden', muted);
  soundOffMenu.classList.toggle('hidden', !muted);
}

function renderToast(toast: ToastEvent): void {
  const isMobile = window.matchMedia('(hover: none) and (pointer: coarse), (max-width: 860px)').matches;
  const maxToasts = isMobile ? 1 : 2;
  const node = document.createElement('div');
  node.className = `toast ${toast.kind}`;
  const main = document.createElement('span');
  main.className = 'toast-text';
  main.textContent = toast.text;
  node.appendChild(main);

  if (toast.sub && !isMobile) {
    const sub = document.createElement('span');
    sub.className = 'toast-sub';
    sub.textContent = toast.sub;
    node.appendChild(sub);
  }

  toastLayer.appendChild(node);
  while (toastLayer.children.length > maxToasts) {
    toastLayer.removeChild(toastLayer.firstChild!);
  }
  window.setTimeout(() => node.remove(), isMobile ? 960 : 1180);
}

function renderWorldPopup(p: WorldPopupEvent): void {
  const isMobile = window.matchMedia('(hover: none) and (pointer: coarse), (max-width: 860px)').matches;
  const maxPopups = isMobile ? 2 : 3;
  const el = document.createElement('div');
  el.className = 'world-popup';
  el.style.left = `${p.xPct}%`;
  el.style.top = `${p.yPct}%`;
  el.style.color = p.color;
  el.textContent = p.text;
  popupsLayer.appendChild(el);
  while (popupsLayer.children.length > maxPopups) {
    popupsLayer.removeChild(popupsLayer.firstChild!);
  }
  window.setTimeout(() => el.remove(), 620);
}

function renderSaveUI(save: PlayerSave): void {
  navShardBank.textContent = save.shardBank.toLocaleString();
  const modeDef = getModeDef(save.selectedMode);
  homeModeBadge.textContent = modeDef.name;
  menuBestEl.textContent = save.bestScores[save.selectedMode].toLocaleString();

  const shownCraftId = engineRef ? engineRef.getPreviewCraft() : save.selectedCraft;
  const activeCraft = getCraftDef(shownCraftId);
  const shownUnlocked = save.unlockedCrafts.includes(activeCraft.id);
  hangarTitle.textContent = activeCraft.name;
  hangarTagline.textContent = activeCraft.tagline;
  specRoleEl.textContent = activeCraft.role;
  specSpanEl.textContent = activeCraft.wingspan;
  specDriveEl.textContent = activeCraft.powerplant;
  const activeLiv = LIVERIES.find((l) => l.id === save.selectedLivery) ?? LIVERIES[0];
  hangarLiveryNameEl.textContent = activeLiv.name;

  if (shownUnlocked) {
    hangarPlayBtn.classList.remove('unlock-btn');
    hangarPlayBtn.innerHTML = '<span>LAUNCH</span>';
  } else {
    hangarPlayBtn.classList.add('unlock-btn');
    hangarPlayBtn.innerHTML = `<span>UNLOCK · ◆ ${activeCraft.cost}</span>`;
  }

  hangarCraftsList.innerHTML = '';
  for (const c of CRAFTS) {
    const unlocked = save.unlockedCrafts.includes(c.id);
    const equipped = save.selectedCraft === c.id;
    const previewing = shownCraftId === c.id;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `craft-card${previewing ? ' selected' : ''}${!unlocked && previewing ? ' previewing' : ''}`;
    const tag = equipped
      ? '<span class="craft-tag equipped">ACTIVE</span>'
      : unlocked
        ? '<span class="craft-tag">OWNED</span>'
        : previewing
          ? `<span class="craft-tag preview">PREVIEW · ◆ ${c.cost}</span>`
          : `<span class="craft-tag locked">◆ ${c.cost}</span>`;
    card.innerHTML = `
      <div class="craft-top"><span>${c.name}</span>${tag}</div>
      <div class="craft-bars">
        <div>SPD<div class="mini-bar"><span style="width:${c.speedRating * 20}%"></span></div></div>
        <div>HND<div class="mini-bar"><span style="width:${c.handlingRating * 20}%"></span></div></div>
        <div>SHD<div class="mini-bar"><span style="width:${c.shieldRating * 20}%"></span></div></div>
      </div>
    `;
    card.addEventListener('click', () => {
      const ok = engine.selectOrBuyCraft(c.id);
      if (!ok) {
        renderToast({
          id: Date.now(),
          text: `PREVIEWING ${c.name}`,
          sub: save.shardBank >= c.cost ? `TAP UNLOCK FOR ◆ ${c.cost}` : `NEED ${c.cost - save.shardBank} MORE SHARDS`,
          kind: 'biome',
        });
      }
    });
    hangarCraftsList.appendChild(card);
  }

  hangarLiveriesList.innerHTML = '';
  for (const l of LIVERIES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `livery-swatch${save.selectedLivery === l.id ? ' selected' : ''}`;
    btn.title = l.name;
    btn.style.background = l.swatch;
    btn.addEventListener('click', () => engine.selectLivery(l.id));
    hangarLiveriesList.appendChild(btn);
  }

  const activeTrail = getTrailDef(save.selectedTrail);
  hangarTrailNameEl.textContent = activeTrail.name;
  hangarTrailsList.innerHTML = '';
  for (const t of TRAILS) {
    const unlocked = save.unlockedTrails.includes(t.id);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `trail-swatch${save.selectedTrail === t.id ? ' selected' : ''}${unlocked ? '' : ' locked'}`;
    btn.title = unlocked ? t.name : `${t.name} (◆ ${t.cost})`;
    btn.style.background = t.swatch;
    if (!unlocked) {
      btn.innerHTML = `<span>◆${t.cost}</span>`;
    }
    btn.addEventListener('click', () => {
      engine.selectOrUnlockTrail(t.id);
    });
    hangarTrailsList.appendChild(btn);
  }

  const upgradeMeta: { key: 'shield' | 'magnet' | 'boost'; label: string }[] = [
    { key: 'shield', label: 'Shield' },
    { key: 'magnet', label: 'Magnet' },
    { key: 'boost', label: 'Boost Charge' },
  ];
  hangarUpgradesList.innerHTML = '';
  for (const u of upgradeMeta) {
    const lvl = save.upgrades[u.key];
    const maxed = lvl >= UPGRADE_COSTS.length;
    const cost = maxed ? 0 : UPGRADE_COSTS[lvl];
    const row = document.createElement('div');
    row.className = 'upgrade-row';
    const pips = Array.from({ length: UPGRADE_COSTS.length }, (_, i) => `<span class="${i < lvl ? 'on' : ''}"></span>`).join('');
    row.innerHTML = `
      <div class="upgrade-info">
        <strong>${u.label}</strong>
        <div class="upgrade-pips">${pips}</div>
      </div>
      <button type="button" class="buy-btn" ${maxed || save.shardBank < cost ? 'disabled' : ''}>
        ${maxed ? 'MAX' : `◆ ${cost}`}
      </button>
    `;
    row.querySelector('button')!.addEventListener('click', () => engine.buyUpgrade(u.key));
    hangarUpgradesList.appendChild(row);
  }

  const CITY_SKYLINES: Record<string, string> = {
    newyork: `<path d="M0 72V48h10v-8h8v8h6V26h6V14h3v12h6v22h10V32h12v16h8V22h4l4-10 4 10h4v26h12V40h14v32H0z" fill="currentColor"/>`,
    london: `<path d="M0 72V46h16V20h3l3-10 3 10h3v26h12V34h10v12h14V26l8-18 8 18v20h10a16 16 0 1132 0h10v26H0z" fill="currentColor"/>`,
    india: `<path d="M0 72V50h12V24h4v26h8V42c0-10 8-16 16-18v-5h2v5c8 2 16 8 16 18v8h8V24h4v26h14V38h18v12h10V34h14v38H0z" fill="currentColor"/>`,
    tokyo: `<path d="M0 72V50h12V32h10v18h8l10-36h4l10 36h10V20h3V10h3v10h3v30h14V44h10l18-24 18 24h8v28H0z" fill="currentColor"/>`,
    dubai: `<path d="M0 72V52h18V40h8v12h12V12h3V4h2v8h3v40h10V32q12-4 14 20h12V24h5v24h10V24h5v28h18v20H0z" fill="currentColor"/>`,
    paris: `<path d="M0 72V52h14V38h10v14h10l8-34h3l8 34h12V36h6v-6h12v6h6v16h12L110 30l9 22h10v20H0z" fill="currentColor"/>`,
  };

  tracksGrid.innerHTML = '';
  for (const m of TRACK_MODES) {
    const selected = save.selectedMode === m.id;
    const speedBars = Math.max(1, Math.min(5, Math.round(((m.maxSpeed - 26) / 26) * 5)));
    const pips = Array.from({ length: 5 }, (_, i) => `<i class="${i < speedBars ? 'on' : ''}"></i>`).join('');
    const skyline = CITY_SKYLINES[m.theme] ?? CITY_SKYLINES.newyork;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `track-card${selected ? ' selected' : ''}`;
    card.innerHTML = `
      <div class="track-banner" style="background:${m.gradient}">
        <svg class="track-skyline" viewBox="0 0 132 72" preserveAspectRatio="none" aria-hidden="true">${skyline}</svg>
        <div class="track-banner-top">
          <span class="track-badge-pill">${m.badge}</span>
          ${selected ? '<span class="track-active-dot">ACTIVE</span>' : ''}
        </div>
        <div class="track-speed-pips" title="Top Speed">${pips}</div>
      </div>
      <div class="track-body">
        <h3>${m.name}</h3>
        <p>${m.tagline}</p>
        <div class="track-foot">
          <span class="track-best-label">BEST</span>
          <strong class="track-best-val">${save.bestScores[m.id].toLocaleString()}</strong>
        </div>
      </div>
    `;
    card.addEventListener('click', () => engine.selectTrackMode(m.id));
    tracksGrid.appendChild(card);
  }

  // Render active Run Challenges
  challengesList.innerHTML = save.challenges
    .map((ch) => {
      const pct = Math.min(100, Math.round((ch.progress / ch.target) * 100));
      return `
        <div class="challenge-card">
          <div class="ch-top">
            <span>${ch.label}</span>
            <span class="ch-reward">+◆${ch.reward}</span>
          </div>
          <div class="ch-meta-row">
            <div class="ch-bar"><span style="width:${pct}%"></span></div>
            <em>${Math.min(ch.progress, ch.target)}/${ch.target}</em>
          </div>
        </div>
      `;
    })
    .join('');

  setAudioChk.checked = !save.settings.muted;
  setMusicChk.checked = save.settings.musicEnabled;
  setVolumeRange.value = String(Math.round(save.settings.sfxVolume * 100));
  setGraphicsSel.value = save.settings.graphics;
  setCurveChk.checked = save.settings.curvedHorizon;
  setFovChk.checked = save.settings.dynamicFov;
  setTodSel.value = save.settings.timeOfDay;
  setWeatherChk.checked = save.settings.weatherEnabled;
  setGhostChk.checked = save.settings.showGhost;
  if (document.activeElement !== overCallsignInput) {
    overCallsignInput.value = save.callsign;
  }
  setTcLayoutSel.value = save.settings.touchLayout;
  setTcSizeRange.value = String(Math.round(save.settings.touchSize * 100));
  setTcGapRange.value = String(save.settings.touchGap);
  setTcBottomRange.value = String(save.settings.touchBottom);
  setTcEdgeRange.value = String(save.settings.touchEdge);
  setTcOpacityRange.value = String(Math.round(save.settings.touchOpacity * 100));
  applyTouchSettings(save.settings);

  careerStatsGrid.innerHTML = `
    <div class="stat-cell"><span class="stat-label">RUNS</span><span class="stat-val">${save.stats.totalRuns}</span></div>
    <div class="stat-cell"><span class="stat-label">DIST</span><span class="stat-val">${save.stats.totalDistance.toLocaleString()}m</span></div>
    <div class="stat-cell"><span class="stat-label">SHARDS</span><span class="stat-val">${save.stats.totalShards.toLocaleString()}</span></div>
    <div class="stat-cell"><span class="stat-label">COMBO</span><span class="stat-val">×${save.stats.maxCombo}</span></div>
    <div class="stat-cell"><span class="stat-label">SMASHED</span><span class="stat-val">${save.stats.totalSmashed}</span></div>
    <div class="stat-cell"><span class="stat-label">CLOSE</span><span class="stat-val">${save.stats.totalNearMisses}</span></div>
  `;

  if (save.topRuns.length === 0) {
    topRunsList.innerHTML = `<div class="top-run-row empty"><span class="r-meta">No runs yet</span></div>`;
  } else {
    topRunsList.innerHTML = save.topRuns
      .map(
        (r, i) => `
        <div class="top-run-row rank-${i + 1}">
          <span class="rank">#${i + 1}</span>
          <span class="r-score">${r.score.toLocaleString()}</span>
          <span class="r-meta">${r.distance.toLocaleString()}m · ${r.mode.toUpperCase()}</span>
        </div>
      `,
      )
      .join('');
  }

  // Daily Challenge (deterministic date seed)
  const daily = getDailyChallenge();
  const dailyDone = save.dailyClaimedDate === daily.dateKey;
  dailyChallengeBox.className = `daily-card${dailyDone ? ' cleared' : ''}`;
  dailyChallengeBox.innerHTML = `
    <div class="daily-info">
      <strong>${daily.cityName} · ${daily.targetDist}m</strong>
      <span>${dailyDone ? 'Cleared today' : 'Single run target'}</span>
    </div>
    <span class="ch-reward">${dailyDone ? 'DONE' : `+◆${daily.reward}`}</span>
  `;

  // Flight Contracts (zero-DB skill missions)
  contractsCountEl.textContent = `${save.completedContracts.length}/${FLIGHT_CONTRACTS.length}`;
  contractsList.innerHTML = FLIGHT_CONTRACTS.map((fc) => {
    const done = save.completedContracts.includes(fc.id);
    return `
      <div class="ach-chip${done ? ' unlocked' : ''}">
        <div class="ach-head">
          <strong>${fc.title}</strong>
          <span>${done ? '✓' : `+◆${fc.reward}`}</span>
        </div>
        <small>${fc.desc}</small>
      </div>
    `;
  }).join('');

  // Achievements grid
  achCountEl.textContent = `${save.unlockedAchievements.length}/${ACHIEVEMENTS.length}`;
  achievementsList.innerHTML = ACHIEVEMENTS.map((ach) => {
    const unlocked = save.unlockedAchievements.includes(ach.id);
    return `
      <div class="ach-chip${unlocked ? ' unlocked' : ''}">
        <div class="ach-head">
          <strong>${ach.title}</strong>
          <span>${unlocked ? '✓' : `+◆${ach.reward}`}</span>
        </div>
        <small>${ach.desc}</small>
      </div>
    `;
  }).join('');

  if (incomingChallenge) {
    const targetMode = getModeDef(incomingChallenge.track);
    challengeBannerEl.classList.remove('hidden');
    challengeBannerEl.classList.toggle('beaten', incomingChallenge.beaten);
    challengeBannerTitleEl.textContent = incomingChallenge.beaten
      ? `BEAT ${incomingChallenge.pilot}!`
      : `BEAT ${incomingChallenge.pilot} · ${incomingChallenge.score.toLocaleString()}`;
    challengeBannerSubEl.textContent = incomingChallenge.beaten
      ? '+150 shards claimed'
      : `${targetMode.shortLabel} · +150 shards`;
  } else {
    challengeBannerEl.classList.add('hidden');
  }
}

function renderActivePage(page: AppPage): void {
  if (page === lastPageRendered) return;
  lastPageRendered = page;
  (Object.keys(pageEls) as AppPage[]).forEach((p) => {
    pageEls[p].classList.toggle('hidden', p !== page);
  });
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.classList.toggle('active', (btn as HTMLElement).dataset.page === page);
  });
}

function renderHud(snap: HudSnapshot): void {
  updateMuteIcons(snap.muted);

  const inMenu = snap.mode === 'menu';
  const inPlaying = snap.mode === 'playing';
  const inPaused = snap.mode === 'paused';
  const inOver = snap.mode === 'gameover';
  const inReplay = snap.mode === 'replay';

  pregameShell.classList.toggle('hidden', !inMenu);
  pauseOverlay.classList.toggle('hidden', !inPaused);
  gameoverOverlay.classList.toggle('hidden', !inOver);
  hudEl.classList.toggle('hidden', !(inPlaying || inPaused));
  boostWrapEl.classList.toggle('hidden', !inPlaying);
  touchControlsEl.classList.toggle('hidden', !inPlaying);
  tutBannerEl.classList.toggle('hidden', !(inPlaying && snap.tutorialActive));
  cockpitHudEl.classList.toggle('hidden', !(inPlaying && snap.viewMode === 'cockpit'));
  const showCd = inPlaying && snap.countdownText !== '';
  countdownOverlayEl.classList.toggle('hidden', !showCd);
  if (showCd && snap.countdownText !== lastCountdownText) {
    lastCountdownText = snap.countdownText;
    countdownTextEl.textContent = snap.countdownText;
    countdownTextEl.classList.toggle('go', snap.countdownText === 'GO!');
    countdownTextEl.style.animation = 'none';
    void countdownTextEl.offsetWidth;
    countdownTextEl.style.animation = '';
  } else if (!showCd) {
    lastCountdownText = '';
  }
  replayBarEl.classList.toggle('hidden', !inReplay);
  camViewBtn.classList.toggle('cam-active', snap.viewMode === 'cockpit');

  if (inReplay) {
    replayScoreLiveEl.textContent = snap.score.toLocaleString();
    replaySpeedLiveEl.textContent = `${snap.speedKmh} KM/H`;
    replayProgressFillEl.style.width = `${Math.round(snap.replayProgress01 * 100)}%`;
    replaySlowBtn.classList.toggle('active', snap.replaySlowMo);
    replayHighlightBtn.classList.toggle('hidden', !snap.replayHasHighlight);
    document.querySelectorAll<HTMLButtonElement>('[data-rcam]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.rcam === snap.replayCamera);
    });
  }

  if (inPlaying && snap.tutorialActive) {
    tutHintEl.textContent = snap.tutorialHint;
    tutSubEl.textContent = snap.tutorialSub;
    const stepOrder = ['steer', 'jump', 'duck', 'boost'];
    const curIdx = stepOrder.indexOf(snap.tutorialStep);
    tutStepsRow.innerHTML = stepOrder
      .map((_, i) => `<span class="tut-dot${i < curIdx ? ' done' : i === curIdx ? ' active' : ''}"></span>`)
      .join('');
  }

  if (inMenu) {
    renderActivePage(snap.page);
  } else {
    lastPageRendered = null;
  }

  flashEl.style.background = snap.flashColor;
  flashEl.style.opacity = String(snap.flashAlpha.toFixed(3));
  vignetteEl.style.opacity = String((snap.speedIntensity * 0.92).toFixed(3));

  if (inPlaying || inPaused) {
    scoreEl.textContent = snap.score.toLocaleString();
    distEl.textContent = `${snap.distance.toLocaleString()} m`;
    flowEl.textContent = snap.flowLabel;
    flowEl.className = `flow-chip${snap.flowLabel === 'HYPER FLOW' ? ' hyper' : snap.flowLabel === 'FLOW STATE' ? ' hot' : ''}`;
    speedNumEl.textContent = String(snap.speedKmh);
    speedArcEl.style.strokeDashoffset = String(SPEED_ARC_MAX * (1 - Math.min(1, snap.speedRatio01 + (snap.overdriveActive ? 0.25 : 0))));
    speedArcEl.style.stroke = snap.overdriveActive ? '#ff4fa3' : snap.speedRatio01 > 0.65 ? '#ffc442' : '#38e8f5';

    biomeChipEl.textContent = snap.biomeName;
    biomeNextEl.textContent = snap.nextBiomeName;
    biomeFillEl.style.width = `${Math.round(snap.biomeProgress01 * 100)}%`;
    mobileTrackPillEl.textContent = snap.biomeName;

    if (snap.weatherEvent !== 'clear') {
      weatherPillEl.classList.remove('hidden');
      weatherPillEl.className = `weather-pill ${snap.weatherEvent}`;
      const label =
        snap.weatherEvent === 'crosswind'
          ? snap.weatherDir > 0
            ? 'CROSSWIND →'
            : '← CROSSWIND'
          : snap.weatherEvent === 'storm'
            ? 'STORM ⚡'
            : snap.weatherEvent === 'sandstorm'
              ? 'SANDSTORM 1.25×'
              : 'METEORS 1.2×';
      weatherPillEl.textContent = `${label} · ${Math.ceil(snap.weatherTimeLeft)}s`;
    } else {
      weatherPillEl.classList.add('hidden');
    }

    if (snap.driftActive) {
      driftPillEl.classList.remove('hidden');
      const arrow = snap.driftDir > 0 ? '→' : '←';
      driftPillEl.textContent = `${arrow} DRIFT ${Math.round(snap.driftCharge01 * 100)}%`;
    } else {
      driftPillEl.classList.add('hidden');
    }

    if (snap.bossActive) {
      bossPillEl.classList.remove('hidden');
      bossPillEl.textContent = `BOSS · WAVE ${snap.bossWave}/3`;
    } else {
      bossPillEl.classList.add('hidden');
    }

    if (inPlaying && snap.viewMode === 'cockpit') {
      cockpitReticleEl.style.transform = `translate(-50%, -50%) rotate(${-snap.playerBankDeg * 0.75}deg)`;
      cpSpeedEl.textContent = String(snap.speedKmh);
      cpBoostEl.textContent = `${Math.round(snap.boostEnergy01 * 100)}%`;
      cpDistEl.textContent = `${snap.distance}m`;
      cpComboEl.textContent = `×${snap.combo}`;
      if (snap.hazardAlert !== 'none') {
        cockpitAlertEl.classList.remove('hidden');
        cockpitAlertEl.className = `cockpit-alert ${snap.hazardAlert}`;
        cockpitAlertEl.textContent =
          snap.hazardAlert === 'jump'
            ? '▲ JUMP'
            : snap.hazardAlert === 'duck'
              ? '▼ DUCK'
              : snap.hazardAlert === 'smash'
                ? '⚡ SMASH'
                : '◀ DODGE ▶';
      } else {
        cockpitAlertEl.classList.add('hidden');
      }
    }

    shardsEl.textContent = String(snap.shards);

    if (snap.combo > 1) {
      comboEl.classList.remove('hidden');
      comboTextEl.textContent = `×${snap.combo}`;
      comboArcEl.style.strokeDashoffset = String(ARC_CIRCUMFERENCE * (1 - snap.comboTimer01));
      if (snap.combo !== lastComboValue) {
        comboEl.style.animation = 'none';
        void comboEl.offsetWidth;
        comboEl.style.animation = '';
        lastComboValue = snap.combo;
      }
    } else {
      comboEl.classList.add('hidden');
      lastComboValue = 1;
    }

    const chips: string[] = [];
    if (snap.sonicZoneActive) {
      chips.push(`<div class="power-chip sonic">SONIC ZONE 2×</div>`);
    }
    if (snap.energyChain >= 2) {
      chips.push(`<div class="power-chip chain">CHAIN ×${snap.energyChain}</div>`);
    }
    if (snap.perfectTier >= 1) {
      chips.push(`<div class="power-chip perfect">PERFECT ×${snap.perfectTier}</div>`);
    }
    if (snap.ejectReady && !snap.tutorialActive) {
      chips.push(`<div class="power-chip eject">EJECT READY</div>`);
    }
    if (snap.shieldActive) {
      const label = snap.shieldTimeLeft >= 90 ? 'AEGIS READY' : `SHIELD ${snap.shieldTimeLeft.toFixed(0)}s`;
      chips.push(`<div class="power-chip shield">${label}</div>`);
    }
    if (snap.magnetTimeLeft > 0) {
      chips.push(`<div class="power-chip magnet">MAGNET ${snap.magnetTimeLeft.toFixed(0)}s</div>`);
    }
    if (snap.overdriveActive) {
      chips.push(`<div class="power-chip overdrive">OVERDRIVE ${snap.overdriveTimeLeft.toFixed(1)}s</div>`);
    }
    const powerKey = chips.join('|');
    if (powerKey !== lastPowerKey) {
      powerupsEl.innerHTML = chips.join('');
      lastPowerKey = powerKey;
    }

    const fillPct = snap.overdriveActive
      ? Math.min(100, (snap.overdriveTimeLeft / 6.2) * 100)
      : Math.round(snap.boostEnergy01 * 100);
    boostFillEl.style.width = `${fillPct}%`;
    boostBtn.classList.toggle('ready', snap.boostReady);
    boostBtn.classList.toggle('active', snap.overdriveActive);
    const charges = Math.floor(snap.boostEnergy01 / 0.5);
    const isTouchUI = window.matchMedia('(hover: none) and (pointer: coarse), (max-width: 860px)').matches;
    boostLabelEl.textContent = snap.overdriveActive
      ? 'OVERDRIVE'
      : snap.boostReady
        ? isTouchUI
          ? `BOOST ×${charges}`
          : `SHIFT · BOOST ×${charges}`
        : `BOOST ${Math.round(snap.boostEnergy01 * 100)}%`;
  }

  if (inOver) {
    lastOverSnap = snap;
    watchReplayBtn.classList.toggle('hidden', !snap.replayAvailable);
    newBestBanner.classList.toggle('hidden', !snap.isNewBest);
    const hasMedal = snap.medal !== 'none';
    medalBanner.classList.toggle('hidden', !hasMedal);
    if (hasMedal) {
      medalBanner.className = `medal-banner ${snap.medal}`;
      medalBanner.textContent = `${snap.medal.toUpperCase()} MEDAL`;
    }
    overScoreEl.textContent = snap.score.toLocaleString();
    overBestEl.textContent = snap.bestScore.toLocaleString();
    overDistEl.textContent = `${snap.distance.toLocaleString()} m`;
    overShardsEl.textContent = `+${snap.shards}`;
    overComboEl.textContent = `×${snap.maxCombo}`;
    overNearMissEl.textContent = String(snap.nearMisses);
    overSmashedEl.textContent = String(snap.smashed);
  }
}

let globalPlaysCount: number | null = getInitialCachedPlays();
let lastDisplayedPlays = '';

function renderGlobalPlays(pulse = false): void {
  const base =
    globalPlaysCount !== null
      ? Math.max(globalPlaysCount, engine.save.stats.totalRuns)
      : engine.save.stats.totalRuns;
  const display = base.toLocaleString();
  globalPlaysHomeEl.textContent = display;
  globalPlaysSettingsEl.textContent = display;
  globalPlaysOverEl.textContent = display;

  if (pulse && display !== lastDisplayedPlays) {
    [globalPlaysHomeEl, globalPlaysSettingsEl, globalPlaysOverEl].forEach((el) => {
      el.classList.remove('count-bump');
      void el.offsetWidth;
      el.classList.add('count-bump');
    });
  }
  lastDisplayedPlays = display;
}

function syncGlobalPlays(): void {
  if (document.hidden) return;
  void fetchGlobalTotalPlays().then((count) => {
    if (count !== null && (globalPlaysCount === null || count >= globalPlaysCount)) {
      const changed = count !== globalPlaysCount;
      globalPlaysCount = count;
      renderGlobalPlays(changed);
    }
  });
}

const engine = new GameEngine(canvas, audio, initialSave, {
  onHudUpdate: renderHud,
  onToast: renderToast,
  onWorldPopup: renderWorldPopup,
  onSaveChanged: (save) => {
    renderSaveUI(save);
    renderGlobalPlays();
    syncGlobalPlays();
  },
  onRunStarted: () => {
    if (globalPlaysCount !== null) {
      globalPlaysCount++;
      renderGlobalPlays(true);
    }
    void incrementGlobalTotalPlays().then((latest) => {
      if (latest !== null) {
        globalPlaysCount = Math.max(globalPlaysCount ?? 0, latest);
        renderGlobalPlays(true);
      } else {
        window.setTimeout(syncGlobalPlays, 2000);
      }
    });
  },
});
engineRef = engine;
if (incomingChallenge) {
  engine.setIncomingChallenge(incomingChallenge);
}

renderSaveUI(engine.save);
renderGlobalPlays();
syncGlobalPlays();

const playsPollId = window.setInterval(syncGlobalPlays, 15000);
const onVisibilityRefresh = (): void => {
  if (!document.hidden) syncGlobalPlays();
};
document.addEventListener('visibilitychange', onVisibilityRefresh);

const input = new InputController(rootEl, {
  onLane: (dir) => engine.shiftLane(dir),
  onJump: () => engine.jump(),
  onDuck: () => engine.duck(),
  onBoost: () => engine.activateBoost(),
  onPause: () => engine.togglePause(),
  onMute: () => {
    audio.unlock();
    const muted = audio.toggleMute();
    engine.updateSettings({ muted });
  },
  onQuickRestart: () => engine.quickRestart(),
  onToggleCamera: () => engine.toggleCameraView(),
});

document.querySelectorAll('[data-page]').forEach((el) => {
  el.addEventListener('click', () => {
    audio.unlock();
    audio.playUiClick();
    const p = (el as HTMLElement).dataset.page as AppPage;
    engine.setPage(p);
  });
});

const camPills = document.querySelectorAll<HTMLButtonElement>('[data-cam]');
camPills.forEach((btn) => {
  btn.addEventListener('pointerdown', (e) => e.stopPropagation());
  btn.addEventListener('click', () => {
    audio.unlock();
    const preset = btn.dataset.cam as 'hero' | 'cockpit' | 'top' | 'rear';
    if (preset === 'cockpit') audio.playCockpitToggle(true);
    else audio.playUiClick();
    camPills.forEach((b) => b.classList.toggle('active', b === btn));
    engine.setHangarCameraPreset(preset);
  });
});

// Gracefully unlock the lush procedural soundtrack on the very first user gesture anywhere
window.addEventListener(
  'pointerdown',
  () => {
    audio.unlock();
  },
  { once: true },
);

byId('btn-play').addEventListener('click', () => engine.startRun());
byId('btn-hangar-play').addEventListener('click', () => {
  const previewId = engine.getPreviewCraft();
  if (!engine.save.unlockedCrafts.includes(previewId)) {
    const ok = engine.unlockPreviewCraft();
    if (!ok) {
      const def = getCraftDef(previewId);
      renderToast({
        id: Date.now(),
        text: `NEED ${def.cost - engine.save.shardBank} MORE SHARDS`,
        sub: `RACE TO UNLOCK ${def.name}`,
        kind: 'smash',
      });
    }
    return;
  }
  engine.startRun();
});
byId('btn-tracks-play').addEventListener('click', () => engine.startRun());
byId('btn-guide-play').addEventListener('click', () => engine.startRun());
byId('btn-replay-tutorial').addEventListener('click', () => engine.replayTutorial());
byId('btn-skip-tutorial').addEventListener('click', () => engine.skipTutorial());
byId('btn-pause').addEventListener('click', () => engine.togglePause());
byId('btn-resume').addEventListener('click', () => engine.togglePause());
byId('btn-pause-restart').addEventListener('click', () => engine.startRun());
byId('btn-pause-hangar').addEventListener('click', () => engine.enterMenu('hangar'));
byId('btn-pause-menu').addEventListener('click', () => engine.enterMenu('home'));
byId('btn-restart').addEventListener('click', () => engine.startRun());
byId('btn-over-hangar').addEventListener('click', () => engine.enterMenu('hangar'));
byId('btn-over-menu').addEventListener('click', () => engine.enterMenu('home'));
camViewBtn.addEventListener('click', () => engine.toggleCameraView());
watchReplayBtn.addEventListener('click', () => engine.startReplay());
byId('btn-replay-exit').addEventListener('click', () => engine.exitReplay());
replaySlowBtn.addEventListener('click', () => engine.toggleReplaySlowMo());
replayClipBtn.addEventListener('click', () => {
  if (replayClipBtn.disabled) return;
  replayClipBtn.disabled = true;
  replayClipBtn.textContent = 'REC 5s…';
  replayClipBtn.classList.add('active');
  void recordCanvasClip(engine.getCanvas(), 5500).then((res) => {
    replayClipBtn.disabled = false;
    replayClipBtn.textContent = 'SAVE CLIP';
    replayClipBtn.classList.remove('active');
    if (res === 'saved') {
      renderToast({ id: Date.now(), text: 'CLIP SAVED!', sub: 'WEBM DOWNLOADED', kind: 'medal' });
    } else if (res === 'unsupported') {
      renderToast({ id: Date.now(), text: 'NOT SUPPORTED', sub: 'TRY CHROME / EDGE', kind: 'smash' });
    } else {
      renderToast({ id: Date.now(), text: 'CLIP FAILED', sub: 'RETRY IN REPLAY', kind: 'smash' });
    }
  });
});
replayHighlightBtn.addEventListener('click', () => engine.jumpToReplayHighlight());
document.querySelectorAll<HTMLButtonElement>('[data-rcam]').forEach((btn) => {
  btn.addEventListener('click', () => {
    engine.setReplayCamera(btn.dataset.rcam as ReplayCameraMode);
  });
});
boostBtn.addEventListener('click', () => engine.activateBoost());

const bindTouchBtn = (id: string, action: () => void): void => {
  const el = byId(id);
  el.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    el.classList.add('pressed');
    action();
    window.setTimeout(() => el.classList.remove('pressed'), 120);
  });
};
bindTouchBtn('tc-left', () => engine.shiftLane(-1));
bindTouchBtn('tc-right', () => engine.shiftLane(1));
bindTouchBtn('tc-duck', () => engine.duck());
bindTouchBtn('tc-jump', () => engine.jump());

const handleMuteClick = (): void => {
  audio.unlock();
  const muted = audio.toggleMute();
  engine.updateSettings({ muted });
};
byId('btn-mute').addEventListener('click', handleMuteClick);
byId('btn-menu-mute').addEventListener('click', handleMuteClick);

setAudioChk.addEventListener('change', () => {
  audio.unlock();
  engine.updateSettings({ muted: !setAudioChk.checked });
});
setMusicChk.addEventListener('change', () => {
  engine.updateSettings({ musicEnabled: setMusicChk.checked });
});
setVolumeRange.addEventListener('input', () => {
  engine.updateSettings({ sfxVolume: Number(setVolumeRange.value) / 100 });
});
setGraphicsSel.addEventListener('change', () => {
  engine.updateSettings({ graphics: setGraphicsSel.value as 'ultra' | 'high' | 'balanced' });
});
setCurveChk.addEventListener('change', () => {
  engine.updateSettings({ curvedHorizon: setCurveChk.checked });
});
setFovChk.addEventListener('change', () => {
  engine.updateSettings({ dynamicFov: setFovChk.checked });
});
setTodSel.addEventListener('change', () => {
  engine.updateSettings({ timeOfDay: setTodSel.value as TimeOfDayMode });
});
setWeatherChk.addEventListener('change', () => {
  engine.updateSettings({ weatherEnabled: setWeatherChk.checked });
});
setGhostChk.addEventListener('change', () => {
  engine.updateSettings({ showGhost: setGhostChk.checked });
});
overCallsignInput.addEventListener('change', () => {
  engine.setCallsign(overCallsignInput.value);
});
shareCardBtn.addEventListener('click', () => {
  if (!lastOverSnap) return;
  engine.setCallsign(overCallsignInput.value);
  shareCardBtn.disabled = true;
  shareCardBtn.textContent = 'GENERATING...';
  const modeDef = getModeDef(engine.save.selectedMode);
  const craftDef = getCraftDef(engine.save.selectedCraft);
  void generateAndShareScoreCard({
    pilot: engine.save.callsign,
    score: lastOverSnap.score,
    distance: lastOverSnap.distance,
    maxCombo: lastOverSnap.maxCombo,
    craftName: craftDef.name,
    medal: lastOverSnap.medal,
    mode: modeDef,
  })
    .then((outcome) => {
      renderToast({
        id: Date.now(),
        text: outcome === 'shared' ? 'SCORE CARD SHARED!' : 'CARD DOWNLOADED!',
        sub: 'Challenge link copied to clipboard',
        kind: 'medal',
      });
    })
    .finally(() => {
      shareCardBtn.disabled = false;
      shareCardBtn.textContent = 'SHARE CARD';
    });
});
setTcLayoutSel.addEventListener('change', () => {
  engine.updateSettings({ touchLayout: setTcLayoutSel.value as TouchLayoutMode });
});
setTcSizeRange.addEventListener('input', () => {
  engine.updateSettings({ touchSize: Number(setTcSizeRange.value) / 100 });
});
setTcGapRange.addEventListener('input', () => {
  engine.updateSettings({ touchGap: Number(setTcGapRange.value) });
});
setTcBottomRange.addEventListener('input', () => {
  engine.updateSettings({ touchBottom: Number(setTcBottomRange.value) });
});
setTcEdgeRange.addEventListener('input', () => {
  engine.updateSettings({ touchEdge: Number(setTcEdgeRange.value) });
});
setTcOpacityRange.addEventListener('input', () => {
  engine.updateSettings({ touchOpacity: Number(setTcOpacityRange.value) / 100 });
});
byId('btn-reset-touch').addEventListener('click', () => {
  engine.updateSettings({
    touchSize: 1.0,
    touchGap: 10,
    touchBottom: 16,
    touchEdge: 16,
    touchOpacity: 0.85,
    touchLayout: 'split',
  });
  renderToast({ id: Date.now(), text: 'TOUCH LAYOUT RESET', kind: 'biome' });
});
byId('btn-reset-save').addEventListener('click', () => {
  if (window.confirm('Reset all saved scores, shards, crafts, records, and upgrades?')) {
    engine.resetProgress(createDefaultSave());
    renderToast({ id: Date.now(), text: 'SAVE RESET', kind: 'biome' });
  }
});

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e as unknown as { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
  installPwaBtn.classList.remove('hidden');
});
window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  installPwaBtn.classList.add('hidden');
  renderToast({ id: Date.now(), text: 'APP INSTALLED!', kind: 'powerup' });
});
installPwaBtn.addEventListener('click', () => {
  if (!deferredInstallPrompt) return;
  void deferredInstallPrompt.prompt().then(() => deferredInstallPrompt!.userChoice).finally(() => {
    deferredInstallPrompt = null;
    installPwaBtn.classList.add('hidden');
  });
});

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('./sw.js').catch(() => {
      // ignore service worker registration errors
    });
  });
}

window.addEventListener('beforeunload', () => {
  window.clearInterval(playsPollId);
  document.removeEventListener('visibilitychange', onVisibilityRefresh);
  input.dispose();
  engine.dispose();
  audio.dispose();
});
