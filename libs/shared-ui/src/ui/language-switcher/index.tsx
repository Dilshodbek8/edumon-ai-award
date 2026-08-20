import { LANGUAGES, LOCALE_MAPPING } from '@esm-front/shared/variables';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/utils';
import { FlagComponent } from '../phone-input';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '../select';

const languageChangeListeners = new Set<() => void>();

export const useLanguageChange = (callback: () => void) => {
	useEffect(() => {
		languageChangeListeners.add(callback);
		return () => {
			languageChangeListeners.delete(callback);
		};
	}, [callback]);
};

export const LanguageSwitcher = ({
	className,
	handleChangeLanguageFunc,
}: {
	className?: string;
	handleChangeLanguageFunc?: (value: string) => void;
}) => {
	const { i18n, t } = useTranslation();
	const [currentLanguage, setCurrentLanguage] = useState(i18n.language || 'en');

	useEffect(() => {
		const storedLanguage =
			typeof window !== 'undefined' ? localStorage.getItem('language') : null;
		const language = storedLanguage || i18n.language || 'en';
		setCurrentLanguage(language);

		if (!storedLanguage) {
			localStorage.setItem('language', language);
		}

		const localeCode =
			LOCALE_MAPPING[language as keyof typeof LOCALE_MAPPING] || 'en-US';
		localStorage.setItem('languageLocale', localeCode);
	}, [i18n.language]);

	const handleChangeLanguage = useCallback(
		(value: string) => {
			const language = value || 'en';

			if (handleChangeLanguageFunc) {
				handleChangeLanguageFunc(value);
			} else {
				i18n.changeLanguage(language);
				localStorage.setItem('language', language);
			}

			setCurrentLanguage(language);

			const localeCode =
				LOCALE_MAPPING[language as keyof typeof LOCALE_MAPPING] || 'en-US';
			localStorage.setItem('languageLocale', localeCode);
		},
		[i18n, handleChangeLanguageFunc],
	);

	const selectedLanguage = useMemo(() => {
		return (
			LANGUAGES.find((lang) => lang.value === currentLanguage) || LANGUAGES[0]
		);
	}, [currentLanguage]);

	return (
		<Select onValueChange={handleChangeLanguage} value={selectedLanguage.value}>
			<SelectTrigger
				className={cn(
					'flex h-8 w-max gap-1 rounded-full border p-2 pl-3 focus:ring-0 focus:ring-offset-0',
					className,
				)}
			>
				<SelectValue className="w-max font-normal">
					<div className="flex items-center gap-px">
						<FlagComponent
							className="mr-1"
							country={selectedLanguage?.countryCode}
							countryName={selectedLanguage?.label}
						/>
						<span className="ml-1">{selectedLanguage?.label}</span>
					</div>
				</SelectValue>
			</SelectTrigger>
			<SelectContent className="min-w-10" position="popper">
				{LANGUAGES.map((lang) => (
					<SelectItem
						key={lang.value}
						value={lang.value}
						className={cn(
							'flex w-full cursor-pointer items-center justify-start pl-2 outline-none',
							currentLanguage === lang.value
								? 'text-primary'
								: 'text-black dark:text-white',
						)}
					>
						<div className="flex w-full items-center justify-between gap-1 py-1">
							<FlagComponent
								className="mr-1"
								country={lang.countryCode}
								countryName={lang.label}
							/>
							<p className="text-sm">{t(lang.label)}</p>
						</div>
					</SelectItem>
				))}
			</SelectContent>
		</Select>
	);
};
