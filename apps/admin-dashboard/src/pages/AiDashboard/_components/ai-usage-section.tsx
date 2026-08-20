import {
	useAiProviderBalanceControllerGetBalances,
	useAiUsageAnalyticsControllerGetAnalytics,
} from '@esm-front/shared';
import { FlexibleDateRangePicker, Skeleton } from '@esm-front/shared-ui';
import { useMemo, useState } from 'react';
import { monthToDateRange } from '../utils';
import { UsageBreakdownTabs } from './usage-breakdown-tabs';
import { UsageKpiCards } from './usage-kpi-cards';
import { UsageTrendChart } from './usage-trend-chart';

export const AiUsageSection = () => {
	const initial = useMemo(() => monthToDateRange(new Date()), []);
	const [range, setRange] = useState(initial);

	const { data, isLoading } = useAiUsageAnalyticsControllerGetAnalytics({
		from: range.from,
		to: range.to,
	});
	const { data: balances } = useAiProviderBalanceControllerGetBalances();

	const remaining = useMemo(
		() => (balances ?? []).reduce((sum, b) => sum + (b.remaining ?? 0), 0),
		[balances],
	);

	return (
		<section className="mt-10">
			<div className="mb-4 flex flex-wrap items-center justify-between gap-3">
				<h2 className="font-semibold text-lg">Usage & profit</h2>
				<FlexibleDateRangePicker
					range={{ from: new Date(range.from), to: new Date(range.to) }}
					placeholderText="Select date range"
					onChange={(values) => {
						if (values?.from && values?.to) {
							setRange({
								from: new Date(values.from).toISOString(),
								to: new Date(values.to).toISOString(),
							});
						}
					}}
				/>
			</div>

			{isLoading || !data ? (
				<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
					{Array.from({ length: 5 }).map((_, i) => (
						<Skeleton key={i} className="h-28 w-full rounded-xl" />
					))}
				</div>
			) : (
				<div className="flex flex-col gap-6">
					<UsageKpiCards totals={data.totals} remaining={remaining} />
					<UsageTrendChart trend={data.trend} range={data.range} />
					<UsageBreakdownTabs data={data} />
				</div>
			)}
		</section>
	);
};
