/**
 * Manages live standing visitors at the reception glass using the verified 31-joint skeleton parity
 * across npc_student.glb, npc_student_female.glb, and npc_teacher.glb (docs/nightshift/02 Section 8).
 * Handles runtime clip retargeting, Bicycle Boy prop/circle, Ceiling Walker 1.58x pose,
 * desk-lamp reflection anomalies (layer 1), and single-tick DSLR distortion swaps.
 */
import * as THREE from 'three';
import type { AssetLoader } from '../core/AssetLoader.ts';
import type { DslrAnomalyKind, VisitorDossier } from './types.ts';

const STOP_POS = new THREE.Vector3(-0.2, 0, 4.95);
const SPAWN_POS = new THREE.Vector3(0.0, 0, 7.15);
const EXIT_PATH: readonly THREE.Vector3[] = [
  new THREE.Vector3(2.9, 0, 4.95),
  new THREE.Vector3(2.9, 0, 3.4),
  new THREE.Vector3(0, 0, 0.2),
];
const BIKE_RING: readonly THREE.Vector3[] = [
  new THREE.Vector3(-1.6, 0, 5.3),
  new THREE.Vector3(-0.2, 0, 6.2),
  new THREE.Vector3(1.4, 0, 5.3),
  STOP_POS,
];

export class VisitorBehaviorController {
  private readonly loader: AssetLoader;
  private readonly root = new THREE.Group();
  private readonly faceCache = new Map<string, THREE.Texture>();
  private readonly twistedCache = new Map<string, THREE.Texture>();
  private readonly texLoader = new THREE.TextureLoader();
  private teacherClips: THREE.AnimationClip[] | null = null;

  private activeGroup: THREE.Group | null = null;
  private activeDossier: VisitorDossier | null = null;
  private mixer: THREE.AnimationMixer | null = null;
  private walkAction: THREE.AnimationAction | null = null;
  private idleAction: THREE.AnimationAction | null = null;
  private bones = new Map<string, THREE.Object3D>();
  private faceMaterials: THREE.MeshStandardMaterial[] = [];
  private bodyMaterials: THREE.Material[] = [];
  private wheelMeshes: THREE.Object3D[] = [];
  private reflectionGhost: THREE.Group | null = null;
  private reflectionHeadOverlay: THREE.Mesh | null = null;
  private eyeGlowGroup: THREE.Group | null = null;

  private phase: 'hidden' | 'approaching' | 'stopped' | 'exiting' | 'dissolving' = 'hidden';
  private waypoints: THREE.Vector3[] = [];
  private waypointIdx = 0;
  private elapsed = 0;
  private dissolveT = 0;
  private headLagBuffer: number[] = [];
  private torsoLagBuffer: number[] = [];
  private savedFaceMaps: Array<{ mat: THREE.MeshStandardMaterial; map: THREE.Texture | null }> = [];
  private onArrivedCb: (() => void) | null = null;

  constructor(scene: THREE.Scene, loader: AssetLoader) {
    this.loader = loader;
    this.root.name = 'NightShiftVisitorRoot';
    scene.add(this.root);
  }

  getActiveDossier(): VisitorDossier | null {
    return this.activeDossier;
  }

  getPhase(): string {
    return this.phase;
  }

  getVisitorWorldPos(): THREE.Vector3 {
    return this.activeGroup ? this.activeGroup.position.clone() : STOP_POS.clone();
  }

  private getFaceTexture(faceKey: string): THREE.Texture | null {
    if (typeof document === 'undefined') return null;
    const cached = this.faceCache.get(faceKey);
    if (cached) return cached;
    const tex = this.texLoader.load(`/assets/textures/npcs/face_${faceKey}.png`);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.flipY = false;
    this.faceCache.set(faceKey, tex);
    return tex;
  }

