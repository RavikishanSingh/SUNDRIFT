import * as THREE from 'three';
import { BiomePalette } from '../biomes';

/**
 * Lightweight procedural Sky-Dome IBL generator (zero external HDR downloads).
 * Builds an environment cubemap matching the active city sky, sun disc, ground bounce,
 * and optional Hangar softbox ring so glass, clearcoat hulls, and skyscrapers reflect
 * the real atmosphere instead of a generic indoor studio box.
 */
export class SkyIBLBuilder {
  private readonly envScene = new THREE.Scene();
  private readonly uniforms: {
    uTop: { value: THREE.Color };
    uMid: { value: THREE.Color };
    uHorizon: { value: THREE.Color };
    uGround: { value: THREE.Color };
    uSunColor: { value: THREE.Color };
    uSunDir: { value: THREE.Vector3 };
    uHangarBoost: { value: number };
  };
  private readonly skyGeo: THREE.SphereGeometry;
  private readonly skyMat: THREE.ShaderMaterial;
  private lastKey = '';
  private currentRT: THREE.WebGLRenderTarget | null = null;

  constructor() {
    this.uniforms = {
      uTop: { value: new THREE.Color('#2078de') },
      uMid: { value: new THREE.Color('#6dbef7') },
      uHorizon: { value: new THREE.Color('#ffd6a5') },
      uGround: { value: new THREE.Color('#3b3a44') },
      uSunColor: { value: new THREE.Color('#fff2cf') },
      uSunDir: { value: new THREE.Vector3(0.35, 0.34, -0.87).normalize() },
      uHangarBoost: { value: 0 },
    };

    this.skyGeo = new THREE.SphereGeometry(20, 24, 16);
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uTop;
        uniform vec3 uMid;
        uniform vec3 uHorizon;
        uniform vec3 uGround;
        uniform vec3 uSunColor;
        uniform vec3 uSunDir;
        uniform float uHangarBoost;
        varying vec3 vDir;

        void main() {
          vec3 d = normalize(vDir);
          float h = d.y;
          vec3 col;
          if (h >= 0.0) {
            vec3 sky = mix(uHorizon, uMid, smoothstep(0.0, 0.3, h));
            sky = mix(sky, uTop, smoothstep(0.24, 0.88, h));
            float sunDot = max(dot(d, normalize(uSunDir)), 0.0);
            sky += uSunColor * (pow(sunDot, 12.0) * 0.9 + pow(sunDot, 140.0) * 3.5);
            col = sky;
          } else {
            col = mix(uHorizon * 0.52, uGround * 0.65, smoothstep(0.0, -0.55, h));
          }

          // Subtle showroom softbox overhead ring + side rim strips inside BAY-01 Hangar
          if (uHangarBoost > 0.01) {
            float ring = smoothstep(0.68, 0.78, h) * (1.0 - smoothstep(0.86, 0.94, h));
            float warmStrip = smoothstep(0.92, 0.985, max(dot(d, normalize(vec3(0.75, 0.25, 0.55))), 0.0));
            float coolStrip = smoothstep(0.92, 0.985, max(dot(d, normalize(vec3(-0.75, 0.28, -0.4))), 0.0));
            col += vec3(1.15, 1.08, 0.98) * ring * 1.45 * uHangarBoost;
            col += vec3(1.2, 0.68, 0.38) * warmStrip * 1.15 * uHangarBoost;
            col += vec3(0.32, 0.88, 1.0) * coolStrip * 0.95 * uHangarBoost;
          }
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });

    this.envScene.add(new THREE.Mesh(this.skyGeo, this.skyMat));
  }

  /**
   * Rebuilds the PMREM texture only when the quantized biome/TOD/hangar state changes.
   * Safe to call every frame with zero steady-state allocations or GPU stalls.
   */
  public sync(
    pmrem: THREE.PMREMGenerator,
    biome: BiomePalette,
    sunDir: THREE.Vector3,
    isHangar: boolean,
  ): THREE.Texture | null {
    const key = [
      biome.id,
      biome.skyTop.getHexString(),
      biome.skyHorizon.getHexString(),
      biome.sunColor.getHexString(),
      Math.round(sunDir.y * 8),
      isHangar ? 1 : 0,
    ].join('|');

    if (key === this.lastKey && this.currentRT) return null;
    this.lastKey = key;

    this.uniforms.uTop.value.copy(biome.skyTop);
    this.uniforms.uMid.value.copy(biome.skyMid);
    this.uniforms.uHorizon.value.copy(biome.skyHorizon);
    this.uniforms.uGround.value.copy(biome.hemiGround);
    this.uniforms.uSunColor.value.copy(biome.sunColor);
    this.uniforms.uSunDir.value.copy(sunDir);
    this.uniforms.uHangarBoost.value = isHangar ? 1.0 : 0.0;

    const nextRT = pmrem.fromScene(this.envScene, 0.03);
    if (this.currentRT) this.currentRT.dispose();
    this.currentRT = nextRT;
    return nextRT.texture;
  }

  public dispose(): void {
    this.currentRT?.dispose();
    this.skyGeo.dispose();
    this.skyMat.dispose();
  }
}
