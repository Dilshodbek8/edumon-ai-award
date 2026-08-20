import { createInstance } from 'i18next';
import resourcesToBackend from 'i18next-resources-to-backend';
import { i18nConfig } from './i18nConfig';

export async function getTranslations(
	lang: string,
	_ns?: string,
	i18nInstance?: any,
	resources?: any,
) {
	i18nInstance = i18nInstance || createInstance();
	if (!resources) {
		await i18nInstance.use(
			resourcesToBackend(
				(language: string, namespace = 'translation') =>
					import(`../locales/${language}/${namespace}.json`),
			),
		);
	}

	await i18nInstance.init({
		lng: lang,
		resources,
		fallbackLng: i18nConfig.defaultLocale,
		supportedLngs: i18nConfig.locales,
		ns: 'translation',
		preload: resources ? [] : i18nConfig.locales,
		returnObjects: false, // Force string returns
		returnNull: false, // Return key instead of null
		returnEmptyString: false, // Return key instead of empty string
	});

	return {
		i18n: i18nInstance,
		resources: { [lang]: i18nInstance.services.resourceStore.data[lang] },
		t: i18nInstance.t,
	};
}
