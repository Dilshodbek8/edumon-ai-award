import {
	type ConversionRateDto,
	useLeadBoardStatisticsControllerGetOverallConversionRate,
} from '@esm-front/shared';
import {
	Activity,
	CheckCircleIcon,
	type LucideIcon,
	UsersIcon,
	XCircleIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import StatCard, {
	type StatCardTone,
} from '../../../reports-general-components/stat-card';
import {
	leadStatsQueryKey,
	useLeadStatsFilters,
} from '../hooks/use-lead-stats-filters';

function StatSkeletonCard() {
	return (
		<div className="rounded-xl border border-muted bg-muted/20 p-4 animate-pulse">
			<div className="mb-2 flex items-center justify-center gap-2">
				<div className="h-5 w-5 rounded bg-muted-foreground/15" />
				<div className="h-3 w-24 rounded bg-muted-foreground/15" />
			</div>
			<div className="mx-auto mb-2 h-8 w-24 rounded bg-muted-foreground/20" />
			<div className="mx-auto h-3 w-20 rounded bg-muted-foreground/10" />
		</div>
	);
}

type Metric = {
	key: string;
	title: string;
	icon: LucideIcon;
	value: number;
	subtitle: string;
	share: number | null;
	tone: StatCardTone;
};

export default function LeadKpiCards() {
	const { t } = useTranslation();
	const { params, keyParams, enabled } = useLeadStatsFilters();

	const { data: overallConversionRate, isLoading } =
		useLeadBoardStatisticsControllerGetOverallConversionRate<ConversionRateDto>(
			params,
			{
				query: {
					enabled,
					queryKey: leadStatsQueryKey(
						'leadboard-stats-overall-conversion-rate',
						keyParams,
					),
				},
			},
		);

	const total = overallConversionRate?.total_leads ?? 0;
	const active = overallConversionRate?.active_leads ?? 0;
	const converted = overallConversionRate?.converted_leads ?? 0;
	const dropped = overallConversionRate?.dropped_leads ?? 0;
	const share = (n: number) => (total > 0 ? Math.round((n / total) * 100) : 0);

	const metrics: Metric[] = [
		{
			key: 'total',
			title: t('Jami lidlar'),
			icon: UsersIcon,
			value: total,
			subtitle: t("Barcha manbalar bo'yicha"),
			share: null,
			tone: 'blue',
		},
		{
			key: 'active',
			title: t('Faol lidlar'),
			icon: Activity,
			value: active,
			subtitle: t('Jarayonda'),
			share: share(active),
			tone: 'teal',
		},
		{
			key: 'converted',
			title: t('Talabaga aylangan lidlar'),
			icon: CheckCircleIcon,
			value: converted,
			subtitle: t('Muvaffaqiyatli'),
			share: share(converted),
			tone: 'green',
		},
		{
			key: 'dropped',
			title: t('Tark etgan lidlar'),
			icon: XCircleIcon,
			value: dropped,
			subtitle: t('Tark etgan'),
			share: share(dropped),
			tone: 'red',
		},
	];

	return (
		<div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4 my-6">
			{isLoading
				? Array.from({ length: 4 }, (_, i) => (
						<StatSkeletonCard key={`kpi-skeleton-${i}`} />
					))
				: metrics.map(({ key, title, icon, value, subtitle, share: pct, tone }) => (
						<StatCard
							key={key}
							icon={icon}
							tone={tone}
							label={title}
							value={value.toLocaleString()}
							subtitle={subtitle}
							badge={pct !== null ? `${pct}%` : undefined}
						/>
					))}
		</div>
	);
}
