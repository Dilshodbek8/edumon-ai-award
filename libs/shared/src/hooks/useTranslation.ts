import { useTranslation } from 'react-i18next';

export const useTranslationHook = () => {
	const { i18n } = useTranslation();
	const currentLanguage =
		typeof window !== 'undefined'
			? localStorage.getItem('language')
			: i18n.language;

	const translate = (object: any, key: string): string => {
		return (
			object?.[`${key}_${currentLanguage}`] ||
			object?.[`${key}_${i18n.language}`] ||
			''
		);
	};

	return { translate };
};
