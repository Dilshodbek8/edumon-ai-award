import { LanguagesEnum } from '@esm-front/shared/variables';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, ButtonGroup } from '../../button';

export const SideLanguageSwitcher = () => {
	const { i18n } = useTranslation();

	const [selectedLanguage, setSelectedLanguage] = useState(
		localStorage.getItem('language') || i18n.language,
	);

	useEffect(() => {
		if (selectedLanguage !== i18n.language) {
			i18n.changeLanguage(selectedLanguage);
		}
	}, [selectedLanguage, i18n]);

	const handleChangeLanguage = useCallback(
		(lang: string) => {
			if (i18n.language !== lang) {
				i18n.changeLanguage(lang);
				localStorage.setItem('language', lang);
				setSelectedLanguage(lang);
			}
		},
		[i18n],
	);

	const buttons = [
		{
			label: 'UZ',
			language: LanguagesEnum.UZ,
		},
		{
			label: 'EN',
			language: LanguagesEnum.EN,
		},
		{
			label: 'RU',
			language: LanguagesEnum.RU,
			className: 'rounded-r-md',
		},
	];

	return (
		<ButtonGroup>
			{buttons.map((button) => {
				const isActive = selectedLanguage === button.language;
				return (
					<Button
						key={button.language}
						onClick={() => handleChangeLanguage(button.language)}
						type="button"
						variant={isActive ? 'default' : 'outlined'}
					>
						{button.label}
					</Button>
				);
			})}
		</ButtonGroup>
	);
};
