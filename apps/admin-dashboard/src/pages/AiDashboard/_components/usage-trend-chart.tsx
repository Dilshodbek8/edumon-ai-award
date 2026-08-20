import type { AiUsageAnalyticsView } from '@esm-front/shared';
import {
	type ChartConfig,
	ChartContainer,
	ChartLegend,
	ChartLegendContent,
	ChartTooltip,
	ChartTooltipContent,
	EmptyChartMessage,
} from '@esm-front/shared-ui';
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts';

type AiUsageTrendPoint = AiUsageAnalyticsView['trend'][number];

const chartConfig = {
	real_cost: { label: 'Real cost', color: 'hsl(var(--destructive))' },
	client_revenue: { label: 'Billed revenue', color: 'hsl(var(--primary))' },
	profit: { label: 'Profit', color: 'hsl(142 71% 45%)' },
} satisfies ChartConfig;

interface Props {
	trend: AiUsageTrendPoint[];
	range: { from: string; to: string };
}

export const UsageTrendChart = ({ trend, range }: Props) => {
	// `trend` is dense (zero-filled by the backend); show empty only when no day
	// has any non-zero value.
	const hasData = trend.some(
		(p) => p.real_cost !== 0 || p.client_revenue !== 0 || p.profit !== 0,
	);
	if (!hasData) {
		return (
			<div className="rounded-xl border p-5 shadow-sm">
				<EmptyChartMessage
					date={`${new Date(range.from).toLocaleDateString()} – ${new Date(
						range.to,
					).toLocaleDateString()}`}
				/>
			</div>
		);
	}

	return (
		<div className="rounded-xl border p-5 shadow-sm">
			<h3 className="mb-4 font-semibold text-base">Cost vs. revenue vs. profit</h3>
			<ChartContainer config={chartConfig} className="h-[320px] w-full">
				<LineChart data={trend} margin={{ left: 12, right: 12 }}>
					<CartesianGrid vertical={false} />
					<XAxis
						dataKey="date"
						tickLine={false}
						axisLine={false}
						tickMargin={8}
						tickFormatter={(v: string) => v.slice(5)}
					/>
					<YAxis tickLine={false} axisLine={false} width={48} />
					<ChartTooltip content={<ChartTooltipContent />} />
					<ChartLegend content={<ChartLegendContent />} />
					<Line
						dataKey="real_cost"
						stroke="var(--color-real_cost)"
						dot={false}
						strokeWidth={2}
					/>
					<Line
						dataKey="client_revenue"
						stroke="var(--color-client_revenue)"
						dot={false}
						strokeWidth={2}
					/>
					<Line
						dataKey="profit"
						stroke="var(--color-profit)"
						dot={false}
						strokeWidth={2}
					/>
				</LineChart>
			</ChartContainer>
		</div>
	);
};
