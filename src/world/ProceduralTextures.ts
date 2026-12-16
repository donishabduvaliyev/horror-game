/** Cached Canvas2D PBR textures & dynamic bilingual 3D signage/badges. */
import * as THREE from 'three';
import { getTranslations } from '../i18n/I18nManager.ts';
import type { Language } from '../i18n/types.ts';

const textureCache = new Map<string, THREE.CanvasTexture>();

function createCanvas(width = 512, height = width): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable');
  return [canvas, ctx];
}

function drawFittedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  fontBuilder: (px: number) => string,
  startPx: number,
  minPx: number,
): void {
  let px = startPx;
  ctx.font = fontBuilder(px);
  while (px > minPx && ctx.measureText(text).width > maxWidth) {
    px -= 2;
    ctx.font = fontBuilder(px);
  }
  ctx.fillText(text, x, y, maxWidth);
}

function finalizeTexture(
  cacheKey: string,
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  srgb = true,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  textureCache.set(cacheKey, tex);
  return tex;
}

export class ProceduralTextures {
  static createTerrazzo(repeatX = 4, repeatY = 4): THREE.CanvasTexture {
    const key = `terrazzo:${repeatX}x${repeatY}`;
    const cached = textureCache.get(key);
    if (cached) return cached;

    const [canvas, ctx] = createCanvas(512);
    ctx.fillStyle = '#8b887f';
    ctx.fillRect(0, 0, 512, 512);

    const chips = ['#5b5a54', '#a7a49b', '#6d6b64', '#b8b4aa', '#3f403c'];
    let seed = 42;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 0xffffffff;
    };

    for (let i = 0; i < 1600; i++) {
      ctx.fillStyle = chips[Math.floor(rand() * chips.length)]!;
      ctx.fillRect(rand() * 512, rand() * 512, 2 + rand() * 5, 2 + rand() * 4);
    }

