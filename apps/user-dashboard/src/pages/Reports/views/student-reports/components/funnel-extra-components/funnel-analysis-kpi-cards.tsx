import { TrendingUp, UserCheck, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import StatCard from '../../../../reports-general-components/stat-card';

interface Props {
	total_leads: number;
	total_trial_enrollments: number;
	total_direct_enrollments: number;
	overall_conversion_rate: number;
}

export default function FunnelAnalysisKpiCards({
	total_leads,
	total_trial_enrollments,
	total_direct_enrollments,
	overall_conversion_rate,
}: Props) {
	const { t } = useTranslation();
	const isDefined = (val: number | undefined | null) =>
		val !== undefined && val !== null;

	const cards = [
		{
			key: 'leads',
			show: isDefined(total_leads),
			icon: Users,
			tone: 'blue' as const,
			label: t('Jami lidlar'),
			value: total_leads,
			subtitle: t("Barcha manbalar bo'yicha"),
		},
		{
			key: 'trial',
			show: isDefined(total_trial_enrollments),
			icon: UserCheck,
			tone: 'purple' as const,
			label: t('Sinov darsiga yozilganlar'),
			value: total_trial_enrollments,
			subtitle: t('Sinov darsida qatnashish uchun ro‘yxatdan o‘tganlar'),
		},
		{
			key: 'direct',
			show: isDefined(total_direct_enrollments),
			icon: Users,
			tone: 'gray' as const,
			label: t("To'g'ridan to'giri talaba bo'lganlar"),
			value: total_direct_enrollments,
			subtitle: t("Sinov darsini o'tkazib yuborganlar"),
		},
		{
			key: 'conversion',
			show: isDefined(overall_conversion_rate),
			icon: TrendingUp,
			tone: 'orange' as const,
			label: t('Konversiya'),
			value: `${overall_conversion_rate}%`,
			subtitle: t('Lid bosqichidan talabalikka aylanganlar ulushi.'),
		},
	];

	return (
		<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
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
