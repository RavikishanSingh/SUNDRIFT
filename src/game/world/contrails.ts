import * as THREE from 'three';

interface RibbonTrail {
  mesh: THREE.Mesh;
  geo: THREE.BufferGeometry;
  positions: Float32Array;
  colors: Float32Array;
  points: THREE.Vector3[];
}

interface Shockwave {
  mesh: THREE.Mesh;
  active: boolean;
  life: number;
  maxLife: number;
  maxRadius: number;
}

/**
 * Wingtip ribbon contrails + expanding 3D shockwave rings for cinematic speed & impact juice.
 */
export class GliderEffects {
  public readonly group = new THREE.Group();
  private readonly segments = 26;
  private readonly leftRibbon: RibbonTrail;
  private readonly rightRibbon: RibbonTrail;
  private readonly shockwaves: Shockwave[] = [];
  private readonly tmpColor = new THREE.Color();
  private readonly tmpV = new THREE.Vector3();

  constructor() {
    this.leftRibbon = this.createRibbon();
    this.rightRibbon = this.createRibbon();
    this.group.add(this.leftRibbon.mesh, this.rightRibbon.mesh);

    const ringGeo = new THREE.TorusGeometry(1, 0.11, 8, 28);
    ringGeo.rotateX(Math.PI / 2);
    for (let i = 0; i < 8; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: '#4ef2ff',
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(ringGeo, mat);
      mesh.visible = false;
      this.group.add(mesh);
      this.shockwaves.push({
        mesh,
        active: false,
        life: 0,
        maxLife: 0.45,
        maxRadius: 8,
      });
    }
  }

  private createRibbon(): RibbonTrail {
    const count = this.segments;
    const positions = new Float32Array(count * 2 * 3);
    const colors = new Float32Array(count * 2 * 3);
    const indices: number[] = [];

    for (let i = 0; i < count - 1; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, c, b, b, c, d);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setIndex(indices);

    const mat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.56,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;

    const points = Array.from({ length: count }, () => new THREE.Vector3());
    return { mesh, geo, positions, colors, points };
  }

  public spawnShockwave(origin: THREE.Vector3, color: string | number, maxRadius = 7.5, life = 0.46): void {
    const s = this.shockwaves.find((item) => !item.active) ?? this.shockwaves[0];
    s.active = true;
    s.life = 0;
    s.maxLife = life;
    s.maxRadius = maxRadius;
    s.mesh.position.copy(origin);
    s.mesh.scale.setScalar(0.5);
    s.mesh.visible = true;
    const mat = s.mesh.material as THREE.MeshBasicMaterial;
    mat.color.set(color);
    mat.opacity = 0.9;
  }

  public reset(x: number, y: number, z: number): void {
    for (const r of [this.leftRibbon, this.rightRibbon]) {
      for (const p of r.points) p.set(x, y, z);
      r.positions.fill(0);
      (r.geo.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
    }
    for (const s of this.shockwaves) {
      s.active = false;
      s.mesh.visible = false;
    }
  }

  public update(
    dt: number,
    leftTipWorld: THREE.Vector3,
    rightTipWorld: THREE.Vector3,
    intensity: number,
    tintHex: string,
  ): void {
    this.tmpColor.set(tintHex);
    const widthBase = 0.1 + intensity * 0.18;

    this.stepRibbon(this.leftRibbon, leftTipWorld, widthBase, intensity);
    this.stepRibbon(this.rightRibbon, rightTipWorld, widthBase, intensity);

    for (const s of this.shockwaves) {
      if (!s.active) continue;
      s.life += dt;
      if (s.life >= s.maxLife) {
        s.active = false;
        s.mesh.visible = false;
        continue;
      }
      const t = s.life / s.maxLife;
      const eased = 1 - Math.pow(1 - t, 3);
      s.mesh.scale.setScalar(0.5 + eased * s.maxRadius);
      (s.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.85;
    }
  }

  private stepRibbon(r: RibbonTrail, tip: THREE.Vector3, width: number, intensity: number): void {
    const n = this.segments;
    for (let i = n - 1; i > 0; i--) {
      r.points[i].copy(r.points[i - 1]);
    }
    r.points[0].copy(tip);

    const alphaBoost = Math.min(1, 0.25 + intensity * 0.9);
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const fade = (1 - t) * (1 - t) * alphaBoost;
      const w = width * (1 - t * 0.72);
      const p = r.points[i];
      // Slight gentle upward curl as trail fades behind glider
      this.tmpV.set(p.x, p.y, p.z);

      const vi = i * 6;
      r.positions[vi] = this.tmpV.x - w;
      r.positions[vi + 1] = this.tmpV.y;
      r.positions[vi + 2] = this.tmpV.z;
      r.positions[vi + 3] = this.tmpV.x + w;
      r.positions[vi + 4] = this.tmpV.y;
      r.positions[vi + 5] = this.tmpV.z;

      r.colors[vi] = this.tmpColor.r * fade;
      r.colors[vi + 1] = this.tmpColor.g * fade;
      r.colors[vi + 2] = this.tmpColor.b * fade;
      r.colors[vi + 3] = this.tmpColor.r * fade;
      r.colors[vi + 4] = this.tmpColor.g * fade;
      r.colors[vi + 5] = this.tmpColor.b * fade;
    }

    (r.geo.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
    (r.geo.getAttribute('color') as THREE.BufferAttribute).needsUpdate = true;
    r.mesh.visible = intensity > 0.04;
  }

  public dispose(): void {
    for (const r of [this.leftRibbon, this.rightRibbon]) {
      r.geo.dispose();
      (r.mesh.material as THREE.Material).dispose();
    }
    if (this.shockwaves[0]) {
      this.shockwaves[0].mesh.geometry.dispose();
    }
    for (const s of this.shockwaves) {
      (s.mesh.material as THREE.Material).dispose();
    }
  }
}
