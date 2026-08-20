import { parseAsString, useQueryState } from 'nuqs';
import { useStudentStatControllerGetStudentEnrollmentAndDropoutStats } from '@esm-front/shared';
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	type ChartConfig,
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
} from '@esm-front/shared-ui';
import type {
	EnrollmentDropoutStatisticsDto,
	GroupEnrollmentStatistics,
} from '@esm-front/shared/types';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { LoadingState } from '../../../../../../components/chart-loading-state';
import useUserStore from '../../../../../../store/useUserDataStore';
import ChartsViewSwitcher from '../../../../reports-general-components/charts-view-switcher';
import StudentEnrollmentAnalysis from './enrollment-stats/student-enrolement-analysis';
import GroupDropoutDataTable from './group-dropout-data-table';
import GroupDropoutKpiCards from './group-dropout-kpis-cards';

const GroupDropoutAnalytics = () => {
	const { userData } = useUserStore();
	const { t } = useTranslation();
	const [fromDate] = useQueryState('from_date', parseAsString);
	const [toDate] = useQueryState('to_date', parseAsString);

	const [viewMode, setViewMode] = useState<string>('chart');

	const {
		mutate: fetchGroupDropoutData,
		data: groupDropoutData,
		isPending: isLoadingStudentDropoutData,
	} = useStudentStatControllerGetStudentEnrollmentAndDropoutStats();

	useEffect(() => {
		if (userData?.active_branch_id) {
			fetchGroupDropoutData({
				data: {
					branch_ids: [userData.active_branch_id],
					from_date: fromDate ?? undefined,
					to_date: toDate ?? undefined,
				},
			});
		}
	}, [fetchGroupDropoutData, userData?.active_branch_id, fromDate, toDate]);

	const dropoutData =
		groupDropoutData as unknown as EnrollmentDropoutStatisticsDto;

	const barData = dropoutData?.dropout_statistics?.group_dropout_statistics.map(
		(group) => ({
			name: group.group_info.name,
			total_dropouts: group.total_dropouts,
			left_after_trial: group.left_after_trial,
			left_active_course: group.left_active_course,
			dropout_rate: group.enrollment_stats.dropout_rate,
		}),
	);

	const chartConfig = {
		total_dropouts: {
			label: t('Total dropouts'),
			color: 'hsl(var(--chart-1))',
		},
		left_after_trial: {
			label: t('Sinov darsidan keyin ketgan'),
			color: 'hsl(var(--chart-2))',
		},
		left_active_course: {
			label: t('Faol kursdan ketgan'),
			color: 'hsl(var(--chart-3))',
		},
	} satisfies ChartConfig;

	return (
		<div className="flex flex-col gap-4 mt-2">
			{isLoadingStudentDropoutData ? (
				<LoadingState title={t('Group enrollment analysis')} />
			) : (
				<StudentEnrollmentAnalysis dropoutData={dropoutData} />
			)}

			{isLoadingStudentDropoutData ? (
				<LoadingState title={t("Guruhlar bo'yicha chiqib ketish statistikasi")} />
			) : (
				<Card>
					<CardHeader className="pb-6 border-b border-gray-100 dark:border-gray-700">
						<div className="flex lg:items-center items-start gap-3 justify-between flex-col lg:flex-row mb-2">
							<div className="flex flex-col gap-2">
								<CardTitle className="xl:text-xl text-lg font-semibold">
									{t("Guruhlar bo'yicha chiqib ketish statistikasi")}
								</CardTitle>

								<CardDescription>
									{t(
										"Har bir guruh kesimida kursni tark etgan talabalar ulushi va ularning qachon chiqib ketgani haqida ma'lumot",
									)}
								</CardDescription>
							</div>

							<div className="flex items-start flex-col lg:flex-row gap-2 lg:items-center">
								<ChartsViewSwitcher viewMode={viewMode} setViewMode={setViewMode} />
							</div>
						</div>

						<GroupDropoutKpiCards dropoutData={dropoutData} />
					</CardHeader>

					<CardContent>
						{viewMode === 'chart' && (
							<div className="w-full">
								{barData?.length ? (
									<ChartContainer config={chartConfig} className="w-full h-400">
										<BarChart
											data={barData}
											margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
										>
											<CartesianGrid
												stroke="hsl(var(--border))"
												strokeDasharray="3 3"
												vertical={false}
											/>
											<XAxis dataKey="name" />
											<YAxis />
											<ChartTooltip
												content={<ChartTooltipContent className="lg:w-56" />}
											/>
											<Bar
												dataKey="total_dropouts"
												fill="var(--color-total_dropouts)"
												name={t('Total dropouts')}
											/>
										</BarChart>
									</ChartContainer>
								) : (
									<div className="w-full h-52 flex items-center justify-center">
										<p className="text-gray-600 font-medium text-sm dark:text-gray-300">
											{t('Maʼlumotlar roʻyxati topilmadi')}
										</p>
									</div>
								)}
							</div>
						)}

						{viewMode === 'table' && (
							<GroupDropoutDataTable
								data={
									dropoutData?.dropout_statistics
										?.group_dropout_statistics as GroupEnrollmentStatistics[]
								}
							/>
						)}
					</CardContent>
				</Card>
			)}
		</div>
	);
};

export default GroupDropoutAnalytics;
