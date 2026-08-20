import {
	type StudentActivenessItemDto,
	useStudentStatControllerGetActiveness,
} from '@esm-front/shared';
import {
	Card,
	CardContent,
	CardFooter,
	CardHeader,
	CardTitle,
	type ChartConfig,
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
	cn,
	EmptyChartMessage,
	Skeleton,
} from '@esm-front/shared-ui';
import { isDataUndefinedOrEmptyArray } from '@esm-front/shared/utils';
import { format as dfFormat, parse as dfParse } from 'date-fns';
import { Coins } from 'lucide-react';
import { useQueryStates } from 'nuqs';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Area, AreaChart, CartesianGrid, XAxis } from 'recharts';
import { dashboardSearchParams } from '../../../../hooks/query-params';
import { useStudentStore } from '../../../../store/student-store';

function formatDateAttendanceLecture(date: string) {
	const dateObj = dfParse(date, 'dd.MM.yyyy HH:mm', new Date());
	return dfFormat(dateObj, 'dd.MM');
}

export function StudentActivesChart() {
	const { t } = useTranslation();
	const [selectedRange, setSelectedRange] = useState('7 kun');
	const [queryParams] = useQueryStates(dashboardSearchParams);
	const { studentData } = useStudentStore();

	const timeRangeMapping = {
		[t('12 oy')]: 365,
		[t('30 kun')]: 30,
		[t('7 kun')]: 7,
	};

	const chartConfig = {
		formatted_date: {
			label: t('ball'),
			color: 'hsl(var(--primary))',
			icon: Coins,
		},
	} satisfies ChartConfig;

	const hasCustomDateRange = queryParams.from_date && queryParams.to_date;

	const params = {
		group_id: queryParams.group_id ?? undefined,
		from_date: queryParams.from_date ?? undefined,
		to_date: queryParams.to_date ?? undefined,
		...(hasCustomDateRange
			? {}
			: { for_n_days: timeRangeMapping[selectedRange] || 7 }), // Default to 7 days
	};

	const { data, isLoading } = useStudentStatControllerGetActiveness<
		Array<StudentActivenessItemDto>
	>(studentData?.student_id as string, params, {
		query: {
			enabled: !!studentData?.student_id,
			queryKey: ['student-activeness/stat', params],
		},
	});

	const formattedChartData = useMemo(() => {
		return data?.map((item) => {
			try {
				if (!item?.formatted_date) return item;

				return {
					...item,
					formatted_date: formatDateAttendanceLecture(item.formatted_date),
				};
			} catch (error) {
				console.warn('Failed to format date:', error);
				return item;
			}
		});
	}, [data]);

	const timeRanges = Object.keys(timeRangeMapping);

	if (isLoading) {
		return (
			<Card className="my-2 w-full">
				<CardHeader className="space-y-2 px-3">
					<CardTitle>
						<Skeleton className="h-8 w-3/4" />
					</CardTitle>
					<Skeleton className="h-5 w-1/2" />
				</CardHeader>
				<CardContent className="space-y-1">
					<div className="relative mt-4 h-48">
						<Skeleton className="h-full w-full" />
					</div>
				</CardContent>
				<CardFooter className="flex justify-between pt-2">
					{[...Array(5)].map((_, i) => (
						<Skeleton key={i} className="h-4 w-[40px]" />
					))}
				</CardFooter>
			</Card>
		);
	}

	return (
		<Card className="my-2 w-full">
			<CardHeader>
				<CardTitle className="mb-3">{t('Faolligi')}</CardTitle>
				<div className="my-4 flex gap-4 space-x-2">
					{timeRanges.map((range) => (
						<button
							type="button"
							key={range}
							onClick={() => setSelectedRange(range)}
							className={cn(
								'text-muted-foreground text-sm transition-colors',
								hasCustomDateRange && 'cursor-not-allowed opacity-50',
								selectedRange === range &&
									!hasCustomDateRange &&
									'border-primary border-b-2 font-medium text-primary',
							)}
							disabled={Boolean(hasCustomDateRange)}
						>
							{range}
						</button>
					))}
				</div>
			</CardHeader>
			<CardContent>
				{isDataUndefinedOrEmptyArray(data) ? (
					<EmptyChartMessage
						date={selectedRange}
						feedBack={t("Ballar topilmadi. Filtrlarni o'zgartirib ko'ring.")}
						emphasisText={'Faollik uchun ballar'}
					/>
				) : (
					<ChartContainer className="h-72 w-full" config={chartConfig}>
						<AreaChart
							margin={{ top: 20, right: 20, left: 20, bottom: 30 }}
							accessibilityLayer
							data={formattedChartData}
						>
							<CartesianGrid vertical={false} />
							<XAxis
								dataKey="formatted_date"
								tickLine={false}
								axisLine={false}
								interval={0}
							/>
							<ChartTooltip
								cursor={true}
								content={
									<ChartTooltipContent
										hideIndicator
										hideLabel
										nameKey="formatted_date"
									/>
								}
							/>
							<defs>
								<linearGradient id="fillFormattedDate" x1="0" y1="0" x2="0" y2="1">
									<stop
										offset="5%"
										stopColor="var(--color-formatted_date)"
										stopOpacity={0.8}
									/>
									<stop
										offset="95%"
										stopColor="var(--color-formatted_date)"
										stopOpacity={0.1}
									/>
								</linearGradient>
							</defs>
							<Area
								dataKey="score_for_activeness"
								type="basis"
								fill="url(#fillFormattedDate)"
								fillOpacity={0.4}
								stroke="var(--color-formatted_date)"
								stackId="a"
							/>
						</AreaChart>
					</ChartContainer>
				)}
			</CardContent>
		</Card>
	);
}
