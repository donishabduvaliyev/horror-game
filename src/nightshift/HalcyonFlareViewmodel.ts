/** Camera-mounted Halcyon UV Bio-Optical Containment Launcher (doc 02 Section 8). */
import * as THREE from 'three';

interface SmokePuff {
  readonly mesh: THREE.Mesh;
  age: number;
  readonly life: number;
  readonly vx: number;
  readonly vy: number;
  readonly vz: number;
}

export class HalcyonFlareViewmodel {
  readonly root = new THREE.Group();
  private readonly cartridgeMat: THREE.MeshStandardMaterial;
  private readonly muzzleLight: THREE.PointLight;
  private readonly puffs: SmokePuff[] = [];
  private readonly puffGeo = new THREE.SphereGeometry(0.06, 8, 8);

  private drawn = false;
  private drawT = 0; // 0 = holstered, 1 = drawn
  private recoilT = 0; // 1 -> 0 kick decay
  private flashEnergy = 0;

  constructor(camera: THREE.Camera) {
    this.root.name = 'HalcyonUvLauncher';
    this.root.position.set(0.26, -0.68, -0.44);

    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x3b4048,
      metalness: 0.72,
      roughness: 0.36,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0x22262b,
      metalness: 0.65,
      roughness: 0.48,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xc9ab6e,
      metalness: 0.85,
      roughness: 0.28,
    });
    this.cartridgeMat = new THREE.MeshStandardMaterial({
      color: 0x9b6cff,
      emissive: 0x804eff,
      emissiveIntensity: 1.4,
      roughness: 0.25,
    });

    const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.092, 0.36), bodyMat);
    barrel.position.set(0, 0.04, -0.10);
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.018, 0.28), trimMat);
    topRail.position.set(0, 0.095, -0.11);
    const collar = new THREE.Mesh(new THREE.BoxGeometry(0.098, 0.108, 0.055), brassMat);
    collar.position.set(0, 0.04, -0.255);
    const muzzleBore = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.04, 14), trimMat);
    muzzleBore.rotation.x = Math.PI / 2;
    muzzleBore.position.set(0, 0.04, -0.285);
    const windowStripL = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.022, 0.11), this.cartridgeMat);
    windowStripL.position.set(-0.041, 0.048, -0.11);
    const windowStripR = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.022, 0.11), this.cartridgeMat);
    windowStripR.position.set(0.041, 0.048, -0.11);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.18, 0.082), trimMat);
    grip.position.set(0, -0.075, 0.03);
    grip.rotation.x = 0.24;
    const bounceLight = new THREE.PointLight(0xa4b4c4, 1.35, 1.4, 1.6);
    bounceLight.position.set(-0.18, 0.22, -0.18);

    this.muzzleLight = new THREE.PointLight(0xd9b8ff, 0, 12, 1.4);
    this.muzzleLight.position.set(0, 0.06, -0.38);

    this.root.add(barrel, topRail, collar, muzzleBore, windowStripL, windowStripR, grip, bounceLight, this.muzzleLight);
    this.root.visible = false;
    camera.add(this.root);
  }

  setDrawn(drawn: boolean): void {
    this.drawn = drawn;
    if (drawn) this.root.visible = true;
  }

  setAmmoGlow(ammo: number): void {
    this.cartridgeMat.emissiveIntensity = ammo > 0 ? 1.8 : 0.0;
    this.cartridgeMat.color.setHex(ammo > 0 ? 0x9b6cff : 0x2a2733);
  }

  triggerFire(): void {
    this.recoilT = 1.0;
    this.flashEnergy = 1.0;
    this.muzzleLight.intensity = 18.0;
    for (let i = 0; i < 5; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xd8c9ff,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(this.puffGeo, mat);
      mesh.position.set(
        (Math.random() - 0.5) * 0.05,
        0.06 + (Math.random() - 0.5) * 0.04,
        -0.3 - i * 0.05,
      );
      this.root.add(mesh);
      this.puffs.push({
        mesh,
        age: 0,
        life: 1.4,
        vx: (Math.random() - 0.5) * 0.22,
        vy: 0.28 + Math.random() * 0.18,
        vz: -0.35 - Math.random() * 0.25,
      });
    }
  }

  getFlashEnergy(): number {
    return this.flashEnergy;
  }

  update(dt: number, timeSec: number): void {
    const drawSpeed = this.drawn ? 1 / 0.28 : 1 / 0.22;
    this.drawT = THREE.MathUtils.clamp(this.drawT + (this.drawn ? dt : -dt) * drawSpeed, 0, 1);
    if (!this.drawn && this.drawT <= 0.001) {
      this.root.visible = false;
    }

    if (this.recoilT > 0) {
      this.recoilT = Math.max(0, this.recoilT - dt / 0.35);
    }
    if (this.flashEnergy > 0) {
      this.flashEnergy = Math.max(0, this.flashEnergy - dt / 0.55);
      this.muzzleLight.intensity = 18.0 * this.flashEnergy;
    } else {
      this.muzzleLight.intensity = 0;
    }

    const ease = this.drawT * this.drawT * (3 - 2 * this.drawT);
    const swayY = Math.sin(timeSec * 2.1) * 0.006 * ease;
    const recoilKick = this.recoilT * this.recoilT;
    this.root.position.set(
      0.26,
      THREE.MathUtils.lerp(-0.68, -0.22, ease) + swayY + recoilKick * 0.03,
      -0.48 + recoilKick * 0.09,
    );
    this.root.rotation.set(0.04 + recoilKick * 0.28, -0.14, recoilKick * -0.06);

    for (let i = this.puffs.length - 1; i >= 0; i--) {
      const p = this.puffs[i]!;
      p.age += dt;
      if (p.age >= p.life) {
        this.root.remove(p.mesh);
        (p.mesh.material as THREE.Material).dispose();
        this.puffs.splice(i, 1);
        continue;
      }
      const k = p.age / p.life;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.mesh.scale.setScalar(1 + k * 2.4);
      (p.mesh.material as THREE.MeshBasicMaterial).opacity = 0.55 * (1 - k);
    }
  }

  dispose(): void {
    for (const p of this.puffs) {
      this.root.remove(p.mesh);
      (p.mesh.material as THREE.Material).dispose();
    }
    this.puffs.length = 0;
    this.puffGeo.dispose();
    this.root.parent?.remove(this.root);
  }
}
