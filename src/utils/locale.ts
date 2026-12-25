import {
  localizedPath,
  parseLocale,
  resolveLocale as resolve,
  routeLocale
} from '@luztech-development/ui/i18n';
import { staticPaths } from '@luztech-development/ui/i18n/astro';
import { languages } from '../../locale.config';

export const LOCALES = languages.locales;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE = languages.defaultLocale;
export const LOCALE_URL_PATH = Object.fromEntries(
  LOCALES.map(locale => [locale, locale.toLowerCase()])
) as Record<Locale, string>;

/** Human-readable label shown in the language switcher. */
export const LOCALE_LABELS: Record<Locale, string> = {
  'en-US': 'English',
  'pt-BR': 'Português'
};

/** Short label (used on compact UI). */
export const LOCALE_SHORT_LABELS: Record<Locale, string> = {
  'en-US': 'EN',
  'pt-BR': 'PT'
};

export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && (LOCALES as readonly string[]).includes(value);
}

export function resolveLocale(value: string | undefined | null): Locale {
  return resolve(languages, { languages: value ? [value] : [] });
}

export function localeToPath(locale: Locale): string {
  return LOCALE_URL_PATH[locale];
}

export function swapLocaleInPath(pathname: string, target: Locale): string {
  const existing = routeLocale(pathname, languages);
  const slug = existing ? pathname.slice(existing.length + 1) || '/' : pathname;
  return localizedPath(
    { ...languages, trailingSlash: slug.endsWith('/') },
    target,
    slug
  );
}

export function getStaticLocalePaths() {
  return staticPaths(languages);
}

export function assertLocaleParam(value: string | undefined): Locale {
  const canonical = parseLocale(value, languages.locales);
  if (canonical) return canonical;
  throw new Error('Unsupported locale route param: ' + value);
}

/**
 * Define a component-local translations map with strong `Locale` coverage.
 *
 * Compile-time guarantees:
 *  1. **Every locale from `LOCALES` must be present.** Adding a new locale
 *     to `LOCALES` fails compilation on every existing call site.
 *  2. **All locales must share the exact same set of keys.** A missing or
 *     extra key in any locale is reported as a type error.
 *
 * @example
 * const strings = defineLocalizedStrings({
 *   "en-US": { countIs: "Count is", reset: "Reset" },
 *   "pt-BR": { countIs: "Contagem",  reset: "Reiniciar" },
 * });
 *
 * const t = strings[locale]; // fully typed access, no `any`
 */
export function defineLocalizedStrings<
  const T extends { [L in Locale]: Readonly<Record<string, unknown>> }
>(
  strings: T & {
    // Force each locale to contain every key present in ANY locale.
    // `KeysOfUnion<T[Locale]>` distributes `keyof` over the union of all
    // locale shapes, producing the union of all keys. Intersecting each
    // locale with a record of those keys makes TypeScript reject any
    // locale that is missing (or has extra) keys.
    [L in Locale]: { [K in KeysOfUnion<T[Locale]>]: unknown };
  }
): T {
  return strings;
}

/**
 * Distributive `keyof` — yields the **union** of keys across a union of
 * object types (`keyof (A | B)` on its own gives the intersection).
 */
type KeysOfUnion<T> = T extends unknown ? keyof T : never;

/**
 * Convenience accessor: resolves an arbitrary locale-ish input to a valid
 * `Locale` (falling back to `DEFAULT_LOCALE`) and returns the matching
 * translation object.
 *
 * The generic accepts per-locale value types (each locale may hold literal
 * types after `const` inference in {@link defineLocalizedStrings}); the
 * return type is the union of all locales' value shapes, so accessing any
 * shared key yields a union of the possible literal translations.
 *
 * @example
 * const t = pickLocalized(strings, Astro.currentLocale);
 */
export function pickLocalized<T extends { [L in Locale]: unknown }>(
  strings: T,
  locale: string | undefined | null
): T[Locale] {
  return strings[isLocale(locale) ? locale : DEFAULT_LOCALE];
}
