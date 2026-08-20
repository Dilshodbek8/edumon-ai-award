import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import translationEn from '../../locales/en/translation.json';
import translationRu from '../../locales/ru/translation.json';
import translationUz from '../../locales/uz/translation.json';

const STORAGE_KEY = 'esm-parent:lang';

const stored =
	typeof window !== 'undefined'
		? (window.localStorage.getItem(STORAGE_KEY) as 'en' | 'ru' | 'uz' | null)
		: null;

i18n.use(initReactI18next).init({
	resources: {
		en: { translation: translationEn },
		ru: { translation: translationRu },
		uz: { translation: translationUz },
	},
	lng: stored ?? 'uz',
	fallbackLng: 'en',
	interpolation: { escapeValue: false },
	keySeparator: false,
	nsSeparator: false,
});

i18n.on('languageChanged', (lng) => {
	if (typeof window !== 'undefined') {
		window.localStorage.setItem(STORAGE_KEY, lng);
	}
});

export default i18n;
