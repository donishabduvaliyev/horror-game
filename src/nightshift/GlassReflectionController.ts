/**
 * Reception Glass Reflection Controller (docs/nightshift/02_MAP_LIGHTING_AND_VISUAL_SYSTEMS.md Section 6).
 * Uses a 512x256 WebGLRenderTarget updated at 30 Hz while Daniel is inside the booth.
 * Desk Lamp ON -> reflectionOpacity 0.44 (reveals impossible reflections); OFF -> 0.04.
 */
import * as THREE from 'three';

export class GlassReflectionController {
  private readonly target: THREE.WebGLRenderTarget;
  private readonly mirrorCam: THREE.PerspectiveCamera;
  private frameCounter = 0;
  private currentOpacity = 0;
  private overlayMesh: THREE.Mesh | null = null;

  constructor() {
    this.target = new THREE.WebGLRenderTarget(512, 256, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: true,
    });
    this.mirrorCam = new THREE.PerspectiveCamera(62, 512 / 256, 0.1, 30);
    this.mirrorCam.layers.enable(0);
    this.mirrorCam.layers.enable(1);
    this.mirrorCam.layers.disable(2);
  }

  attachOverlay(overlayMesh: THREE.Mesh): void {
    this.overlayMesh = overlayMesh;
    const mat = overlayMesh.material as THREE.MeshBasicMaterial;
    const tex = this.target.texture;
    tex.wrapS = THREE.RepeatWrapping;
    tex.repeat.x = -1;
    tex.offset.x = 1;
    mat.map = tex;
    mat.transparent = true;
    mat.blending = THREE.AdditiveBlending;
    mat.depthWrite = false;
    mat.needsUpdate = true;
  }

  getOpacity(): number {
    return this.currentOpacity;
  }

  update(
    renderer: THREE.WebGLRenderer,
    scene: THREE.Scene,
    playerCam: THREE.PerspectiveCamera,
    deskLampOn: boolean,
    dt: number,
  ): void {
    if (!this.overlayMesh) return;

    const targetOpacity = deskLampOn ? 0.18 : 0.02;
    this.currentOpacity += (targetOpacity - this.currentOpacity) * Math.min(1, dt * 8.0);
    const mat = this.overlayMesh.material as THREE.MeshBasicMaterial;
    mat.opacity = this.currentOpacity;

    // Render mirror only when inside booth facing glass & every 2nd frame (30 Hz)
    if (playerCam.position.z >= 4.15 || this.currentOpacity < 0.02) return;
    this.frameCounter = (this.frameCounter + 1) % 2;
    if (this.frameCounter !== 0) return;

    const planeZ = 4.2;
    const fwd = new THREE.Vector3();
    playerCam.getWorldDirection(fwd);
    this.mirrorCam.position.set(
      playerCam.position.x,
      playerCam.position.y,
      2 * planeZ - playerCam.position.z,
    );
    const lookTarget = new THREE.Vector3(
      playerCam.position.x + fwd.x * 4.0,
      playerCam.position.y + fwd.y * 4.0,
      2 * planeZ - (playerCam.position.z + fwd.z * 4.0),
    );
    this.mirrorCam.lookAt(lookTarget);

    const prevVis = this.overlayMesh.visible;
    const prevTarget = renderer.getRenderTarget();
    this.overlayMesh.visible = false;
    renderer.setRenderTarget(this.target);
    renderer.render(scene, this.mirrorCam);
    renderer.setRenderTarget(prevTarget);
    this.overlayMesh.visible = prevVis;
  }

  dispose(): void {
    this.target.dispose();
    this.overlayMesh = null;
  }
}
