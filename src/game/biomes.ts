import * as THREE from 'three';
import { BiomeId } from './types';

export interface BiomePalette {
  id: BiomeId;
  name: string;
  skyTop: THREE.Color;
  skyMid: THREE.Color;
  skyHorizon: THREE.Color;
  sunColor: THREE.Color;
  sunElevation: number;
  sunAzimuth: number;
  sunIntensity: number;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  rimColor: THREE.Color;
  fogColor: THREE.Color;
  fogDensity: number;
  waterShallow: THREE.Color;
  waterDeep: THREE.Color;
  waterHighlight: THREE.Color;
  trackBase: THREE.Color;
  trackCurbA: THREE.Color;
  trackCurbB: THREE.Color;
  rockPrimary: THREE.Color;
  rockSecondary: THREE.Color;
  foliagePrimary: THREE.Color;
  foliageSecondary: THREE.Color;
  accent: THREE.Color;
  cloudColor: THREE.Color;
  cloudShadow: THREE.Color;
}

export const BIOMES: readonly BiomePalette[] = [
  {
    id: 'canyon',
    name: 'CANYON NOON',
    skyTop: new THREE.Color('#2078de'),
    skyMid: new THREE.Color('#6dbef7'),
    skyHorizon: new THREE.Color('#ffd6a5'),
    sunColor: new THREE.Color('#fff2cf'),
    sunElevation: 0.34,
    sunAzimuth: 0.36,
    sunIntensity: 2.35,
    hemiSky: new THREE.Color('#8ec8ff'),
    hemiGround: new THREE.Color('#d98c58'),
    rimColor: new THREE.Color('#70d8f0'),
    fogColor: new THREE.Color('#f7d0a6'),
    fogDensity: 0.0038,
    waterShallow: new THREE.Color('#14b8c8'),
    waterDeep: new THREE.Color('#0a6994'),
    waterHighlight: new THREE.Color('#fff4d4'),
    trackBase: new THREE.Color('#e6c9a8'),
    trackCurbA: new THREE.Color('#149ca6'),
    trackCurbB: new THREE.Color('#fff7eb'),
    rockPrimary: new THREE.Color('#dc774b'),
    rockSecondary: new THREE.Color('#b54d34'),
    foliagePrimary: new THREE.Color('#47a86b'),
    foliageSecondary: new THREE.Color('#2d7c54'),
    accent: new THREE.Color('#ff7b36'),
    cloudColor: new THREE.Color('#fffaf2'),
    cloudShadow: new THREE.Color('#e9c2a8'),
  },
  {
    id: 'coast',
    name: 'CORAL COAST',
    skyTop: new THREE.Color('#1a85d6'),
    skyMid: new THREE.Color('#76d7ef'),
    skyHorizon: new THREE.Color('#ffe8d6'),
    sunColor: new THREE.Color('#fff6e0'),
    sunElevation: 0.42,
    sunAzimuth: -0.34,
    sunIntensity: 2.45,
    hemiSky: new THREE.Color('#a4e6ff'),
    hemiGround: new THREE.Color('#e6c7ab'),
    rimColor: new THREE.Color('#ff9d80'),
    fogColor: new THREE.Color('#d4eef5'),
    fogDensity: 0.0035,
    waterShallow: new THREE.Color('#1cd1c4'),
    waterDeep: new THREE.Color('#0b7ab5'),
    waterHighlight: new THREE.Color('#ffffff'),
    trackBase: new THREE.Color('#ede5d8'),
    trackCurbA: new THREE.Color('#ff6e59'),
    trackCurbB: new THREE.Color('#178ab8'),
    rockPrimary: new THREE.Color('#e7dbcb'),
    rockSecondary: new THREE.Color('#c8baa8'),
    foliagePrimary: new THREE.Color('#34a67f'),
    foliageSecondary: new THREE.Color('#1d7d69'),
    accent: new THREE.Color('#ff5e5b'),
    cloudColor: new THREE.Color('#ffffff'),
    cloudShadow: new THREE.Color('#c2def0'),
  },
  {
    id: 'sunset',
    name: 'AMBER SUNSET',
    skyTop: new THREE.Color('#464da6'),
    skyMid: new THREE.Color('#d96e7a'),
    skyHorizon: new THREE.Color('#ffc26b'),
    sunColor: new THREE.Color('#ffc47a'),
    sunElevation: 0.21,
    sunAzimuth: 0.14,
    sunIntensity: 2.55,
    hemiSky: new THREE.Color('#ffa38c'),
    hemiGround: new THREE.Color('#804c68'),
    rimColor: new THREE.Color('#8bb2ff'),
    fogColor: new THREE.Color('#f09d75'),
    fogDensity: 0.0042,
    waterShallow: new THREE.Color('#d66a6b'),
    waterDeep: new THREE.Color('#373770'),
    waterHighlight: new THREE.Color('#ffd380'),
    trackBase: new THREE.Color('#d9baa9'),
    trackCurbA: new THREE.Color('#ff8e3c'),
    trackCurbB: new THREE.Color('#4e468a'),
    rockPrimary: new THREE.Color('#ab494c'),
    rockSecondary: new THREE.Color('#702e45'),
    foliagePrimary: new THREE.Color('#5a8f64'),
    foliageSecondary: new THREE.Color('#355c4e'),
    accent: new THREE.Color('#ffbe3d'),
    cloudColor: new THREE.Color('#ffdfc2'),
    cloudShadow: new THREE.Color('#b56576'),
  },
  {
    id: 'dusk',
    name: 'STARLIGHT DUSK',
    skyTop: new THREE.Color('#161c42'),
    skyMid: new THREE.Color('#353f7d'),
    skyHorizon: new THREE.Color('#c77b8a'),
    sunColor: new THREE.Color('#ffd2c2'),
    sunElevation: 0.13,
    sunAzimuth: -0.22,
    sunIntensity: 1.95,
    hemiSky: new THREE.Color('#6f87d9'),
    hemiGround: new THREE.Color('#3b2d52'),
    rimColor: new THREE.Color('#3be8df'),
    fogColor: new THREE.Color('#584e7d'),
    fogDensity: 0.004,
    waterShallow: new THREE.Color('#27789e'),
    waterDeep: new THREE.Color('#121c45'),
    waterHighlight: new THREE.Color('#9ff7ff'),
    trackBase: new THREE.Color('#757c9c'),
    trackCurbA: new THREE.Color('#26e6d9'),
    trackCurbB: new THREE.Color('#ffd9e8'),
    rockPrimary: new THREE.Color('#52486e'),
    rockSecondary: new THREE.Color('#332c4c'),
    foliagePrimary: new THREE.Color('#287d7d'),
    foliageSecondary: new THREE.Color('#174f5c'),
    accent: new THREE.Color('#32f2e0'),
    cloudColor: new THREE.Color('#b8a3c4'),
    cloudShadow: new THREE.Color('#474270'),
  },
];

