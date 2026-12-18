/** Active DSLR Inspection Camera: Shot List, dual-capture anomaly (Disappearing Chair), and gallery mutations. */
import * as THREE from 'three';
import { INITIAL_SHOT_LIST, type ShotTargetId } from '../core/GameState.ts';

export interface CapturedPhoto {
  readonly id: string;
  readonly targetId: ShotTargetId | null;
  readonly label: string;
  readonly capturedAt: number;
  readonly primaryDataUrl: string;
  readonly secondaryDataUrl: string;
  readonly hasDisappearingAnomaly: boolean;
  readonly openCount: number;
  readonly clueId?: string;
  readonly clueCaption?: string;
  readonly unauthorizedStage?: 3 | 4 | 5;
}

export class PhotoAnomalySystem {
  private photos: CapturedPhoto[] = [];

  getPhotos(): readonly CapturedPhoto[] {
    return this.photos;
  }

  hydratePhotos(saved: readonly CapturedPhoto[]): void {
    this.photos = [...saved];
  }

  getShotListStatus(photographedTargets: readonly ShotTargetId[]): Array<{
    id: ShotTargetId;
    label: string;
    done: boolean;
  }> {
    return INITIAL_SHOT_LIST.map((item) => ({
      ...item,
      done: photographedTargets.includes(item.id),
    }));
  }

  /** Determine if the target zone is reasonably framed inside the DSLR viewfinder. */
  isTargetFramed(
    camera: THREE.Camera,
    zoneCenter: THREE.Vector3 | undefined,
    maxDistance = 12,
  ): boolean {
    if (!zoneCenter) return false;
    const dist = camera.position.distanceTo(zoneCenter);
    if (dist > maxDistance) return false;
    const camDir = new THREE.Vector3();
    camera.getWorldDirection(camDir);
    const toZone = zoneCenter.clone().sub(camera.position).normalize();
    return camDir.dot(toZone) > 0.35;
  }

  /**
   * Capture a DSLR photograph. When `anomalyObj` is provided for the Classroom 204 beat,
   * temporarily shows the chair for frame #1 (`primaryDataUrl`), hides it for frame #2 (`secondaryDataUrl`),
   * and restores its invisible live state before returning.
   */
  capturePhoto(
    renderFrame: () => string,
    targetId: ShotTargetId | null,
    label: string,
    anomalyObj?: THREE.Object3D,
    now = Date.now(),
    clueMeta?: { id: string; caption: string },
    subtleMode = false,
  ): CapturedPhoto {
    let primaryDataUrl: string;
    let secondaryDataUrl: string;
    const isDisappearing = Boolean(anomalyObj) && (!clueMeta || clueMeta.id === 'clue_204_chair');

    if (anomalyObj) {
      const prevVisible = anomalyObj.visible;
      const savedMaterials: Array<{
        mat: THREE.Material;
        opacity: number;
        transparent: boolean;
      }> = [];
      if (subtleMode) {
        anomalyObj.traverse((child) => {
          if (child instanceof THREE.Mesh && child.material instanceof THREE.Material) {
            savedMaterials.push({
              mat: child.material,
              opacity: child.material.opacity,
              transparent: child.material.transparent,
            });
            child.material.transparent = true;
            child.material.opacity = Math.min(child.material.opacity, 0.34);
          }
        });
      }
      anomalyObj.visible = true;
      primaryDataUrl = renderFrame();
      for (const saved of savedMaterials) {
        saved.mat.opacity = saved.opacity;
        saved.mat.transparent = saved.transparent;
      }
      if (isDisappearing) {
        anomalyObj.visible = false;
        secondaryDataUrl = renderFrame();
      } else {
        secondaryDataUrl = primaryDataUrl;
      }
      anomalyObj.visible = prevVisible;
    } else {
      primaryDataUrl = renderFrame();
      secondaryDataUrl = primaryDataUrl;
    }

    const photo: CapturedPhoto = {
      id: `img_${now}_${this.photos.length + 1}`,
      targetId,
      label,
      capturedAt: now,
      primaryDataUrl,
      secondaryDataUrl,
      hasDisappearingAnomaly: isDisappearing,
      openCount: 0,
      ...(clueMeta ? { clueId: clueMeta.id, clueCaption: clueMeta.caption } : {}),
    };
    this.photos = [...this.photos, photo];
    return photo;
  }

