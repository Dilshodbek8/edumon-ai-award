import {
	translationEn,
	translationRu,
	translationUz,
} from '@esm-front/shared-ui';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import translationLocalEn from '../../locales/en/translation.json';
import translationLocalRu from '../../locales/ru/translation.json';
import translationLocalUz from '../../locales/uz/translation.json';

i18n.use(initReactI18next).init({
	resources: {
		en: {
			translation: { ...translationEn, ...translationLocalEn },
		},
		ru: {
			translation: { ...translationRu, ...translationLocalRu },
		},
		uz: {
			translation: { ...translationUz, ...translationLocalUz },
		},
	},
	lng: 'uz',
	fallbackLng: 'en',
	interpolation: {
		escapeValue: false,
	},
});

export default i18n;
