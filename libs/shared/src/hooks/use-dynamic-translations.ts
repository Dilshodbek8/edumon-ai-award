import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { t as i18nT } from 'i18next';

export const useDynamicTranslations = <T>(
	translationGetter: (t: (key: string) => string) => T,
): T => {
	const { t } = useTranslation();
	const [translatedData, setTranslatedData] = useState<T>(() =>
		translationGetter(t),
	);

	useEffect(() => {
		setTranslatedData(translationGetter(t));
	}, [t, translationGetter]);

	return translatedData;
};

export const getDynamicTranslation = (key: string): string => {
	if (typeof window !== 'undefined' && (window as any).i18n) {
		return (window as any).i18n.t(key);
	}
	return i18nT(key);
};
