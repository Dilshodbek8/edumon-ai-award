import { formatMonth } from '@esm-front/shared';
import {
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
	FlexibleDateRangePicker,
} from '@esm-front/shared-ui';
import type { MonthlyStat } from '@esm-front/shared/types';
import { type FC, memo, useMemo } from 'react';
import type { DateRange } from 'react-day-picker';
import { useTranslation } from 'react-i18next';
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts';
import { generateStudentStatusChartConfig } from '../constants';
import { mapDataToChart } from '../utils/mapDataToChart';

interface StudentStatusChartProps {
	statStatusInGroup?: MonthlyStat[];
	isLoading: boolean;
	dateRange?: DateRange;
	onDateRangeChange?: (range: DateRange) => void;
}

const StudentStatusChart: FC<StudentStatusChartProps> = memo(
	({ statStatusInGroup = [], isLoading, dateRange, onDateRangeChange }) => {
		const { t, i18n } = useTranslation();

		const chartConfig = useMemo(() => generateStudentStatusChartConfig(t), [t]);

		const recharts_config = useMemo(() => {
			const cfg: Record<string, { label: string; color: string }> = {};
			Object.values(chartConfig).forEach((item) => {
				cfg[item.key] = { label: item.label, color: item.color };
			});
			return cfg;
		}, [chartConfig]);

		const formattedData = useMemo(
			() => mapDataToChart(statStatusInGroup),
			[statStatusInGroup],
		);

		if (isLoading) {
			return (
				<div className="fin-card relative flex h-[420px] flex-col p-5">
					<div className="flex items-start justify-between">
						<div>
							<div className="fin-skeleton h-3 w-20 rounded" />
							<div className="fin-skeleton mt-3 h-5 w-44 rounded" />
						</div>
						<div className="fin-skeleton h-9 w-40 rounded-md" />
					</div>
					<div className="fin-skeleton mt-6 flex-1 rounded-lg" />
				</div>
			);
		}

		return (
			<div className="fin-card flex h-full flex-col p-5">
				{/* Header */}
				<div className="flex flex-wrap items-start justify-between gap-3">
					<div>
						<span className="fd-eyebrow">{t("Holat bo'yicha")}</span>
						<h3 className="fd-title mt-1 text-lg font-semibold">
							{t('Talabalar dinamikasi')}
						</h3>
					</div>
					{dateRange && onDateRangeChange && (
						<FlexibleDateRangePicker
							className="w-auto max-w-[260px]"
							range={dateRange}
							onChange={onDateRangeChange}
							placeholderText={t('Sanani tanlang')}
						/>
					)}
				</div>

				{/* Legend */}
				<div className="mt-4 flex flex-wrap items-center gap-2">
					{Object.values(chartConfig).map(({ key, label, color }) => (
						<div
							key={key}
							className="fd-row fd-text-soft flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px]"
						>
							<span
								className="h-2 w-2 rounded-full"
								style={{
									backgroundColor: color,
									boxShadow: `0 0 8px ${color}80`,
								}}
							/>
							<span>{t(label)}</span>
						</div>
					))}
				</div>

				{/* Chart */}
				<div className="mt-4 flex-1">
					<ChartContainer config={recharts_config} className="h-72 w-full">
						<LineChart
							accessibilityLayer
							data={formattedData}
							margin={{ top: 5, right: 10, left: 0, bottom: 0 }}
						>
							<CartesianGrid
								vertical={false}
								strokeDasharray="2 6"
								stroke="var(--fd-grid)"
							/>
							<XAxis
								dataKey="month"
								tickLine={false}
								axisLine={false}
								tick={{
									fill: 'var(--fd-text-muted)',
									fontSize: 11,
								}}
								tickFormatter={(value) => `${formatMonth(value, i18n.language)}`}
							/>
							<YAxis
								tickLine={false}
								axisLine={false}
								tick={{
									fill: 'var(--fd-text-muted)',
									fontSize: 11,
								}}
								width={30}
							/>
							<ChartTooltip
								cursor={{
									stroke: 'var(--fd-accent-glow)',
									strokeWidth: 1,
								}}
								content={
									<ChartTooltipContent
										hideLabel
										indicator="dashed"
										className="fd-tooltip !w-60"
									/>
								}
							/>
							{Object.values(chartConfig).map(({ key, color }) => (
								<Line
									key={key}
									dataKey={key}
									stroke={color}
									strokeWidth={2}
									dot={false}
									activeDot={{
										r: 4,
										stroke: color,
										strokeWidth: 2,
										fill: 'var(--fd-surface)',
									}}
								/>
							))}
						</LineChart>
					</ChartContainer>
				</div>
			</div>
		);
	},
);

StudentStatusChart.displayName = 'StudentStatusChart';

export default StudentStatusChart;
