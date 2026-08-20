import type { EnrollmentDropoutStatisticsDto } from '@esm-front/shared/types';
import { Target, TrendingUp, UserCheck, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import StatCard from '../../../../../reports-general-components/stat-card';

interface Props {
	readonly dropoutData: EnrollmentDropoutStatisticsDto;
}

export default function GroupEnrollmentKpiCards({ dropoutData }: Props) {
	const { t } = useTranslation();
	const summary = dropoutData?.enrollment_statistics?.summary;

	const cards = [
		{
			key: 'total',
			show: summary?.total_enrollments !== undefined,
			icon: Users,
			tone: 'blue' as const,
			label: t("Jami ro'yxatdan o'tishlar"),
			value: summary?.total_enrollments,
			subtitle: t("Barcha guruhlar bo'yicha"),
		},
		{
			key: 'trial',
			show: summary?.total_trial_enrollments !== undefined,
			icon: UserCheck,
			tone: 'purple' as const,
			label: t('Sinov darsiga yozilganlar'),
			value: summary?.total_trial_enrollments,
			subtitle: t('Sinov darsiga yozilganlar'),
		},
		{
			key: 'direct',
			show: summary?.total_direct_enrollments !== undefined,
			icon: Users,
			tone: 'gray' as const,
			label: t("To'g'ridan-to'g'ri ro'yxatdan o'tgan o'quvchilar"),
			value: summary?.total_direct_enrollments,
			subtitle: t("Sinov darsini o'tkazib yuborganlar"),
		},
		{
			key: 'conversions',
			show: summary?.total_conversions !== undefined,
			icon: Target,
			tone: 'green' as const,
			label: t('Umumiy Konversiya'),
			value: summary?.total_conversions,
			subtitle: t('Muvaffaqiyatli'),
		},
		{
			key: 'rate',
			show: summary?.overall_trial_conversion_rate !== undefined,
			icon: TrendingUp,
			tone: 'orange' as const,
			label: t('Konversiya'),
			value: `${summary?.overall_trial_conversion_rate}%`,
			subtitle: t('Trial to active conversions'),
		},
	];

	return (
		<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
			{cards
				.filter((card) => card.show)
				.map(({ key, icon, tone, label, value, subtitle }) => (
					<StatCard
						key={key}
						icon={icon}
						tone={tone}
						label={label}
						value={value}
						subtitle={subtitle}
					/>
				))}
		</div>
	);
}