export const CITY_BIOMES: Record<'newyork' | 'london' | 'india' | 'tokyo' | 'dubai' | 'paris', BiomePalette> = {
  newyork: {
    id: 'dusk',
    name: 'NEW YORK · MANHATTAN',
    skyTop: new THREE.Color('#0f1f45'),
    skyMid: new THREE.Color('#2c528c'),
    skyHorizon: new THREE.Color('#f7a466'),
    sunColor: new THREE.Color('#ffd391'),
    sunElevation: 0.2,
    sunAzimuth: 0.24,
    sunIntensity: 2.3,
    hemiSky: new THREE.Color('#80b4f2'),
    hemiGround: new THREE.Color('#3b4664'),
    rimColor: new THREE.Color('#5ce1e6'),
    fogColor: new THREE.Color('#5e7294'),
    fogDensity: 0.0034,
    waterShallow: new THREE.Color('#1d688a'),
    waterDeep: new THREE.Color('#0d274d'),
    waterHighlight: new THREE.Color('#ffda99'),
    trackBase: new THREE.Color('#a4adc0'),
    trackCurbA: new THREE.Color('#fbbf24'),
    trackCurbB: new THREE.Color('#1e293b'),
    rockPrimary: new THREE.Color('#4d5e7a'),
    rockSecondary: new THREE.Color('#2f3d54'),
    foliagePrimary: new THREE.Color('#3b8a64'),
    foliageSecondary: new THREE.Color('#225c47'),
    accent: new THREE.Color('#fbbf24'),
    cloudColor: new THREE.Color('#e8d9cf'),
    cloudShadow: new THREE.Color('#5d6b8e'),
  },
  london: {
    id: 'sunset',
    name: 'LONDON · THAMES',
    skyTop: new THREE.Color('#1b2e59'),
    skyMid: new THREE.Color('#5577a3'),
    skyHorizon: new THREE.Color('#e3bab0'),
    sunColor: new THREE.Color('#ffe0bf'),
    sunElevation: 0.24,
    sunAzimuth: -0.26,
    sunIntensity: 2.25,
    hemiSky: new THREE.Color('#a8c7e8'),
    hemiGround: new THREE.Color('#5e5768'),
    rimColor: new THREE.Color('#f7a88f'),
    fogColor: new THREE.Color('#95a6bd'),
    fogDensity: 0.0039,
    waterShallow: new THREE.Color('#2a6c82'),
    waterDeep: new THREE.Color('#15344f'),
    waterHighlight: new THREE.Color('#ffe8d6'),
    trackBase: new THREE.Color('#b5bac4'),
    trackCurbA: new THREE.Color('#c84444'),
    trackCurbB: new THREE.Color('#f8f5ef'),
    rockPrimary: new THREE.Color('#7a6c68'),
    rockSecondary: new THREE.Color('#4e4852'),
    foliagePrimary: new THREE.Color('#3d855d'),
    foliageSecondary: new THREE.Color('#245940'),
    accent: new THREE.Color('#e05252'),
    cloudColor: new THREE.Color('#f2eceb'),
    cloudShadow: new THREE.Color('#788ca8'),
  },
  india: {
    id: 'sunset',
    name: 'INDIA · HERITAGE',
    skyTop: new THREE.Color('#2f3982'),
    skyMid: new THREE.Color('#d9716b'),
    skyHorizon: new THREE.Color('#ffd480'),
    sunColor: new THREE.Color('#ffd285'),
    sunElevation: 0.22,
    sunAzimuth: 0.16,
    sunIntensity: 2.5,
    hemiSky: new THREE.Color('#ffb596'),
    hemiGround: new THREE.Color('#94524c'),
    rimColor: new THREE.Color('#ffd580'),
    fogColor: new THREE.Color('#eab086'),
    fogDensity: 0.0034,
    waterShallow: new THREE.Color('#d98470'),
    waterDeep: new THREE.Color('#383e75'),
    waterHighlight: new THREE.Color('#ffebb0'),
    trackBase: new THREE.Color('#e6c9ab'),
    trackCurbA: new THREE.Color('#ff8c24'),
    trackCurbB: new THREE.Color('#fff7eb'),
    rockPrimary: new THREE.Color('#cc7254'),
    rockSecondary: new THREE.Color('#9c4738'),
    foliagePrimary: new THREE.Color('#3d9c61'),
    foliageSecondary: new THREE.Color('#236647'),
    accent: new THREE.Color('#ff981a'),
    cloudColor: new THREE.Color('#ffe8cf'),
    cloudShadow: new THREE.Color('#b86e70'),
  },
  tokyo: {
    id: 'dusk',
    name: 'TOKYO · SHIBUYA',
    skyTop: new THREE.Color('#141740'),
    skyMid: new THREE.Color('#5a3b7d'),
    skyHorizon: new THREE.Color('#ff8fb0'),
    sunColor: new THREE.Color('#ffd9e8'),
    sunElevation: 0.16,
    sunAzimuth: -0.18,
    sunIntensity: 2.15,
    hemiSky: new THREE.Color('#9e8ce6'),
    hemiGround: new THREE.Color('#3b2c52'),
    rimColor: new THREE.Color('#3cf2ff'),
    fogColor: new THREE.Color('#574473'),
    fogDensity: 0.0033,
    waterShallow: new THREE.Color('#2d7fa8'),
    waterDeep: new THREE.Color('#141b4d'),
    waterHighlight: new THREE.Color('#ffb5d8'),
    trackBase: new THREE.Color('#969cb8'),
    trackCurbA: new THREE.Color('#ff4d94'),
    trackCurbB: new THREE.Color('#38e8f5'),
    rockPrimary: new THREE.Color('#474263'),
    rockSecondary: new THREE.Color('#2c2842'),
    foliagePrimary: new THREE.Color('#ff9cc2'),
    foliageSecondary: new THREE.Color('#2d7858'),
    accent: new THREE.Color('#ff4d94'),
    cloudColor: new THREE.Color('#f7d5e8'),
    cloudShadow: new THREE.Color('#4f3f70'),
  },
  dubai: {
    id: 'sunset',
    name: 'DUBAI · MARINA',
    skyTop: new THREE.Color('#342a6b'),
    skyMid: new THREE.Color('#d97a4f'),
    skyHorizon: new THREE.Color('#ffda80'),
    sunColor: new THREE.Color('#ffe08a'),
    sunElevation: 0.21,
    sunAzimuth: 0.14,
    sunIntensity: 2.55,
    hemiSky: new THREE.Color('#ffbe8a'),
    hemiGround: new THREE.Color('#8c5938'),
    rimColor: new THREE.Color('#5ce1e6'),
    fogColor: new THREE.Color('#e8b282'),
    fogDensity: 0.0031,
    waterShallow: new THREE.Color('#2299b5'),
    waterDeep: new THREE.Color('#1f446b'),
    waterHighlight: new THREE.Color('#fff0b3'),
    trackBase: new THREE.Color('#e3d3bc'),
    trackCurbA: new THREE.Color('#f5b942'),
    trackCurbB: new THREE.Color('#0f2d45'),
    rockPrimary: new THREE.Color('#c79c6d'),
    rockSecondary: new THREE.Color('#996f48'),
    foliagePrimary: new THREE.Color('#398f5c'),
    foliageSecondary: new THREE.Color('#1e6141'),
    accent: new THREE.Color('#f5b942'),
    cloudColor: new THREE.Color('#fff0d1'),
    cloudShadow: new THREE.Color('#b07258'),
  },
  paris: {
    id: 'coast',
    name: 'PARIS · SEINE',
    skyTop: new THREE.Color('#294b82'),
    skyMid: new THREE.Color('#7b9dc7'),
    skyHorizon: new THREE.Color('#ffe0c2'),
    sunColor: new THREE.Color('#fff0cf'),
    sunElevation: 0.28,
    sunAzimuth: -0.22,
    sunIntensity: 2.35,
    hemiSky: new THREE.Color('#b8d4f2'),
    hemiGround: new THREE.Color('#9e8976'),
    rimColor: new THREE.Color('#ffd1a6'),
    fogColor: new THREE.Color('#d9c9c4'),
    fogDensity: 0.0035,
    waterShallow: new THREE.Color('#3d97ab'),
    waterDeep: new THREE.Color('#214e70'),
    waterHighlight: new THREE.Color('#fff5e0'),
    trackBase: new THREE.Color('#dcd4c8'),
    trackCurbA: new THREE.Color('#3b6fa8'),
    trackCurbB: new THREE.Color('#fff8ed'),
    rockPrimary: new THREE.Color('#c2b29d'),
    rockSecondary: new THREE.Color('#8c7f70'),
    foliagePrimary: new THREE.Color('#479464'),
    foliageSecondary: new THREE.Color('#286644'),
    accent: new THREE.Color('#e08a58'),
    cloudColor: new THREE.Color('#fff9f2'),
    cloudShadow: new THREE.Color('#a4b3c9'),
  },
};

