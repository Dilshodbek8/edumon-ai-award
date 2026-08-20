import type { MetadataRoute } from 'next';

const SITE_URL = 'https://edumon.uz';
const LOCALES = ['uz', 'ru', 'en'] as const;
const DEFAULT_LOCALE = 'uz';

type Locale = (typeof LOCALES)[number];

type Route = {
	path: string;
	priority: number;
	changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
};

const ROUTES: Route[] = [
	{ path: '', priority: 1.0, changeFrequency: 'weekly' },
	{ path: '/blog', priority: 0.7, changeFrequency: 'daily' },
	{ path: '/book-demo', priority: 0.9, changeFrequency: 'monthly' },
	{ path: '/legal/privacy', priority: 0.3, changeFrequency: 'yearly' },
	{ path: '/legal/terms', priority: 0.3, changeFrequency: 'yearly' },
];

const HREFLANG_BY_LOCALE: Record<Locale, string> = {
	uz: 'uz-UZ',
	ru: 'ru-RU',
	en: 'en-US',
};

function localeUrl(locale: Locale, path: string): string {
	return `${SITE_URL}/${locale}${path}`;
}

export default function sitemap(): MetadataRoute.Sitemap {
	const lastModified = new Date();

	return ROUTES.flatMap((route) =>
		LOCALES.map((locale) => {
			const languages = LOCALES.reduce<Record<string, string>>(
				(acc, alt) => {
					acc[HREFLANG_BY_LOCALE[alt]] = localeUrl(alt, route.path);
					return acc;
				},
				{},
			);
			languages['x-default'] = localeUrl(DEFAULT_LOCALE, route.path);

			return {
				url: localeUrl(locale, route.path),
				lastModified,
				changeFrequency: route.changeFrequency,
				priority: route.priority,
				alternates: {
					languages,
				},
			};
		}),
	);
}
