import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import { parseAsString, useQueryState } from 'nuqs';
import { useCashRegisterControllerFindAll } from '@esm-front/shared';
import {
	DynamicBreadcrumbs,
	FlexibleDateRangePicker,
	ReactSelect,
	Wrapper,
} from '@esm-front/shared-ui';
import type { CashType } from '@esm-front/shared/types';
import { useTranslation } from 'react-i18next';
import useUserStore from '../../../../store/useUserDataStore';
import ExpenditureAnalysisDashboard from './components/expenditure-analysis-dashboard';
import FinancialTrendsDashboard from './components/financial-trends-dashboard';
import IncomeAnalysisDashboard from './components/income-analysis-dashboard';
import FinanceStatsIncomeByPaymentMethods from './components/income-by-payment-methods';
import FinancialKPIDashboard from './components/overview-kpi-cards';

export default function FinanceStats() {
	const { t } = useTranslation();
	const [fromDate, setFromDate] = useQueryState('from_date', parseAsString);
	const [toDate, setToDate] = useQueryState('to_date', parseAsString);
	const [cashRegisterId, setCashRegisterId] = useQueryState(
		'cash_register_id',
		parseAsString,
	);
	const { userData } = useUserStore();

	const {
		data: cashRegisters,
		isLoading: cashRegistersLoading,
		refetch: refetchCashRegisters,
	} = useCashRegisterControllerFindAll<Array<CashType>>(
		{
			branch_id: userData?.active_branch_id as string,
		},
		{
			query: {
				enabled: !!userData?.active_branch_id,
				queryKey: ['cash-registers', { branch_id: userData?.active_branch_id }],
			},
		},
	);

	const cashRegisterOptions = useCreateSelectOptions(cashRegisters, {
		labelKey: 'name',
		valueKey: 'id',
	});

	return (
		<>
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[
						{
							link: window.location.pathname,
							title: t('Moliyaviy hisobotlar'),
						},
					]}
				/>
			</div>

			<Wrapper>
				<div className="flex flex-col gap-4">
					<div className="flex lg:items-center justify-between gap-3 flex-col md:flex-row">
						<h1 className="lg:text-xl text-lg font-semibold">
							{t('Moliya hisobotlari')}
						</h1>
						<div className="flex w-full flex-wrap items-center gap-4 md:w-max md:flex-nowrap">
							<div className="w-full space-y-1">
								<ReactSelect
									options={cashRegisterOptions}
									value={cashRegisterId ?? undefined}
									refetchAfterRedirect={refetchCashRegisters}
									createURL="/staff/create"
									onChange={(value) => {
										if (!value) {
											setCashRegisterId(null);
											return;
										}
										setCashRegisterId(value as string);
									}}
									isClearable
									isLoading={cashRegistersLoading}
									className="lg:min-w-64 min-w-full"
									isSearchable
									placeholder={t("Kassalar bo'yicha")}
								/>
							</div>
							<div className="w-max space-y-1">
								<FlexibleDateRangePicker
									removeRangeOnQuery={true}
									range={{
										from: fromDate ? new Date(fromDate) : undefined,
										to: toDate ? new Date(toDate) : undefined,
									}}
									placeholderText={t('Sanani tanlang')}
									onChange={(values) => {
										if (values?.from && values?.to) {
											setFromDate(new Date(values.from).toISOString());
											setToDate(new Date(values.to).toISOString());
										} else {
											setFromDate(null);
											setToDate(null);
										}
									}}
								/>
							</div>
						</div>
					</div>
					<FinancialKPIDashboard />
					<FinancialTrendsDashboard />
					<div className="flex flex-col gap-2 xl:flex-row">
						<IncomeAnalysisDashboard />
						<ExpenditureAnalysisDashboard />
					</div>
					<FinanceStatsIncomeByPaymentMethods />
				</div>
			</Wrapper>
		</>
	);
}
