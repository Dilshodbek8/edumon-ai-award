import { formatMonth } from '@esm-front/shared';
import {
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
} from '@esm-front/shared-ui';
import { TransactionsTypeEnum } from '@esm-front/shared/enum';
import type { GeneralStatTypeTransactionsRes } from '@esm-front/shared/types';
import { CreditCard, HandCoins } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { mapDataToChartTransactions } from '../utils/mapDataToChart';

interface Props {
	recent_transactions: GeneralStatTypeTransactionsRes[];
}

export default function CashDeskGraphTransactionsChart({
	recent_transactions,
}: Props) {
	const { t, i18n } = useTranslation();

	const formattedTransactionsChartData =
		mapDataToChartTransactions(recent_transactions);

	return (
		<ChartContainer
			config={{
				INCOME: {
					label: t('Kirimlar'),
					color: '#10B981',
					icon: HandCoins,
				},
				OUTCOME: {
					label: t('Chiqimlar'),
					color: '#F43F5E',
					icon: CreditCard,
				},
			}}
			className="max-h-72 w-full"
		>
			<BarChart accessibilityLayer data={formattedTransactionsChartData || []}>
				<defs>
					<linearGradient id="fin-bar-income" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0%" stopColor="#10B981" stopOpacity={0.95} />
						<stop offset="100%" stopColor="#10B981" stopOpacity={0.35} />
					</linearGradient>
					<linearGradient id="fin-bar-outcome" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0%" stopColor="#F43F5E" stopOpacity={0.95} />
						<stop offset="100%" stopColor="#F43F5E" stopOpacity={0.35} />
					</linearGradient>
				</defs>
				<CartesianGrid
					vertical={false}
					strokeDasharray="2 6"
					stroke="var(--fd-grid)"
				/>
				<XAxis
					dataKey="month"
					tickLine={false}
					axisLine={false}
					tick={{ fill: 'var(--fd-text-muted)', fontSize: 11 }}
					tickFormatter={(value) => `${formatMonth(value, i18n.language)}`}
				/>
				<YAxis
					tickLine={false}
					axisLine={false}
					tick={{ fill: 'var(--fd-text-muted)', fontSize: 11 }}
					width={40}
				/>
				<ChartTooltip
					cursor={{ fill: 'var(--fd-accent-soft)' }}
					content={<ChartTooltipContent className="fd-tooltip !w-60" hideLabel />}
				/>
				<Bar
					dataKey={TransactionsTypeEnum.INCOME}
					fill="url(#fin-bar-income)"
					radius={[6, 6, 0, 0]}
					maxBarSize={28}
				/>
				<Bar
					dataKey={TransactionsTypeEnum.OUTCOME}
					fill="url(#fin-bar-outcome)"
					radius={[6, 6, 0, 0]}
					maxBarSize={28}
				/>
			</BarChart>
		</ChartContainer>
	);
}
