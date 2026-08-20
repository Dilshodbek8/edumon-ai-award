import {
	type StudentFinancialStatusStatDto,
	useCashRegisterControllerFindAll,
	useStatisticsControllerGetStatisticsMainDashboard,
	useStatisticsControllerGetStatisticsStudentsDashboard,
	useStudentStatControllerGetStudentStatByFinancialStatus,
} from '@esm-front/shared';
import type {
	CashType,
	GeneralStatTypeStudentRes,
} from '@esm-front/shared/types';
import { getDefaultDateRange } from '@esm-front/shared/utils';
import { useEffect, useMemo, useState } from 'react';
import type { DateRange } from 'react-day-picker';
import { useTranslation } from 'react-i18next';
import useUserStore from '../../store/useUserDataStore';

import Analytics from './_components/analytics-charts';
import CashDeskView from './_components/cash-desk-graph';
import SummaryStatsByCards from './_components/overview-stat';
import StudentStatusChart from './_components/student-status-graph';
import FinancialChartCard, {
	type FinancialStatusStat,
} from './_components/studentFinancialChart';

function formatToday(locale: string) {
	try {
		return new Intl.DateTimeFormat(locale || 'en', {
			day: '2-digit',
			month: 'short',
			year: 'numeric',
		}).format(new Date());
	} catch {
		return new Date().toDateString();
	}
}

export default function DashboardPage() {
	const { userData } = useUserStore();
	const { t, i18n } = useTranslation();

	const { from_date, to_date } = getDefaultDateRange();
	const [studentStatDateRange, setStudentStatDateRange] = useState<DateRange>({
		from: from_date,
		to: to_date,
	});

	const payload = useMemo(
		() => ({
			branch_ids: [userData?.active_branch_id as string],
			org_id: userData?.active_org_id!,
		}),
		[userData?.active_branch_id, userData?.active_org_id],
	);

	const studentStatPayload = useMemo(
		() => ({
			branch_ids: [userData?.active_branch_id as string],
			org_id: userData?.active_org_id!,
			from_date: studentStatDateRange.from?.toISOString(),
			to_date: studentStatDateRange.to?.toISOString(),
		}),
		[
			userData?.active_branch_id,
			userData?.active_org_id,
			studentStatDateRange.from,
			studentStatDateRange.to,
		],
	);

	const { data: statistics, isLoading: statisticsLoading } =
		useStatisticsControllerGetStatisticsMainDashboard(payload, {
			query: {
				enabled: !!userData?.active_branch_id,
				queryKey: ['statistics-dashboard-general-stats', payload],
			},
		});

	const { data: studentStatistics, isLoading: studentStatisticsLoading } =
		useStatisticsControllerGetStatisticsStudentsDashboard<GeneralStatTypeStudentRes>(
			studentStatPayload,
			{
				query: {
					enabled:
						!!userData?.active_branch_id &&
						!!studentStatDateRange.from &&
						!!studentStatDateRange.to,
					queryKey: ['statistics-dashboard-students', studentStatPayload],
				},
			},
		);

	const {
		mutate: getFinancialStats,
		data: financialStatisticsRaw,
		isPending: isFinancialStatsLoading,
	} = useStudentStatControllerGetStudentStatByFinancialStatus<
		StudentFinancialStatusStatDto,
		unknown
	>();

	useEffect(() => {
		if (userData?.active_branch_id) {
			getFinancialStats({
				data: payload,
			});
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [userData?.active_branch_id, payload]);

	const financialStatistics = useMemo<FinancialStatusStat[]>(() => {
		if (!financialStatisticsRaw?.summary) return [];

		const { summary } = financialStatisticsRaw;
		return [
			{
				status: 'WITH_DEBT',
				count: summary.total_students_with_debt,
			},
			{
				status: 'NO_DEBT',
				count: summary.total_students_without_debt,
			},
		];
	}, [financialStatisticsRaw]);

	const { data: cashRegisters, isLoading: isLoadingCashRegisters } =
		useCashRegisterControllerFindAll<Array<CashType>>({
			branch_id: userData?.active_branch_id as string,
		});

	return (
		<div className="fin-dash min-h-full overflow-x-hidden">
			<div className="mx-auto w-full max-w-[1480px] px-4 py-6 lg:px-8 lg:py-8">
				{/* ── Header ─────────────────────────────── */}
				<header className="fin-rise flex flex-wrap items-end justify-between gap-4">
					<div>
						<div className="flex items-center gap-2">
							<span className="fin-pill">
								<span className="live-dot" />
								{t('Live')}
							</span>
							<span className="fd-eyebrow">{formatToday(i18n.language)}</span>
						</div>
						<h1 className="fd-title mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
							{t('Boshqaruv paneli')}
						</h1>
						<p className="fd-text-soft mt-1 text-sm">
							{t("Filiallar, guruhlar va moliya bo'yicha real vaqtdagi ko'rinish.")}
						</p>
					</div>
				</header>

				{/* ── KPI row ────────────────────────────── */}
				<section className="fin-rise mt-7" style={{ animationDelay: '80ms' }}>
					<SummaryStatsByCards
						isLoading={statisticsLoading}
						statistics={statistics!}
					/>
				</section>

				{/* ── Charts row ─────────────────────────── */}
				<section
					className="fin-rise mt-6 grid grid-cols-1 gap-4 lg:grid-cols-5"
					style={{ animationDelay: '160ms' }}
				>
					<div className="lg:col-span-3">
						<StudentStatusChart
							isLoading={studentStatisticsLoading}
							statStatusInGroup={studentStatistics?.status_in_group!}
							dateRange={studentStatDateRange}
							onDateRangeChange={setStudentStatDateRange}
						/>
					</div>
					<div className="lg:col-span-2">
						<FinancialChartCard
							isLoading={isFinancialStatsLoading}
							data={financialStatistics}
						/>
					</div>
				</section>

				{/* ── Analytics row ──────────────────────── */}
				<section className="fin-rise mt-6" style={{ animationDelay: '240ms' }}>
					<Analytics statAnalytics={statistics!} isLoading={statisticsLoading} />
				</section>

				{/* ── Cash desk row ──────────────────────── */}
				<section className="fin-rise mt-6" style={{ animationDelay: '320ms' }}>
					<CashDeskView
						cash_registers={cashRegisters!}
						isLoadingCashRegisters={isLoadingCashRegisters}
					/>
				</section>
			</div>
		</div>
	);
}
