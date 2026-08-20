import { parseAsString, useQueryState } from 'nuqs';
import { useFinanceStatControllerGetTotalIncomeAndExpenditure } from '@esm-front/shared';
import { useLocale } from '@esm-front/shared/hooks';
import { formatNumberWithSpace } from '@esm-front/shared/utils';
import {
	Activity,
	Calculator,
	DollarSign,
	Receipt,
	TrendingDown,
	TrendingUp,
} from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import useUserStore from '../../../../../store/useUserDataStore';
import StatCard, {
	type StatCardTone,
} from '../../../reports-general-components/stat-card';

const FinancialKPIDashboard = () => {
	const { t } = useTranslation();

	const { userData } = useUserStore();
	const [fromDate] = useQueryState('from_date', parseAsString);
	const [toDate] = useQueryState('to_date', parseAsString);
	const [cashRegisterId] = useQueryState('cash_register_id', parseAsString);
	const { currentLocalDateStringLang } = useLocale();

	const skeletonItemsCount = 7;

	const {
		mutate: fetchFinancialData,
		data: financialKpiData,
		isPending,
	} = useFinanceStatControllerGetTotalIncomeAndExpenditure();

	const kpiCards = useMemo(
		() => [
			{
				id: 'total_income',
				title: t('Umumiy daromad'),
				value: formatNumberWithSpace(financialKpiData?.total_income || 0),
				subtitle: t('Daromad'),
				icon: TrendingUp,
				tone: 'green' as StatCardTone,
			},
			{
				id: 'total_expenditure',
				title: t('Umumiy xarajat'),
				value: formatNumberWithSpace(financialKpiData?.total_expenditure || 0),
				subtitle: t('Xarajat'),
				icon: TrendingDown,
				tone: 'red' as StatCardTone,
			},
			{
				id: 'net_profit',
				title: t('Foyda'),
				value: formatNumberWithSpace(financialKpiData?.net_profit || 0),
				subtitle: t('Foyda'),
				icon: DollarSign,
				tone: 'blue' as StatCardTone,
			},
			{
				id: 'profit_margin',
				title: t('Foyda marjini'),
				value: `${financialKpiData?.profit_margin || 0}%`,
				subtitle: t('Effektivlik'),
				icon: Calculator,
				tone: 'purple' as StatCardTone,
			},
			{
				id: 'total_transactions',
				title: t('Umumiy tranzaktsiyalar'),
				value: financialKpiData?.total_transaction_count || 0,
				subtitle: t('Jami'),
				icon: Receipt,
				tone: 'slate' as StatCardTone,
			},
			{
				id: 'income_transactions',
				title: t('Daromad tranzaktsiyalari'),
				value: financialKpiData?.income_transaction_count || 0,
				subtitle: t('Soni'),
				icon: Receipt,
				tone: 'emerald' as StatCardTone,
			},
			{
				id: 'expenditure_transactions',
				title: t('Xarajat tranzaktsiyalari'),
				value: financialKpiData?.expenditure_transaction_count || 0,
				subtitle: t('Soni'),
				icon: Activity,
				tone: 'rose' as StatCardTone,
			},
		],
		[t, financialKpiData],
	);

	useEffect(() => {
		if (userData?.active_branch_id) {
			fetchFinancialData({
				data: {
					branch_ids: [userData.active_branch_id],
					from_date: fromDate ?? undefined,
					to_date: toDate ?? undefined,
					cash_register_id: cashRegisterId ?? undefined,
				},
			});
		}
	}, [
		fetchFinancialData,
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

	return (
		<div className="bg-background rounded-xl shadow-sm border dark:border-gray-700">
			<div className="p-6">
				<div className="flex justify-between lg:items-center items-start mb-6 lg:flex-row flex-col gap-3">
					<div>
						<h2 className="text-xl font-semibold text-gray-900 dark:text-white">
							{t("Umumiy moliyaviy ma'lumotlar")}
						</h2>
						<p className="text-sm text-gray-600 mt-1 dark:text-gray-400">
							{t('Davr')}: {formatDate(financialKpiData?.period?.from_date)} -
							{formatDate(financialKpiData?.period?.to_date)}
						</p>
					</div>
				</div>
				{isPending ? (
					<div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
						{Array.from({ length: skeletonItemsCount }, (_, index) => (
							<div
								key={index}
								className="text-center p-4 rounded-xl border dark:border-gray-700 animate-pulse"
							>
								<div className="flex items-center justify-center mb-3">
									<div className="w-4 h-4 rounded-full bg-gray-200 dark:bg-gray-700 mr-1" />
									<div className="h-3 w-16 bg-gray-200 dark:bg-gray-700 rounded" />
								</div>
								<div className="h-6 w-20 bg-gray-200 dark:bg-gray-700 rounded mx-auto mb-2" />
								<div className="h-3 w-12 bg-gray-200 dark:bg-gray-700 rounded mx-auto" />
							</div>
						))}
					</div>
				) : (
					<div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
						{kpiCards.map(({ id, icon, tone, title, value, subtitle }) => (
							<StatCard
								key={id}
								icon={icon}
								tone={tone}
								label={title}
								value={value}
								subtitle={subtitle}
							/>
						))}
					</div>
				)}
			</div>
		</div>
	);
};

export default FinancialKPIDashboard;
