import {
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
} from '@esm-front/shared-ui';
import { memo, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
	CartesianGrid,
	Line,
	LineChart,
	ResponsiveContainer,
	XAxis,
	YAxis,
} from 'recharts';

const LeadVelocityChart = memo(
	({
		formattedData,
		activeSeries,
	}: {
		formattedData: Array<any>;
		activeSeries: {
			leads_created: boolean;
			leads_converted: boolean;
			leads_dropped: boolean;
		};
	}) => {
		const { t } = useTranslation();

		const chartConfig = useMemo(
			() => ({
				leads_created: {
					label: t('Leads Created'),
					color: 'blue',
				},
				leads_converted: {
					label: t('Leads Converted'),
					color: 'green',
				},
				leads_dropped: {
					label: t('Leads Dropped'),
					color: 'red',
				},
			}),
			[t],
		);

		const lineConfigs = useMemo(
			() => [
				{
					key: 'leads_created' as const,
					dataKey: 'leads_created',
					name: t("Yangi qo'shilgan lidlar"),
					stroke: '#3b82f6',
					active: activeSeries.leads_created,
				},
				{
					key: 'leads_converted' as const,
					dataKey: 'leads_converted',
					name: t('Talabaga aylangan lidlar'),
					stroke: '#10b981',
					active: activeSeries.leads_converted,
				},
				{
					key: 'leads_dropped' as const,
					dataKey: 'leads_dropped',
					name: t('Tark etganlar lidlar'),
					stroke: '#ef4444',
					active: activeSeries.leads_dropped,
				},
			],
			[t, activeSeries],
		);

		return (
			<div className="h-96 w-full">
				<ChartContainer config={chartConfig} className="h-full w-full">
					<ResponsiveContainer width="100%" height="100%">
						<LineChart
							data={formattedData}
							margin={{ top: 5, right: 15, left: 5, bottom: 5 }}
						>
							<CartesianGrid strokeDasharray="3 3" className="opacity-30" />
							<XAxis dataKey="monthName" tick={{ fontSize: 11 }} tickMargin={5} />
							<YAxis tick={{ fontSize: 11 }} tickMargin={5} width={30} />
							<ChartTooltip
								content={
									<ChartTooltipContent
										indicator="dashed"
										className="w-56 text-xs font-medium"
									/>
								}
							/>
							{lineConfigs.map(
								({ key, dataKey, name, stroke, active }) =>
									active && (
										<Line
											key={key}
											type="monotone"
											dataKey={dataKey}
											name={name}
											stroke={stroke}
											strokeWidth={2}
											dot={{ r: 3 }}
											activeDot={{ r: 5 }}
										/>
									),
							)}
						</LineChart>
					</ResponsiveContainer>
				</ChartContainer>
			</div>
		);
	},
);

LeadVelocityChart.displayName = 'LeadVelocityChart';

export default LeadVelocityChart;
