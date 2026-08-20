import { TagType } from '@esm-front/shared';
import type { TFunction } from 'i18next';

export function retrieveTagTypeChoices(t: TFunction) {
	const tagTypeOptions = [
		{
			value: TagType.GROUP,
			label: t('Guruh'),
		},
		{
			value: TagType.LEAD,
			label: t('Mijozlar'),
		},
		{
			value: TagType.STUDENT,
			label: t('Talaba'),
		},
	];

	return tagTypeOptions;
}
