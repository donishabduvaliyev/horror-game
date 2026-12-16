/** Central bilingual translation accessor & reactive language state manager. */
import { EN_TRANSLATIONS } from './en.ts';
import type { Language, TranslationBundle } from './types.ts';
import { UZ_TRANSLATIONS } from './uz.ts';

export type { Language, TranslationBundle } from './types.ts';

const BUNDLES: Record<Language, TranslationBundle> = {
  en: EN_TRANSLATIONS,
  uz: UZ_TRANSLATIONS,
};

export function getTranslations(lang: Language): TranslationBundle {
  return BUNDLES[lang] ?? EN_TRANSLATIONS;
}

export class I18nManager {
  private lang: Language;
  private readonly listeners = new Set<(lang: Language, bundle: TranslationBundle) => void>();

  constructor(initialLang: Language = 'en') {
    this.lang = initialLang === 'uz' ? 'uz' : 'en';
    this.syncDocumentMeta();
  }

  getLang(): Language {
    return this.lang;
  }

  t(): TranslationBundle {
    return getTranslations(this.lang);
  }

  setLang(next: Language): boolean {
    const clean: Language = next === 'uz' ? 'uz' : 'en';
    if (clean === this.lang) return false;
    this.lang = clean;
    this.syncDocumentMeta();
    const bundle = this.t();
    for (const fn of this.listeners) {
      fn(this.lang, bundle);
    }
    return true;
  }

  subscribe(fn: (lang: Language, bundle: TranslationBundle) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private syncDocumentMeta(): void {
    if (typeof document === 'undefined') return;
    document.documentElement.lang = this.lang;
    document.title = this.t().meta.pageTitle;
  }
}
