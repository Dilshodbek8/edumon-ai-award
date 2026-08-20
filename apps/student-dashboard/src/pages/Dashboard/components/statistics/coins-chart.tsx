import {
	type StudentCoinResponseDto,
	useStudentStatControllerGetCoins,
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
import { format, parse } from 'date-fns';
import { Coins } from 'lucide-react';
import { useQueryStates } from 'nuqs';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CartesianGrid, Line, LineChart, XAxis } from 'recharts';
import { dashboardSearchParams } from '../../../../hooks/query-params';
import { useStudentStore } from '../../../../store/student-store';

export function StudentCoinsChart() {
	const { t } = useTranslation();
	const [selectedRange, setSelectedRange] = useState('7 kun');
	const { studentData } = useStudentStore();
	const [queryParams] = useQueryStates(dashboardSearchParams);

	const timeRangeMapping = {
		[t('12 oy')]: 365,
		[t('30 kun')]: 30,
		[t('7 kun')]: 7,
	};

	const chartConfig = {
		formatted_date: {
			label: t('Tangalar'),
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

	const { data, isLoading } =
		useStudentStatControllerGetCoins<StudentCoinResponseDto>(
			studentData?.student_id as string,
			params,
			{
				query: {
					enabled: !!studentData?.student_id,
					queryKey: ['student/stat-coins', params],
				},
			},
		);

	const timeRanges = Object.keys(timeRangeMapping);

	const formattedChartData = useMemo(() => {
		return data?.chart_info?.map((item) => {
			try {
				if (!item?.formatted_date) return item;

				const date = parse(item.formatted_date, 'dd.MM.yyyy', new Date());

				if (Number.isNaN(date.getTime())) return item;

				return {
					...item,
					formatted_date: format(date, 'dd.MM'),
				};
			} catch (error) {
				console.warn('Failed to format date:', error);
				return item; // Return original item if formatting fails
			}
		});
	}, [data?.chart_info]);

	if (isLoading) {
		return (
			<Card className="w-full">
				<CardHeader className="space-y-2">
					<CardTitle>
						<Skeleton className="h-8 w-3/4" />
					</CardTitle>
					<Skeleton className="h-4 w-1/2" />
				</CardHeader>
				<CardContent className="space-y-2">
					<div className="flex items-center justify-between">
						<Skeleton className="h-4 w-24" />
						<Skeleton className="h-4 w-14" />
					</div>
					<div className="mt-4 flex h-80 items-end justify-between gap-2">
						{[...Array(15)].map((_, i) => (
							<Skeleton
								key={i}
								className="h-full w-1/12"
								style={{ height: `${Math.max(15, Math.random() * 100)}%` }}
							/>
						))}
					</div>
				</CardContent>
				<CardFooter className="flex justify-between">
					{[...Array(6)].map((_, i) => (
						<Skeleton key={i} className="h-4 w-20" />
					))}
				</CardFooter>
			</Card>
		);
	}

	return (
		<Card className="my-2 w-full">
			<CardHeader>
				<CardTitle className="mb-3">{t('Coinlar')}</CardTitle>
				<div className="my-4 flex gap-4 space-x-2">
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
								disabled={Boolean(hasCustomDateRange)} // Disable if custom date range is present
							>
								{range}
							</button>
						))}
					</div>
				</div>
			</CardHeader>
			<CardContent>
				{isDataUndefinedOrEmptyArray(data?.chart_info) ? (
					<EmptyChartMessage
						date={selectedRange}
						emphasisText={t('Tanga filtri')}
						feedBack={t(
							"Tangalaringizni ko'rish uchun tanga filtri ma'lumotlarini o'zgartiring.",
						)}
					/>
				) : (
					<ChartContainer className="h-72 w-full" config={chartConfig}>
						<LineChart
							margin={{ top: 20, right: 20, left: 20, bottom: 30 }}
							accessibilityLayer
							data={formattedChartData}
						>
							<CartesianGrid vertical={false} />
							<XAxis
								dataKey="formatted_date"
								tickLine={false}
								axisLine={false}
								tickMargin={8}
								interval={0}
							/>
							<ChartTooltip
								cursor={true}
								content={
									<ChartTooltipContent
										hideIndicator
										hideLabel
										nameKey="formatted_date"
										className="w-40"
									/>
								}
							/>
							<Line
								dataKey="coins"
								fill="var(--color-primary)"
								radius={4}
								stroke="hsl(var(--primary))"
								strokeWidth={1}
								dot={{ fill: 'hsl(var(--primary))', r: 4 }}
							/>
						</LineChart>
					</ChartContainer>
				)}
			</CardContent>
		</Card>
	);
}
