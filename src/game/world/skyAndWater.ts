import * as THREE from 'three';
import { BiomePalette } from '../biomes';
import { worldCurveUniforms } from './curveShader';

interface BirdAgent {
  group: THREE.Group;
  leftWing: THREE.Mesh;
  rightWing: THREE.Mesh;
  baseX: number;
  baseY: number;
  localZ: number;
  flapSpeed: number;
  flapPhase: number;
  driftSpeed: number;
  swayAmp: number;
}

export class SkyAndWater {
  public readonly group = new THREE.Group();
  public readonly sunDirection = new THREE.Vector3(0.35, 0.34, -0.87).normalize();

  private readonly skyUniforms: {
    uTopColor: { value: THREE.Color };
    uMidColor: { value: THREE.Color };
    uHorizonColor: { value: THREE.Color };
    uSunColor: { value: THREE.Color };
    uSunDir: { value: THREE.Vector3 };
    uStarAlpha: { value: number };
    uTime: { value: number };
  };

  private readonly waterUniforms: {
    uTime: { value: number };
    uShallow: { value: THREE.Color };
    uDeep: { value: THREE.Color };
    uHighlight: { value: THREE.Color };
    uSkyTop: { value: THREE.Color };
    uSkyHorizon: { value: THREE.Color };
    uFogColor: { value: THREE.Color };
    uFogDensity: { value: number };
    uSunDir: { value: THREE.Vector3 };
    uOffsetZ: { value: number };
    uCurveAmount: { value: number };
    uCurveOriginZ: { value: number };
  };

  private readonly skyMesh: THREE.Mesh;
  private readonly waterMesh: THREE.Mesh;
  private readonly godRaysGroup = new THREE.Group();
  private readonly godRayMat: THREE.MeshBasicMaterial;
  private readonly clouds: { mesh: THREE.Group; baseX: number; baseY: number; localZ: number; speed: number; scale: number }[] = [];
  private readonly cloudMatTop: THREE.MeshStandardMaterial;
  private readonly cloudMatBottom: THREE.MeshStandardMaterial;
  private readonly stars: THREE.Points;
  private readonly birds: BirdAgent[] = [];
  private readonly sailboats: { group: THREE.Group; baseX: number; localZ: number; speed: number }[] = [];
  private readonly lanterns: { group: THREE.Group; baseX: number; baseY: number; localZ: number; phase: number }[] = [];
  private readonly lanternGlowMat: THREE.MeshBasicMaterial;
  private readonly dustPoints: THREE.Points;
  private readonly dustPositions: Float32Array;
  private readonly meteorsGroup = new THREE.Group();
  private readonly meteors: { mesh: THREE.Mesh; vx: number; vy: number; vz: number; t: number; maxT: number }[] = [];

