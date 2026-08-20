import { useLocale } from '@esm-front/shared/hooks';
import {
	type ChartConfig,
	ChartContainer,
	ChartLegend,
	ChartLegendContent,
	ChartTooltip,
	ChartTooltipContent,
} from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts';

interface Props {
	chartData: {
		readonly theme_name: string | undefined;
		readonly score_for_practice: number | undefined;
		readonly score_for_activeness: number | undefined;
		readonly score_for_homework: number | undefined;
		readonly created_at: string;
	}[];
}

export default function AiReportsChart({ chartData }: Props) {
	const { t } = useTranslation();

	const { currentLocalDateStringLang } = useLocale();

	const chartConfig = {
		score_for_practice: {
			label: t('Amaliyot uchun ballar'),
			color: 'blue',
		},
		score_for_activeness: {
			label: t('Faollik uchun ballar'),
			color: 'green',
		},
		score_for_homework: {
			label: t('Topshiriqlar uchun ballar'),
			color: 'hsl(var(--primary))',
		},
		theme_name: {
			label: t('Fan nomi'),
			color: 'hsl(var(--primary))',
		},
	} satisfies ChartConfig;

	return (
		<ChartContainer className="h-350 sm:h-400 w-full" config={chartConfig}>
			<AreaChart
				accessibilityLayer
				margin={{
					top: 10,
					right: 35,
					left: 35,
					bottom: 10,
				}}
				data={chartData}
			>
				<defs>
					<linearGradient id="colorPractice" x1="0" y1="0" x2="0" y2="1">
						<stop
							offset="0%"
							stopColor="var(--color-score_for_practice)"
							stopOpacity={0.4}
						/>
						<stop
							offset="100%"
							stopColor="var(--color-score_for_practice)"
							stopOpacity={0.08}
						/>
					</linearGradient>
					<linearGradient id="colorActiveness" x1="0" y1="0" x2="0" y2="1">
						<stop
							offset="0%"
							stopColor="var(--color-score_for_activeness)"
							stopOpacity={0.4}
						/>
						<stop
							offset="100%"
							stopColor="var(--color-score_for_activeness)"
							stopOpacity={0.08}
						/>
					</linearGradient>
					<linearGradient id="colorHomework" x1="0" y1="0" x2="0" y2="1">
						<stop
							offset="0%"
							stopColor="var(--color-score_for_homework)"
							stopOpacity={0.4}
						/>
						<stop
							offset="100%"
							stopColor="var(--color-score_for_homework)"
							stopOpacity={0.08}
						/>
					</linearGradient>
				</defs>
				<CartesianGrid
					strokeDasharray="3 3"
					vertical={false}
					className="text-sm font-bold"
					stroke="hsl(var(--border))"
				/>
				<XAxis
					dataKey="created_at"
					axisLine={false}
					tickMargin={4}
					interval="preserveEnd"
					className="text-sm font-bold"
				/>

				<YAxis
					tick={{ fill: 'hsl(var(--muted-foreground))' }}
					interval="preserveStartEnd"
					tickLine={true}
					domain={['dataMin', 'dataMax']}
					axisLine={false}
					className="text-sm font-bold"
				/>

				<ChartTooltip
					cursor
					content={
						<ChartTooltipContent
							labelFormatter={(value, payload) => {
								const [day, month] = value.split('.');
								const date = new Date();
								date.setDate(Number.parseInt(day));
								date.setMonth(Number.parseInt(month) - 1);

								return (
									<div className="flex flex-col gap-2">
										<p>
											{date.toLocaleDateString(currentLocalDateStringLang || 'uz-UZ', {
												day: 'numeric',
												month: 'long',
												year: 'numeric',
											})}
										</p>
										<p className="font-semibold truncate">
											{payload?.[0]?.payload?.theme_name || t("Noma'lum mavzu")}
										</p>
									</div>
								);
							}}
							className="min-w-72"
						/>
					}
				/>

				<ChartLegend
					content={
						<ChartLegendContent className="text-xs sm:text-sm flex-wrap px-4" />
					}
				/>
				<Area
					type="monotone"
					dataKey="score_for_practice"
					className="text-sm font-bold"
					stroke="var(--color-score_for_practice)"
					fillOpacity={0.6}
					fill="url(#colorPractice)"
					name="score_for_practice"
				/>
				<Area
					type="monotone"
					dataKey="score_for_activeness"
					stroke="var(--color-score_for_activeness)"
					fillOpacity={0.6}
					fill="url(#colorActiveness)"
					name="score_for_activeness"
					className="text-sm font-bold"
				/>
				<Area
					type="monotone"
					dataKey="score_for_homework"
					stroke="var(--color-score_for_homework)"
					fillOpacity={0.6}
					fill="url(#colorHomework)"
					className="text-sm font-bold"
					name="score_for_homework"
				/>
			</AreaChart>
		</ChartContainer>
	);
}