export function sampleBiomePalette(progress: number, out: BiomePalette): void {
  const count = BIOMES.length;
  const wrapped = ((progress % count) + count) % count;
  const idxA = Math.floor(wrapped);
  const idxB = (idxA + 1) % count;
  const frac = wrapped - idxA;
  const blendStart = 0.68;
  const t = frac <= blendStart ? 0 : smoothstep((frac - blendStart) / (1 - blendStart));

  const a = BIOMES[idxA];
  const b = BIOMES[idxB];

  out.id = t < 0.5 ? a.id : b.id;
  out.name = t < 0.5 ? a.name : b.name;
  out.skyTop.copy(a.skyTop).lerp(b.skyTop, t);
  out.skyMid.copy(a.skyMid).lerp(b.skyMid, t);
  out.skyHorizon.copy(a.skyHorizon).lerp(b.skyHorizon, t);
  out.sunColor.copy(a.sunColor).lerp(b.sunColor, t);
  out.sunElevation = THREE.MathUtils.lerp(a.sunElevation, b.sunElevation, t);
  out.sunAzimuth = THREE.MathUtils.lerp(a.sunAzimuth, b.sunAzimuth, t);
  out.sunIntensity = THREE.MathUtils.lerp(a.sunIntensity, b.sunIntensity, t);
  out.hemiSky.copy(a.hemiSky).lerp(b.hemiSky, t);
  out.hemiGround.copy(a.hemiGround).lerp(b.hemiGround, t);
  out.rimColor.copy(a.rimColor).lerp(b.rimColor, t);
  out.fogColor.copy(a.fogColor).lerp(b.fogColor, t);
  out.fogDensity = THREE.MathUtils.lerp(a.fogDensity, b.fogDensity, t);
  out.waterShallow.copy(a.waterShallow).lerp(b.waterShallow, t);
  out.waterDeep.copy(a.waterDeep).lerp(b.waterDeep, t);
  out.waterHighlight.copy(a.waterHighlight).lerp(b.waterHighlight, t);
  out.trackBase.copy(a.trackBase).lerp(b.trackBase, t);
  out.trackCurbA.copy(a.trackCurbA).lerp(b.trackCurbA, t);
  out.trackCurbB.copy(a.trackCurbB).lerp(b.trackCurbB, t);
  out.rockPrimary.copy(a.rockPrimary).lerp(b.rockPrimary, t);
  out.rockSecondary.copy(a.rockSecondary).lerp(b.rockSecondary, t);
  out.foliagePrimary.copy(a.foliagePrimary).lerp(b.foliagePrimary, t);
  out.foliageSecondary.copy(a.foliageSecondary).lerp(b.foliageSecondary, t);
  out.accent.copy(a.accent).lerp(b.accent, t);
  out.cloudColor.copy(a.cloudColor).lerp(b.cloudColor, t);
  out.cloudShadow.copy(a.cloudShadow).lerp(b.cloudShadow, t);
}

