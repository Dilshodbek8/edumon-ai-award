import type { ConversionByManagerDto } from '@esm-front/shared';
import { useLeadBoardStatisticsControllerGetConversionByManager } from '@esm-front/shared';
import type { ExtendedColumnDef } from '@esm-front/shared-ui';
import {
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
	DataTable,
} from '@esm-front/shared-ui';
import {
	Award,
	Clock,
	Target,
	TrendingUp,
	UserCheck,
	Users,
} from 'lucide-react';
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

const KPICards = memo(
	({
		totalLeads,
		totalConverted,
		totalActive,
		totalDroppedOut,
		avgConversionRate,
		avgDropoutRate,
		avgPerformanceScore,
	}: {
		totalLeads: number;
		totalConverted: number;
		totalActive: number;
		totalDroppedOut: number;
		avgConversionRate: string;
		avgDropoutRate: string;
		avgPerformanceScore: string;
	}) => {
		const { t } = useTranslation();

		const statsCardData = useMemo(
			() => [
				{
					key: 'totalLeads',
					icon: Users,
					label: t('Jami lidlar'),
					value: totalLeads,
					subtitle: t('Barcha xodimlarda'),
					colorScheme: 'blue' as const,
				},
				{
					key: 'converted',
					icon: Target,
					label: t('Talabaga aylangan lidlar'),
					value: totalConverted,
					subtitle: t('Muvaffaqiyatli'),
					colorScheme: 'green' as const,
				},
				{
					key: 'active',
					icon: UserCheck,
					label: t('Faol lidlar'),
					value: totalActive,
					subtitle: t('Jarayonda'),
					colorScheme: 'teal' as const,
				},
				{
					key: 'conversion',
					icon: TrendingUp,
					label: t('Konversiya'),
					value: `${avgConversionRate}%`,
					subtitle: t("O'rtacha"),
					colorScheme: 'purple' as const,
				},
				{
					key: 'droppedOut',
					icon: Clock,
					label: t('Tark etgan lidlar'),
					value: totalDroppedOut,
					subtitle: `${avgDropoutRate}% ${t('tark etish')}`,
					colorScheme: 'red' as const,
				},
				{
					key: 'performance',
					icon: Award,
					label: t('Samaradorlik'),
					value: avgPerformanceScore,
					subtitle: t("O'rtacha"),
					colorScheme: 'orange' as const,
				},
			],
			[
				t,
				totalLeads,
				totalConverted,
				totalActive,
				totalDroppedOut,
				avgConversionRate,
				avgDropoutRate,
				avgPerformanceScore,
			],
		);

		return (
			<div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
				{statsCardData.map(({ key, icon, label, value, subtitle, colorScheme }) => (
					<StatCard
						key={key}
						icon={icon}
						tone={colorScheme}
						label={label}
						value={value}
						subtitle={subtitle}
					/>
				))}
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
			fullName: string;
			value: number;
			converted: number;
			rate: number;
			color: string;
		}>;
	}) => {
		const { t } = useTranslation();

		return (
			<div className="flex-1">
				<div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full">
					{pieData.map((item, index) => (
						<div
							key={index}
							className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors dark:bg-gray-700 dark:hover:bg-gray-600"
						>
							<div className="flex items-center">
								<div
									className="w-4 h-4 rounded mr-3 flex-shrink-0"
									style={{ backgroundColor: item.color }}
								/>
								<div className="min-w-0">
									<div className="font-medium text-gray-900 text-sm truncate dark:text-white">
										{item.fullName}
									</div>
									<div className="text-xs text-gray-500 dark:text-gray-400">
										{item.converted} / {item.value} {t('konvertatsiya')}
									</div>
								</div>
							</div>
							<div className="text-right flex-shrink-0 ml-2">
								<div className="text-lg font-bold text-gray-900 dark:text-white">
									{item.value}
								</div>
								<div className="text-xs text-gray-600 dark:text-gray-400">
									{item.rate}%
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

const ConversionTable = memo(
	({ employeeData }: { employeeData: Array<ConversionByManagerDto> }) => {
		const { t } = useTranslation();

		const columns = useMemo<ExtendedColumnDef<ConversionByManagerDto, any>[]>(
			() => [
				{
					accessorKey: 'manager_name',
					header: t('Xodim'),
					cell: ({ row }) => (
						<div className="flex items-center">
							<div
								className="w-3 h-3 rounded-full mr-3"
								style={{ backgroundColor: pickChartColor(row.index) }}
							/>
							<div className="text-sm font-medium text-gray-900 dark:text-white">
								{row.original.manager_name}
							</div>
						</div>
					),
				},
				{
					accessorKey: 'total_leads',
					header: t('Jami lidlar'),
					cell: ({ row }) => (
						<div className="text-sm text-gray-900 font-semibold dark:text-white">
							{row.original.total_leads}
						</div>
					),
				},
				{
					accessorKey: 'converted_leads',
					header: t('Konvert qilingan'),
					cell: ({ row }) => (
						<div className="text-sm text-gray-900 font-semibold dark:text-white">
							{row.original.converted_leads}
						</div>
					),
				},
				{
					accessorKey: 'active_leads',
					header: t('Faol lidlar'),
					cell: ({ row }) => (
						<div className="text-sm text-gray-900 font-semibold dark:text-white">
							{row.original.active_leads}
						</div>
					),
				},
				{
					accessorKey: 'dropped_out_leads',
					header: t('Tark etganlar'),
					cell: ({ row }) => (
						<div className="text-sm text-gray-900 font-semibold dark:text-white">
							{row.original.dropped_out_leads}
						</div>
					),
				},
				{
					accessorKey: 'conversion_rate',
					header: t('Konversiya %'),
					cell: ({ row }) => {
						const item = row.original;
						return (
							<span
								className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
									item.conversion_rate > 20
										? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
										: item.conversion_rate > 0
											? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
											: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
								}`}
							>
								{item.conversion_rate.toFixed(1)}%
							</span>
						);
					},
				},
				{
					accessorKey: 'dropout_rate',
					header: t('Tark etish %'),
					cell: ({ row }) => {
						const item = row.original;
						return (
							<span
								className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
									item.dropout_rate === 0
										? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
										: item.dropout_rate < 10
											? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
											: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
								}`}
							>
								{item.dropout_rate.toFixed(1)}%
							</span>
						);
					},
				},
				{
					accessorKey: 'performance_score',
					header: t('Samaradorlik'),
					cell: ({ row }) => {
						const performanceScore = row.original?.performance_score ?? 0;
						return (
							<span
								className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
									performanceScore > 40
										? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
										: performanceScore > 30
											? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
											: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
								}`}
							>
								{performanceScore.toFixed(1)}
							</span>
						);
					},
				},
				{
					accessorKey: 'retention_rate',
					header: t('Saqlab qolish %'),
					cell: ({ row }) => (
						<span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
							{row.original.retention_rate}%
						</span>
					),
				},
			],
			[t],
		);

		return <DataTable columns={columns} data={employeeData || []} />;
	},
);

ConversionTable.displayName = 'ConversionTable';

export default function ConversionOverviewChartsByManager() {
	const { t } = useTranslation();
	const { params, keyParams, enabled } = useLeadStatsFilters();

	const { data: employeeData, isLoading: isLoadingConversionByManager } =
		useLeadBoardStatisticsControllerGetConversionByManager<
			Array<ConversionByManagerDto>
		>(params, {
			query: {
				enabled,
				queryKey: leadStatsQueryKey(
					'leadboard-stats-conversion-by-manager',
					keyParams,
				),
			},
		});

	const [viewMode, setViewMode] = useState('chart');

	const {
		pieData,
		totalLeads,
		totalConverted,
		totalActive,
		totalDroppedOut,
		avgConversionRate,
		avgDropoutRate,
		avgPerformanceScore,
	} = useMemo(() => {
		if (!employeeData || employeeData.length === 0) {
			return {
				pieData: [],
				totalLeads: 0,
				totalConverted: 0,
				totalActive: 0,
				totalDroppedOut: 0,
				avgConversionRate: '0',
				avgDropoutRate: '0',
				avgPerformanceScore: '0',
			};
		}

		let totalLeads = 0;
		let totalConverted = 0;
		let totalActive = 0;
		let totalDroppedOut = 0;
		let performanceSum = 0;
		let performanceCount = 0;

		const pieData = employeeData.map((item, index) => {
			totalLeads += item.total_leads;
			totalConverted += item.converted_leads;
			totalActive += item.active_leads;
			totalDroppedOut += item.dropped_out_leads;
			if (typeof item.performance_score === 'number') {
				performanceSum += item.performance_score;
				performanceCount += 1;
			}
			return {
				name: item.manager_name.split(' ')[0],
				value: item.total_leads,
				converted: item.converted_leads,
				rate: item.conversion_rate,
				fullName: item.manager_name,
				active_leads: item.active_leads,
				dropped_out_leads: item.dropped_out_leads,
				performance_score: item.performance_score,
				dropout_rate: item.dropout_rate,
				retention_rate: item.retention_rate,
				color: pickChartColor(index),
			};
		});

		const avgConversionRate =
			totalLeads > 0 ? ((totalConverted / totalLeads) * 100).toFixed(1) : '0';
		const avgDropoutRate =
			totalLeads > 0 ? ((totalDroppedOut / totalLeads) * 100).toFixed(1) : '0';
		// Average only over managers that actually have a score, so managers
		// without one don't drag the mean toward zero.
		const avgPerformanceScore =
			performanceCount > 0 ? (performanceSum / performanceCount).toFixed(1) : '0';

		return {
			pieData,
			totalLeads,
			totalConverted,
			totalActive,
			totalDroppedOut,
			avgConversionRate,
			avgDropoutRate,
			avgPerformanceScore,
		};
	}, [employeeData]);

	const chartConfig = useMemo(
		() => ({
			name: { label: t('Name'), color: 'blue' },
			converted: { label: t('Converted'), color: 'green' },
			fullName: { label: t('Xodim ismi'), color: 'red' },
			active_leads: { label: t('Faol lidlar'), color: 'orange' },
			total_leads: { label: t('Jami lidlar'), color: 'orange' },
		}),
		[t],
	);

	if (isLoadingConversionByManager) {
		return <LoadingState title={t('Mijozlar tahlili xodimlar kesimida')} />;
	}

	return (
		<div className="bg-background rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
			<div className="p-6 border-b border-gray-100 dark:border-gray-700">
				<div className="flex lg:items-center items-center justify-between mb-6 flex-col lg:flex-row gap-2">
					<h2 className="text-xl font-semibold text-gray-900 dark:text-white">
						{t('Mijozlar tahlili xodimlar kesimida')}
					</h2>
					<ChartsViewSwitcher viewMode={viewMode} setViewMode={setViewMode} />
				</div>

				<KPICards
					totalLeads={totalLeads}
					totalConverted={totalConverted}
					totalActive={totalActive}
					totalDroppedOut={totalDroppedOut}
					avgConversionRate={avgConversionRate}
					avgDropoutRate={avgDropoutRate}
					avgPerformanceScore={avgPerformanceScore}
				/>
			</div>

			{viewMode === 'chart' && (
				<div className="p-6">
					{pieData.length > 0 ? (
						<div className="flex flex-col lg:flex-row items-center gap-8">
							<div className="flex-shrink-0">
								<div className="h-300 w-full">
									<ChartContainer config={chartConfig} className="h-full w-full">
										<ResponsiveContainer width="100%" height="100%">
											<PieChart>
												<Pie
													data={pieData}
													cx="50%"
													cy="50%"
													innerRadius={80}
													outerRadius={140}
													paddingAngle={2}
													dataKey="value"
													label={({ name, value }) => `${name}: ${value}`}
													fontSize={14}
													labelLine={false}
												>
													{pieData.map((entry, index) => (
														<Cell key={`pie-${index}`} fill={entry.color} />
													))}
												</Pie>
												<ChartTooltip content={<ChartTooltipContent />} />
											</PieChart>
										</ResponsiveContainer>
									</ChartContainer>
								</div>
							</div>

							<ChartLegend pieData={pieData} />
						</div>
					) : (
						<div className="flex items-center justify-center h-80">
							<p className="text-gray-500 dark:text-gray-400 text-center text-base font-medium">
								{t("Ma'lumot mavjud emas")}
							</p>
						</div>
					)}
				</div>
			)}

			{viewMode === 'table' && (
				<div className="[&_thead_tr]:bg-blue-600 [&_thead_tr]:hover:bg-blue-600 m-4 [&_thead_th]:text-white [&_thead_th]:font-medium">
					<ConversionTable employeeData={employeeData || []} />
				</div>
			)}
		</div>
	);
}
