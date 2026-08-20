import { useTranslationHook, useLocale } from '@esm-front/shared/hooks';
import { parseAsString, useQueryState } from 'nuqs';
import { useFinanceStatControllerGetIncomeByPaymentMethods } from '@esm-front/shared';
import {
	type ChartConfig,
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
	DataTable,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import { formatCurrency, formatNumberWithSpace } from '@esm-front/shared/utils';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Cell, Pie, PieChart } from 'recharts';
import useUserStore from '../.../../../../../../store/useUserDataStore';
import { LoadingState } from '../../../../../components/chart-loading-state';
import ChartsViewSwitcher from '../../../reports-general-components/charts-view-switcher';

type PaymentMethodData = {
	payment_method_id?: string;
	payment_method_name?: string;
	payment_method_name_uz?: string;
	payment_method_name_ru?: string;
	payment_method_name_en?: string;
	total_amount: number;
	average_amount: number;
	transaction_count: number;
	percentage: number;
	color: string;
	name: string;
};

const PAYMENT_COLORS = [
	'#0088FE',
	'#00C49F',
	'#FFBB28',
	'#FF8042',
	'#8884D8',
	'#82CA9D',
	'#FF6B6B',
	'#48DBFB',
	'#F368E0',
	'#1DD1A1',
	'#FF9F43',
	'#54A0FF',
	'#FF6B9D',
	'#4ECDC4',
	'#45B7D1',
	'#96CEB4',
	'#FFEAA7',
	'#DDA0DD',
	'#98D8C8',
	'#F7DC6F',
] as const;

