import type { TFunction } from 'i18next';
import { WeekDaysEnum } from '../enum';

const DAY_TRANSLATION_KEYS: Record<WeekDaysEnum, string> = {
	[WeekDaysEnum.MONDAY]: 'Dushanba',
	[WeekDaysEnum.TUESDAY]: 'Seshanba',
	[WeekDaysEnum.WEDNESDAY]: 'Chorshanba',
	[WeekDaysEnum.THURSDAY]: 'Payshanba',
	[WeekDaysEnum.FRIDAY]: 'Juma',
	[WeekDaysEnum.SATURDAY]: 'Shanba',
	[WeekDaysEnum.SUNDAY]: 'Yakshanba',
};

export function getDayLabel(
	day: WeekDaysEnum | string | null | undefined,
	t: TFunction,
): string {
	if (!day) return '';
	const key = DAY_TRANSLATION_KEYS[day as WeekDaysEnum];
	return key ? t(key) : String(day);
}

export function getDayOptions(t: TFunction) {
	const options = [
		{
			value: WeekDaysEnum.MONDAY,
			label: t('Dushanba'),
		},
		{
			value: WeekDaysEnum.TUESDAY,
			label: t('Seshanba'),
		},
		{
			value: WeekDaysEnum.WEDNESDAY,
			label: t('Chorshanba'),
		},
		{
			value: WeekDaysEnum.THURSDAY,
			label: t('Payshanba'),
		},
		{
			value: WeekDaysEnum.FRIDAY,
			label: t('Juma'),
		},
		{
			value: WeekDaysEnum.SATURDAY,
			label: t('Shanba'),
		},
		{
			value: WeekDaysEnum.SUNDAY,
			label: t('Yakshanba'),
		},
	];

	return options;
}
