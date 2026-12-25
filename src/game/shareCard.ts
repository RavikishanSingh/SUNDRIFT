import { MedalTier, TrackModeDef, TrackModeId } from './types';

export interface IncomingChallenge {
  score: number;
  track: TrackModeId;
  pilot: string;
  beaten: boolean;
}

const VALID_TRACKS: readonly TrackModeId[] = ['newyork', 'london', 'india', 'classic', 'sunset', 'zen'];

export function parseIncomingChallenge(): IncomingChallenge | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const rawScore = Number(params.get('beat'));
    if (!Number.isFinite(rawScore) || rawScore <= 0) return null;
    const rawTrack = params.get('track') as TrackModeId;
    const track: TrackModeId = VALID_TRACKS.includes(rawTrack) ? rawTrack : 'classic';
    const pilot = (params.get('pilot') || 'FRIEND').toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 12) || 'FRIEND';
    return {
      score: Math.round(rawScore),
      track,
      pilot,
      beaten: false,
    };
  } catch {
    return null;
  }
}

export function buildChallengeUrl(score: number, track: TrackModeId, pilot: string): string {
  const safePilot = pilot.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 12) || 'PILOT';
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}?beat=${Math.round(score)}&track=${track}&pilot=${encodeURIComponent(safePilot)}`;
}

export interface ScoreCardData {
  pilot: string;
  score: number;
  distance: number;
  maxCombo: number;
  craftName: string;
  medal: MedalTier;
  mode: TrackModeDef;
}

/** Generates a crisp 1200x630 shareable PNG bragging card with zero backend/database. */
export async function generateAndShareScoreCard(data: ScoreCardData): Promise<'shared' | 'downloaded'> {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext('2d')!;

  // Rich city-themed background gradient
  const grad = ctx.createLinearGradient(0, 0, 1200, 630);
  if (data.mode.theme === 'tokyo') {
    grad.addColorStop(0, '#141740');
    grad.addColorStop(0.55, '#5a3b7d');
    grad.addColorStop(1, '#ff77aa');
  } else if (data.mode.theme === 'dubai') {
    grad.addColorStop(0, '#2e255e');
    grad.addColorStop(0.55, '#c96f40');
    grad.addColorStop(1, '#ffd46e');
  } else if (data.mode.theme === 'india') {
    grad.addColorStop(0, '#2a3370');
    grad.addColorStop(0.55, '#c75e56');
    grad.addColorStop(1, '#ffc96e');
  } else if (data.mode.theme === 'london') {
    grad.addColorStop(0, '#16284f');
    grad.addColorStop(0.58, '#4a6e9b');
    grad.addColorStop(1, '#e0b0a2');
  } else if (data.mode.theme === 'paris') {
    grad.addColorStop(0, '#254375');
    grad.addColorStop(0.58, '#7a98be');
    grad.addColorStop(1, '#ffdcb8');
  } else {
    grad.addColorStop(0, '#0f1f45');
    grad.addColorStop(0.55, '#2b5088');
    grad.addColorStop(1, '#f7a265');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1200, 630);

  // Subtle decorative glowing sun arc & skyline silhouette strip
  ctx.fillStyle = 'rgba(255, 245, 214, 0.2)';
  ctx.beginPath();
  ctx.arc(960, 210, 140, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(10, 16, 32, 0.42)';
  for (let x = 0; x < 1200; x += 68) {
    const bh = 70 + ((x * 37) % 130);
    ctx.fillRect(x, 630 - bh, 58, bh);
  }

  // Dark glass card inset
  ctx.fillStyle = 'rgba(10, 17, 32, 0.72)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.26)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(64, 58, 1072, 514, 34);
  ctx.fill();
  ctx.stroke();

  // Brand kicker & city pill
  ctx.fillStyle = '#ffbe3b';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('SUNDRIFT · SOLAR SKYWAY CHALLENGE', 114, 126);

  ctx.fillStyle = '#38e8f5';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(data.mode.name, 1086, 126);

  // Pilot callsign + main score
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`CAN YOU BEAT ${data.pilot.toUpperCase()}?`, 114, 210);

  ctx.fillStyle = '#fffdf7';
  ctx.font = '900 132px sans-serif';
  ctx.fillText(data.score.toLocaleString(), 110, 342);

  if (data.medal !== 'none') {
    ctx.fillStyle =
      data.medal === 'solar' ? '#ff5eb5' : data.medal === 'gold' ? '#fbbf24' : data.medal === 'silver' ? '#cbd5e1' : '#d97706';
    ctx.beginPath();
    ctx.roundRect(114, 372, 210, 46, 23);
    ctx.fill();
    ctx.fillStyle = data.medal === 'gold' || data.medal === 'silver' ? '#0f172a' : '#fff';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${data.medal.toUpperCase()} MEDAL`, 219, 403);
    ctx.textAlign = 'left';
  }

  // Stats strip
  const stats = [
    ['DISTANCE', `${data.distance.toLocaleString()} m`],
    ['MAX COMBO', `×${data.maxCombo}`],
    ['AIRCRAFT', data.craftName],
  ];
  stats.forEach(([label, value], i) => {
    const sx = 114 + i * 320;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(label, sx, 476);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText(value, sx, 514);
  });

  // URL footer
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255, 248, 225, 0.8)';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('sundrift-game.netlify.app', 1086, 514);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  const shareUrl = buildChallengeUrl(data.score, data.mode.id, data.pilot);
  const shareText = `I hit ${data.score.toLocaleString()} in ${data.mode.name} on SUNDRIFT! Can you beat my run?`;

  try {
    await navigator.clipboard?.writeText(shareUrl);
  } catch {
    // ignore clipboard restrictions
  }

  if (blob && navigator.share) {
    const file = new File([blob], `sundrift-${data.mode.id}-${data.score}.png`, { type: 'image/png' });
    if (!navigator.canShare || navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          title: 'SUNDRIFT Challenge',
          text: `${shareText} ${shareUrl}`,
          files: [file],
        });
        return 'shared';
      } catch {
        // fall through to download
      }
    }
  }

  if (blob) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `sundrift-${data.mode.id}-${data.score}.png`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  return 'downloaded';
}
