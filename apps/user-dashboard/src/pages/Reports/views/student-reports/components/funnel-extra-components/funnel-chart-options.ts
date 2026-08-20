import type { TFunction } from 'i18next';

export const funnelChartStages = (t: TFunction) => {
	return [
		{
			id: 'LEAD_GENERATED',
			label: t("Qo'shilgan lidlar"),
			color: '#38BDF8' /** bg-sky-400 (fresh starts, potential) */,
			backgroundColor: 'bg-sky-400',
		},
		{
			id: 'TRIAL_ENROLLED',
			label: t("Sinov darsi uchun ro'yxatdan o'tganlar"),
			color: '#34D399' /** → bg-emerald-400 (positive engagement) */,
			backgroundColor: 'bg-emerald-400',
		},
		{
			id: 'TRIAL_ATTENDED',
			label: t('Sinov darsida qatnashganlar'),
			color: '#059669' /**bg-emerald-600 (deeper engagement, showing up) */,
			backgroundColor: 'bg-emerald-600',
		},
		{
			id: 'TRIAL_COMPLETED',
			label: t('Sinov darsini tugatganlar'),
			color: '#3B82F6' /** bg-blue-500 (achievement, milestone) */,
			backgroundColor: 'bg-blue-500',
		},
		{
			id: 'ACTIVE_ENROLLED_FROM_TRIAL',
			label: t("Sinov darsidan so'ng talabaga aylanganlar"),
			color: '#8B5CF6' /**bg-violet-500 (conversion success) */,
			backgroundColor: 'bg-violet-500',
		},
		{
			id: 'ACTIVE_ENROLLED_DIRECT',
			label: t("To'g'ridan to'giri talaba bo'lganlar"),
			color: '#8B5CF6' /** bg-violet-500 (same meaning - active customer) */,
			backgroundColor: 'bg-violet-500',
		},
		{
			id: 'FIRST_MONTH_RETAINED',
			label: t("1-oydan beri o'qiyotganlar"),
			color: '#FBBF24' /** bg-amber-400 (retention success) */,
			backgroundColor: 'bg-amber-400',
		},
		{
			id: 'THREE_MONTH_RETAINED',
			label: t("3-oydan beri o'qiyotganlar"),
			color: '#D97706' /** bg-amber-600 (sustained success) */,
			backgroundColor: 'bg-amber-600',
		},
		{
			id: 'COURSE_COMPLETED',
			label: t('Kursni tugatganlar'),
			color: '#16A34A' /** bg-green-600 (ultimate success - graduation!) */,
			backgroundColor: 'bg-green-600',
		},
	];
};
