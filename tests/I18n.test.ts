import { describe, expect, it } from 'vitest';
import availableAudio from '../public/assets/audio/available.json';
import { EventBus, type GameEventMap } from '../src/core/EventBus.ts';
import { createInitialGameState } from '../src/core/GameState.ts';
import { HorrorDirector } from '../src/directors/HorrorDirector.ts';
import { MemoryDirector } from '../src/directors/MemoryDirector.ts';
import { NARRATION_LINES, NarrationDirector } from '../src/directors/NarrationDirector.ts';
import { EN_TRANSLATIONS } from '../src/i18n/en.ts';
import { I18nManager, getTranslations } from '../src/i18n/I18nManager.ts';
import { UZ_TRANSLATIONS } from '../src/i18n/uz.ts';
import {
  DEFAULT_SETTINGS,
  SettingsStore,
  clampSettings,
} from '../src/persistence/SettingsStore.ts';

function collectShapeAndCheckNonEmpty(obj: unknown, path = 'root'): string[] {
  if (typeof obj === 'string') {
    expect(obj.trim().length, `Empty string at ${path}`).toBeGreaterThan(0);
    return [path];
  }
  if (typeof obj === 'function') {
    return [`${path}:fn`];
  }
  if (Array.isArray(obj)) {
    const out: string[] = [];
    obj.forEach((v, i) => out.push(...collectShapeAndCheckNonEmpty(v, `${path}[${i}]`)));
    return out;
  }
  if (obj && typeof obj === 'object') {
    const out: string[] = [];
    for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
      out.push(...collectShapeAndCheckNonEmpty(v, `${path}.${k}`));
    }
    return out;
  }
  return [];
}

describe('Bilingual i18n (EN & O‘zbekcha), SettingsStore & Localized Directors', () => {
  it('maintains 100% key parity and non-empty strings across EN and UZ bundles', () => {
    const enPaths = collectShapeAndCheckNonEmpty(EN_TRANSLATIONS).sort();
    const uzPaths = collectShapeAndCheckNonEmpty(UZ_TRANSLATIONS).sort();
    expect(uzPaths).toEqual(enPaths);

    for (const id of Object.keys(NARRATION_LINES)) {
      expect(EN_TRANSLATIONS.narration[id]).toBeTruthy();
      expect(UZ_TRANSLATIONS.narration[id]).toBeTruthy();
    }

    expect(UZ_TRANSLATIONS.meta.pageTitle).toBe('SO‘NGGI YO‘QLAMA');
    expect(UZ_TRANSLATIONS.world3d.staffBadge.role).toBe('O‘RINBOSAR');
  });

  it('switches language via I18nManager and invokes subscribers', () => {
    const i18n = new I18nManager('en');
    const seen: string[] = [];
    const unsub = i18n.subscribe((lang, bundle) => {
      seen.push(`${lang}:${bundle.meta.pageTitle}`);
    });

    expect(i18n.getLang()).toBe('en');
    expect(i18n.setLang('en')).toBe(false);
    expect(i18n.setLang('uz')).toBe(true);
    expect(i18n.getLang()).toBe('uz');
    expect(i18n.t().pause.title).toBe('PAUZA');
    expect(seen).toEqual(['uz:SO‘NGGI YO‘QLAMA']);

    unsub();
    expect(i18n.setLang('en')).toBe(true);
    expect(seen).toHaveLength(1);
    expect(getTranslations('uz').world3d.plaqueFaculty).toBe('O‘QITUVCHILAR');
  });

  it('clamps out-of-range settings and handles SettingsStore safely without browser storage', () => {
    const clamped = clampSettings({
      language: 'uz',
      masterVolume: 4.5,
      narrationVolume: -2,
      sfxVolume: 0.45,
      mouseSensitivity: 10,
      subtitlesEnabled: false,
    });
    expect(clamped).toEqual({
      language: 'uz',
      masterVolume: 1,
      narrationVolume: 0,
      sfxVolume: 0.45,
      mouseSensitivity: 2,
      subtitlesEnabled: false,
    });

    const store = new SettingsStore();
    expect(store.load()).toEqual(DEFAULT_SETTINGS);
    expect(store.save(clamped)).toEqual(clamped);
  });

  it('routes NarrationDirector subtitles, durations & audio paths in Uzbek mode', () => {
    const bus = new EventBus();
    const played: GameEventMap['narration:play'][] = [];
    bus.on('narration:play', (p) => played.push(p));

    const nd = new NarrationDirector(bus, () => 'uz');
    const base = createInitialGameState(1000);
    expect(nd.onRoomEntered('apartment', null, base, 15_000)).toBe(true);
    expect(played).toHaveLength(1);
    expect(played[0]!.audioUrl).toBe('/assets/audio/narration/uz/nar_01_apartment');
    expect(played[0]!.text).toBe(UZ_TRANSLATIONS.narration.nar_01_apartment);
    expect(played[0]!.durationMs).toBe(NARRATION_LINES.nar_01_apartment!.durationMsUz);

    for (const id of Object.keys(NARRATION_LINES)) {
      expect(availableAudio.files).toContain(`/assets/audio/narration/uz/${id}.mp3`);
    }
  });

  it('localizes MemoryDirector chalkboards, wing labels & register entries plus HorrorDirector PA/Endings in Uzbek', () => {
    const base = createInitialGameState(2000);
    const uzDelta = MemoryDirector.getRoomDelta('attendance_hall', base.ledger, {
      corridorShifted: true,
      blackoutOccurred: true,
      inBlackout: false,
      lang: 'uz',
    });
    expect(uzDelta.blackboardText).toBe('SO‘NGGI YO‘QLAMA — BARCHA BOR');
    expect(uzDelta.line21Text).toBe('21. Mercer, Daniel — Bor');
    expect(uzDelta.registerLines[0]).toContain('— Bor');

    const infUz = MemoryDirector.getInfiniteWingSpec(3, 'uz');
    expect(infUz.wingLabel).toBe('SHIMOLIY QANOT — CHUQURLIK 3');

    const bus = new EventBus();
    let lastPa = '';
    const endings: GameEventMap['ending:triggered'][] = [];
    bus.on('pa:announcement', ({ text }) => {
      lastPa = text;
    });
    bus.on('ending:triggered', (e) => {
      endings.push(e);
    });

    const hd = new HorrorDirector(bus, base, () => 'uz');
    hd.triggerPaAnnouncement(5000);
    expect(lastPa).toBe(UZ_TRANSLATIONS.director.paAnnouncement);

    hd.triggerEnding(6000);
    expect(endings).toHaveLength(1);
    expect(endings[0]!.title).toBe('JAVOB BERILDI');
    expect(endings[0]!.badgeLine).toContain('O‘RINBOSAR O‘QITUVCHI');
  });
});
