'use client';

import {
	cn,
	FlagComponent,
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@esm-front/shared-ui';
import { LANGUAGES, LOCALE_MAPPING } from '@esm-front/shared/variables';
import { useParams, usePathname, useRouter } from 'next/navigation';
import { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

interface NextLanguageSwitcherProps {
	readonly triggerClassName?: string;
}

export const NextLanguageSwitcher = ({
	triggerClassName,
}: NextLanguageSwitcherProps) => {
	const { i18n, t } = useTranslation();
	const { lang: currentLangParam } = useParams<{ lang: string }>() || {};
	const currentLang = currentLangParam || LANGUAGES[0].value;
	const router = useRouter();
	const pathname = usePathname();

	const switchLanguage = useCallback(
		(language: string) => {
			document.cookie = `NEXT_LOCALE=${language}; path=/; max-age=31536000`;
			i18n.changeLanguage(language);

			const segments = pathname.split('/').filter(Boolean);
			if (segments[0] === currentLang) {
				segments.shift();
			}

			if (typeof window !== 'undefined') {
				localStorage.setItem('language', language);
				const localeCode =
					LOCALE_MAPPING[language as keyof typeof LOCALE_MAPPING] || 'en-US';
				localStorage.setItem('languageLocale', localeCode);
			}

			const newPath = segments.length
				? `/${language}/${segments.join('/')}`
				: `/${language}`;
			router.push(newPath);
		},
		[pathname, router, i18n, currentLang],
	);

	const selectedLanguage = useMemo(() => {
		return LANGUAGES.find((lang) => lang.value === currentLang) || LANGUAGES[0];
	}, [currentLang]);

	return (
		<Select onValueChange={switchLanguage} value={selectedLanguage.value}>
			<SelectTrigger
				className={cn(
					'flex h-full w-max gap-1 bg-background rounded-full p-2 pl-3 focus:ring-0 focus:ring-offset-0',
					triggerClassName,
				)}
			>
				<SelectValue className="w-max font-normal">
					<div className="flex items-center gap-px">
						<FlagComponent
							className="mr-1"
							country={selectedLanguage.countryCode}
							countryName={selectedLanguage.label}
						/>
						<span className="ml-1">{selectedLanguage.label}</span>
					</div>
				</SelectValue>
			</SelectTrigger>
			<SelectContent className="min-w-10" position="popper">
				{LANGUAGES.map((lang) => (
					<SelectItem
						key={lang.value}
						value={lang.value}
						className={cn(
							'flex w-full cursor-pointer items-center justify-start pl-2 focus:bg-primary focus:text-white',
							currentLang === lang.value
								? 'text-primary'
								: 'text-black dark:text-white',
						)}
					>
						<div className="flex w-full items-center justify-between gap-2 py-1">
							<FlagComponent country={lang.countryCode} countryName={lang.label} />
							<p className="text-sm">{t(lang.label)}</p>
						</div>
					</SelectItem>
				))}
			</SelectContent>
		</Select>
	);
};
