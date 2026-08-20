import { useTranslationHook, useLocale } from '@esm-front/shared/hooks';
import { parseAsString, useQueryState } from 'nuqs';
import { useFinanceStatControllerGetExpenditureByTransactionTypes } from '@esm-front/shared';
import {
	Card,
	CardContent,
	CardTitle,
	type ChartConfig,
	ChartContainer,
	ChartTooltip,
	DataTable,
	type ExtendedColumnDef,
	NumberTicker,
} from '@esm-front/shared-ui';
import type { FinanceStatExpenditureTransactionTypes } from '@esm-front/shared/types';
import { formatCurrency } from '@esm-front/shared/utils';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import { MinusIcon } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Cell, Legend, Pie, PieChart, ResponsiveContainer } from 'recharts';
import { LoadingState } from '../../../../../components/chart-loading-state';
import useUserStore from '../../../../../store/useUserDataStore';
import ChartsViewSwitcher from '../../../reports-general-components/charts-view-switcher';

const CHART_COLORS = [
	'#DC2626',
	'#F97316',
	'#F59E0B',
	'#E11D48',
	'#22C55E',
	'#3B82F6',
	'#9333EA',
	'#EF4444',
	'#EAB308',
	'#10B981',
	'#06B6D4',
	'#8B5CF6',
	'#EC4899',
	'#84CC16',
	'#14B8A6',
	'#6366F1',
	'#A855F7',
	'#22D3EE',
	'#34D399',
	'#A78BFA',
] as const;