export function copyBiome(source: BiomePalette, out: BiomePalette): void {
  out.id = source.id;
  out.name = source.name;
  out.skyTop.copy(source.skyTop);
  out.skyMid.copy(source.skyMid);
  out.skyHorizon.copy(source.skyHorizon);
  out.sunColor.copy(source.sunColor);
  out.sunElevation = source.sunElevation;
  out.sunAzimuth = source.sunAzimuth;
  out.sunIntensity = source.sunIntensity;
  out.hemiSky.copy(source.hemiSky);
  out.hemiGround.copy(source.hemiGround);
  out.rimColor.copy(source.rimColor);
  out.fogColor.copy(source.fogColor);
  out.fogDensity = source.fogDensity;
  out.waterShallow.copy(source.waterShallow);
  out.waterDeep.copy(source.waterDeep);
  out.waterHighlight.copy(source.waterHighlight);
  out.trackBase.copy(source.trackBase);
  out.trackCurbA.copy(source.trackCurbA);
  out.trackCurbB.copy(source.trackCurbB);
  out.rockPrimary.copy(source.rockPrimary);
  out.rockSecondary.copy(source.rockSecondary);
  out.foliagePrimary.copy(source.foliagePrimary);
  out.foliageSecondary.copy(source.foliageSecondary);
  out.accent.copy(source.accent);
  out.cloudColor.copy(source.cloudColor);
  out.cloudShadow.copy(source.cloudShadow);
}

