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
  ): CapturedPhoto {
    let primaryDataUrl: string;
    let secondaryDataUrl: string;
    const isDisappearing = Boolean(anomalyObj) && (!clueMeta || clueMeta.id === 'clue_204_chair');

    if (anomalyObj) {
      const prevVisible = anomalyObj.visible;
      anomalyObj.visible = true;
      primaryDataUrl = renderFrame();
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
}