export default function ExpenditureAnalysisDashboard() {
	const { userData } = useUserStore();
	const { t } = useTranslation();
	const [fromDate] = useQueryState('from_date', parseAsString);
	const [toDate] = useQueryState('to_date', parseAsString);
	const [cashRegisterId] = useQueryState('cash_register_id', parseAsString);
	const { currentLocalDateStringLang } = useLocale();
	const [viewMode, setViewMode] = useState('chart');
	const { translate } = useTranslationHook();

	const {
		mutate: fetchExpenditureAnalysisData,
		data: expenditureAnalysisData,
		isPending: isLoading,
	} = useFinanceStatControllerGetExpenditureByTransactionTypes();

	useEffect(() => {
		if (userData?.active_branch_id) {
			fetchExpenditureAnalysisData({
				data: {
					branch_ids: [userData.active_branch_id],
					from_date: fromDate ?? undefined,
					to_date: toDate ?? undefined,
					cash_register_id: cashRegisterId ?? undefined,
				},
			});
		}
	}, [
		fetchExpenditureAnalysisData,
		userData?.active_branch_id,
		fromDate,
		toDate,
		cashRegisterId,
	]);

	const formatDate = useMemo(
		() => (dateString: string | undefined) => {
			if (!dateString) return '';
			return new Date(dateString).toLocaleDateString(currentLocalDateStringLang, {
				month: 'short',
				day: 'numeric',
			});
		},
		[currentLocalDateStringLang],
	);

	const chartConfig = useMemo(
		() =>
			({
				value: {
					label: t('Miqdori'),
					color: 'hsl(var(--chart-1))',
				},
			}) satisfies ChartConfig,
		[t],
	);

	const chartData = useMemo(
		() =>
			expenditureAnalysisData?.expenditure_by_types?.map((item, index) => ({
				...item,
				value: item.total_amount,
				color: CHART_COLORS[index % CHART_COLORS.length],
				name: translate(item, 'type_name'),
			})) || [],
		[expenditureAnalysisData?.expenditure_by_types, translate],
	);

	const formatCurrencyMemo = useMemo(
		() => (value: number) =>
			formatCurrency(value || 0, currentLocalDateStringLang, 'UZS', 0),
		[currentLocalDateStringLang],
	);

	const columns = useMemo(
		(): ExtendedColumnDef<FinanceStatExpenditureTransactionTypes, any>[] => [
			{
				accessorKey: 'name',
				header: t('Xarajat turi'),
				cell: ({ getValue }: { getValue: () => string }) => (
					<div className="text-sm font-medium">{getValue()}</div>
				),
			},
			{
				accessorKey: 'total_amount',
				header: t('Miqdori'),
				cell: ({ getValue }: { getValue: () => number }) => (
					<div className="text-right text-sm">{formatCurrencyMemo(getValue())}</div>
				),
			},
			{
				accessorKey: 'percentage',
				header: t('Ulushi'),
				cell: ({ getValue }: { getValue: () => number }) => (
					<div className="text-right text-sm text-muted-foreground">
						{getValue()?.toFixed(2)} %
					</div>
				),
			},
			{
				accessorKey: 'transaction_count',
				header: t('Tranzaksiyalar'),
				cell: ({ getValue }: { getValue: () => number }) => (
					<div className="text-center text-sm text-muted-foreground">
						{getValue()}
					</div>
				),
			},
			{
				accessorKey: 'average_amount',
				header: t("O'rtacha"),
				cell: ({ getValue }: { getValue: () => number }) => (
					<div className="text-right text-sm text-muted-foreground">
						{formatCurrencyMemo(getValue())}
					</div>
				),
			},
		],
		[t, formatCurrencyMemo],
	);

	const CustomTooltip = useMemo(
		() =>
			({ active, payload }: any) => {
				if (active && payload && payload.length) {
					const data = payload[0].payload;
					return (
						<div className="bg-white dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-600 rounded-lg shadow-lg">
							<p className="font-medium text-gray-900 dark:text-white mb-2">
								{data.name}
							</p>
							<div className="space-y-1 text-sm">
								<p className="text-gray-600 dark:text-gray-300">
									<span className="font-bold">{t('Jami')}:</span>{' '}
									{formatCurrencyMemo(data.total_amount)}
								</p>
								<p className="text-gray-600 dark:text-gray-300">
									<span className="font-bold">{t('Tranzaksiyalar soni')}:</span>{' '}
									{data.transaction_count}
								</p>
								<p className="text-gray-600 dark:text-gray-300">
									<span className="font-bold">{t("O'rtacha")}:</span>{' '}
									{formatCurrencyMemo(data.average_amount)}
								</p>
							</div>
						</div>
					);
				}
				return null;
			},
		[t, formatCurrencyMemo],
	);

	return (
		<div className="bg-background rounded-xl shadow-sm border dark:border-gray-700 flex flex-col overflow-hidden w-full h-full">
			<div className="p-6">
				<div className="flex justify-between items-start mb-6 lg:flex-row flex-col gap-3">
					<div>
						<h2 className="text-xl font-semibold text-destructive">
							{t('Expenditure Analysis')}
						</h2>
						<p className="text-sm text-gray-600 mt-1 dark:text-gray-400 flex gap-1 items-center">
							{t('Davr')} : {formatDate(expenditureAnalysisData?.period?.from_date)}
							<MinusIcon className="text-gray-400" size={ACTIONS_ICON_SIZE} />
							{formatDate(expenditureAnalysisData?.period?.to_date)}
						</p>
					</div>

					<div className="flex gap-2 items-center flex-wrap">
						<ChartsViewSwitcher viewMode={viewMode} setViewMode={setViewMode} />
					</div>
				</div>
			</div>

			{isLoading ? (
				<LoadingState title={t('Expenditure Analysis')} />
			) : (
				<div className="w-full h-full">
					{viewMode === 'chart' && (
						<div className="p-4">
							<div className="w-full">
								<div className="h-96 w-full">
									<ChartContainer config={chartConfig} className="h-full w-full">
										<ResponsiveContainer width="100%" height="100%">
											<PieChart>
												<Pie
													data={chartData}
													cx="50%"
													cy="50%"
													innerRadius={80}
													outerRadius={140}
													dataKey="total_amount"
													labelLine={false}
												>
													{chartData.map((entry, index) => (
														<Cell
															key={`cell-${index}`}
															fill={entry.color}
															stroke="hsl(var(--background))"
															strokeWidth={2}
														/>
													))}
												</Pie>
												<Legend verticalAlign="bottom" height={36} />
												<ChartTooltip content={<CustomTooltip />} />
											</PieChart>
										</ResponsiveContainer>
									</ChartContainer>
								</div>
							</div>
							<div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
								<Card className="shadow-sm hover:shadow-md transition-shadow">
									<CardContent className="pt-6">
										<div className="flex items-center justify-center text-center">
											<div>
												<NumberTicker
													value={(expenditureAnalysisData?.total_expenditure as number) || 0}
													className="text-3xl font-bold text-red-600 dark:text-red-400"
												/>
												<CardTitle className="text-lg text-red-500 mt-2">
													{t('Jami xarajatlar')}
												</CardTitle>
											</div>
										</div>
									</CardContent>
								</Card>
								<Card className="shadow-sm hover:shadow-lg transition-shadow">
									<CardContent className="pt-6">
										<div className="flex items-center justify-center text-center">
											<div>
												<NumberTicker
													value={
														(expenditureAnalysisData?.total_transaction_count as number) || 0
													}
													className="text-3xl font-bold text-orange-600 dark:text-orange-400"
												/>
												<CardTitle className="text-lg text-orange-500 mt-2">
													{t('Jami tranzaksiyalar')}
												</CardTitle>
											</div>
										</div>
									</CardContent>
								</Card>
							</div>
						</div>
					)}

					{viewMode === 'table' && (
						<div className="m-4">
							<div className="[&_thead_tr]:bg-red-600 [&_thead_tr]:hover:bg-red-600 [&_thead_th]:text-white [&_thead_th]:font-medium">
								<DataTable
									columns={columns}
									data={chartData as unknown as FinanceStatExpenditureTransactionTypes[]}
									isLoading={isLoading}
									empty={{
										title: t("Xarajat ma'lumotlari yo'q"),
										subtitle: t("Tanlangan davr uchun xarajat ma'lumotlari mavjud emas"),
									}}
								/>
							</div>
						</div>
					)}
				</div>
			)}
		</div>
	);
}