export default function FinanceStatsIncomeByPaymentMethods() {
	const [viewMode, setViewMode] = useState('chart');
	const { t } = useTranslation();
	const { userData } = useUserStore();

	const { currentLocalDateStringLang } = useLocale();

	const [fromDate] = useQueryState('from_date', parseAsString);
	const [toDate] = useQueryState('to_date', parseAsString);
	const [cashRegisterId] = useQueryState('cash_register_id', parseAsString);

	const { translate } = useTranslationHook();

	const {
		mutate: fetchPaymentMethodsData,
		data: incomeByPaymentMethods,
		isPending: isLoading,
	} = useFinanceStatControllerGetIncomeByPaymentMethods();

	useEffect(() => {
		if (userData?.active_branch_id) {
			fetchPaymentMethodsData({
				data: {
					branch_ids: [userData.active_branch_id],
					from_date: fromDate ?? undefined,
					to_date: toDate ?? undefined,
					cash_register_id: cashRegisterId ?? undefined,
				},
			});
		}
	}, [
		fetchPaymentMethodsData,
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
				year: 'numeric',
			});
		},
		[currentLocalDateStringLang],
	);

	const chartData = useMemo(
		() =>
			incomeByPaymentMethods?.income_by_payment_methods?.map((item, index) => ({
				...item,
				name: translate(item, 'payment_method_name'),
				color: PAYMENT_COLORS[index % PAYMENT_COLORS.length],
			})) || [],
		[incomeByPaymentMethods?.income_by_payment_methods, translate],
	);

	const chartConfig = useMemo(
		() =>
			({
				name: {
					label: t("To'lov usuli"),
					color: 'hsl(var(--primary))',
				},
				total_amount: {
					label: t('Jami'),
					color: 'hsl(var(--primary))',
				},
				average_amount: {
					label: t("O'rtacha"),
					color: 'hsl(var(--primary))',
				},
				transaction_count: {
					label: t('Tranzaksiyalar'),
					color: 'hsl(var(--primary))',
				},
			}) satisfies ChartConfig,
		[t],
	);

	const formatCurrencyMemo = useMemo(
		() => (value: number) =>
			formatCurrency(value || 0, currentLocalDateStringLang, 'UZS', 0),
		[currentLocalDateStringLang],
	);

	const columns = useMemo(
		(): ExtendedColumnDef<PaymentMethodData, any>[] => [
			{
				accessorKey: 'name',
				header: t("To'lov usuli"),
				cell: ({ getValue }: { getValue: () => string }) => (
					<div className="text-sm font-medium">{getValue()}</div>
				),
			},
			{
				accessorKey: 'average_amount',
				header: t("O'rtacha miqdori"),
				cell: ({ getValue }: { getValue: () => number }) => (
					<div className="text-right text-sm font-semibold">
						{formatCurrencyMemo(getValue())}
					</div>
				),
			},
			{
				accessorKey: 'transaction_count',
				header: t('Tranzaksiyalar'),
				cell: ({ getValue }: { getValue: () => number }) => (
					<div className="text-center text-sm font-semibold">
						{formatNumberWithSpace(getValue())}
					</div>
				),
			},
			{
				accessorKey: 'total_amount',
				header: t('Jami miqdori'),
				cell: ({ getValue }: { getValue: () => number }) => (
					<span
						className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
							getValue() > 0
								? 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300'
								: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
						}`}
					>
						{formatNumberWithSpace(getValue())}
					</span>
				),
			},
			{
				accessorKey: 'percentage',
				header: t('Foiz'),
				cell: ({ getValue }: { getValue: () => number }) => (
					<div className="text-right text-sm text-muted-foreground">
						{getValue()} %
					</div>
				),
			},
		],
		[t],
	);

	return (
		<div className="bg-background rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 mb-4">
			<div className="p-6 flex flex-col gap-3">
				<div className="flex justify-between lg:items-center items-start mb-6 lg:flex-row flex-col gap-3">
					<div>
						<h2 className="text-xl font-semibold text-gray-900 dark:text-white">
							{t("To'lov usullari bo'yicha tushumlar")}
						</h2>
						<p className="text-sm text-gray-600 mt-1 dark:text-gray-400">
							{t('Davr')}: {formatDate(incomeByPaymentMethods?.period?.from_date)} -{' '}
							{formatDate(incomeByPaymentMethods?.period?.to_date)}
						</p>
					</div>

					<div className="flex items-start flex-col lg:flex-row gap-2 lg:items-center">
						<ChartsViewSwitcher viewMode={viewMode} setViewMode={setViewMode} />
					</div>
				</div>
			</div>
			{viewMode === 'table' && (
				<div className="overflow-x-auto rounded-b-md">
					<div className="[&_thead_tr]:bg-blue-600 [&_thead_tr]:hover:bg-blue-600 [&_thead_th]:text-white [&_thead_th]:font-medium">
						<DataTable
							columns={columns}
							data={chartData}
							isLoading={isLoading}
							empty={{
								title: t("Ma'lumot mavjud emas"),
								subtitle: t(
									"Tanlangan davr uchun to'lov usullari ma'lumotlari mavjud emas",
								),
							}}
						/>
					</div>
				</div>
			)}

			{viewMode === 'chart' && (
				<div className="p-4">
					{isLoading ? (
						<LoadingState title={t("To'lov usullari bo'yicha tushumlar")} />
					) : chartData && chartData.length > 0 ? (
						<div className="flex flex-col lg:flex-row items-center gap-8">
							<div className="flex-shrink-0 lg:w-[65%]">
								<div className="h-400 w-full">
									<ChartContainer config={chartConfig} className="h-full w-full">
										<PieChart>
											<Pie
												data={chartData}
												cx="50%"
												cy="50%"
												innerRadius={80}
												outerRadius={140}
												paddingAngle={1}
												dataKey="total_amount"
												label={({ name, value }) =>
													`${name}: ${formatNumberWithSpace(value)}`
												}
												fontSize={16}
												labelLine={false}
											>
												{chartData.map((entry, index) => (
													<Cell
														key={`cell-${index}`}
														fill={entry.color}
														stroke={entry.color}
													/>
												))}
											</Pie>
											<ChartTooltip
												content={<ChartTooltipContent className="min-w-52" hideLabel />}
											/>
										</PieChart>
									</ChartContainer>
								</div>
							</div>

							<div className="flex-1 lg:w-[35%]">
								<div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full">
									{chartData.map((item, index) => (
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
														{item.name}
													</div>
													<div className="text-xs text-gray-500 dark:text-gray-400">
														{formatNumberWithSpace(item.transaction_count)} {t('tranzaksiya')}
													</div>
												</div>
											</div>
											<div className="text-right flex-shrink-0 ml-2">
												<div className="text-lg font-bold text-gray-900 dark:text-white">
													{formatNumberWithSpace(item.total_amount)}
												</div>
												<div className="text-xs text-gray-600 dark:text-gray-400">
													{item.percentage}%
												</div>
											</div>
										</div>
									))}
								</div>
							</div>
						</div>
					) : (
						<div className="flex items-center justify-center h-80">
							<p className="text-gray-500 dark:text-gray-400">
								{t("Ma'lumot mavjud emas")}
							</p>
						</div>
					)}
				</div>
			)}
		</div>
	);
}
