import type { Locale } from 'date-fns';
import { enUS } from 'date-fns/locale/en-US';
import { ru } from 'date-fns/locale/ru';
import { uz } from 'date-fns/locale/uz';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

export type TLanguage = 'uz' | 'en' | 'ru';

function getCookie(name: string): string | undefined {
	const value = `; ${document.cookie}`;
	const parts = value.split(`; ${name}=`);
	return parts.length === 2 ? parts.pop()?.split(';').shift() : undefined;
}

export function useLocale(): {
	currentLocale: Locale;
	currentLanguage: TLanguage;
	currentLocalDateStringLang: string;
} {
	const { i18n } = useTranslation();

	useEffect(() => {
		// Get language from storage sources
		const storedLang = localStorage.getItem('language');
		const cookieLang = getCookie('NEXT_LOCALE');
		const detectedLang = storedLang || cookieLang || i18n.language;

		// Validate supported languages
		const supportedLanguages: TLanguage[] = ['uz', 'en', 'ru'];
		const validatedLang = supportedLanguages.includes(detectedLang as TLanguage)
			? (detectedLang as TLanguage)
			: 'uz';

		// Sync with i18n if needed
		if (validatedLang !== i18n.language) {
			i18n.changeLanguage(validatedLang);
		}

		// Update storage when language changes
		const handleLanguageChange = (lng: string) => {
			localStorage.setItem('language', lng);
			document.cookie = `NEXT_LOCALE=${lng}; path=/; max-age=31536000; SameSite=Lax`;
		};

		i18n.on('languageChanged', handleLanguageChange);
		return () => {
			i18n.off('languageChanged', handleLanguageChange);
		};
	}, [i18n]);

	const currentLanguage = i18n.language as TLanguage;
	const currentLocalDateStringLang =
		currentLanguage === 'uz'
			? 'uz-UZ'
			: currentLanguage === 'en'
				? 'en-US'
				: 'ru-RU';

	const currentLocale =
		currentLanguage === 'uz' ? uz : currentLanguage === 'en' ? enUS : ru;
	return { currentLocale, currentLanguage, currentLocalDateStringLang };
}
