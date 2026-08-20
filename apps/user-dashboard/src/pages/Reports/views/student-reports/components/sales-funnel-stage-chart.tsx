import { parseAsString, useQueryState } from 'nuqs';
import {
	GetStatFilterDtoPeriod,
	useStudentStatControllerGetStudentLifecycleFunnelAnalysis,
} from '@esm-front/shared';
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@esm-front/shared-ui';
import type { FunnelData } from '@esm-front/shared/types';
import { AxiosError } from 'axios';
import { memo, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LoadingState } from '../../../../../components/chart-loading-state';
import useUserStore from '../../../../../store/useUserDataStore';
import ChartsViewSwitcher from '../../../reports-general-components/charts-view-switcher';
import FunnelAnalysisChart from './funnel-extra-components/funnel-analysis-chart';
import FunnelAnalysisKpiCards from './funnel-extra-components/funnel-analysis-kpi-cards';
import FunnelStageTable from './funnel-extra-components/funnel-stage-table';

const PeriodSelector = memo(
	({
		selectedPeriod,
		onPeriodChange,
	}: {
		selectedPeriod: GetStatFilterDtoPeriod;
		onPeriodChange: (value: GetStatFilterDtoPeriod) => void;
	}) => {
		const { t } = useTranslation();

		const periodOptions = useMemo(
			() => [
				{
					value: GetStatFilterDtoPeriod.day,
					label: t('Kunlik'),
				},
				{
					value: GetStatFilterDtoPeriod.month,
					label: t('Oylik'),
				},
				{
					value: GetStatFilterDtoPeriod.quarter,
					label: t('Choraklik'),
				},
				{
					value: GetStatFilterDtoPeriod.year,
					label: t('Yillik'),
				},
			],
			[t],
		);

		return (
			<Select value={selectedPeriod} onValueChange={onPeriodChange}>
				<SelectTrigger className="w-44">
					<SelectValue placeholder={t('Select a period')} />
				</SelectTrigger>
				<SelectContent>
					{periodOptions.map(({ value, label }) => (
						<SelectItem key={value} value={value}>
							{label}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
		);
	},
);

export default function SalesFunnelDashboard() {
	const [viewMode, setViewMode] = useState<string>('chart');
	const { t } = useTranslation();

	const [fromDate] = useQueryState('from_date', parseAsString);
	const [toDate] = useQueryState('to_date', parseAsString);
	const [cashRegisterId] = useQueryState('cash_register_id', parseAsString);

	const [period, setPeriod] = useState<GetStatFilterDtoPeriod>(
		GetStatFilterDtoPeriod.month,
	);
	const { userData } = useUserStore();

	const {
		mutateAsync: fetchStudentLifecycleFunnelAnalysisData,
		data: studentLifecycleFunnelAnalysisData,
		isPending: isLoadingStudentLifecycleFunnelAnalysis,
		error: studentLifecycleFunnelAnalysisError,
	} = useStudentStatControllerGetStudentLifecycleFunnelAnalysis();

	useEffect(() => {
		if (userData?.active_branch_id) {
			fetchStudentLifecycleFunnelAnalysisData({
				data: {
					branch_ids: [userData.active_branch_id],
					from_date: fromDate ?? undefined,
					to_date: toDate ?? undefined,
					period,
				},
			});
		}
	}, [
		fetchStudentLifecycleFunnelAnalysisData,
		userData?.active_branch_id,
		fromDate,
		toDate,
		cashRegisterId,
		period,
	]);

	const data = studentLifecycleFunnelAnalysisData as unknown as FunnelData;

	if (studentLifecycleFunnelAnalysisError instanceof AxiosError) {
		throw new Error(studentLifecycleFunnelAnalysisError.response?.data.message);
	}

	return (
		<div className="flex flex-col gap-6 my-4">
			{isLoadingStudentLifecycleFunnelAnalysis ? (
				<LoadingState title={t('Talabalar konversiya huni')} />
			) : (
				<Card>
					<CardHeader className="flex flex-col lg:flex-row lg:items-center items-start gap-2 justify-between space-y-0 pb-2">
						<div className="flex flex-col gap-2">
							<CardTitle className="xl:text-xl text-lg font-semibold">
								{t('Talabalar konversiya huni')}
							</CardTitle>
							<CardDescription className="xl:text-base text-sm text-muted-foreground">
								{t(
									"Sinov darsidan boshlab, to kursni tugatishgacha bo'lgan barcha bosqichlardagi o'sish va konversiya ko'rsatkichlari.",
								)}
							</CardDescription>
						</div>
						<div className="flex items-start flex-col lg:flex-row gap-2 lg:items-center">
							<PeriodSelector selectedPeriod={period} onPeriodChange={setPeriod} />
							<ChartsViewSwitcher viewMode={viewMode} setViewMode={setViewMode} />
						</div>
					</CardHeader>
					<CardContent>
						<div className="flex flex-col gap-4">
							<FunnelAnalysisKpiCards
								total_leads={data?.summary?.total_leads || 0}
								total_trial_enrollments={data?.summary?.total_trial_enrollments || 0}
								total_direct_enrollments={data?.summary?.total_direct_enrollments || 0}
								overall_conversion_rate={data?.summary?.overall_conversion_rate || 0}
							/>
							{viewMode === 'chart' ? (
								<FunnelAnalysisChart data={data?.funnel_stages || []} />
							) : (
								<FunnelStageTable data={data?.funnel_stages || []} />
							)}
						</div>
					</CardContent>
				</Card>
			)}
		</div>
	);
}
