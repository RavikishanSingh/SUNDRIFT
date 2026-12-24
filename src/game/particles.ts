import * as THREE from 'three';

interface Particle {
  active: boolean;
  life: number;
  maxLife: number;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  rot: THREE.Vector3;
  rotVel: THREE.Vector3;
  startScale: number;
  endScale: number;
  gravity: number;
  color: THREE.Color;
}

/**
 * Lightweight zero-GC pooled particle system using InstancedMesh
 * for thruster puffs, shard sparkles, crate splinters, shield shatter, and landing dust.
 */
export class ParticlePool {
  public readonly group = new THREE.Group();
  private readonly maxParticles = 240;
  private readonly mesh: THREE.InstancedMesh;
  private readonly particles: Particle[] = [];
  private cursor = 0;

  private readonly dummy = new THREE.Object3D();
  private readonly tmpColor = new THREE.Color();

  // Fast speed-line streaks drawn around camera during boost/overdrive
  private readonly speedLines: THREE.InstancedMesh;
  private readonly lineCount = 34;
  private readonly lineData: { x: number; y: number; z: number; len: number; speed: number }[] = [];

  constructor() {
    const geo = new THREE.OctahedronGeometry(0.28, 0);
    const mat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    this.mesh = new THREE.InstancedMesh(geo, mat, this.maxParticles);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;

    for (let i = 0; i < this.maxParticles; i++) {
      this.particles.push({
        active: false,
        life: 0,
        maxLife: 1,
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        rot: new THREE.Vector3(),
        rotVel: new THREE.Vector3(),
        startScale: 1,
        endScale: 0,
        gravity: 0,
        color: new THREE.Color('#ffffff'),
      });
      this.dummy.scale.setScalar(0);
      this.dummy.updateMatrix();
      this.mesh.setMatrixAt(i, this.dummy.matrix);
      this.mesh.setColorAt(i, this.tmpColor);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    this.group.add(this.mesh);

    // Speed lines
    const lineGeo = new THREE.BoxGeometry(0.06, 0.06, 1);
    const lineMat = new THREE.MeshBasicMaterial({
      color: '#fff8db',
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    this.speedLines = new THREE.InstancedMesh(lineGeo, lineMat, this.lineCount);
    this.speedLines.frustumCulled = false;
    this.speedLines.visible = false;

    for (let i = 0; i < this.lineCount; i++) {
      const angle = (i / this.lineCount) * Math.PI * 2 + Math.random() * 0.2;
      const rad = 5.5 + Math.random() * 11;
      this.lineData.push({
        x: Math.cos(angle) * rad,
        y: Math.max(1.0, Math.sin(angle) * rad * 0.7 + 4.8),
        z: -Math.random() * 75,
        len: 3.5 + Math.random() * 6.5,
        speed: 75 + Math.random() * 65,
      });
    }
    this.group.add(this.speedLines);
  }

  public spawn(opts: {
    pos: THREE.Vector3;
    vel: THREE.Vector3;
    color: string | number;
    life: number;
    startScale: number;
    endScale?: number;
    gravity?: number;
  }): void {
    const p = this.particles[this.cursor];
    this.cursor = (this.cursor + 1) % this.maxParticles;

    p.active = true;
    p.life = 0;
    p.maxLife = opts.life;
    p.pos.copy(opts.pos);
    p.vel.copy(opts.vel);
    p.rot.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
    p.rotVel.set((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9);
    p.startScale = opts.startScale;
    p.endScale = opts.endScale ?? 0.02;
    p.gravity = opts.gravity ?? 0;
    p.color.set(opts.color);
  }

  public burst(
    origin: THREE.Vector3,
    count: number,
    color: string | number,
    speed: number,
    gravity = 16,
    scale = 1.0,
    life = 0.45,
  ): void {
    const v = new THREE.Vector3();
    for (let i = 0; i < count; i++) {
      v.set(
        (Math.random() - 0.5) * 2,
        Math.random() * 1.4 + 0.25,
        (Math.random() - 0.5) * 2,
      )
        .normalize()
        .multiplyScalar(speed * (0.45 + Math.random() * 0.75));
      this.spawn({
        pos: origin,
        vel: v,
        color,
        life: life * (0.75 + Math.random() * 0.45),
        startScale: scale * (0.7 + Math.random() * 0.65),
        endScale: 0.01,
        gravity,
      });
    }
  }

  public update(dt: number, playerZ: number, speedIntensity: number): void {
    let dirty = false;
    for (let i = 0; i < this.maxParticles; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      dirty = true;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        this.dummy.scale.setScalar(0);
        this.dummy.updateMatrix();
        this.mesh.setMatrixAt(i, this.dummy.matrix);
        continue;
      }

      const t = p.life / p.maxLife;
      p.vel.y -= p.gravity * dt;
      p.pos.addScaledVector(p.vel, dt);
      p.rot.addScaledVector(p.rotVel, dt);

      const s = THREE.MathUtils.lerp(p.startScale, p.endScale, t * t);
      this.dummy.position.copy(p.pos);
      this.dummy.rotation.set(p.rot.x, p.rot.y, p.rot.z);
      this.dummy.scale.setScalar(s);
      this.dummy.updateMatrix();
      this.mesh.setMatrixAt(i, this.dummy.matrix);
      this.mesh.setColorAt(i, p.color);
    }

    if (dirty) {
      this.mesh.instanceMatrix.needsUpdate = true;
      if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    }

    // Update boost speed lines
    if (speedIntensity > 0.06) {
      this.speedLines.visible = true;
      (this.speedLines.material as THREE.MeshBasicMaterial).opacity = Math.min(0.65, speedIntensity * 0.65);
      for (let i = 0; i < this.lineCount; i++) {
        const l = this.lineData[i];
        l.z += l.speed * (0.7 + speedIntensity) * dt;
        if (l.z > 14) {
          l.z = -55 - Math.random() * 25;
        }
        this.dummy.position.set(l.x, l.y, playerZ + l.z);
        this.dummy.rotation.set(0, 0, 0);
        this.dummy.scale.set(1, 1, l.len * (0.7 + speedIntensity));
        this.dummy.updateMatrix();
        this.speedLines.setMatrixAt(i, this.dummy.matrix);
      }
      this.speedLines.instanceMatrix.needsUpdate = true;
    } else {
      this.speedLines.visible = false;
    }
  }

  public clear(): void {
    for (let i = 0; i < this.maxParticles; i++) {
      this.particles[i].active = false;
      this.dummy.scale.setScalar(0);
      this.dummy.updateMatrix();
      this.mesh.setMatrixAt(i, this.dummy.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  public dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.speedLines.geometry.dispose();
    (this.speedLines.material as THREE.Material).dispose();
  }
}