  constructor(initialBiome: BiomePalette) {
    // --- Custom GLSL atmospheric scattering sky dome with volumetric rim-lit FBM clouds ---
    this.skyUniforms = {
      uTopColor: { value: initialBiome.skyTop.clone() },
      uMidColor: { value: initialBiome.skyMid.clone() },
      uHorizonColor: { value: initialBiome.skyHorizon.clone() },
      uSunColor: { value: initialBiome.sunColor.clone() },
      uSunDir: { value: this.sunDirection.clone() },
      uStarAlpha: { value: 0 },
      uTime: { value: 0 },
    };

    const skyGeo = new THREE.SphereGeometry(620, 40, 24);
    const skyMat = new THREE.ShaderMaterial({
      uniforms: this.skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      vertexShader: /* glsl */ `
        varying vec3 vWorldDir;
        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vWorldDir = normalize(position);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uTopColor;
        uniform vec3 uMidColor;
        uniform vec3 uHorizonColor;
        uniform vec3 uSunColor;
        uniform vec3 uSunDir;
        uniform float uTime;
        varying vec3 vWorldDir;

        float hash21(vec2 p) {
          p = fract(p * vec2(127.1, 311.7));
          p += dot(p, p + 34.23);
          return fract(p.x * p.y);
        }

        float vnoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float a = hash21(i);
          float b = hash21(i + vec2(1.0, 0.0));
          float c = hash21(i + vec2(0.0, 1.0));
          float d = hash21(i + vec2(1.0, 1.0));
          return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }

        float fbm(vec2 p) {
          float s = 0.0;
          float a = 0.52;
          for (int i = 0; i < 3; i++) {
            s += a * vnoise(p);
            p = p * 2.07 + vec2(13.1, 7.7);
            a *= 0.5;
          }
          return s;
        }

        void main() {
          vec3 dir = normalize(vWorldDir);
          float h = clamp(dir.y, -0.25, 1.0);

          float t1 = smoothstep(-0.08, 0.22, h);
          float t2 = smoothstep(0.16, 0.78, h);
          vec3 col = mix(uHorizonColor, uMidColor, t1);
          col = mix(col, uTopColor, t2);

          // Rayleigh-Mie atmospheric horizon glow band
          float band = exp(-abs(h - 0.015) * 9.5) * 0.34;
          col = mix(col, uHorizonColor * 1.18, band);

          // Radiant sun disc & multi-lobe optical scattering halo
          vec3 sd = normalize(uSunDir);
          float sunDot = max(dot(dir, sd), 0.0);
          float haloWide = pow(sunDot, 4.5) * 0.34;
          float haloTight = pow(sunDot, 38.0) * 0.52;
          float disc = smoothstep(0.9945, 0.9966, sunDot);
          float corona = smoothstep(0.984, 0.995, sunDot) * 0.28;

          col += uSunColor * (haloWide + haloTight + corona);

          // High-altitude drifting cirrus & cumulus FBM cloud strata rim-lit by sun
          if (h > 0.015) {
            vec2 cuv = dir.xz / (h + 0.16) * 1.55 + vec2(uTime * 0.012, uTime * 0.005);
            float n = fbm(cuv);
            float density = smoothstep(0.46, 0.78, n);
            float fade = smoothstep(0.015, 0.20, h) * (1.0 - smoothstep(0.72, 0.98, h));
            float cAlpha = density * fade * 0.54;
            float rim = pow(sunDot, 3.5) * 0.65 + 0.35;
            vec3 cShadow = mix(uMidColor, uTopColor, 0.35) * 0.95;
            vec3 cLit = mix(vec3(1.0, 0.98, 0.95), uSunColor, 0.55) * (0.95 + rim * 0.38);
            vec3 cloudCol = mix(cShadow, cLit, smoothstep(0.45, 0.85, n) * rim);
            col = mix(col, cloudCol, cAlpha);
          }

          col = mix(col, vec3(1.0, 0.99, 0.95), disc * 0.99);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });

    this.skyMesh = new THREE.Mesh(skyGeo, skyMat);
    this.group.add(this.skyMesh);

    // --- Starfield fading in during Starlight Dusk ---
    const starCount = 420;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 0.85 + 0.12);
      const r = 520;
      starPos[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
      starPos[i * 3 + 1] = Math.cos(phi) * r;
      starPos[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: '#fff8ee',
      size: 2.2,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0,
      fog: false,
      depthWrite: false,
    });
    this.stars = new THREE.Points(starGeo, starMat);
    this.group.add(this.stars);

    // --- Diagonal glowing shooting-star meteor streaks for Meteor Shower weather event ---
    const meteorGeo = new THREE.BoxGeometry(0.32, 0.32, 26);
    const meteorMat = new THREE.MeshBasicMaterial({
      color: '#fff4d6',
      transparent: true,
      opacity: 0.9,
      fog: false,
      depthWrite: false,
    });
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(meteorGeo, meteorMat);
      m.rotation.set(0.34, 0.52, -0.25);
      m.position.set(-90 + i * 38, 95 + (i % 3) * 28, -240 - i * 30);
      this.meteorsGroup.add(m);
      this.meteors.push({
        mesh: m,
        vx: -85 - Math.random() * 40,
        vy: -52 - Math.random() * 24,
        vz: 28,
        t: Math.random() * 2.4,
        maxT: 2.2 + Math.random() * 1.4,
      });
    }
    this.meteorsGroup.visible = false;
    this.group.add(this.meteorsGroup);

    // --- Smooth analytic multi-octave realistic water shader with sky reflection & glitter ---
    this.waterUniforms = {
      uTime: { value: 0 },
      uShallow: { value: initialBiome.waterShallow.clone() },
      uDeep: { value: initialBiome.waterDeep.clone() },
      uHighlight: { value: initialBiome.waterHighlight.clone() },
      uSkyTop: { value: initialBiome.skyTop.clone() },
      uSkyHorizon: { value: initialBiome.skyHorizon.clone() },
      uFogColor: { value: initialBiome.fogColor.clone() },
      uFogDensity: { value: initialBiome.fogDensity },
      uSunDir: { value: this.sunDirection.clone() },
      uOffsetZ: { value: 0 },
      uCurveAmount: worldCurveUniforms.uCurveAmount,
      uCurveOriginZ: worldCurveUniforms.uCurveOriginZ,
    };

    const waterGeo = new THREE.PlaneGeometry(1080, 920, 62, 50);
    waterGeo.rotateX(-Math.PI / 2);

    const waterMat = new THREE.ShaderMaterial({
      uniforms: this.waterUniforms,
      fog: false,
      vertexShader: /* glsl */ `
        uniform float uTime;
        uniform float uOffsetZ;
        uniform float uCurveAmount;
        uniform float uCurveOriginZ;
        varying vec3 vWorldPos;
        varying vec2 vWaveXZ;
        varying float vWave;
        varying float vDepth;

        void main() {
          vec3 p = position;
          float worldZ = p.z + uOffsetZ;
          vWaveXZ = vec2(p.x, worldZ);
          float w1 = sin(p.x * 0.055 + uTime * 1.1) * cos(worldZ * 0.048 + uTime * 0.72);
          float w2 = sin((p.x * 0.8 + worldZ * 0.6) * 0.085 - uTime * 1.4) * 0.45;
          float h = (w1 + w2) * 1.15;
          p.y += h;
          vWave = h;

          vec4 wp = modelMatrix * vec4(p, 1.0);
          float curveDist = max(0.0, uCurveOriginZ - wp.z);
          wp.y -= uCurveAmount * curveDist * curveDist;
          vWorldPos = wp.xyz;
          vDepth = length(cameraPosition - wp.xyz);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uShallow;
        uniform vec3 uDeep;
        uniform vec3 uHighlight;
        uniform vec3 uSkyTop;
        uniform vec3 uSkyHorizon;
        uniform vec3 uFogColor;
        uniform float uFogDensity;
        uniform vec3 uSunDir;
        varying vec3 vWorldPos;
        varying vec2 vWaveXZ;
        varying float vWave;
        varying float vDepth;

        void main() {
          vec2 q = vWaveXZ;
          // Smooth per-pixel analytic ripple derivatives (silky modern water, zero triangle facets!)
          float dx = 0.16 * cos(q.x * 0.14 + uTime * 1.25) * cos(q.y * 0.09 - uTime * 0.6)
                   + 0.11 * cos(q.x * 0.31 - q.y * 0.22 + uTime * 1.9)
                   + 0.07 * cos(q.x * 0.62 + q.y * 0.48 - uTime * 2.5);
          float dz = -0.14 * sin(q.x * 0.14 + uTime * 1.25) * sin(q.y * 0.09 - uTime * 0.6)
                   - 0.09 * cos(q.x * 0.31 - q.y * 0.22 + uTime * 1.9)
                   + 0.08 * cos(q.x * 0.42 - q.y * 0.74 + uTime * 2.8);
          vec3 n = normalize(vec3(-dx, 1.0, -dz));

          vec3 viewDir = normalize(cameraPosition - vWorldPos);
          float ndotv = max(dot(viewDir, n), 0.0);
          float fresnel = 0.04 + 0.96 * pow(1.0 - ndotv, 4.0);

          // Subsurface turquoise crest scatter + deep ocean absorption
          float crest = smoothstep(-0.9, 1.35, vWave);
          vec3 waterBody = mix(uDeep, uShallow, crest * 0.72 + 0.12);

          // True sky gradient mirror reflection via Fresnel
          vec3 reflDir = reflect(-viewDir, n);
          vec3 skyRefl = mix(uSkyHorizon, uSkyTop, clamp(reflDir.y * 1.65, 0.0, 1.0));
          vec3 col = mix(waterBody, skyRefl, clamp(fresnel * 0.78, 0.0, 0.85));

          // Crisp animated foam lacing on wave peaks
          float foamRipple = sin(q.x * 0.45 + uTime * 1.3) * sin(q.y * 0.42 - uTime * 1.1);
          float foam = smoothstep(0.95, 1.55, vWave + foamRipple * 0.25) * 0.22;
          col = mix(col, vec3(0.95, 0.99, 1.0), foam);

          // Dual-lobe solar reflection: warm broad sheen + razor-sharp sun sparkles!
          vec3 halfVec = normalize(normalize(uSunDir) + viewDir);
          float ndoth = max(dot(n, halfVec), 0.0);
          float specBroad = pow(ndoth, 28.0) * 0.34;
          float specSharp = pow(ndoth, 190.0) * 1.15;
          col += uHighlight * (specBroad + specSharp);

          float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * vDepth * vDepth * 0.65);
          col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });

    this.waterMesh = new THREE.Mesh(waterGeo, waterMat);
    this.waterMesh.position.y = -24;
    this.group.add(this.waterMesh);

    // --- Soft sculpted cumulus cloud fleet ---
    this.cloudMatTop = new THREE.MeshStandardMaterial({
      color: initialBiome.cloudColor.clone(),
      roughness: 0.94,
    });
    this.cloudMatBottom = new THREE.MeshStandardMaterial({
      color: initialBiome.cloudShadow.clone(),
      roughness: 0.96,
    });

    const puffGeo = new THREE.IcosahedronGeometry(1, 1);
    for (let i = 0; i < 20; i++) {
      const cloud = new THREE.Group();
      const puffs = 5 + (i % 3);
      for (let j = 0; j < puffs; j++) {
        const isBase = j >= puffs - 2;
        const m = new THREE.Mesh(puffGeo, isBase ? this.cloudMatBottom : this.cloudMatTop);
        const rx = (j - (puffs - 1) * 0.5) * 4.4;
        const ry = isBase ? -1.15 : 0.8 + Math.sin(j * 1.4) * 1.4;
        m.position.set(rx, ry, (Math.random() - 0.5) * 2.8);
        const s = (isBase ? 5.0 : 3.8) + Math.random() * 3.1;
        m.scale.set(s * 1.38, s * (isBase ? 0.36 : 0.64), s * 0.92);
        cloud.add(m);
      }

      const side = i % 2 === 0 ? -1 : 1;
      const baseX = side * (28 + Math.random() * 145);
      const baseY = 30 + Math.random() * 44;
      const localZ = -Math.random() * 380;
      const scale = 0.85 + Math.random() * 1.15;
      cloud.scale.setScalar(scale);
      cloud.position.set(baseX, baseY, localZ);
      this.group.add(cloud);

      this.clouds.push({
        mesh: cloud,
        baseX,
        baseY,
        localZ,
        speed: 1.4 + Math.random() * 2.4,
        scale,
      });
    }

    // --- Soaring canyon seabird flock ---
    const birdMat = new THREE.MeshBasicMaterial({ color: '#fffbf0', side: THREE.DoubleSide });
    const wingGeo = new THREE.PlaneGeometry(1.15, 0.36);
    wingGeo.translate(0.55, 0, 0);

    for (let i = 0; i < 9; i++) {
      const g = new THREE.Group();
      const leftWing = new THREE.Mesh(wingGeo, birdMat);
      leftWing.rotation.x = -Math.PI / 2;
      leftWing.scale.x = -1;
      const rightWing = new THREE.Mesh(wingGeo, birdMat);
      rightWing.rotation.x = -Math.PI / 2;
      g.add(leftWing);
      g.add(rightWing);

      const baseX = (i % 2 === 0 ? -1 : 1) * (10 + Math.random() * 26);
      const baseY = 12 + Math.random() * 14;
      const localZ = -35 - Math.random() * 140;
      g.position.set(baseX, baseY, localZ);
      g.scale.setScalar(0.85 + Math.random() * 0.55);
      this.group.add(g);

      this.birds.push({
        group: g,
        leftWing,
        rightWing,
        baseX,
        baseY,
        localZ,
        flapSpeed: 5.5 + Math.random() * 3.0,
        flapPhase: Math.random() * Math.PI * 2,
        driftSpeed: 4 + Math.random() * 3,
        swayAmp: 3 + Math.random() * 5,
      });
    }

    // --- Atmospheric city weather & dust particles (sakura / rain / marigold / mist / pollen) ---
    const moteCount = 170;
    this.dustPositions = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      this.dustPositions[i * 3] = (Math.random() - 0.5) * 40;
      this.dustPositions[i * 3 + 1] = 0.6 + Math.random() * 18;
      this.dustPositions[i * 3 + 2] = -Math.random() * 95;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(this.dustPositions, 3));
    const dustMat = new THREE.PointsMaterial({
      color: '#fff6d6',
      size: 0.22,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
    });
    this.dustPoints = new THREE.Points(dustGeo, dustMat);
    this.group.add(this.dustPoints);

    // --- Volumetric additive sun-shaft god rays streaming diagonally across the skyway ---
    this.godRayMat = new THREE.MeshBasicMaterial({
      color: initialBiome.sunColor.clone(),
      transparent: true,
      opacity: 0.085,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
      fog: false,
    });
    const rayGeo = new THREE.PlaneGeometry(18, 220);
    for (let i = 0; i < 5; i++) {
      const ray = new THREE.Mesh(rayGeo, this.godRayMat);
      ray.position.set((i - 2) * 26, -32, 0);
      ray.rotation.z = -0.34 + (i - 2) * 0.045;
      ray.scale.x = 0.8 + (i % 2) * 0.65;
      this.godRaysGroup.add(ray);
    }
    this.group.add(this.godRaysGroup);

    // --- Sculpted coastal sailboats with pointed hulls, masts, mainsails & jibs ---
    const hullMat = new THREE.MeshStandardMaterial({ color: '#f7f2e8', roughness: 0.52 });
    const deckWoodMat = new THREE.MeshStandardMaterial({ color: '#7c5338', roughness: 0.8 });
    const sailMat = new THREE.MeshStandardMaterial({ color: '#fff8f0', roughness: 0.65, side: THREE.DoubleSide });
    const jibMat = new THREE.MeshStandardMaterial({ color: '#ff6e59', roughness: 0.68, side: THREE.DoubleSide });

    const boatHullShape = new THREE.Shape();
    boatHullShape.moveTo(0, 3.6);
    boatHullShape.quadraticCurveTo(1.5, 1.2, 1.3, -2.6);
    boatHullShape.lineTo(0.85, -3.2);
    boatHullShape.lineTo(-0.85, -3.2);
    boatHullShape.lineTo(-1.3, -2.6);
    boatHullShape.quadraticCurveTo(-1.5, 1.2, 0, 3.6);
    const boatHullGeo = new THREE.ExtrudeGeometry(boatHullShape, { depth: 1.0, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 1 });
    boatHullGeo.rotateX(-Math.PI / 2);

    const mainSailShape = new THREE.Shape();
    mainSailShape.moveTo(0, 0);
    mainSailShape.lineTo(0, 8.6);
    mainSailShape.quadraticCurveTo(1.8, 3.6, 3.8, 0.2);
    mainSailShape.closePath();
    const mainSailGeo = new THREE.ShapeGeometry(mainSailShape);

    const jibShape = new THREE.Shape();
    jibShape.moveTo(0, 0.4);
    jibShape.lineTo(0, 7.2);
    jibShape.lineTo(-2.5, 0.3);
    jibShape.closePath();
    const jibGeo = new THREE.ShapeGeometry(jibShape);

    for (let i = 0; i < 6; i++) {
      const boat = new THREE.Group();
      const hull = new THREE.Mesh(boatHullGeo, hullMat);
      hull.position.y = -0.1;
      boat.add(hull);
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 9.2, 6), deckWoodMat);
      mast.position.set(0, 4.9, 0.3);
      boat.add(mast);
      const mainSail = new THREE.Mesh(mainSailGeo, sailMat);
      mainSail.rotation.y = -Math.PI / 2;
      mainSail.position.set(0, 1.1, 0.25);
      boat.add(mainSail);
      const jib = new THREE.Mesh(jibGeo, jibMat);
      jib.rotation.y = -Math.PI / 2;
      jib.position.set(0, 1.0, -0.1);
      boat.add(jib);

