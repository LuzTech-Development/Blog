import type { LocaleConfig } from '@luztech-development/ui/i18n';

export const languages = {
  locales: ['en-US', 'pt-BR'],
  defaultLocale: 'en-US',
  storageKey: 'preferred-locale',
  prefixDefaultLocale: true,
  trailingSlash: true
} as const satisfies LocaleConfig;
