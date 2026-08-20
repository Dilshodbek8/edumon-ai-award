import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
	type ChartConfig,
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
} from '@esm-front/shared-ui';
import type { EnrollmentDropoutStatisticsDto } from '@esm-front/shared/types';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import ChartsViewSwitcher from '../../../../../reports-general-components/charts-view-switcher';
import GroupEnrollmentDataTable from './enrollment-data-table';
import GroupEnrollmentKpiCards from './group-enrollment-kpi-cards';

interface Props {
	readonly dropoutData: EnrollmentDropoutStatisticsDto;
}

const StudentEnrollmentAnalysis = ({ dropoutData }: Props) => {
	const { t } = useTranslation();
	const [viewMode, setViewMode] = useState<string>('chart');

	const barData =
		dropoutData?.enrollment_statistics?.group_enrollment_statistics?.map(
			(group) => ({
				name: group.group_info.name,
				total_enrollments: group.total_enrollments,
				trial_enrollments: group.trial_enrollments,
				trial_to_active_conversions: group.trial_to_active_conversions,
				direct_enrollments: group.direct_enrollments,
			}),
		);

	const chartConfig = {
		total_enrollments: {
			label: t("Jami ro'yxatdan o'tishlar"),
			color: 'hsl(var(--chart-1))',
		},
		trial_enrollments: {
			label: t('Sinov darsiga yozilganlar'),
			color: 'hsl(var(--chart-2))',
		},
		trial_to_active_conversions: {
			label: t('Trial to active conversions'),
			color: 'hsl(var(--chart-3))',
		},
		direct_enrollments: {
			label: t("To'g'ridan-to'g'ri ro'yxatdan o'tgan o'quvchilar"),
			color: 'hsl(var(--chart-4))',
		},
	} satisfies ChartConfig;

	return (
		<Card>
			<CardHeader className="pb-6 border-b border-gray-100 dark:border-gray-700">
				<div className="flex lg:items-center items-start gap-3 justify-between flex-col lg:flex-row mb-2">
					<CardTitle className="xl:text-xl text-lg font-semibold">
						{t("Sinov va to'g'ridan-to'g'ri ro'yxatdan o'tishlar tarkibi")}
					</CardTitle>
					<div className="flex items-start flex-col lg:flex-row gap-2 lg:items-center">
						<ChartsViewSwitcher viewMode={viewMode} setViewMode={setViewMode} />
					</div>
				</div>
				<GroupEnrollmentKpiCards dropoutData={dropoutData} />
			</CardHeader>
			<CardContent>
				{viewMode === 'chart' &&
					(barData?.length ? (
						<div className="w-full">
							<ChartContainer config={chartConfig} className="w-full h-400">
								<BarChart
									data={barData}
									margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
								>
									<CartesianGrid
										stroke="hsl(var(--border))"
										vertical={false}
										strokeDasharray="3 3"
									/>
									<XAxis dataKey="name" />
									<YAxis />
									<ChartTooltip content={<ChartTooltipContent className="lg:w-56" />} />
									<Bar
										dataKey="total_enrollments"
										fill="#0088FE"
										name="Total Students"
									/>
								</BarChart>
							</ChartContainer>
						</div>
					) : (
						<div className="w-full h-52 flex items-center justify-center">
							<p className="text-gray-600 font-medium text-sm dark:text-gray-300">
								{t('Maʼlumotlar roʻyxati topilmadi')}
							</p>
						</div>
					))}

				{viewMode === 'table' && (
					<GroupEnrollmentDataTable
						data={dropoutData?.enrollment_statistics?.group_enrollment_statistics}
					/>
				)}
			</CardContent>
		</Card>
	);
};

export default StudentEnrollmentAnalysis;
