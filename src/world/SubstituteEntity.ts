/** Manages The Substitute entity instance (loads rigged Blender .glb + fallback silhouette, IdleStillness animation). */
import * as THREE from 'three';
import type { AssetLoader } from '../core/AssetLoader.ts';

export class SubstituteEntity {
  readonly group = new THREE.Group();
  private mixer: THREE.AnimationMixer | null = null;

  constructor() {
    this.group.name = 'TheSubstitute';
    this.group.visible = false;
  }

  async init(loader: AssetLoader): Promise<void> {
    const loaded = await loader.loadModel('the_substitute');
    if (loaded) {
      this.group.add(loaded.scene);
      if (loaded.animations.length > 0) {
        this.mixer = new THREE.AnimationMixer(loaded.scene);
        const clip = loaded.animations[0]!;
        const action = this.mixer.clipAction(clip);
        action.play();
      }
      return;
    }
    // Fallback uncanny ~2.08m silhouette if .glb has not been built
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1b1c1f, roughness: 0.85 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0x615650, roughness: 0.75 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.65, 0.22), darkMat);
    body.position.y = 0.86;
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.24, 14), skinMat);
    head.position.y = 1.94;
    this.group.add(body, head);
  }

  setSighting(visible: boolean, position?: [number, number, number], yaw = 0): void {
    this.group.visible = visible;
    if (position) {
      this.group.position.set(position[0], position[1], position[2]);
    }
    this.group.rotation.y = yaw;
  }

  update(dt: number): void {
    this.mixer?.update(dt);
  }
}
