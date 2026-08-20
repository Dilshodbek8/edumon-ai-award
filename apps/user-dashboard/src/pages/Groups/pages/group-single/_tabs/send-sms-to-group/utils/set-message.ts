import type { StudentClassDaysType } from '@esm-front/shared/types';

const DAY_LABELS: Record<string, string> = {
	MONDAY: 'Dushanba',
	TUESDAY: 'Seshanba',
	WEDNESDAY: 'Chorshanba',
	THURSDAY: 'Payshanba',
	FRIDAY: 'Juma',
	SATURDAY: 'Shanba',
	SUNDAY: 'Yakshanba',
};

export function formatLessonDays(
	classDays: Array<StudentClassDaysType>,
): string {
	return classDays.map(({ day }) => DAY_LABELS[day] ?? day).join(', ');
}

export function formatLessonTimes(
	classDays: Array<{ start_time: string; end_time: string }>,
): string {
	const timeSet = new Set<string>();
	classDays.forEach(({ start_time, end_time }) => {
		timeSet.add(`${start_time}–${end_time}`);
	});

	return Array.from(timeSet).join(', ');
}
