'use client';

import {
	createInstance,
	type i18n as I18NInstance,
	type Resource,
} from 'i18next';
import type { ReactNode } from 'react';
import { I18nextProvider } from 'react-i18next';
import { getTranslations } from './i18n';

interface TranslationsProviderProps {
	children: ReactNode;
	locale: string;
	namespaces: any;
	resources?: Resource;
}

export default function TranslationsProvider({
	children,
	locale,
	namespaces,
	resources,
}: TranslationsProviderProps) {
	const i18n: I18NInstance = createInstance();

	getTranslations(locale, namespaces, i18n, resources);

	return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
}