      const side = i % 2 === 0 ? -1 : 1;
      const baseX = side * (48 + Math.random() * 88);
      const localZ = -40 - Math.random() * 280;
      boat.position.set(baseX, -23.5, localZ);
      boat.scale.setScalar(1.3 + Math.random() * 0.65);
      boat.rotation.y = side > 0 ? 0.35 : -0.35;
      this.group.add(boat);
      this.sailboats.push({ group: boat, baseX, localZ, speed: 1.8 + Math.random() * 1.4 });
    }

    // --- Floating tethered sky lanterns / weather balloons glowing warmly at sunset & dusk ---
    this.lanternGlowMat = new THREE.MeshBasicMaterial({
      color: '#ffd285',
      transparent: true,
      opacity: 0.85,
    });
    const balloonGeo = new THREE.IcosahedronGeometry(2.3, 0);
    const basketGeo = new THREE.BoxGeometry(0.9, 0.7, 0.9);
    const basketMat = new THREE.MeshStandardMaterial({ color: '#47362b', flatShading: true });
    for (let i = 0; i < 7; i++) {
      const lg = new THREE.Group();
      const balloon = new THREE.Mesh(balloonGeo, this.lanternGlowMat);
      balloon.scale.set(0.9, 1.15, 0.9);
      lg.add(balloon);
      const basket = new THREE.Mesh(basketGeo, basketMat);
      basket.position.y = -3.4;
      lg.add(basket);

      const side = i % 2 === 0 ? -1 : 1;
      const baseX = side * (22 + Math.random() * 58);
      const baseY = 18 + Math.random() * 22;
      const localZ = -50 - Math.random() * 260;
      lg.position.set(baseX, baseY, localZ);
      lg.scale.setScalar(0.85 + Math.random() * 0.55);
      this.group.add(lg);
      this.lanterns.push({ group: lg, baseX, baseY, localZ, phase: Math.random() * Math.PI * 2 });
    }
  }

  public setGodRaysEnabled(enabled: boolean): void {
    this.godRaysGroup.visible = enabled;
  }

  public setWeatherEnabled(enabled: boolean): void {
    this.dustPoints.visible = enabled;
  }

  public update(
    dt: number,
    elapsed: number,
    playerZ: number,
    biome: BiomePalette,
    theme = 'nature',
    weatherEvent = 'clear',
    windDir = 0,
  ): void {
    const cosEl = Math.cos(biome.sunElevation);
    this.sunDirection.set(
      Math.sin(biome.sunAzimuth) * cosEl,
      Math.sin(biome.sunElevation),
      -Math.cos(biome.sunAzimuth) * cosEl,
    ).normalize();

    this.skyMesh.position.set(0, 0, playerZ);
    this.stars.position.set(0, 0, playerZ);
    this.waterMesh.position.set(0, -24, playerZ - 220);

    // Fade starfield smoothly in during low-elevation twilight/dusk
    const targetStars = biome.id === 'dusk' ? 0.92 : biome.sunElevation < 0.24 ? 0.35 : 0;
    const starMat = this.stars.material as THREE.PointsMaterial;
    starMat.opacity = THREE.MathUtils.lerp(starMat.opacity, targetStars, Math.min(1, dt * 1.4));

    // Align soft volumetric god-rays toward the sun across the horizon
    this.godRaysGroup.position.set(
      this.sunDirection.x * 165,
      Math.max(52, this.sunDirection.y * 165),
      playerZ + this.sunDirection.z * 210,
    );
    this.godRayMat.color.copy(biome.sunColor);
    this.godRayMat.opacity = biome.id === 'dusk' ? 0.032 : biome.id === 'sunset' ? 0.095 : 0.068;

    // Warm lanterns glow bright during Sunset & Starlight Dusk
    this.lanternGlowMat.color.set(biome.id === 'dusk' ? '#ffbc5e' : biome.id === 'sunset' ? '#ffd580' : '#ff7b54');
    this.lanternGlowMat.opacity = biome.id === 'dusk' ? 0.95 : 0.72;

    for (const s of this.sailboats) {
      s.localZ += s.speed * dt;
      if (s.localZ > 45) s.localZ = -340 - Math.random() * 80;
      s.group.position.set(s.baseX, -23.5 + Math.sin(elapsed * 1.4 + s.baseX) * 0.35, playerZ + s.localZ);
    }

    for (const l of this.lanterns) {
      l.localZ += 2.2 * dt;
      if (l.localZ > 40) l.localZ = -320 - Math.random() * 60;
      l.group.position.set(
        l.baseX + Math.sin(elapsed * 0.35 + l.phase) * 3.5,
        l.baseY + Math.cos(elapsed * 0.55 + l.phase) * 1.8,
        playerZ + l.localZ,
      );
    }

    this.skyUniforms.uTopColor.value.copy(biome.skyTop);
    this.skyUniforms.uMidColor.value.copy(biome.skyMid);
    this.skyUniforms.uHorizonColor.value.copy(biome.skyHorizon);
    this.skyUniforms.uSunColor.value.copy(biome.sunColor);
    this.skyUniforms.uSunDir.value.copy(this.sunDirection);
    this.skyUniforms.uTime.value = elapsed;

    this.waterUniforms.uTime.value = elapsed;
    this.waterUniforms.uOffsetZ.value = playerZ - 220;
    this.waterUniforms.uShallow.value.copy(biome.waterShallow);
    this.waterUniforms.uDeep.value.copy(biome.waterDeep);
    this.waterUniforms.uHighlight.value.copy(biome.waterHighlight);
    this.waterUniforms.uSkyTop.value.copy(biome.skyTop);
    this.waterUniforms.uSkyHorizon.value.copy(biome.skyHorizon);
    this.waterUniforms.uFogColor.value.copy(biome.fogColor);
    this.waterUniforms.uFogDensity.value = biome.fogDensity;
    this.waterUniforms.uSunDir.value.copy(this.sunDirection);

    this.cloudMatTop.color.copy(biome.cloudColor);
    this.cloudMatBottom.color.copy(biome.cloudShadow);

    for (const c of this.clouds) {
      c.mesh.position.x = c.baseX + Math.sin(elapsed * 0.08 + c.localZ * 0.05) * 8;
      c.mesh.position.y = c.baseY + Math.cos(elapsed * 0.14 + c.baseX * 0.02) * 1.4;
      c.localZ += c.speed * dt;
      if (c.localZ > 70) c.localZ -= 450;
      c.mesh.position.z = playerZ + c.localZ;
    }

    for (const b of this.birds) {
      const flap = Math.sin(elapsed * b.flapSpeed + b.flapPhase) * 0.55;
      b.leftWing.rotation.z = -flap;
      b.rightWing.rotation.z = flap;
      b.group.position.x = b.baseX + Math.sin(elapsed * 0.45 + b.flapPhase) * b.swayAmp;
      b.group.position.y = b.baseY + Math.cos(elapsed * 0.65 + b.flapPhase) * 1.1;
      b.localZ += b.driftSpeed * dt;
      if (b.localZ > 30) b.localZ = -185 - Math.random() * 60;
      b.group.position.z = playerZ + b.localZ;
    }

    // City-specific weather particle tint, size & physics + dynamic weather event overrides
    const dustMat = this.dustPoints.material as THREE.PointsMaterial;
    let driftX = 0.6;
    let fallY = 0.4;
    let speedZ = 14;
    if (weatherEvent === 'storm') {
      dustMat.color.set('#d8efff');
      dustMat.size = 0.28;
      dustMat.opacity = 0.88;
      driftX = -5.5;
      fallY = 26.0;
      speedZ = 28;
    } else if (weatherEvent === 'sandstorm') {
      dustMat.color.set('#ffd080');
      dustMat.size = 0.42;
      dustMat.opacity = 0.72;
      driftX = 11.5;
      fallY = 1.6;
      speedZ = 26;
    } else if (weatherEvent === 'crosswind') {
      dustMat.color.set('#e2f4ff');
      dustMat.size = 0.26;
      dustMat.opacity = 0.74;
      driftX = (windDir || 1) * 14.5;
      fallY = 0.8;
      speedZ = 22;
    } else if (theme === 'tokyo') {
      dustMat.color.set('#ff9ec4');
      dustMat.size = 0.34;
      dustMat.opacity = 0.78;
      driftX = 2.6;
      fallY = 2.2;
      speedZ = 16;
    } else if (theme === 'london') {
      dustMat.color.set('#cde4ff');
      dustMat.size = 0.2;
      dustMat.opacity = 0.62;
      driftX = -3.8;
      fallY = 18.0;
      speedZ = 22;
    } else if (theme === 'india') {
      dustMat.color.set('#ffbe42');
      dustMat.size = 0.3;
      dustMat.opacity = 0.72;
      driftX = 1.4;
      fallY = 1.4;
      speedZ = 14;
    } else if (theme === 'dubai') {
      dustMat.color.set('#ffe4a3');
      dustMat.size = 0.24;
      dustMat.opacity = 0.5;
      driftX = 5.0;
      fallY = 1.2;
      speedZ = 20;
    } else if (theme === 'paris') {
      dustMat.color.set('#fff5d6');
      dustMat.size = 0.22;
      dustMat.opacity = 0.56;
      driftX = 1.0;
      fallY = 0.6;
      speedZ = 13;
    } else {
      dustMat.color.set('#c7dfff');
      dustMat.size = 0.2;
      dustMat.opacity = 0.48;
      driftX = 1.2;
      fallY = 1.5;
      speedZ = 15;
    }

    const attr = this.dustPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < this.dustPositions.length; i += 3) {
      this.dustPositions[i] += (driftX + Math.sin(elapsed * 1.4 + i) * 0.8) * dt;
      this.dustPositions[i + 1] -= fallY * dt;
      this.dustPositions[i + 2] += speedZ * dt;
      if (this.dustPositions[i + 2] > playerZ + 18 || this.dustPositions[i + 1] < 0.2) {
        this.dustPositions[i] = (Math.random() - 0.5) * 40;
        this.dustPositions[i + 1] = theme === 'london' ? 14 + Math.random() * 10 : 1.0 + Math.random() * 16;
        this.dustPositions[i + 2] = playerZ - 65 - Math.random() * 45;
      } else if (this.dustPositions[i + 2] < playerZ - 115) {
        this.dustPositions[i + 2] = playerZ - 10 - Math.random() * 80;
      }
    }
    attr.needsUpdate = true;

    // Animate shooting stars during Meteor Shower weather event
    this.meteorsGroup.visible = weatherEvent === 'meteors';
    if (this.meteorsGroup.visible) {
      for (const m of this.meteors) {
        m.t += dt;
        if (m.t >= m.maxT) {
          m.t = 0;
          m.mesh.position.set(
            (Math.random() - 0.15) * 260,
            115 + Math.random() * 80,
            playerZ - 260 - Math.random() * 140,
          );
        } else {
          m.mesh.position.x += m.vx * dt;
          m.mesh.position.y += m.vy * dt;
          m.mesh.position.z += m.vz * dt;
        }
      }
    }
  }

  public dispose(): void {
    this.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
  }
}