  private getTwistedFaceTexture(faceKey: string): THREE.Texture | null {
    if (typeof document === 'undefined') return null;
    const cached = this.twistedCache.get(faceKey);
    if (cached) return cached;
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    if (!ctx) return null;
    // Pale sickly grey-ochre base with hollowed black eyes & stretched grin (works even before img decode!)
    ctx.fillStyle = '#9e978f';
    ctx.fillRect(0, 0, 128, 128);
    const grad = ctx.createRadialGradient(64, 58, 12, 64, 64, 72);
    grad.addColorStop(0, 'rgba(205, 198, 188, 0.92)');
    grad.addColorStop(1, 'rgba(18, 14, 16, 0.96)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    // Hollow vertical eye sockets
    ctx.fillStyle = '#050507';
    ctx.beginPath();
    ctx.ellipse(42, 48, 11, 16, -0.08, 0, Math.PI * 2);
    ctx.ellipse(86, 48, 11, 16, 0.08, 0, Math.PI * 2);
    ctx.fill();
    // Pinpoint dead white glints
    ctx.fillStyle = '#d8e4e8';
    ctx.fillRect(41, 46, 2, 2);
    ctx.fillRect(85, 46, 2, 2);
    // Stretched vertical-tall dark mouth
    ctx.fillStyle = '#090608';
    ctx.beginPath();
    ctx.ellipse(64, 92, 28, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6f6560';
    ctx.lineWidth = 2;
    for (let x = 44; x <= 84; x += 6) {
      ctx.beginPath();
      ctx.moveTo(x, 76);
      ctx.lineTo(x, 86);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.flipY = false;
    tex.needsUpdate = true;
    this.twistedCache.set(faceKey, tex);
    return tex;
  }

  private async ensureTeacherClips(): Promise<THREE.AnimationClip[]> {
    if (this.teacherClips) return this.teacherClips;
    const loaded = await this.loader.loadModel('npc_teacher');
    if (loaded && loaded.animations.length > 0) {
      this.teacherClips = loaded.animations.map((c) => c.clone());
    } else {
      this.teacherClips = [];
    }
    return this.teacherClips;
  }

  private retargetClip(clip: THREE.AnimationClip, isStudent: boolean): THREE.AnimationClip {
    const tracks: THREE.KeyframeTrack[] = [];
    for (const tr of clip.tracks) {
      if (tr.name.endsWith('.position')) {
        if (tr.name.includes('Hips') && isStudent) {
          const cloned = tr.clone();
          for (let i = 0; i < cloned.values.length; i++) {
            cloned.values[i] = (cloned.values[i] ?? 0) * 0.92;
          }
          tracks.push(cloned);
        }
        continue;
      }
      tracks.push(tr.clone());
    }
    return new THREE.AnimationClip(clip.name, clip.duration, tracks);
  }

  async spawnVisitor(
    dossier: VisitorDossier,
    startStopped: boolean,
    onArrived: () => void,
  ): Promise<void> {
    this.clear();
    this.activeDossier = dossier;
    this.onArrivedCb = onArrived;
    this.elapsed = 0;
    this.headLagBuffer = [];
    this.torsoLagBuffer = [];
    this.wheelMeshes = [];
    this.faceMaterials = [];
    this.bodyMaterials = [];
    this.bones.clear();

    const group = new THREE.Group();
    group.name = `Visitor_${dossier.id}`;
    group.scale.setScalar(dossier.visual.heightScale);

    const loaded = await this.loader.loadModel(dossier.visual.modelId);
    if (loaded) {
      loaded.scene.rotation.y = Math.PI; // Align Blender -Y front to Three.js -Z
      loaded.scene.traverse((child) => {
        if ((child as THREE.Bone).isBone || child.name) {
          this.bones.set(child.name, child);
        }
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          mesh.frustumCulled = false;
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          const clonedMats = mats.map((m) => {
            if (!m) return m;
            const copy = m.clone() as THREE.MeshStandardMaterial;
            const nm = copy.name.toLowerCase();
            if (copy.map) {
              copy.map.magFilter = THREE.NearestFilter;
              copy.map.minFilter = THREE.NearestFilter;
              copy.map.generateMipmaps = false;
            }
            if (nm.includes('face')) {
              const ftex = this.getFaceTexture(dossier.visual.faceTextureKey);
              if (ftex) copy.map = ftex;
              copy.color.setHex(0xffffff);
              copy.roughness = 0.88;
              this.faceMaterials.push(copy);
            } else if (nm.includes('hair')) {
              copy.color.setHex(dossier.visual.hairColor).lerp(new THREE.Color(0xffffff), 0.3);
            } else if (nm.includes('blazerfront')) {
              copy.color.setHex(0xd4d6d8).lerp(new THREE.Color(dossier.visual.blazerColor), 0.25);
            } else if (nm.includes('cloth')) {
              copy.color.setHex(dossier.visual.blazerColor).lerp(new THREE.Color(0xffffff), 0.26);
            } else if (nm.includes('trousers')) {
              copy.color.setHex(dossier.visual.trousersColor).lerp(new THREE.Color(0xffffff), 0.32);
            } else if (nm.includes('skin')) {
              copy.color.setHex(dossier.visual.skinColor);
            }
            copy.side = THREE.DoubleSide;
            copy.needsUpdate = true;
            this.bodyMaterials.push(copy);
            return copy;
          });
          mesh.material = Array.isArray(mesh.material) ? clonedMats : clonedMats[0]!;
        }
      });
      group.add(loaded.scene);

      // Retarget TeacherIdle / TeacherWalk onto students via shared 31-joint skeleton
      const tClips = await this.ensureTeacherClips();
      const isStudent = dossier.visual.modelId !== 'npc_teacher';
      const walkSrc = tClips.find((c) => /teacherwalk/i.test(c.name));
      const idleSrc = tClips.find((c) => /teacheridle/i.test(c.name));
      this.mixer = new THREE.AnimationMixer(loaded.scene);
      if (walkSrc) {
        this.walkAction = this.mixer.clipAction(this.retargetClip(walkSrc, isStudent));
        this.walkAction.setLoop(THREE.LoopRepeat, Infinity);
      }
      if (idleSrc) {
        this.idleAction = this.mixer.clipAction(this.retargetClip(idleSrc, isStudent));
        this.idleAction.setLoop(THREE.LoopRepeat, Infinity);
      }
      if (startStopped) {
        this.idleAction?.play();
      } else {
        this.walkAction?.play();
      }
    } else {
      const fbMat = new THREE.MeshStandardMaterial({ color: dossier.visual.blazerColor, roughness: 0.9 });
      const fb = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.65, 0.28), fbMat);
      fb.position.y = 0.82;
      this.bodyMaterials.push(fbMat);
      group.add(fb);
    }

    // Procedural props (Bicycle Boy tiny red bike / Perfect Visitor navy scarf & folder)
    let bikeOffsetY = 0;
    if (dossier.visual.propPreset === 'tiny_red_bike') {
      bikeOffsetY = 0.24;
      this.attachTinyRedBike(group, -bikeOffsetY);
    } else if (dossier.visual.propPreset === 'navy_scarf_folder') {
      this.attachPerfectVisitorProps(group);
    }

    // Eye glow overlay (hidden live; enabled during DSLR snapshot when dslrAnomaly === 'eye_glow')
    this.eyeGlowGroup = new THREE.Group();
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffd27d });
    const eyeGeo = new THREE.SphereGeometry(0.018, 8, 8);
    const eL = new THREE.Mesh(eyeGeo, eyeMat);
    const eR = new THREE.Mesh(eyeGeo, eyeMat);
    eL.position.set(-0.045, 1.54, -0.14);
    eR.position.set(0.045, 1.54, -0.14);
    this.eyeGlowGroup.add(eL, eR);
    this.eyeGlowGroup.visible = false;
    group.add(this.eyeGlowGroup);

    // Layer-1 reflection-only anomaly hint (only visible through GlassReflectionController mirror camera)
    if (dossier.reflectionAnomaly !== 'none') {
      this.attachReflectionAnomalyOverlay(dossier);
    }

    // Slight elongated arm scaling for Ceiling Walker
    if (dossier.visual.posePreset === 'ceiling_walker') {
      for (const boneName of ['LowerArm.L', 'LowerArm.R', 'UpperArm.L', 'UpperArm.R']) {
        const b = this.bones.get(boneName);
        if (b) b.scale.set(1, 1.22, 1);
      }
    }

    this.activeGroup = group;
    this.root.add(group);

    if (startStopped) {
      group.position.set(STOP_POS.x, bikeOffsetY, STOP_POS.z);
      group.rotation.y = 0; // faces -Z toward Daniel
      this.phase = 'stopped';
      this.onArrivedCb?.();
    } else {
      group.position.set(SPAWN_POS.x, bikeOffsetY, SPAWN_POS.z);
      this.waypoints = dossier.circleOnApproach ? [...BIKE_RING] : [STOP_POS];
      this.waypointIdx = 0;
      this.phase = 'approaching';
    }
  }

  private attachTinyRedBike(parent: THREE.Group, yOffset = 0): void {
    const bike = new THREE.Group();
    bike.position.y = yOffset;
    const redMat = new THREE.MeshStandardMaterial({
      color: 0xcc2b2b,
      emissive: 0x3b0909,
      roughness: 0.4,
      metalness: 0.28,
    });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x18191b, roughness: 0.9 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd0d6da, metalness: 0.85, roughness: 0.22 });

    const wheelGeo = new THREE.TorusGeometry(0.24, 0.036, 8, 20);
    const frontWheel = new THREE.Mesh(wheelGeo, tireMat);
    frontWheel.position.set(0, 0.28, -0.38);
    frontWheel.rotation.y = Math.PI / 2;
    const rearWheel = new THREE.Mesh(wheelGeo, tireMat);
    rearWheel.position.set(0, 0.28, 0.34);
    rearWheel.rotation.y = Math.PI / 2;
    this.wheelMeshes.push(frontWheel, rearWheel);

    const frameBar = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.72), redMat);
    frameBar.position.set(0, 0.54, -0.02);
    const fork = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.78, 0.055), redMat);
    fork.position.set(0, 0.72, -0.34);
    fork.rotation.x = 0.16;
    const handleBar = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.042, 0.042), chromeMat);
    handleBar.position.set(0, 1.1, -0.28);
    const bell = new THREE.Mesh(
      new THREE.SphereGeometry(0.052, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xe0bd64, emissive: 0x3a2c0c, metalness: 0.85, roughness: 0.2 }),
    );
    bell.position.set(0.18, 1.16, -0.28);

    bike.add(frontWheel, rearWheel, frameBar, fork, handleBar, bell);
    parent.add(bike);
  }

  private attachPerfectVisitorProps(parent: THREE.Group): void {
    const scarf = new THREE.Mesh(
      new THREE.TorusGeometry(0.086, 0.022, 8, 18),
      new THREE.MeshStandardMaterial({ color: 0x1a283d, roughness: 0.88 }),
    );
    scarf.rotation.x = Math.PI / 2;
    scarf.position.set(0, 1.35, 0.01);
    const folder = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.32, 0.025),
      new THREE.MeshStandardMaterial({ color: 0x263242, roughness: 0.75 }),
    );
    folder.position.set(0.19, 1.05, -0.14);
    folder.rotation.set(0.2, -0.25, 0.15);
    parent.add(scarf, folder);
  }

  private attachReflectionAnomalyOverlay(dossier: VisitorDossier): void {
    const ghost = new THREE.Group();
    if (dossier.reflectionAnomaly === 'staring_while_away') {
      const mat = new THREE.MeshBasicMaterial({
        map: this.getTwistedFaceTexture(dossier.visual.faceTextureKey) ?? undefined,
        color: 0xd8e4ea,
        transparent: true,
        opacity: 0.82,
      });
      const headQuad = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.34), mat);
      headQuad.position.set(-0.2, 1.66, 4.14);
      headQuad.rotation.y = Math.PI;
      headQuad.layers.set(1);
      this.reflectionHeadOverlay = headQuad;
      ghost.add(headQuad);
    } else if (dossier.reflectionAnomaly === 'lagged_head' || dossier.reflectionAnomaly === 'extra_figure') {
      const sil = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 2.05, 0.24),
        new THREE.MeshBasicMaterial({ color: 0x050608, transparent: true, opacity: 0.88 }),
      );
      sil.position.set(-0.75, 1.02, 4.14);
      sil.layers.set(1);
      ghost.add(sil);
    }
    this.reflectionGhost = ghost;
    this.root.add(ghost);
  }

  triggerExit(): void {
    if (!this.activeGroup) return;
    this.phase = 'exiting';
    this.waypoints = [...EXIT_PATH];
    this.waypointIdx = 0;
    this.idleAction?.stop();
    this.walkAction?.reset().play();
  }

  triggerFlareDissolve(): void {
    if (!this.activeGroup) return;
    this.phase = 'dissolving';
    this.dissolveT = 0;
    for (const m of this.bodyMaterials) {
      m.transparent = true;
      m.depthWrite = false;
    }
  }

  /** Swaps face/eye layer exclusively for the single-tick DSLR render frame. */
  prepareDslrAnomaly(kind: DslrAnomalyKind): void {
    if (!this.activeDossier || kind === 'none') return;
    if (kind === 'twisted_expression') {
      this.savedFaceMaps = this.faceMaterials.map((mat) => ({ mat, map: mat.map }));
      const twisted = this.getTwistedFaceTexture(this.activeDossier.visual.faceTextureKey);
      if (twisted) {
        for (const mat of this.faceMaterials) {
          mat.map = twisted;
          mat.needsUpdate = true;
        }
      }
    } else if (kind === 'eye_glow' && this.eyeGlowGroup) {
      this.eyeGlowGroup.visible = true;
    }
  }

  restoreAfterDslr(): void {
    if (this.savedFaceMaps.length > 0) {
      for (const s of this.savedFaceMaps) {
        s.mat.map = s.map;
        s.mat.needsUpdate = true;
      }
      this.savedFaceMaps = [];
    }
    if (this.eyeGlowGroup) {
      this.eyeGlowGroup.visible = false;
    }
  }

  update(dt: number, deskLampOn: boolean): void {
    this.elapsed += dt;
    this.mixer?.update(dt);

    // Subtle reflection anomaly visibility driven by Desk Lamp ON state
    if (this.reflectionGhost) {
      this.reflectionGhost.visible = deskLampOn && this.phase === 'stopped';
      if (this.reflectionHeadOverlay && this.reflectionGhost.visible) {
        (this.reflectionHeadOverlay.material as THREE.MeshBasicMaterial).opacity =
          0.35 + Math.sin(this.elapsed * 2.5) * 0.08;
      }
    }

    if (!this.activeGroup || !this.activeDossier) return;

    if (this.phase === 'approaching' || this.phase === 'exiting') {
      const target = this.waypoints[this.waypointIdx];
      if (target) {
        const dx = target.x - this.activeGroup.position.x;
        const dz = target.z - this.activeGroup.position.z;
        const dist = Math.hypot(dx, dz);
        const speed = this.phase === 'exiting' ? 1.85 : this.activeDossier.approachSpeed;
        if (dist <= 0.1) {
          this.waypointIdx += 1;
          if (this.waypointIdx >= this.waypoints.length) {
            if (this.phase === 'approaching') {
              this.activeGroup.position.copy(STOP_POS);
              this.activeGroup.rotation.y = 0;
              this.walkAction?.stop();
              this.idleAction?.reset().play();
              this.phase = 'stopped';
              this.onArrivedCb?.();
            } else {
              this.clear();
            }
            return;
          }
        } else {
          this.activeGroup.position.x += (dx / dist) * speed * dt;
          this.activeGroup.position.z += (dz / dist) * speed * dt;
          this.activeGroup.rotation.y = Math.atan2(-dx, -dz);
        }
      }
      for (const w of this.wheelMeshes) {
        w.rotation.x += dt * 7.5;
      }
    } else if (this.phase === 'stopped') {
      this.applyStoppedPose(dt);
    } else if (this.phase === 'dissolving') {
      this.dissolveT += dt / 1.8;
      const alpha = Math.max(0, 1 - this.dissolveT);
      for (const m of this.bodyMaterials) {
        m.opacity = alpha;
      }
      this.activeGroup.position.y += dt * 0.28;
      if (this.dissolveT >= 1) {
        this.clear();
      }
    }
  }

  private applyStoppedPose(dt: number): void {
    if (!this.activeDossier || !this.activeGroup) return;
    const t = this.elapsed;
    const preset = this.activeDossier.visual.posePreset;
    const torso = this.bones.get('Torso');
    const abdomen = this.bones.get('Abdomen');
    const neck = this.bones.get('Neck');
    const head = this.bones.get('Head');
    const hips = this.bones.get('Hips');
    const shL = this.bones.get('Shoulder.L');
    const shR = this.bones.get('Shoulder.R');
    const legL = this.bones.get('UpperLeg.L');
    const legR = this.bones.get('UpperLeg.R');

    // Keep subtle alive breathing
    if (torso) torso.rotation.x = Math.sin(t * 2.1) * 0.025;

    if (preset === 'nervous_fidget') {
      if (shL) shL.rotation.z = 0.05;
      if (shR) shR.rotation.z = -0.05;
      if (head) head.rotation.y = Math.sin(t * 1.9) * 0.22;
      if (torso) torso.rotation.x += 0.04;
    } else if (preset === 'bicycle_boy_s1') {
      if (hips) hips.position.y -= 0.002 * Math.sin(t * 4);
      if (legL) legL.rotation.x = Math.sin(t * 7.5) * 0.44;
      if (legR) legR.rotation.x = -Math.sin(t * 7.5) * 0.44;
      for (const w of this.wheelMeshes) w.rotation.x += dt * 4.5;
    } else if (preset === 'ceiling_walker') {
      const torsoYaw = Math.sin(t * 0.9) * 0.26;
      this.torsoLagBuffer.push(torsoYaw);
      if (this.torsoLagBuffer.length > 30) this.torsoLagBuffer.shift();
      if (abdomen) abdomen.rotation.x = 0.34;
      if (torso) {
        torso.rotation.x = 0.42;
        torso.rotation.y = torsoYaw;
      }
      if (neck) neck.rotation.x = -0.36;
      if (head) head.rotation.y = this.torsoLagBuffer[0] ?? 0;
    } else if (preset === 'perfect_visitor') {
      // Live Elena politely glances ±26° sideways while reflection stares straight at Daniel!
      if (torso) torso.rotation.x = -0.03;
      if (head) {
        head.rotation.y = Math.sin(t * 0.65) * 0.46; // ±26°
        head.rotation.z = 0.11;
      }
    } else if (this.activeDossier.reflectionAnomaly === 'lagged_head') {
      const yaw = Math.sin(t * 1.1) * 0.25;
      this.headLagBuffer.push(yaw);
      if (this.headLagBuffer.length > 66) this.headLagBuffer.shift();
      if (head) head.rotation.y = yaw;
    }
  }

  clear(): void {
    if (this.activeGroup) {
      this.root.remove(this.activeGroup);
      this.activeGroup = null;
    }
    if (this.reflectionGhost) {
      this.root.remove(this.reflectionGhost);
      this.reflectionGhost = null;
      this.reflectionHeadOverlay = null;
    }
    for (const m of this.bodyMaterials) m.dispose();
    this.bodyMaterials = [];
    this.faceMaterials = [];
    this.mixer?.stopAllAction();
    this.mixer = null;
    this.walkAction = null;
    this.idleAction = null;
    this.activeDossier = null;
    this.phase = 'hidden';
  }

  dispose(): void {
    this.clear();
    for (const t of this.faceCache.values()) t.dispose();
    for (const t of this.twistedCache.values()) t.dispose();
    this.faceCache.clear();
    this.twistedCache.clear();
    this.root.parent?.remove(this.root);
  }
}
