import type { GeneralStatResponseType } from '@esm-front/shared/types';
import { type FC, memo, useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Cell, Pie, PieChart } from 'recharts';
import { useCalculatePercentage } from '../_hooks/useCalculatePercentage';
import { type ChartDataItem, initialDataAnalyticsCharts } from '../constants';
import {
	getStatActualTotal,
	parseStatCountObject,
} from '../utils/mapDataToChart';

type ChartCardProps = {
	title: string;
	total: number;
	data: ChartDataItem[];
};

interface Props {
	readonly statAnalytics: GeneralStatResponseType;
	readonly isLoading: boolean;
}

export default function Analytics({ isLoading, statAnalytics }: Props) {
	const { t } = useTranslation();

	const { coursesData, groupsData, leadsData } = initialDataAnalyticsCharts(t);

	const updatedChartData = useMemo(() => {
		if (!statAnalytics)
			return { leadsData, groupsData, coursesData, financialData: [] };

		const leadsCount = parseStatCountObject(statAnalytics?.leads_count);
		const groupsCount = parseStatCountObject(statAnalytics?.groups_count);
		const courseCount = parseStatCountObject(statAnalytics?.course_count);

		leadsData[0].value = leadsCount.count_by_status.ASSIGNED || 0;
		leadsData[1].value = leadsCount.count_by_status.NOT_ASSIGNED || 0;

		groupsData[0].value = groupsCount.count_by_status.ACTIVE || 0;
		groupsData[1].value = groupsCount.count_by_status.PENDING || 0;
		groupsData[2].value = groupsCount.count_by_status.CLOSED || 0;
		groupsData[3].value = groupsCount.count_by_status.FINISHED || 0;

		coursesData[0].value = 0;
		coursesData[1].value = courseCount.count_by_status.OFFLINE || 0;

		return { leadsData, groupsData, coursesData };
	}, [statAnalytics, leadsData, groupsData, coursesData, t]);

	if (isLoading) {
		return (
			<div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
				<AnalyticsChartSkeleton />
				<AnalyticsChartSkeleton />
				<AnalyticsChartSkeleton />
			</div>
		);
	}

	return (
		<div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
			<ChartCard
				title={t('Kurslar')}
				total={getStatActualTotal(statAnalytics?.course_count)}
				data={updatedChartData.coursesData}
			/>
			<ChartCard
				title={t('Mijozlar')}
				total={getStatActualTotal(statAnalytics?.leads_count)}
				data={updatedChartData.leadsData}
			/>
			<ChartCard
				title={t('Guruhlar')}
				total={getStatActualTotal(statAnalytics?.groups_count)}
				data={updatedChartData.groupsData}
			/>
		</div>
	);
}

const ChartCard: FC<ChartCardProps> = memo(({ title, total, data }) => {
	const [activeIndex, setActiveIndex] = useState<number | null>(null);
	const { t } = useTranslation();
	const navigate = useNavigate();

	const totalSum = useMemo(
		() => data.reduce((acc, item) => acc + item.value, 0),
		[data],
	);

	const calculatePercentage = useCalculatePercentage(
		data,
		activeIndex,
		totalSum,
	);
	const percentage = calculatePercentage();

	const handleMouseEnter = useCallback(
		(index: number) => setActiveIndex(index),
		[],
	);
	const handleMouseLeave = useCallback(() => setActiveIndex(null), []);

	return (
		<div className="fin-card flex flex-col p-5">
			<div className="flex items-start justify-between">
				<div>
					<span className="fd-eyebrow">{t('Tahlil')}</span>
					<h3 className="fd-title mt-1 text-base font-semibold">
						{title || 'Untitled'}
					</h3>
				</div>
				<span className="fin-num fd-text-soft text-sm font-medium">{total}</span>
			</div>

			<div className="mt-3 flex items-center justify-start gap-5">
				<div className="relative shrink-0">
					<PieChart width={130} height={130}>
						<Pie
							data={data}
							cx={65}
							cy={65}
							innerRadius={44}
							outerRadius={60}
							paddingAngle={2}
							startAngle={90}
							endAngle={-270}
							dataKey="value"
							onMouseEnter={(_, index) => handleMouseEnter(index)}
							onMouseLeave={handleMouseLeave}
							activeIndex={activeIndex ?? undefined}
							stroke="transparent"
						>
							{data.map((entry, index) => (
								<Cell
									key={index}
									fill={entry.color}
									style={{
										opacity: activeIndex === index || activeIndex === null ? 1 : 0.3,
										cursor: 'pointer',
										filter:
											activeIndex === index
												? `drop-shadow(0 0 8px ${entry.color}aa)`
												: undefined,
										transition: 'opacity 200ms ease, filter 200ms ease',
									}}
								/>
							))}
						</Pie>
					</PieChart>
					<div className="pointer-events-none absolute left-0 right-0 top-1/2 flex -translate-y-1/2 flex-col items-center text-center">
						<span className="fin-num fd-title text-base font-semibold">{total}</span>
						{activeIndex !== null && (
							<span
								className="fin-num text-[10px] font-semibold"
								style={{ color: data[activeIndex]?.color }}
							>
								{`${percentage}%`}
							</span>
						)}
					</div>
				</div>

				<div className="flex flex-1 flex-col gap-2">
					{data.map((item, index) => (
						<button
							type="button"
							key={index}
							className="group flex items-center justify-between gap-3"
							onMouseEnter={() => handleMouseEnter(index)}
							onMouseLeave={handleMouseLeave}
							onClick={() => navigate(item.navigatePath!)}
						>
							<div className="flex items-center gap-2">
								<span
									className="h-2 w-2 rounded-full"
									style={{
										backgroundColor: item.color,
										boxShadow: `0 0 6px ${item.color}80`,
									}}
								/>
								<span className="fd-text-soft group-hover:fd-text text-xs">
									{item.name}
								</span>
							</div>
							<span className="fin-num fd-title text-xs font-medium">
								{item.value}
							</span>
						</button>
					))}
				</div>
			</div>
		</div>
	);
});

ChartCard.displayName = 'ChartCard';

function AnalyticsChartSkeleton() {
	return (
		<div className="fin-card flex flex-col p-5">
			<div className="fin-skeleton h-3 w-16 rounded" />
			<div className="fin-skeleton mt-3 h-5 w-24 rounded" />
			<div className="mt-4 flex items-center gap-5">
				<div className="fin-skeleton h-[130px] w-[130px] rounded-full" />
				<div className="flex flex-1 flex-col gap-2">
					<div className="fin-skeleton h-4 w-3/4 rounded" />
					<div className="fin-skeleton h-4 w-2/3 rounded" />
				</div>
			</div>
		</div>
	);
}
