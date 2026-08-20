const UZ_MONTHS = [
	'yanvar',
	'fevral',
	'mart',
	'aprel',
	'may',
	'iyun',
	'iyul',
	'avgust',
	'sentabr',
	'oktabr',
	'noyabr',
	'dekabr',
];

const INTL_LOCALES: Record<string, string> = {
	ru: 'ru-RU',
	en: 'en-US',
};

/**
 * Formats the "last updated" date for the reader's language.
 *
 * Uzbek is written out rather than handed to `Intl`: browsers whose ICU build
 * lacks `uz` silently resolve it to the root locale and print `2025 M10 12`,
 * which is what the meta line used to show.
 */
export function formatDocDate(value: string, language: string): string {
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return '';

	const lang = language.split('-')[0];

	if (lang === 'uz') {
		return `${date.getDate()}-${UZ_MONTHS[date.getMonth()]}, ${date.getFullYear()}`;
	}

	return date.toLocaleDateString(INTL_LOCALES[lang] ?? language, {
		day: 'numeric',
		month: 'long',
		year: 'numeric',
	});
}
