export const SITE_URL = 'https://edumon.uz';
export const SITE_NAME = 'Edumon';
export const DEFAULT_LOCALE = 'uz';

export const LOCALES = ['uz', 'ru', 'en'] as const;
export type Locale = (typeof LOCALES)[number];

export const HREFLANG_BY_LOCALE: Record<Locale, string> = {
	uz: 'uz-UZ',
	ru: 'ru-RU',
	en: 'en-US',
};

export const OG_LOCALE_BY_LOCALE: Record<Locale, string> = {
	uz: 'uz_UZ',
	ru: 'ru_RU',
	en: 'en_US',
};

export function isLocale(value: string): value is Locale {
	return (LOCALES as readonly string[]).includes(value);
}

export function normalizeLocale(value: string | undefined): Locale {
	return value && isLocale(value) ? value : DEFAULT_LOCALE;
}

export function localeUrl(locale: Locale, path = ''): string {
	const cleaned = path === '/' ? '' : path;
	return `${SITE_URL}/${locale}${cleaned}`;
}

export function buildAlternates(path = '') {
	const languages: Record<string, string> = {};
	for (const locale of LOCALES) {
		languages[HREFLANG_BY_LOCALE[locale]] = localeUrl(locale, path);
	}
	languages['x-default'] = localeUrl(DEFAULT_LOCALE, path);
	return languages;
}
