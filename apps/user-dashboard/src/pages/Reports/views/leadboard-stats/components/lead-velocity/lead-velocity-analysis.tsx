import {
	LeadBoardStatisticsControllerGetLeadVelocityPeriod,
	useLeadBoardStatisticsControllerGetLeadVelocity,
	type LeadVelocityDto,
} from '@esm-front/shared';
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@esm-front/shared-ui';
import type React from 'react';
import { memo, useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LoadingState } from '../../../../../../components/chart-loading-state';
import ChartsViewSwitcher from '../../../../reports-general-components/charts-view-switcher';
import {
	leadStatsQueryKey,
	useLeadStatsFilters,
} from '../../hooks/use-lead-stats-filters';
import LeadVelocityChart from './lead-velocity-chart';
import LeadVelocityTable from './lead-velocity-table';
import SeriesToggles from './series-toggle';
import { useFormattedGrowthData } from './useFormattedGrowthData';

interface LeadStatisticsLineChartProps {
	title?: string;
	description?: string;
}

const PeriodSelector = memo(
	({
		selectedPeriod,
		onPeriodChange,
	}: {
		selectedPeriod: LeadBoardStatisticsControllerGetLeadVelocityPeriod;
		onPeriodChange: (
			value: LeadBoardStatisticsControllerGetLeadVelocityPeriod,
		) => void;
	}) => {
		const { t } = useTranslation();

		const periodOptions = useMemo(
			() => [
				{
					value: LeadBoardStatisticsControllerGetLeadVelocityPeriod.day,
					label: t('Kunlik'),
				},
				{
					value: LeadBoardStatisticsControllerGetLeadVelocityPeriod.month,
					label: t('Oylik'),
				},
				{
					value: LeadBoardStatisticsControllerGetLeadVelocityPeriod.quarter,
					label: t('Choraklik'),
				},
				{
					value: LeadBoardStatisticsControllerGetLeadVelocityPeriod.year,
					label: t('Yillik'),
				},
			],
			[t],
		);

		return (
			<Select value={selectedPeriod} onValueChange={onPeriodChange}>
				<SelectTrigger className="w-32">
					<SelectValue placeholder={t('Select a period')} />
				</SelectTrigger>
				<SelectContent>
					{periodOptions.map(({ value, label }) => (
						<SelectItem key={value} value={value}>
							{label}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
		);
	},
);

PeriodSelector.displayName = 'PeriodSelector';

const LeadStatisticsLineChart: React.FC<LeadStatisticsLineChartProps> = ({
	title,
	description,
}) => {
	const { t } = useTranslation();
	const { params, keyParams, enabled } = useLeadStatsFilters();
	const [selectedPeriod, setSelectedPeriod] =
		useState<LeadBoardStatisticsControllerGetLeadVelocityPeriod>('month');
	const [viewMode, setViewMode] = useState<string>('chart');
	const [activeSeries, setActiveSeries] = useState({
		leads_created: true,
		leads_converted: true,
		leads_dropped: true,
	});

	const { data, isLoading: leadVelocityLoading } =
		useLeadBoardStatisticsControllerGetLeadVelocity<Array<LeadVelocityDto>>(
			{ ...params, period: selectedPeriod },
			{
				query: {
					enabled,
					queryKey: leadStatsQueryKey('leadboard-stats-lead-velocity', {
						...keyParams,
						period: selectedPeriod,
					}),
				},
			},
		);

	const formattedData = useFormattedGrowthData({ data, selectedPeriod });

	const toggleSeries = useCallback((series: keyof typeof activeSeries) => {
		setActiveSeries((prev) => ({ ...prev, [series]: !prev[series] }));
	}, []);

	const handlePeriodChange = useCallback(
		(value: LeadBoardStatisticsControllerGetLeadVelocityPeriod) => {
			setSelectedPeriod(value);
		},
		[],
	);

	if (leadVelocityLoading) {
		return (
			<LoadingState
				title={t('Lead Velocity')}
				subtitle={t('Monthly trends of leads created, converted, and dropped')}
			/>
		);
	}

	return (
		<Card className="w-full">
			<CardHeader className="pb-3">
				<div className="flex lg:items-center items-start justify-between lg:flex-row flex-col gap-2">
					<div className="space-y-2">
						<CardTitle className="lg:text-xl text-base font-semibold">
							{title}
						</CardTitle>
						<CardDescription className="lg:text-base text-sm">
							{description}
						</CardDescription>
					</div>
					<div className="flex items-center gap-2">
						<PeriodSelector
							selectedPeriod={selectedPeriod}
							onPeriodChange={handlePeriodChange}
						/>
						<ChartsViewSwitcher viewMode={viewMode} setViewMode={setViewMode} />
					</div>
				</div>
			</CardHeader>
			<CardContent className="pt-0">
				{viewMode === 'chart' ? (
					<>
						<SeriesToggles
							activeSeries={activeSeries}
							onToggleSeries={toggleSeries}
						/>
						<LeadVelocityChart
							formattedData={formattedData}
							activeSeries={activeSeries}
						/>
					</>
				) : (
					<div className="[&_thead_tr]:bg-blue-600 [&_thead_tr]:hover:bg-blue-600 [&_thead_th]:text-white [&_thead_th]:font-medium">
						<LeadVelocityTable formattedData={formattedData} />
					</div>
				)}
			</CardContent>
		</Card>
	);
};

export default LeadStatisticsLineChart;