export function cloneBiome(source: BiomePalette): BiomePalette {
  return {
    ...source,
    skyTop: source.skyTop.clone(),
    skyMid: source.skyMid.clone(),
    skyHorizon: source.skyHorizon.clone(),
    sunColor: source.sunColor.clone(),
    hemiSky: source.hemiSky.clone(),
    hemiGround: source.hemiGround.clone(),
    rimColor: source.rimColor.clone(),
    fogColor: source.fogColor.clone(),
    waterShallow: source.waterShallow.clone(),
    waterDeep: source.waterDeep.clone(),
    waterHighlight: source.waterHighlight.clone(),
    trackBase: source.trackBase.clone(),
    trackCurbA: source.trackCurbA.clone(),
    trackCurbB: source.trackCurbB.clone(),
    rockPrimary: source.rockPrimary.clone(),
    rockSecondary: source.rockSecondary.clone(),
    foliagePrimary: source.foliagePrimary.clone(),
    foliageSecondary: source.foliageSecondary.clone(),
    accent: source.accent.clone(),
    cloudColor: source.cloudColor.clone(),
    cloudShadow: source.cloudShadow.clone(),
  };
}

function smoothstep(x: number): number {
  const c = Math.max(0, Math.min(1, x));
  return c * c * (3 - 2 * c);
}
