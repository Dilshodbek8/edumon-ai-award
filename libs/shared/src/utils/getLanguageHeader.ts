const getLanguageHeader = () => {
	if (typeof window === 'undefined') return 'en-US';

	const locale = localStorage.getItem('languageLocale');
	if (locale) return locale;

	const language = localStorage.getItem('language');
	if (language) {
		const localeMapping: Record<string, string> = {
			en: 'en-US',
			ru: 'ru-RU',
			uz: 'uz-UZ',
		};
		return localeMapping[language] || 'en-US';
	}

	return 'en-US';
};

export default getLanguageHeader;
