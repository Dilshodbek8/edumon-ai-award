import { LeadStatus } from '@esm-front/shared';
import { CourseTypeEnum } from '@esm-front/shared/enum';
import type { TFunction } from 'i18next';

/**
 * Modern fintech palette — saturated mid-tones tuned to read well on
 * both light and dark surfaces (Tailwind 500/600 family).
 */
export const FIN_PALETTE = {
	cyan: '#06B6D4',
	violet: '#8B5CF6',
	emerald: '#10B981',
	rose: '#F43F5E',
	amber: '#F59E0B',
	sky: '#3B82F6',
	pink: '#EC4899',
	slate: '#64748B',
} as const;

export function generateStudentStatusChartConfig(t: TFunction) {
	return {
		STUDENT_ADDED: {
			key: 'STUDENT_ADDED',
			color: FIN_PALETTE.emerald,
			label: t('Yangi talaba'),
		},
		IN_TRIAL_LESSON: {
			key: 'IN_TRIAL_LESSON',
			color: FIN_PALETTE.violet,
			label: t('Sinov darsida'),
		},
		LEFT_AFTER_TRIAL: {
			key: 'LEFT_AFTER_TRIAL',
			color: FIN_PALETTE.amber,
			label: t('Sinov darsidan keyin ketgan'),
		},
		LEFT_ACTIVE_COURSE: {
			key: 'LEFT_ACTIVE_COURSE',
			color: FIN_PALETTE.rose,
			label: t('Faol kursdan ketgan'),
		},
		FREEZED: {
			key: 'FREEZED',
			color: FIN_PALETTE.sky,
			label: t('Muzlatilgan'),
		},
		FINISHED_GROUP: {
			key: 'FINISHED_GROUP',
			color: FIN_PALETTE.cyan,
			label: t('Guruhni tamomladi'),
		},
	};
}

export type ChartDataItem = {
	name: string;
	value: number;
	color: string;
	navigatePath?: string;
};

export const initialDataAnalyticsCharts = (t: TFunction) => {
	const coursesData: ChartDataItem[] = [
		{
			name: t('Online'),
			value: 0,
			color: FIN_PALETTE.cyan,
			navigatePath: `/learning-hub?current=courses&status=${CourseTypeEnum.ONLINE}`,
		},
		{
			name: t('Offline'),
			value: 13,
			color: FIN_PALETTE.violet,
			navigatePath: `/learning-hub?current=courses&status=${CourseTypeEnum.OFFLINE}`,
		},
	];

	const leadsData: ChartDataItem[] = [
		{
			name: t('Biriktirilgan'),
			value: 10,
			color: FIN_PALETTE.emerald,
			navigatePath: `/leads?status=${LeadStatus.ASSIGNED}`,
		},
		{
			name: t('Biriktirilmagan'),
			value: 4,
			color: FIN_PALETTE.rose,
			navigatePath: `/leads?status=${LeadStatus.NOT_ASSIGNED}`,
		},
	];

	const groupsData: ChartDataItem[] = [
		{
			name: t('Faol'),
			value: 82,
			color: FIN_PALETTE.emerald,
			navigatePath: 'groups?group_status_arr=["ACTIVE"]',
		},
		{
			name: t('Kutilyotgan'),
			value: 10,
			color: FIN_PALETTE.amber,
			navigatePath: 'groups?group_status_arr=["PENDING"]',
		},
		{
			name: t('Yopilgan'),
			value: 6,
			color: FIN_PALETTE.rose,
			navigatePath: 'groups?group_status_arr=["CLOSED"]',
		},
		{
			name: t('Tamomlangan'),
			value: 32,
			color: FIN_PALETTE.cyan,
			navigatePath: 'groups?group_status_arr=["FINISHED"]',
		},
	];

	return { leadsData, groupsData, coursesData };
};
