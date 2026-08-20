import { GroupOfStudentEnum, WeekDaysEnum } from '@esm-front/shared/enum';
import type { TFunction } from 'i18next';

/**
 * Default group status selection: active + pending groups.
 * This is what a user sees on first load, so it should not count
 * as an "active" filter in the UI.
 */
export const DEFAULT_GROUP_STATUSES: string[] = [
	GroupOfStudentEnum.ACTIVE,
	GroupOfStudentEnum.PENDING,
];

/**
 * Returns true when the serialized group_status_arr URL param matches the
 * default selection (or is empty). Used to decide whether a "status" filter
 * chip should appear.
 */
export function isDefaultGroupStatus(
	groupStatusArr: string | null | undefined,
): boolean {
	if (!groupStatusArr) return true;
	try {
		const parsed = JSON.parse(groupStatusArr) as string[];
		if (!Array.isArray(parsed)) return true;
		if (parsed.length !== DEFAULT_GROUP_STATUSES.length) return false;
		return DEFAULT_GROUP_STATUSES.every((s) => parsed.includes(s));
	} catch {
		return true;
	}
}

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
