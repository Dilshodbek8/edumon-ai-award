import { type Locale, format } from 'date-fns';
import { enUS, ru, uz } from 'date-fns/locale';

function formatMonth(
	monthNum: number,
	lang: string,
	options: { monthFormat?: 'full' | 'short' } = { monthFormat: 'short' },
): string {
	const language = lang.slice(0, 3).toLowerCase();

	const locales: { [key: string]: Locale } = {
		en: enUS,
		uz: uz,
		ru: ru,
	};

	if (monthNum < 0 || monthNum > 11) {
		return 'Invalid month number. Please provide a number between 0 and 11.';
	}

	if (!locales[language]) {
		return "Invalid language code. Please provide 'uz', 'ru', or 'en'.";
	}

	const year = new Date().getFullYear();
	const date = new Date(year, monthNum, 1);

	const formattedMonth = format(date, 'LLLL', { locale: locales[language] });

	if (options.monthFormat === 'full') {
		return formattedMonth;
	}

	return formattedMonth.slice(0, 3);
}

export { formatMonth };
