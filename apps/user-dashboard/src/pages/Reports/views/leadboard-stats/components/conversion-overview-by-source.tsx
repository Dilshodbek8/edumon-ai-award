import type { ConversionBySourceDto } from '@esm-front/shared';
import { useLeadBoardStatisticsControllerGetConversionBySource } from '@esm-front/shared';
import {
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
	DataTable,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import { Clock, Target, TrendingUp, Users } from 'lucide-react';
import { memo, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';
import { LoadingState } from '../../../../../components/chart-loading-state';
import ChartsViewSwitcher from '../../../reports-general-components/charts-view-switcher';
import StatCard from '../../../reports-general-components/stat-card';
import {
	leadStatsQueryKey,
	useLeadStatsFilters,
} from '../hooks/use-lead-stats-filters';
import { pickChartColor } from '../lib/colors';

type ConversionTableData = {
	source_name: string;
	total_leads: number;
	converted_leads: number;
	conversion_rate: number;
	avg_time_to_conversion: number;
};

const KPICards = memo(
	({
		totalLeads,
		totalConverted,
		avgConversionRate,
		avgTimeToConversion,
	}: {
		totalLeads: number;
		totalConverted: number;
		avgConversionRate: number;
		avgTimeToConversion: number;
	}) => {
		const { t } = useTranslation();

		const statsCardData = useMemo(
			() => [
				{
					key: 'totalLeads',
					icon: Users,
					label: t('Jami lidlar'),
					value: totalLeads || 0,
					subtitle: t('Barcha manbalar orqali'),
					colorScheme: 'blue' as const,
					suffix: t('ta'),
				},
				{
					key: 'converted',
					icon: Target,
					label: t('Talabaga aylangan lidlar'),
					value: totalConverted || 0,
					subtitle: `${totalLeads ? totalLeads - (totalConverted || 0) : 0} ${t('ta konvert qilinmagan')}`,
					colorScheme: 'green' as const,
					suffix: t('ta'),
				},
				{
					key: 'conversion',
					icon: TrendingUp,
					label: t('Konversiya'),
					value: avgConversionRate,
					subtitle: t("O'rtacha ko'rsatkich"),
					colorScheme: 'purple' as const,
					suffix: '%',
				},
				{
					key: 'avgTime',
					icon: Clock,
					label: t("O'rtacha vaqt"),
					value: Math.round(avgTimeToConversion) || 0,
					subtitle: t('Konversiyagacha'),
					colorScheme: 'orange' as const,
					suffix: t('kun'),
				},
			],
			[t, totalLeads, totalConverted, avgConversionRate, avgTimeToConversion],
		);

		return (
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
				{statsCardData.map(
					({ key, icon, label, value, subtitle, colorScheme, suffix }) => (
						<StatCard
							key={key}
							icon={icon}
							tone={colorScheme}
							label={label}
							value={`${value} ${suffix}`}
							subtitle={subtitle}
						/>
					),
				)}
			</div>
		);
	},
);

KPICards.displayName = 'KPICards';

const ChartLegend = memo(
	({
		pieData,
	}: {
		pieData: Array<{
			name: string;
			value: number;
			rate: number;
			color: string;
		}>;
	}) => {
		const { t } = useTranslation();

		return (
			<div className="flex-1">
				<div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
					{pieData?.map((item, index) => (
						<div
							key={index}
							className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors dark:bg-gray-700 dark:hover:bg-gray-600"
						>
							<div className="flex items-center">
								<div
									className="w-4 h-4 rounded mr-3"
									style={{ backgroundColor: item.color }}
								/>
								<span className="font-medium text-gray-700 dark:text-gray-200">
									{item.name}
								</span>
							</div>
							<div className="text-right">
								<div className="text-sm font-semibold text-gray-900 dark:text-white">
									{item.value} {t('lidlar')}
								</div>
								<div className="text-xs text-gray-500 dark:text-gray-400">
									{item.rate}% {t('konversiya')}
								</div>
							</div>
						</div>
					))}
				</div>
			</div>
		);
	},
);

ChartLegend.displayName = 'ChartLegend';

export default function ConversionOverviewChartsBySource() {
	const { t } = useTranslation();
	const { params, keyParams, enabled } = useLeadStatsFilters();

	const [viewMode, setViewMode] = useState('chart');

	const { data: conversionBySource, isLoading: isLoadingConversionBySource } =
		useLeadBoardStatisticsControllerGetConversionBySource<
			Array<ConversionBySourceDto>
		>(params, {
			query: {
				enabled,
				queryKey: leadStatsQueryKey(
					'leadboard-stats-conversion-by-source',
					keyParams,
				),
			},
		});

	const {
		pieData,
		totalLeads,
		totalConverted,
		avgConversionRate,
		avgTimeToConversion,
	} = useMemo(() => {
		if (!conversionBySource) {
			return {
				pieData: [],
				totalLeads: 0,
				totalConverted: 0,
				avgConversionRate: 0,
				avgTimeToConversion: 0,
			};
		}

		let totalLeads = 0;
		let totalConverted = 0;
		// Weight each source's average time by its converted-lead count so the
		// overall figure is the true pooled mean. A plain average of per-source
		// averages lets a single-conversion source distort the result, and the
		// previous `if (avg_time_to_conversion)` guard also dropped legitimate
		// same-day (0-day) conversions.
		let weightedTimeSum = 0;
		let convertedForTime = 0;

		const pieData = conversionBySource.map((item, index) => {
			totalLeads += item.total_leads;
			totalConverted += item.converted_leads;
			if (item.converted_leads > 0) {
				weightedTimeSum += item.avg_time_to_conversion * item.converted_leads;
				convertedForTime += item.converted_leads;
			}
			return {
				name: item.source_name,
				value: item.total_leads,
				converted: item.converted_leads,
				rate: item.conversion_rate,
				color: pickChartColor(index),
				avg_time_to_conversion: item.avg_time_to_conversion,
			};
		});

		const avgConversionRate =
			totalLeads > 0
				? Number(((totalConverted / totalLeads) * 100).toFixed(1))
				: 0;
		const avgTimeToConversion =
			convertedForTime > 0 ? weightedTimeSum / convertedForTime : 0;

		return {
			pieData,
			totalLeads,
			totalConverted,
			avgConversionRate,
			avgTimeToConversion,
		};
	}, [conversionBySource]);

	const columns = useMemo(
		(): ExtendedColumnDef<ConversionTableData, any>[] => [
			{
				accessorKey: 'source_name',
				header: t('Manba'),
				cell: ({ getValue }: { getValue: () => string }) => (
					<div className="text-sm font-medium text-gray-900 dark:text-white">
						{getValue()}
					</div>
				),
			},
			{
				accessorKey: 'total_leads',
				header: t('Jami lidlar'),
				cell: ({ getValue }: { getValue: () => number }) => (
					<div className="text-sm font-semibold text-gray-900 dark:text-white">
						{getValue()}
					</div>
				),
			},
			{
				accessorKey: 'converted_leads',
				header: t('Konvert qilingan'),
				cell: ({ getValue }: { getValue: () => number }) => (
					<div className="text-sm font-semibold text-gray-900 dark:text-white">
						{getValue()}
					</div>
				),
			},
			{
				accessorKey: 'conversion_rate',
				header: t('Konversiya'),
				cell: ({ getValue }: { getValue: () => number }) => (
					<span
						className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
							getValue() > 0
								? 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300'
								: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
						}`}
					>
						{getValue()}%
					</span>
				),
			},
			{
				accessorKey: 'avg_time_to_conversion',
				header: t("O'rtacha vaqt"),
				cell: ({ getValue }: { getValue: () => number }) => (
					<div className="text-sm text-gray-900 dark:text-white">
						{Math.round(getValue())}
					</div>
				),
			},
		],
		[t],
	);

	const chartConfig = useMemo(
		() => ({
			name: { label: t('Nomi'), color: 'blue' },
			value: { label: t('Qiymat'), color: 'green' },
			rate: { label: t("Ko'rsatkich"), color: 'red' },
			avg_time_to_conversion: {
				label: t("O'rtacha konversiya vaqti"),
				color: 'orange',
			},
		}),
		[t],
	);

	if (isLoadingConversionBySource) {
		return (
			<LoadingState
				title={t("Manba bo'yicha jami va konvert qilingan lidlar tahlili")}
			/>
		);
	}

	return (
		<div className="bg-background rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
			<div className="p-6 border-b border-gray-100 dark:border-gray-700">
				<div className="flex lg:items-center items-center justify-between mb-6 flex-col lg:flex-row gap-2">
					<h2 className="text-xl font-semibold text-gray-900 dark:text-white">
						{t('Mijozlar tahlili manbalar kesimida')}
					</h2>
					<ChartsViewSwitcher viewMode={viewMode} setViewMode={setViewMode} />
				</div>

				<KPICards
					totalLeads={totalLeads}
					totalConverted={totalConverted}
					avgConversionRate={avgConversionRate}
					avgTimeToConversion={avgTimeToConversion}
				/>
			</div>

			{viewMode === 'chart' && (
				<div className="p-6">
					<div className="flex flex-col lg:flex-row items-center gap-8">
						<div className="flex-shrink-0">
							<div className="h-300 w-full">
								<ChartContainer config={chartConfig} className="h-full w-full">
									{pieData && pieData.length > 0 ? (
										<ResponsiveContainer width="100%" height="100%">
											<PieChart>
												<Pie
													data={pieData}
													innerRadius={80}
													outerRadius={140}
													paddingAngle={2}
													dataKey="value"
													label={({ name, value }) => `${name}: ${value}`}
													fontSize={14}
													labelLine={false}
												>
													{pieData.map((entry, index) => (
														<Cell key={`cell-${index}`} fill={entry.color} />
													))}
												</Pie>
												<ChartTooltip
													content={<ChartTooltipContent hideLabel />}
													cursor={false}
													defaultIndex={1}
												/>
											</PieChart>
										</ResponsiveContainer>
									) : (
										<div className="flex items-center justify-center h-full w-full">
											<p className="text-gray-500 dark:text-gray-400 text-center text-base font-medium">
												{t("Ma'lumot mavjud emas")}
											</p>
										</div>
									)}
								</ChartContainer>
							</div>
						</div>
						<ChartLegend pieData={pieData} />
					</div>
				</div>
			)}

			{viewMode === 'table' && (
				<div className="[&_thead_tr]:bg-blue-600 [&_thead_tr]:hover:bg-blue-600 m-4 [&_thead_th]:text-white [&_thead_th]:font-medium">
					<DataTable
						columns={columns}
						data={conversionBySource || []}
						isLoading={isLoadingConversionBySource}
						empty={{
							title: t("Konversiya ma'lumotlari yo'q"),
							subtitle: t("Tanlangan davr uchun konversiya ma'lumotlari mavjud emas"),
						}}
					/>
				</div>
			)}
		</div>
	);
}
