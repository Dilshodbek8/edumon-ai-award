import { GroupOfStudentEnum, WeekDaysEnum } from '@esm-front/shared/enum';
import type { TFunction } from 'i18next';

export function generateGroupConstants(t: TFunction) {
	const statusOptions = [
		{ label: t('Faol'), value: GroupOfStudentEnum.ACTIVE },
		{ label: t('Yopiq'), value: GroupOfStudentEnum.CLOSED },
		{ label: t('Kutilayotgan'), value: GroupOfStudentEnum.PENDING },
		{ label: t('Tugatilgan'), value: GroupOfStudentEnum.FINISHED },
	];

	const daysOptions = [
		{ label: t('Dushanba'), value: WeekDaysEnum.MONDAY },
		{ label: t('Seshanba'), value: WeekDaysEnum.TUESDAY },
		{ label: t('Chorshanba'), value: WeekDaysEnum.WEDNESDAY },
		{ label: t('Payshanba'), value: WeekDaysEnum.THURSDAY },
		{ label: t('Juma'), value: WeekDaysEnum.FRIDAY },
		{ label: t('Shanba'), value: WeekDaysEnum.SATURDAY },
		{ label: t('Yakshanba'), value: WeekDaysEnum.SUNDAY },
	];

	return { statusOptions, daysOptions };
}
