/** Procedural PS2-era pixelated 1994 school ID mugshot generator for CRT Archive & Manila Dossier cards. */
import { getCharacterProfile } from '../../characters/CharacterDatabase.ts';

const portraitCache = new Map<string, string>();

function hexToRgb(hex: number): [number, number, number] {
  return [(hex >> 16) & 0xff, (hex >> 8) & 0xff, hex & 0xff];
}

function rgbStr(c: readonly [number, number, number], mult = 1): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v * mult)));
  return `rgb(${clamp(c[0])},${clamp(c[1])},${clamp(c[2])})`;
}

/** Render & cache a crisp 96x112 1994 ID photo portrait for `subjectId` (`stu_204_*`, `tch_204_vance`, or `emp_1994_daniel`). */
export function getCharacterPortraitUrl(subjectId: string, crtTint = false): string {
  const cacheKey = `${subjectId}:${crtTint ? 'crt' : 'paper'}`;
  const cached = portraitCache.get(cacheKey);
  if (cached) return cached;
  if (typeof document === 'undefined') return '';

  const w = 96;
  const h = 112;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Low-res internal pixel grid (32x37 scaled up crisp with nearest-neighbor feel)
  const pw = 32;
  const ph = 37;
  const small = document.createElement('canvas');
  small.width = pw;
  small.height = ph;
  const sctx = small.getContext('2d');
  if (!sctx) return '';

  const isDaniel = subjectId === 'emp_1994_daniel';
  const profile = getCharacterProfile(subjectId);
  const skin = profile ? hexToRgb(profile.visual.skinColor) : ([195, 168, 152] as const);
  const hair = profile ? hexToRgb(profile.visual.hairColor) : ([38, 30, 26] as const);
  const blazer = profile ? hexToRgb(profile.visual.blazerColor) : ([34, 42, 54] as const);
  const isTeacher = profile?.role === 'teacher';

  // Studio backdrop gradient
  const bg = sctx.createLinearGradient(0, 0, 0, ph);
  if (crtTint) {
    bg.addColorStop(0, '#123020');
    bg.addColorStop(1, '#08170e');
  } else {
    bg.addColorStop(0, '#5a625e');
    bg.addColorStop(1, '#2b302e');
  }
  sctx.fillStyle = bg;
  sctx.fillRect(0, 0, pw, ph);

  // Subtle horizontal backdrop grain lines
  sctx.fillStyle = crtTint ? 'rgba(92,235,140,0.06)' : 'rgba(255,255,255,0.04)';
  for (let y = 0; y < ph; y += 2) {
    sctx.fillRect(0, y, pw, 1);
  }

  // Shoulders & blazer silhouette
  sctx.fillStyle = rgbStr(blazer, 0.9);
  sctx.fillRect(5, 27, 22, 10);
  sctx.fillRect(3, 30, 26, 7);
  // White shirt V + tie
  sctx.fillStyle = crtTint ? '#8be0a4' : '#dedbd0';
  sctx.fillRect(13, 27, 6, 10);
  sctx.fillStyle = crtTint ? '#184227' : '#222428';
  sctx.fillRect(15, 28, 2, 9);

  // Neck
  sctx.fillStyle = rgbStr(skin, 0.78);
  sctx.fillRect(13, 22, 6, 6);

  // Faceted angular PS2 head
  sctx.fillStyle = rgbStr(skin, 1.0);
  sctx.fillRect(10, 9, 12, 13);
  sctx.fillRect(11, 22, 10, 2); // angular chin
  // Subtle right-side dramatic facial shadow
  sctx.fillStyle = rgbStr(skin, 0.74);
  sctx.fillRect(17, 10, 5, 12);

  // Sunken orbital eye hollows & pixel eyes
  sctx.fillStyle = rgbStr(skin, 0.56);
  sctx.fillRect(11, 13, 4, 3);
  sctx.fillRect(17, 13, 4, 3);
  sctx.fillStyle = '#141312';
  sctx.fillRect(12, 14, 2, 1);
  sctx.fillRect(18, 14, 2, 1);
  // Eyebrows
  sctx.fillStyle = rgbStr(hair, 0.85);
  sctx.fillRect(11, 12, 4, 1);
  sctx.fillRect(17, 12, 4, 1);

  // Angular nose shadow & muted mouth
  sctx.fillStyle = rgbStr(skin, 0.68);
  sctx.fillRect(15, 15, 2, 3);
  sctx.fillStyle = rgbStr(skin, 0.45);
  sctx.fillRect(14, 20, 4, 1);

  // Hair block + teacher glasses
  sctx.fillStyle = rgbStr(hair, 1.0);
  if (isTeacher) {
    sctx.fillRect(9, 6, 14, 4);
    sctx.fillRect(9, 9, 2, 6);
    sctx.fillRect(21, 9, 2, 6);
    // Wireframe glasses
    sctx.fillStyle = '#202224';
    sctx.fillRect(11, 13, 4, 1);
    sctx.fillRect(17, 13, 4, 1);
    sctx.fillRect(15, 14, 2, 1);
  } else {
    sctx.fillRect(9, 5, 14, 5);
    sctx.fillRect(10, 9, 6, 2); // slight asymmetric fringe
    sctx.fillRect(9, 10, 1, 5);
    sctx.fillRect(22, 10, 1, 5);
  }

  // Redacted corruption for emp_1994_daniel
  if (isDaniel) {
    sctx.fillStyle = '#0c0808';
    sctx.fillRect(8, 12, 16, 5); // Heavy black redaction bar across eyes
    sctx.fillStyle = 'rgba(210, 48, 48, 0.65)';
    sctx.fillRect(2, 8, 28, 1);
    sctx.fillRect(5, 25, 22, 1);
  }

  // Scale crisp pixelated portrait up without smoothing
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(small, 0, 0, w, h);

  // Subtle CRT/film scanline & monochrome green wash when rendered inside Archive Monitor
  if (crtTint) {
    ctx.fillStyle = 'rgba(10, 44, 22, 0.28)';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
    for (let y = 0; y < h; y += 3) {
      ctx.fillRect(0, y, w, 1);
    }
  } else {
    // Warm aged 1994 Polaroid edge vignette
    ctx.strokeStyle = 'rgba(25, 20, 15, 0.38)';
    ctx.lineWidth = 4;
    ctx.strokeRect(0, 0, w, h);
  }

  const url = canvas.toDataURL('image/png');
  portraitCache.set(cacheKey, url);
  return url;
}
