// Single source of site languages for Astro. Keep in sync with `i18n.locales`
// in public/admin/config.yml. The first locale is the default and has no URL prefix.
export const locales = ['en', 'es'] as const;
export const defaultLocale: Locale = 'en';

export type Locale = (typeof locales)[number];

/** Native name of each language, for the language switcher. */
export const localeNames: Record<Locale, string> = {
  es: 'Español',
  en: 'English',
};

/** Countries with a flag in components/layout/Flag.astro. Add one there before using it here. */
export type FlagCode = 'es' | 'us';

/** Flag shown next to each language in the switcher: Spain for es, USA for en (D-020). */
export const localeFlags: Record<Locale, FlagCode> = {
  es: 'es',
  en: 'us',
};

export function isLocale(value: string | undefined): value is Locale {
  return value !== undefined && (locales as readonly string[]).includes(value);
}

/** URL path segment for a locale: undefined for the default locale (served at "/"). */
export function localeSegment(locale: Locale): string | undefined {
  return locale === defaultLocale ? undefined : locale;
}

/**
 * Same page in another language: replaces the locale prefix of `path`.
 * localizePath('/en/servicios/', 'es') -> '/servicios/'
 */
export function localizePath(path: string, locale: Locale): string {
  const parts = path.split('/').filter(Boolean);
  if (isLocale(parts[0])) parts.shift();
  const joined = [localeSegment(locale), ...parts].filter(Boolean).join('/');
  return joined ? `/${joined}/` : '/';
}

/** Home page of a locale, e.g. "/" or "/en/". */
export function homePath(locale: Locale): string {
  return localizePath('/', locale);
}

/**
 * Resolves a CMS link: section anchors point to the locale's home page, site paths get
 * the locale prefix (the CMS stores one path for every language), full URLs stay as they are.
 */
export function resolveLink(destino: string, locale: Locale): string {
  if (destino.startsWith('#')) return `${homePath(locale)}${destino}`;
  if (destino.startsWith('/')) {
    const [path, hash] = destino.split('#');
    return localizePath(path, locale) + (hash ? `#${hash}` : '');
  }
  return destino;
}
