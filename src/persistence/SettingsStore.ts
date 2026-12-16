/** Immutable user preferences persistence (language, audio volumes, sensitivity, subtitles). */
import type { Language } from '../i18n/types.ts';

export interface GameSettings {
  readonly language: Language;
  readonly masterVolume: number; // 0..1
  readonly narrationVolume: number; // 0..1
  readonly sfxVolume: number; // 0..1
  readonly mouseSensitivity: number; // 0.4..2.0
  readonly subtitlesEnabled: boolean;
}

const SETTINGS_KEY = 'tla_settings_v1';

export const DEFAULT_SETTINGS: GameSettings = {
  language: 'en',
  masterVolume: 0.9,
  narrationVolume: 1.0,
  sfxVolume: 0.9,
  mouseSensitivity: 1.0,
  subtitlesEnabled: true,
};

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, value));
}

export function clampSettings(partial?: Partial<GameSettings> | null): GameSettings {
  const src = partial ?? {};
  return {
    language: src.language === 'uz' ? 'uz' : 'en',
    masterVolume: clampNumber(src.masterVolume, 0, 1, DEFAULT_SETTINGS.masterVolume),
    narrationVolume: clampNumber(src.narrationVolume, 0, 1, DEFAULT_SETTINGS.narrationVolume),
    sfxVolume: clampNumber(src.sfxVolume, 0, 1, DEFAULT_SETTINGS.sfxVolume),
    mouseSensitivity: clampNumber(src.mouseSensitivity, 0.4, 2.0, DEFAULT_SETTINGS.mouseSensitivity),
    subtitlesEnabled:
      typeof src.subtitlesEnabled === 'boolean'
        ? src.subtitlesEnabled
        : DEFAULT_SETTINGS.subtitlesEnabled,
  };
}

export class SettingsStore {
  load(): GameSettings {
    try {
      const raw = window.localStorage.getItem(SETTINGS_KEY);
      if (!raw) return DEFAULT_SETTINGS;
      const parsed = JSON.parse(raw) as Partial<GameSettings>;
      return clampSettings(parsed);
    } catch {
      return DEFAULT_SETTINGS;
    }
  }

  save(next: GameSettings): GameSettings {
    const clean = clampSettings(next);
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(clean));
    } catch {
      // Ignore storage quota / private-mode / test errors
    }
    return clean;
  }
}
