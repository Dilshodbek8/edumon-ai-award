import { parseAsString, useQueryState } from 'nuqs';
import {
	formatMonth,
	useStudentStatControllerGetStudentStatusStatByBranches,
} from '@esm-front/shared';
import {
	Card,
	CardHeader,
	CardTitle,
	ChartContainer,
	ChartLegend,
	ChartLegendContent,
	ChartTooltip,
	ChartTooltipContent,
	type ChartConfig,
} from '@esm-front/shared-ui';
import type { GeneralStatTypeStudentStatByBranchesDto } from '@esm-front/shared/types';
import { AxiosError } from 'axios';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
	CartesianGrid,
	Line,
	LineChart,
	ResponsiveContainer,
	XAxis,
	YAxis,
} from 'recharts';
import { LoadingState } from '../../../../../components/chart-loading-state';
import useUserStore from '../../../../../store/useUserDataStore';

export default function StudentStatByBranches() {
	const { t, i18n } = useTranslation();

	const { userData } = useUserStore();

	const [fromDate] = useQueryState('from_date', parseAsString);
	const [toDate] = useQueryState('to_date', parseAsString);
	const [cashRegisterId] = useQueryState('cash_register_id', parseAsString);

	const {
		mutateAsync: fetchStudentStatByBranchesData,
		data: studentStatByBranchesData,
		isPending: isLoadingStudentStatByBranches,
		error: studentStatByBranchesError,
	} = useStudentStatControllerGetStudentStatusStatByBranches<GeneralStatTypeStudentStatByBranchesDto>();

	useEffect(() => {
		if (userData?.active_branch_id) {
			fetchStudentStatByBranchesData({
				data: {
					branch_ids: [userData.active_branch_id],
					org_id: userData.active_org_id,
					from_date: fromDate ?? undefined,
					to_date: toDate ?? undefined,
				},
			});
		}
	}, [
		fetchStudentStatByBranchesData,
		userData?.active_branch_id,
		fromDate,
		toDate,
		cashRegisterId,
	]);

	const studentStatusByBranchesChartConfig = {
		STUDENT_ADDED: {
			label: t('Yangi talaba'),
			color: 'green',
		},
		IN_TRIAL_LESSON: {
			label: t('Sinov darsida'),
			color: 'yellow',
		},
		LEFT_AFTER_TRIAL: {
			label: t('Sinov darsidan keyin ketgan'),
			color: 'orange',
		},
		LEFT_ACTIVE_COURSE: {
			label: t('Faol kursdan ketgan'),
			color: 'red',
		},
		FINISHED_GROUP: {
			label: t('Guruhni tamomladi'),
			color: 'blue',
		},
		FREEZED: {
			label: t('Muzlatilgan'),
			color: 'purple',
		},
	} satisfies ChartConfig;

	const transformedData =
		studentStatByBranchesData as unknown as GeneralStatTypeStudentStatByBranchesDto;
	const sortedStats = (transformedData?.status_in_group || [])
		.slice()
		.sort((a, b) => (a.year ?? 0) - (b.year ?? 0) || a.month - b.month);
	// When the range spans multiple years, disambiguate the x-axis label with the
	// year so e.g. two "January" buckets don't collide on the same tick.
	const multiYear = new Set(sortedStats.map((s) => s.year)).size > 1;
	const chartData = sortedStats.map((monthData) => {
		const label = formatMonth(monthData.month, i18n.language, {
			monthFormat: 'full',
		});
		const dataPoint: Record<string, any> = {
			month: monthData.month,
			monthName:
				multiYear && monthData.year ? `${label} ${monthData.year}` : label,
		};
		monthData.stat.forEach((statusData) => {
			dataPoint[statusData.status] = statusData.count;
		});

		return dataPoint;
	});

	if (studentStatByBranchesError instanceof AxiosError) {
		throw new Error(studentStatByBranchesError.response?.data.message);
	}

	return (
		<Card>
			<CardHeader>
				<CardTitle className="xl:text-xl text-lg font-semibold">
					{t("Talabalar maqomlarining oylik o'zgarishi")}
				</CardTitle>
			</CardHeader>

			{isLoadingStudentStatByBranches ? (
				<LoadingState title={t("Talabalar maqomlarining oylik o'zgarishi")} />
			) : (
				<div className="h-96 w-full">
					<ChartContainer
						config={studentStatusByBranchesChartConfig}
						className="h-full w-full"
					>
						<ResponsiveContainer width="100%" height="100%">
							<LineChart
								data={chartData}
								className="h-full w-full"
								margin={{ top: 20, right: 20, left: 20, bottom: 20 }}
							>
								<CartesianGrid
									strokeDasharray="3 3"
									stroke="#374151"
									opacity={0.3}
									vertical={false}
								/>
								<XAxis
									dataKey="monthName"
									stroke="#9ca3af"
									fontSize={12}
									axisLine={{ stroke: '#374151' }}
									tickLine={{ stroke: '#374151' }}
								/>
								<YAxis
									stroke="#9ca3af"
									fontSize={12}
									axisLine={{ stroke: '#374151' }}
									tickLine={{ stroke: '#374151' }}
									label={{
										value: t('Talabalar soni'),
										angle: -90,
										position: 'insideLeft',
										style: { textAnchor: 'middle', fill: '#9ca3af' },
									}}
								/>
								<ChartTooltip
									content={
										<ChartTooltipContent hideLabel className="w-72 font-medium" />
									}
								/>
								<ChartLegend content={<ChartLegendContent />} />
								<Line
									type="monotone"
									dataKey="STUDENT_ADDED"
									stroke={studentStatusByBranchesChartConfig.STUDENT_ADDED.color}
									strokeWidth={2}
									dot={{
										fill: studentStatusByBranchesChartConfig.STUDENT_ADDED.color,
										strokeWidth: 2,
										r: 3,
									}}
									name="STUDENT_ADDED"
								/>

								<Line
									type="monotone"
									dataKey="IN_TRIAL_LESSON"
									stroke={studentStatusByBranchesChartConfig.IN_TRIAL_LESSON.color}
									strokeWidth={2}
									dot={{
										fill: studentStatusByBranchesChartConfig.IN_TRIAL_LESSON.color,
										strokeWidth: 2,
										r: 3,
									}}
									name="IN_TRIAL_LESSON"
								/>

								<Line
									type="monotone"
									dataKey="LEFT_AFTER_TRIAL"
									stroke={studentStatusByBranchesChartConfig.LEFT_AFTER_TRIAL.color}
									strokeWidth={2}
									dot={{
										fill: studentStatusByBranchesChartConfig.LEFT_AFTER_TRIAL.color,
										strokeWidth: 2,
										r: 3,
									}}
									name="LEFT_AFTER_TRIAL"
								/>

								<Line
									type="monotone"
									dataKey="LEFT_ACTIVE_COURSE"
									stroke={studentStatusByBranchesChartConfig.LEFT_ACTIVE_COURSE.color}
									strokeWidth={2}
									dot={{
										fill: studentStatusByBranchesChartConfig.LEFT_ACTIVE_COURSE.color,
										strokeWidth: 2,
										r: 3,
									}}
									name="LEFT_ACTIVE_COURSE"
								/>

								<Line
									type="monotone"
									dataKey="FINISHED_GROUP"
									stroke={studentStatusByBranchesChartConfig.FINISHED_GROUP.color}
									strokeWidth={2}
									dot={{
										fill: studentStatusByBranchesChartConfig.FINISHED_GROUP.color,
										strokeWidth: 2,
										r: 3,
									}}
									name="FINISHED_GROUP"
								/>

								<Line
									type="monotone"
									dataKey="FREEZED"
									stroke={studentStatusByBranchesChartConfig.FREEZED.color}
									strokeWidth={2}
									dot={{
										fill: studentStatusByBranchesChartConfig.FREEZED.color,
										strokeWidth: 2,
										r: 3,
									}}
									name="FREEZED"
								/>
							</LineChart>
						</ResponsiveContainer>
					</ChartContainer>
				</div>
			)}
		</Card>
	);
}
