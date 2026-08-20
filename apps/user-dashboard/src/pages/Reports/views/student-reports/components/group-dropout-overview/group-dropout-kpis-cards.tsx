import type { EnrollmentDropoutStatisticsDto } from '@esm-front/shared/types';
import {
	AlertTriangle,
	Clock,
	Target,
	TrendingDown,
	Users,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import StatCard from '../../../../reports-general-components/stat-card';

interface Props {
	readonly dropoutData: EnrollmentDropoutStatisticsDto;
}

export default function GroupDropoutKpiCards({ dropoutData }: Props) {
	const { t } = useTranslation();
	const summary = dropoutData?.dropout_statistics?.summary;
	const timing =
		dropoutData?.dropout_statistics?.dropout_patterns?.timing_distribution;

	const cards = [
		{
			key: 'total',
			show: summary?.total_dropouts !== undefined,
			icon: TrendingDown,
			tone: 'red' as const,
			label: t('Total dropouts'),
			value: summary?.total_dropouts,
			subtitle: t("Barcha guruhlar bo'yicha"),
		},
		{
			key: 'after_trial',
			show: summary?.total_left_after_trial !== undefined,
			icon: AlertTriangle,
			tone: 'orange' as const,
			label: t('Sinov darsidan keyin ketgan'),
			value: summary?.total_left_after_trial,
			subtitle: t('Trial phase'),
		},
		{
			key: 'active_course',
			show: summary?.total_left_active_course !== undefined,
			icon: Users,
			tone: 'yellow' as const,
			label: t('Faol kursdan ketgan'),
			value: summary?.total_left_active_course,
			subtitle: t('Faol Talabalar'),
		},
		{
			key: 'rate',
			show: summary?.overall_dropout_rate !== undefined,
			icon: Target,
			tone: 'purple' as const,
			label: t('Overall Dropout Rate'),
			value: `${summary?.overall_dropout_rate}%`,
			subtitle: undefined,
		},
		{
			key: 'late',
			show: timing?.after_first_month_percentage !== undefined,
			icon: Clock,
			tone: 'gray' as const,
			label: t('Late Dropouts'),
			value: `${timing?.after_first_month_percentage}%`,
			subtitle: undefined,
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