  /**
   * On first preview right after shooting, returns `primaryDataUrl` (chair visible).
   * Once viewed again in the Gallery (`openCount >= 1`), returns `secondaryDataUrl` (chair vanished).
   */
  markPhotoOpened(photoId: string): { photo: CapturedPhoto; displayUrl: string } | null {
    const idx = this.photos.findIndex((p) => p.id === photoId);
    if (idx < 0) return null;
    const existing = this.photos[idx]!;
    const updated: CapturedPhoto = { ...existing, openCount: existing.openCount + 1 };
    this.photos = [
      ...this.photos.slice(0, idx),
      updated,
      ...this.photos.slice(idx + 1),
    ];
    const displayUrl =
      updated.hasDisappearingAnomaly && updated.openCount >= 2
        ? updated.secondaryDataUrl
        : updated.primaryDataUrl;
    return { photo: updated, displayUrl };
  }

  getDisplayUrl(photo: CapturedPhoto): string {
    return photo.hasDisappearingAnomaly && photo.openCount >= 2
      ? photo.secondaryDataUrl
      : photo.primaryDataUrl;
  }

  injectUnauthorizedPhoto(
    stage: 3 | 4 | 5,
    label: string,
    caption: string,
    now = Date.now(),
  ): CapturedPhoto {
    const existing = this.photos.find((p) => p.unauthorizedStage === stage);
    if (existing) return existing;

    const url = createUnauthorizedFrameDataUrl(stage);
    const photo: CapturedPhoto = {
      id: `unauth_${stage}_${now}`,
      targetId: null,
      label,
      capturedAt: now,
      primaryDataUrl: url,
      secondaryDataUrl: url,
      hasDisappearingAnomaly: false,
      openCount: 0,
      clueId: `unauth_stage_${stage}`,
      clueCaption: caption,
      unauthorizedStage: stage,
    };
    this.photos = [...this.photos, photo];
    return photo;
  }
}

function createUnauthorizedFrameDataUrl(stage: 3 | 4 | 5): string {
  const stamp =
    stage === 3
      ? '1994-11-14 · UNAUTHORIZED'
      : stage === 4
        ? '1994-11-14 · SEAT 21'
        : 'FINAL FRAME · BEHIND YOU';

  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 200;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = stage === 5 ? '#120b0b' : '#0b1011';
      ctx.fillRect(0, 0, 320, 200);
      // Faint architectural frame lines
      ctx.strokeStyle = 'rgba(130,155,150,0.22)';
      ctx.lineWidth = 2;
      if (stage === 3) {
        ctx.strokeRect(86, 28, 148, 118);
        ctx.beginPath();
        ctx.moveTo(160, 28);
        ctx.lineTo(160, 146);
        ctx.stroke();
      } else if (stage === 4) {
        ctx.fillStyle = 'rgba(65,48,32,0.45)';
        ctx.fillRect(105, 134, 110, 42);
      } else {
        ctx.strokeStyle = 'rgba(160,60,60,0.22)';
        ctx.strokeRect(20, 16, 280, 168);
      }

      const drawSilhouette = (cx: number, topY: number, scale: number, alpha: number): void => {
        ctx.fillStyle = `rgba(10, 12, 14, ${alpha})`;
        ctx.beginPath();
        ctx.ellipse(cx, topY + 22 * scale, 13 * scale, 16 * scale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(cx - 20 * scale, topY + 38 * scale, 40 * scale, 110 * scale);
      };

      if (stage === 3) {
        drawSilhouette(192, 34, 0.95, 0.94);
      } else if (stage === 4) {
        drawSilhouette(160, 24, 1.05, 0.96);
        // Camera strap glint
        ctx.strokeStyle = '#9aa8a4';
        ctx.beginPath();
        ctx.moveTo(146, 72);
        ctx.lineTo(172, 116);
        ctx.stroke();
      } else {
        // Two identical figures: Daniel standing directly behind Daniel
        drawSilhouette(148, 22, 1.04, 0.95);
        drawSilhouette(172, 36, 0.92, 0.85);
      }

      // Film grain dots
      for (let i = 0; i < 220; i++) {
        const gx = (i * 73) % 320;
        const gy = (i * 47) % 200;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.12)';
        ctx.fillRect(gx, gy, 2, 2);
      }

      ctx.fillStyle = '#d95757';
      ctx.font = 'bold 11px monospace';
      ctx.fillText(stamp, 14, 186);
      return canvas.toDataURL('image/jpeg', 0.84);
    }
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><rect width="320" height="200" fill="#0d1112"/><ellipse cx="152" cy="54" rx="14" ry="18" fill="#050607"/><rect x="132" y="72" width="40" height="96" fill="#050607"/>${stage === 5 ? '<ellipse cx="174" cy="64" rx="12" ry="16" fill="#150808"/><rect x="156" y="80" width="36" height="86" fill="#150808"/>' : ''}<text x="14" y="186" fill="#d95757" font-family="monospace" font-size="11">${stamp}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