    ctx.strokeStyle = 'rgba(40,40,36,0.28)';
    ctx.lineWidth = 2;
    for (let g = 0; g <= 512; g += 128) {
      ctx.beginPath();
      ctx.moveTo(g, 0);
      ctx.lineTo(g, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, g);
      ctx.lineTo(512, g);
      ctx.stroke();
    }
    return finalizeTexture(key, canvas, repeatX, repeatY, true);
  }

  static createTerrazzoRoughness(repeatX = 4, repeatY = 4): THREE.CanvasTexture {
    const key = `terrazzo_r:${repeatX}x${repeatY}`;
    const cached = textureCache.get(key);
    if (cached) return cached;

    const [canvas, ctx] = createCanvas(512);
    ctx.fillStyle = '#686868';
    ctx.fillRect(0, 0, 512, 512);
    let seed = 77;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 0xffffffff;
    };
    for (let i = 0; i < 650; i++) {
      const v = Math.floor(80 + rand() * 65);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(rand() * 512, rand() * 512, 3 + rand() * 12, 3 + rand() * 12);
    }
    ctx.strokeStyle = '#c8c8c8';
    ctx.lineWidth = 3;
    for (let g = 0; g <= 512; g += 128) {
      ctx.beginPath();
      ctx.moveTo(g, 0);
      ctx.lineTo(g, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, g);
      ctx.lineTo(512, g);
      ctx.stroke();
    }
    return finalizeTexture(key, canvas, repeatX, repeatY, false);
  }

  static createCinderblockSage(repeatX = 3, repeatY = 2): THREE.CanvasTexture {
    const key = `cinder_sage:${repeatX}x${repeatY}`;
    const cached = textureCache.get(key);
    if (cached) return cached;

    const [canvas, ctx] = createCanvas(512);
    ctx.fillStyle = '#7e8c7f';
    ctx.fillRect(0, 0, 512, 512);

    ctx.fillStyle = '#8d8b7d';
    ctx.fillRect(0, 310, 512, 202);
    ctx.fillStyle = '#4e5450';
    ctx.fillRect(0, 304, 512, 8);

    ctx.strokeStyle = 'rgba(35, 40, 36, 0.18)';
    ctx.lineWidth = 2;
    const rowH = 64;
    const colW = 128;
    for (let row = 0; row < 8; row++) {
      const y = row * rowH;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
      const offset = (row % 2) * (colW / 2);
      for (let x = offset; x < 512; x += colW) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + rowH);
        ctx.stroke();
      }
    }
    return finalizeTexture(key, canvas, repeatX, repeatY, true);
  }

  static createCinderblockBump(repeatX = 3, repeatY = 2): THREE.CanvasTexture {
    const key = `cinder_bump:${repeatX}x${repeatY}`;
    const cached = textureCache.get(key);
    if (cached) return cached;

    const [canvas, ctx] = createCanvas(512);
    ctx.fillStyle = '#b4b4b4';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = '#363636';
    ctx.lineWidth = 4;
    const rowH = 64;
    const colW = 128;
    for (let row = 0; row < 8; row++) {
      const y = row * rowH;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
      const offset = (row % 2) * (colW / 2);
      for (let x = offset; x < 512; x += colW) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + rowH);
        ctx.stroke();
      }
    }
    return finalizeTexture(key, canvas, repeatX, repeatY, false);
  }

  static createWoodFloor(repeatX = 3, repeatY = 3): THREE.CanvasTexture {
    const key = `wood:${repeatX}x${repeatY}`;
    const cached = textureCache.get(key);
    if (cached) return cached;

    const [canvas, ctx] = createCanvas(512);
    ctx.fillStyle = '#473324';
    ctx.fillRect(0, 0, 512, 512);
    let seed = 19;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 0xffffffff;
    };
    for (let row = 0; row < 8; row++) {
      const y = row * 64;
      const shade = 52 + Math.floor(rand() * 20);
      ctx.fillStyle = `rgb(${shade + 18}, ${shade}, ${shade - 14})`;
      ctx.fillRect(0, y, 512, 62);
      ctx.fillStyle = '#261a12';
      ctx.fillRect(0, y + 62, 512, 2);
      const joint = Math.floor(rand() * 512);
      ctx.fillRect(joint, y, 2, 64);
    }
    return finalizeTexture(key, canvas, repeatX, repeatY, true);
  }

  static createRainWindowTexture(): THREE.CanvasTexture {
    const key = 'rain_window';
    const cached = textureCache.get(key);
    if (cached) return cached;

    const [canvas, ctx] = createCanvas(512);
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#0a121c');
    grad.addColorStop(0.65, '#132030');
    grad.addColorStop(1, '#1a242c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = 'rgba(180, 210, 235, 0.16)';
    for (let i = 0; i < 90; i++) {
      const x = (i * 53) % 512;
      const y = (i * 97) % 480;
      ctx.fillRect(x, y, 2, 12 + (i % 18));
    }
    return finalizeTexture(key, canvas, 1, 1, true);
  }

  static createAcousticCeiling(repeatX = 4, repeatY = 4): THREE.CanvasTexture {
    const key = `ceiling:${repeatX}x${repeatY}`;
    const cached = textureCache.get(key);
    if (cached) return cached;

    const [canvas, ctx] = createCanvas(512);
    ctx.fillStyle = '#c4c5be';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = '#91948d';
    ctx.lineWidth = 4;
    for (let i = 0; i <= 512; i += 128) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }
    return finalizeTexture(key, canvas, repeatX, repeatY, true);
  }

  static createApartmentWall(repeatX = 2, repeatY = 1): THREE.CanvasTexture {
    const key = `apt_wall:${repeatX}x${repeatY}`;
    const cached = textureCache.get(key);
    if (cached) return cached;

    const [canvas, ctx] = createCanvas(512);
    ctx.fillStyle = '#5c554c';
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = 'rgba(255, 224, 178, 0.04)';
    for (let y = 0; y < 512; y += 16) {
      ctx.fillRect(0, y, 512, 2);
    }
    return finalizeTexture(key, canvas, repeatX, repeatY, true);
  }

  static createChalkboardOverlay(text: string): THREE.CanvasTexture {
    const key = `chalk:${text}`;
    const cached = textureCache.get(key);
    if (cached) return cached;

    const [canvas, ctx] = createCanvas(512);
    ctx.fillStyle = '#121f19';
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = 'rgba(235, 236, 226, 0.14)';
    ctx.fillRect(40, 140, 420, 90);
    ctx.fillStyle = 'rgba(232, 234, 222, 0.78)';
    ctx.textAlign = 'center';
    drawFittedText(
      ctx,
      text,
      256,
      250,
      456,
      (px) => `bold ${px}px Georgia, serif`,
      34,
      17,
    );
    return finalizeTexture(key, canvas, 1, 1, true);
  }

  static createAsphaltRoad(repeatX = 10, repeatY = 1): THREE.CanvasTexture {
    const key = `asphalt:${repeatX}x${repeatY}`;
    const cached = textureCache.get(key);
    if (cached) return cached;

    const [canvas, ctx] = createCanvas(512);
    ctx.fillStyle = '#1b1d21';
    ctx.fillRect(0, 0, 512, 512);

    let seed = 101;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 0xffffffff;
    };
    for (let i = 0; i < 2400; i++) {
      const shade = 20 + Math.floor(rand() * 22);
      ctx.fillStyle = `rgb(${shade},${shade + 1},${shade + 4})`;
      ctx.fillRect(rand() * 512, rand() * 512, 1 + rand() * 3, 1 + rand() * 3);
    }

    // Subtle longitudinal tire tracks & damp sheen bands
    ctx.fillStyle = 'rgba(8, 10, 14, 0.25)';
    ctx.fillRect(0, 128, 512, 48);
    ctx.fillRect(0, 336, 512, 48);

    // Shoulder white lines (top & bottom edges of road plane)
    ctx.fillStyle = 'rgba(210, 214, 212, 0.55)';
    ctx.fillRect(0, 22, 512, 7);
    ctx.fillRect(0, 483, 512, 7);

    // Faded double-yellow center line
    ctx.fillStyle = 'rgba(186, 146, 54, 0.62)';
    ctx.fillRect(0, 247, 512, 6);
    ctx.fillRect(0, 259, 512, 6);

    return finalizeTexture(key, canvas, repeatX, repeatY, true);
  }

  static createSidewalkConcrete(repeatX = 14, repeatY = 1): THREE.CanvasTexture {
    const key = `sidewalk:${repeatX}x${repeatY}`;
    const cached = textureCache.get(key);
    if (cached) return cached;

    const [canvas, ctx] = createCanvas(512);
    ctx.fillStyle = '#53575b';
    ctx.fillRect(0, 0, 512, 512);

    let seed = 313;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 0xffffffff;
    };
    for (let i = 0; i < 1400; i++) {
      const v = 68 + Math.floor(rand() * 28);
      ctx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
      ctx.fillRect(rand() * 512, rand() * 512, 2 + rand() * 5, 2 + rand() * 5);
    }

    // Dark moisture stains along slab edges
    ctx.fillStyle = 'rgba(22, 25, 29, 0.28)';
    ctx.fillRect(0, 0, 512, 18);
    ctx.fillRect(0, 494, 512, 18);

    // Expansion joints
    ctx.strokeStyle = 'rgba(25, 27, 30, 0.72)';
    ctx.lineWidth = 3;
    for (let x = 0; x <= 512; x += 128) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 512);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, 256);
    ctx.lineTo(512, 256);
    ctx.stroke();

    return finalizeTexture(key, canvas, repeatX, repeatY, true);
  }

  static createExteriorBrick(repeatX = 7, repeatY = 3): THREE.CanvasTexture {
    const key = `brick:${repeatX}x${repeatY}`;
    const cached = textureCache.get(key);
    if (cached) return cached;

    const [canvas, ctx] = createCanvas(512);
    ctx.fillStyle = '#474542';
    ctx.fillRect(0, 0, 512, 512);

    const rowH = 32;
    const brickW = 64;
    let seed = 88;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 0xffffffff;
    };

    for (let row = 0; row < 16; row++) {
      const y = row * rowH;
      const offset = (row % 2) * (brickW / 2);
      for (let x = -brickW; x < 512; x += brickW) {
        const tone = Math.floor(rand() * 26);
        const r = 84 + tone;
        const g = 50 + Math.floor(tone * 0.65);
        const b = 42 + Math.floor(tone * 0.5);
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(x + offset + 2, y + 2, brickW - 4, rowH - 4);
      }
    }

    // Subtle rain-runoff vertical weathering
    for (let s = 0; s < 14; s++) {
      const sx = rand() * 512;
      ctx.fillStyle = 'rgba(18, 19, 21, 0.16)';
      ctx.fillRect(sx, 0, 8 + rand() * 18, 512);
    }

    return finalizeTexture(key, canvas, repeatX, repeatY, true);
  }

  static createSchoolSign(text = 'ALDERBROOK MUNICIPAL SCHOOL NO. 14'): THREE.CanvasTexture {
    const key = `school_sign:${text}`;
    const cached = textureCache.get(key);
    if (cached) return cached;

    const [canvas, ctx] = createCanvas(1024, 128);
    ctx.fillStyle = '#333638';
    ctx.fillRect(0, 0, 1024, 128);

    ctx.strokeStyle = '#736c58';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, 1004, 108);

    ctx.fillStyle = '#c8c2af';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawFittedText(
      ctx,
      text,
      512,
      65,
      956,
      (px) => `bold ${px}px Georgia, serif`,
      42,
      22,
    );

    return finalizeTexture(key, canvas, 1, 1, true);
  }

  static createClosureNotice(
    lines: readonly [string, string, string, string] = [
      'CITY ARCHIVE NOTICE',
      'CLOSED NOV 1994',
      'DEMOLITION SCHEDULED',
      'AUTHORIZED ARCHIVE SURVEY ONLY',
    ],
  ): THREE.CanvasTexture {
    const key = `closure_notice:${lines.join('|')}`;
    const cached = textureCache.get(key);
    if (cached) return cached;

    const [canvas, ctx] = createCanvas(512, 384);
    ctx.fillStyle = '#a39972';
    ctx.fillRect(0, 0, 512, 384);

    ctx.fillStyle = '#252829';
    ctx.fillRect(16, 16, 480, 62);
    ctx.strokeStyle = '#252829';
    ctx.lineWidth = 6;
    ctx.strokeRect(16, 16, 480, 352);

    ctx.fillStyle = '#d9cfab';
    ctx.textAlign = 'center';
    drawFittedText(ctx, lines[0], 256, 56, 456, (px) => `bold ${px}px Georgia, serif`, 28, 17);

    ctx.fillStyle = '#1d1f20';
    drawFittedText(ctx, lines[1], 256, 175, 452, (px) => `bold ${px}px Georgia, serif`, 34, 20);
    drawFittedText(ctx, lines[2], 256, 245, 452, (px) => `bold ${px}px Georgia, serif`, 26, 16);
    ctx.fillStyle = '#353839';
    drawFittedText(ctx, lines[3], 256, 320, 452, (px) => `bold ${px}px monospace`, 20, 13);

    return finalizeTexture(key, canvas, 1, 1, true);
  }

  static createDoorPlaque(label: string): THREE.CanvasTexture {
    const key = `plaque:${label}`;
    const cached = textureCache.get(key);
    if (cached) return cached;

    const [canvas, ctx] = createCanvas(256, 96);
    ctx.fillStyle = '#1b1f21';
    ctx.fillRect(0, 0, 256, 96);
    ctx.strokeStyle = '#7b7c74';
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, 244, 84);

    ctx.fillStyle = '#d4d0c2';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawFittedText(
      ctx,
      label,
      128,
      49,
      232,
      (px) => `bold ${px}px 'IBM Plex Mono', monospace`,
      34,
      16,
    );

    return finalizeTexture(key, canvas, 1, 1, true);
  }

  static createWingBanner(title: string, subtitle: string): THREE.CanvasTexture {
    const key = `wing_banner:${title}:${subtitle}`;
    const cached = textureCache.get(key);
    if (cached) return cached;

    const [canvas, ctx] = createCanvas(512, 128);
    ctx.fillStyle = '#14191b';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#5c6662';
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, 496, 112);

    ctx.fillStyle = '#cfd5ce';
    ctx.textAlign = 'center';
    drawFittedText(
      ctx,
      title,
      256,
      52,
      472,
      (px) => `bold ${px}px Georgia, serif`,
      28,
      16,
    );

    ctx.fillStyle = '#9aa8a0';
    drawFittedText(
      ctx,
      subtitle,
      256,
      94,
      472,
      (px) => `bold ${px}px monospace`,
      21,
      13,
    );

    return finalizeTexture(key, canvas, 1, 1, true);
  }

  static createHiddenClueOverlay(lines: readonly string[], tint = '#e0be8d'): THREE.CanvasTexture {
    const key = `hidden_clue:${lines.join('|')}:${tint}`;
    const cached = textureCache.get(key);
    if (cached) return cached;

    const [canvas, ctx] = createCanvas(512, 256);
    ctx.clearRect(0, 0, 512, 256);
    ctx.fillStyle = 'rgba(10, 12, 11, 0.72)';
    ctx.fillRect(16, 20, 480, 216);
    ctx.strokeStyle = tint;
    ctx.lineWidth = 3;
    ctx.strokeRect(22, 26, 468, 204);

    ctx.fillStyle = tint;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    lines.forEach((line, i) => {
      const y = lines.length === 1 ? 128 : 88 + i * 74;
      drawFittedText(
        ctx,
        line,
        256,
        y,
        444,
        (px) => (i === 0 ? `bold ${px}px monospace` : `bold ${px}px Georgia, serif`),
        i === 0 ? 26 : 32,
        14,
      );
    });

    return finalizeTexture(key, canvas, 1, 1, true);
  }

  /** Laminated 1994 chest ID card texture for The Substitute's lapel badge. */
  static createStaffBadgeTexture(lang: Language): THREE.CanvasTexture {
    const key = `staff_badge:${lang}`;
    const cached = textureCache.get(key);
    if (cached) return cached;

    const badgeText = getTranslations(lang).world3d.staffBadge;
    const [canvas, ctx] = createCanvas(256, 384);

    // Aged 1994 laminated cardstock
    ctx.fillStyle = '#ddd4bc';
    ctx.fillRect(0, 0, 256, 384);
    ctx.strokeStyle = '#3c3932';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 236, 364);

    // Top municipal header strip
    ctx.fillStyle = '#1b242c';
    ctx.fillRect(14, 14, 228, 66);
    ctx.fillStyle = '#e2dac6';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawFittedText(ctx, badgeText.header, 128, 48, 204, (px) => `bold ${px}px monospace`, 20, 13);

    // Dark faded portrait box
    ctx.fillStyle = '#252629';
    ctx.fillRect(68, 100, 120, 132);
    ctx.strokeStyle = '#5c5548';
    ctx.lineWidth = 3;
    ctx.strokeRect(68, 100, 120, 132);
    ctx.fillStyle = '#141517';
    ctx.beginPath();
    ctx.arc(128, 148, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(92, 178, 72, 52);

    // 1994 + D. MERCER
    ctx.fillStyle = '#1e1b18';
    ctx.font = 'bold 26px monospace';
    ctx.fillText('D. MERCER', 128, 266);
    ctx.fillStyle = '#4e483f';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('NOV 14, 1994', 128, 298);

    // Red stamp role footer (SUBSTITUTE / O‘RINBOSAR)
    ctx.fillStyle = '#7c2020';
    ctx.fillRect(24, 322, 208, 44);
    ctx.fillStyle = '#efe6d5';
    drawFittedText(ctx, badgeText.role, 128, 345, 188, (px) => `bold ${px}px monospace`, 22, 13);

    const tex = finalizeTexture(key, canvas, 1, 1, true);
    // glTF/GLB meshes use top-left UV origin (flipY = false)
    tex.flipY = false;
    tex.needsUpdate = true;
    return tex;
  }
}
