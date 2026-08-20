import { parseAsString, useQueryState } from 'nuqs';
import { useFinanceStatControllerGetTotalRevenueAndExpenseByPeriod } from '@esm-front/shared';
import { useLocale } from '@esm-front/shared/hooks';
import {
	DataTable,
	type ExtendedColumnDef,
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@esm-front/shared-ui';
import { formatCurrency } from '@esm-front/shared/utils';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
	CartesianGrid,
	LabelList,
	Legend,
	Line,
	LineChart,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from 'recharts';
import useUserStore from '../.../../../../../../store/useUserDataStore';
import { LoadingState } from '../../../../../components/chart-loading-state';
import ChartsViewSwitcher from '../../../reports-general-components/charts-view-switcher';

type FinancialData = {
	period: string;
	revenue: number;
	expense: number;
	transfer: number;
	penalty: number;
	net_profit: number;
	profit_margin: number;
	transaction_count: number;
	revenue_transactions: number;
	expense_transactions: number;
	date?: string;
	fullDate?: string;
};

const FinancialTrendsDashboard = () => {
	const [viewMode, setViewMode] = useState('chart');
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const [selectedPeriod, setSelectedPeriod] = useState<string>('monthly');

	const { currentLocalDateStringLang } = useLocale();
	const [fromDate] = useQueryState('from_date', parseAsString);
	const [toDate] = useQueryState('to_date', parseAsString);
	const [cashRegisterId] = useQueryState('cash_register_id', parseAsString);

	const periodOptions = [
		{ value: 'weekly', label: t('Haftalik') },
		{ value: 'monthly', label: t('Oylik') },
		{ value: 'quarterly', label: t('Choraklik') },
		{ value: 'yearly', label: t('Yillik') },
	] as const;

	const chartLines = [
		{
			dataKey: 'expense' as const,
			stroke: '#ef4444',
			strokeWidth: 3,
			name: t('Xarajat'),
			activeDot: { r: 8 },
			dot: { r: 4, fill: '#ef4444' },
		},
		{
			dataKey: 'revenue' as const,
			stroke: '#3b82f6',
			strokeWidth: 2,
			name: t('Daromad'),
			activeDot: { r: 8 },
			dot: { r: 4, fill: '#3b82f6' },
		},
	] as const;

	const {
		mutate: fetchFinancialData,
		data: financialData,
		isPending: isLoading,
	} = useFinanceStatControllerGetTotalRevenueAndExpenseByPeriod();

	useEffect(() => {
		if (userData?.active_branch_id) {
			fetchFinancialData({
				data: {
					branch_ids: [userData.active_branch_id],
					period_type: selectedPeriod as any,
					from_date: fromDate ?? undefined,
					to_date: toDate ?? undefined,
					cash_register_id: cashRegisterId ?? undefined,
				},
			});
		}
	}, [
		fetchFinancialData,
		userData?.active_branch_id,
		selectedPeriod,
		fromDate,
		toDate,
		cashRegisterId,
	]);

	const formatDate = useMemo(
		() => (dateString: string) => {
			return new Date(dateString).toLocaleDateString(currentLocalDateStringLang, {
				month: 'short',
				day: 'numeric',
			});
		},
		[currentLocalDateStringLang],
	);

	const formatCurrencyMemo = useMemo(
		() => (value: number) =>
			formatCurrency(value || 0, currentLocalDateStringLang, 'UZS', 0),
		[currentLocalDateStringLang],
	);

	const columns = useMemo(
		(): ExtendedColumnDef<FinancialData, any>[] => [
			{
				accessorKey: 'period',
				header: t('Davr'),
				cell: ({ getValue }: { getValue: () => string }) => (
					<div className="text-sm font-medium text-gray-900 dark:text-white">
						{new Date(getValue()).toLocaleDateString(currentLocalDateStringLang, {
							weekday: 'short',
							month: 'short',
							day: 'numeric',
							year: 'numeric',
						})}
					</div>
				),
			},
			{
				accessorKey: 'revenue',
				header: t('Daromad'),
				cell: ({ getValue }: { getValue: () => number }) => (
					<span className="font-semibold text-green-600 dark:text-green-400">
						{formatCurrencyMemo(getValue())}
					</span>
				),
			},
			{
				accessorKey: 'expense',
				header: t('Xarajat'),
				cell: ({ getValue }: { getValue: () => number }) => (
					<span className="font-semibold text-red-600 dark:text-red-400">
						{formatCurrencyMemo(getValue())}
					</span>
				),
			},
			{
				accessorKey: 'transfer',
				header: t("O'tkazma"),
				cell: ({ getValue }: { getValue: () => number }) => (
					<div className="text-sm text-gray-900 dark:text-gray-300">
						{formatCurrencyMemo(getValue())}
					</div>
				),
			},
			{
				accessorKey: 'penalty',
				header: t('Jarima'),
				cell: ({ getValue }: { getValue: () => number }) => (
					<div className="text-sm text-gray-900 dark:text-gray-300">
						{formatCurrencyMemo(getValue())}
					</div>
				),
			},
			{
				accessorKey: 'net_profit',
				header: t('Foyda'),
				cell: ({ getValue }: { getValue: () => number }) => (
					<span
						className={`font-semibold ${
							getValue() >= 0
								? 'text-green-600 dark:text-green-400'
								: 'text-red-600 dark:text-red-400'
						}`}
					>
						{formatCurrencyMemo(getValue())}
					</span>
				),
			},
			{
				accessorKey: 'profit_margin',
				header: t('Foyda marjini'),
				cell: ({ getValue }: { getValue: () => number }) => (
					<span
						className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
							getValue() >= 50
								? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
								: getValue() > 0
									? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
									: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
						}`}
					>
						{getValue()}%
					</span>
				),
			},
			{
				accessorKey: 'transaction_count',
				header: t('Tranzaksiyalar'),
				cell: ({ getValue }: { getValue: () => number }) => (
					<div className="text-sm font-semibold text-gray-900 dark:text-white text-center">
						{getValue()}
					</div>
				),
			},
			{
				accessorKey: 'revenue_transactions',
				header: t('Daromad tranz.'),
				cell: ({ getValue }: { getValue: () => number }) => (
					<div className="text-sm text-gray-900 dark:text-gray-300 text-center">
						{getValue()}
					</div>
				),
			},
			{
				accessorKey: 'expense_transactions',
				header: t('Xarajat tranz.'),
				cell: ({ getValue }: { getValue: () => number }) => (
					<div className="text-sm text-gray-900 dark:text-gray-300 text-center">
						{getValue()}
					</div>
				),
			},
		],
		[t, currentLocalDateStringLang, formatCurrencyMemo],
	);

	const CustomTooltip = useMemo(
		() =>
			({ active, payload, label }: any) => {
				if (active && payload && payload.length) {
					return (
						<div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
							<p className="font-semibold text-gray-800 dark:text-white mb-2 text-sm">
								{label}
							</p>
							<div className="space-y-1 font-bold">
								{payload.map(
									(
										entry: { name: string; value: number; color: string },
										index: number,
									) => (
										<p key={index} className="text-sm" style={{ color: entry.color }}>
											{entry.name}: {formatCurrencyMemo(entry.value)}
										</p>
									),
								)}
							</div>
						</div>
					);
				}
				return null;
			},
		[formatCurrencyMemo],
	);

	const chartData = useMemo(
		() =>
			financialData?.data?.map((item) => ({
				...item,
				date: formatDate(item.period),
				fullDate: item.period,
			})) || [],
		[financialData?.data, formatDate],
	);
	return (
		<div className="bg-background rounded-xl shadow-sm border dark:border-gray-700">
			<div className="p-6 border-b border-gray-100 dark:border-gray-700">
				<div className="flex lg:items-center justify-between gap-3 flex-col md:flex-row">
					<div>
						<h2 className="text-xl font-semibold text-gray-900 dark:text-white">
							{t('Moliyaviy tendentsiyalar')}
						</h2>
						<p className="text-sm text-gray-600 mt-1 dark:text-gray-400">
							{t('Kunlik moliyaviy natijalar')} ({financialData?.total_records}{' '}
							{t('yozuv')})
						</p>
					</div>
					<div className="flex items-center gap-2 flex-wrap">
						<Select
							value={selectedPeriod}
							onValueChange={(value) => setSelectedPeriod(value)}
						>
							<SelectTrigger className="w-40">
								<SelectValue placeholder={t('Davrni tanlang')} />
							</SelectTrigger>
							<SelectContent>
								{periodOptions.map((option) => (
									<SelectItem key={option.value} value={option.value}>
										{option.label}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						<ChartsViewSwitcher viewMode={viewMode} setViewMode={setViewMode} />
					</div>
				</div>
			</div>

			{isLoading ? (
				<LoadingState title={t('Moliyaviy tendentsiyalar')} />
			) : (
				<div className="w-full h-full">
					{viewMode === 'chart' && (
						<div className="p-6">
							<div className="w-full">
								<h3 className="text-lg font-semibold text-gray-900 mb-4 dark:text-white">
									{t('Foyda va xarajat tendentsiyalari')}
								</h3>
								<div className="h-80">
									<ResponsiveContainer width="100%" height="100%">
										<LineChart
											data={chartData}
											accessibilityLayer
											margin={{ top: 40, right: 10, left: 10, bottom: 5 }}
										>
											<CartesianGrid stroke="hsl(var(--border))" vertical={false} />
											<XAxis
												dataKey="date"
												stroke="#888888"
												fontSize={12}
												tickLine={false}
												axisLine={false}
											/>
											<YAxis
												stroke="#888888"
												fontSize={12}
												tickLine={false}
												axisLine={false}
												width={100}
												tickFormatter={(value) =>
													formatCurrency(value || 0, currentLocalDateStringLang, 'UZS', 0)
												}
											/>
											<Tooltip content={<CustomTooltip />} />
											<Legend
												align="center"
												verticalAlign="bottom"
												wrapperStyle={{ padding: 10, fontSize: 14 }}
											/>
											{chartLines.map((line) => (
												<Line
													key={line.dataKey}
													type="monotone"
													dataKey={line.dataKey}
													stroke={line.stroke}
													strokeWidth={line.strokeWidth}
													activeDot={line.activeDot}
													dot={line.dot}
													name={line.name}
												/>
											))}
											<LabelList
												position="top"
												offset={12}
												className="fill-foreground"
												fontSize={12}
											/>
										</LineChart>
									</ResponsiveContainer>
								</div>
							</div>
						</div>
					)}

					{viewMode === 'table' && (
						<div className="m-4">
							<div className="[&_thead_tr]:bg-blue-600 [&_thead_tr]:hover:bg-blue-600 [&_thead_th]:text-white [&_thead_th]:font-medium">
								<DataTable
									columns={columns}
									data={chartData}
									isLoading={isLoading}
									empty={{
										title: t("Moliyaviy ma'lumotlar yo'q"),
										subtitle: t("Tanlangan davr uchun moliyaviy ma'lumotlar mavjud emas"),
									}}
								/>
							</div>
						</div>
					)}
				</div>
			)}
		</div>
	);
};
export default FinancialTrendsDashboard;
