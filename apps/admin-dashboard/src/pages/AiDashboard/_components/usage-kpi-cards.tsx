import type { AiUsageAnalyticsView } from '@esm-front/shared';
import { formatUsd } from '../utils';

type AiUsageTotals = AiUsageAnalyticsView['totals'];

interface Props {
	totals: AiUsageTotals;
	/** Combined live provider remaining (from the balances query). */
	remaining: number | null;
}

const Kpi = ({
	label,
	value,
	hint,
	accent,
}: {
	label: string;
	value: string;
	hint?: string;
	accent?: boolean;
}) => (
	<div className="flex flex-col gap-1 rounded-xl border p-5 shadow-sm">
		<p className="text-muted-foreground text-sm">{label}</p>
		<p className={`font-bold text-2xl ${accent ? 'text-green-600' : ''}`}>
			{value}
		</p>
		{hint && <p className="text-muted-foreground text-xs">{hint}</p>}
	</div>
);

export const UsageKpiCards = ({ totals, remaining }: Props) => {
	return (
		<>
			<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
				<Kpi
					label="Real cost"
					value={formatUsd(totals.real_cost)}
					hint="What we paid providers"
				/>
				<Kpi
					label="Billed revenue"
					value={formatUsd(totals.client_revenue)}
					hint="Charged to clients"
				/>
				<Kpi
					label="Profit"
					value={formatUsd(totals.profit)}
					accent
					hint="Revenue − real cost"
				/>
				<Kpi
					label="Admin (internal) cost"
					value={formatUsd(totals.admin_cost)}
					hint="Unlimited usage we absorb"
				/>
				<Kpi
					label="Client margin"
					value={formatUsd(totals.client_margin)}
					hint="Revenue − client cost"
				/>
			</div>
			<p className="mt-3 text-muted-foreground text-sm">
				Spent this period {formatUsd(totals.real_cost)} · Combined balance remaining{' '}
				{formatUsd(remaining)}
			</p>
		</>
	);
};
