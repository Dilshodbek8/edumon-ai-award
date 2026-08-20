import {
	Badge,
	Card,
	CardContent,
	CardHeader,
	CardTitle,
	EmptyChartMessage,
	MarkdownRenderer,
	ScrollArea,
} from '@esm-front/shared-ui';
import { AttendanceStatusEnum } from '@esm-front/shared/enum';
import type { AnalysisOfStudentResponse } from '@esm-front/shared/types';
import { formatDateLocal } from '@esm-front/shared/utils';
import { format } from 'date-fns';
import {
	BookOpenIcon,
	CheckCircle2Icon,
	ClockIcon,
	FlameIcon,
	Loader,
	SparklesIcon,
	TargetIcon,
	TrendingDownIcon,
	XCircleIcon,
	ZapIcon,
} from 'lucide-react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import AiReportsChart from './ai-reports-chart';

interface AiReportsAnalysisProps {
	analysisData: AnalysisOfStudentResponse;
	isPending: boolean;
	selectedRange: {
		from: string;
		to: string;
	};
}

function ScoreRing({
	value,
	max = 10,
	label,
	icon,
	color,
}: {
	value: number;
	max?: number;
	label: string;
	icon: React.ReactNode;
	color: string;
}) {
	const percentage = (value / max) * 100;
	const circumference = 2 * Math.PI * 36;
	const offset = circumference - (percentage / 100) * circumference;

	return (
		<div className="flex flex-col items-center gap-2">
			<div className="relative size-24">
				<svg className="size-24 -rotate-90" viewBox="0 0 80 80">
					<circle
						cx="40"
						cy="40"
						r="36"
						fill="none"
						stroke="hsl(var(--muted))"
						strokeWidth="5"
					/>
					<circle
						cx="40"
						cy="40"
						r="36"
						fill="none"
						stroke={color}
						strokeWidth="5"
						strokeLinecap="round"
						strokeDasharray={circumference}
						strokeDashoffset={offset}
						className="transition-all duration-700 ease-out"
					/>
				</svg>
				<div className="absolute inset-0 flex flex-col items-center justify-center">
					<span className="text-lg font-bold tabular-nums leading-none">
						{value}
					</span>
					<span className="text-[10px] text-muted-foreground">/{max}</span>
				</div>
			</div>
			<div className="flex items-center gap-1 text-xs text-muted-foreground">
				{icon}
				<span>{label}</span>
			</div>
		</div>
	);
}

export default function AiReportsAnalysis({
	analysisData,
	isPending,
	selectedRange,
}: AiReportsAnalysisProps) {
	const { t } = useTranslation();

	const chartData = useMemo(() => {
		if (!analysisData?.combinedData) return [];
		return analysisData.combinedData.map((item) => ({
			theme_name: item?.theme_name,
			score_for_practice: item?.score_for_practice,
			score_for_activeness: item?.score_for_activeness,
			score_for_homework: item?.score_for_homework,
			created_at: format(item?.date as string, 'dd.MM'),
		}));
	}, [analysisData]);

	const attendanceCounts = useMemo(() => {
		if (!analysisData?.combinedData) return { present: 0, late: 0, absent: 0 };

		return analysisData.combinedData.reduce(
			(acc, element) => {
				if (element?.attendance_type === AttendanceStatusEnum.PRESENT)
					acc.present++;
				if (element?.attendance_type === AttendanceStatusEnum.LATE) acc.late++;
				if (element?.attendance_type === AttendanceStatusEnum.ABSENT) acc.absent++;
				return acc;
			},
			{ present: 0, late: 0, absent: 0 },
		);
	}, [analysisData?.combinedData]);

	const totalClasses = useMemo(() => {
		return analysisData?.combinedData?.length || 0;
	}, [analysisData?.combinedData]);

	const scoreAverages = useMemo(() => {
		if (!analysisData?.combinedData?.length)
			return { activeness: 0, practice: 0, homework: 0 };

		const attended = analysisData.combinedData.filter(
			(item) =>
				item?.attendance_type === AttendanceStatusEnum.PRESENT ||
				item?.attendance_type === AttendanceStatusEnum.LATE,
		);
		if (!attended.length) return { activeness: 0, practice: 0, homework: 0 };

		const avg = (
			key: 'score_for_activeness' | 'score_for_practice' | 'score_for_homework',
		) =>
			+(
				attended.reduce((sum, item) => sum + (item?.[key] || 0), 0) /
				attended.length
			).toFixed(1);

		return {
			activeness: avg('score_for_activeness'),
			practice: avg('score_for_practice'),
			homework: avg('score_for_homework'),
		};
	}, [analysisData?.combinedData]);

	const weakestThemes = useMemo(() => {
		if (!analysisData?.combinedData?.length) return [];

		const themeMap: Record<string, { total: number; count: number }> = {};
		for (const item of analysisData.combinedData) {
			const name = item?.theme_name;
			if (!name) continue;
			if (!themeMap[name]) themeMap[name] = { total: 0, count: 0 };
			const avg =
				((item?.score_for_practice || 0) +
					(item?.score_for_activeness || 0) +
					(item?.score_for_homework || 0)) /
				3;
			themeMap[name].total += avg;
			themeMap[name].count += 1;
		}

		return Object.entries(themeMap)
			.map(([name, { total, count }]) => ({
				name,
				avg: +(total / count).toFixed(1),
			}))
			.sort((a, b) => a.avg - b.avg)
			.slice(0, 5);
	}, [analysisData?.combinedData]);

	const homeworkRate = useMemo(() => {
		if (!analysisData?.combinedData?.length) return { submitted: 0, total: 0 };
		let submitted = 0;
		let total = 0;
		for (const item of analysisData.combinedData) {
			const homeworks = (item as any)?.homeworks;
			if (homeworks?.length) {
				total += homeworks.length;
				for (const hw of homeworks) {
					if (hw?.has_submitted) submitted++;
				}
			}
		}
		return { submitted, total };
	}, [analysisData?.combinedData]);

	if (isPending) {
		return (
			<div className="relative flex h-96 w-full items-center justify-center">
				<div className="flex flex-col items-center gap-3">
					<div className="relative">
						<div className="absolute inset-0 animate-ping rounded-full bg-primary/20" />
						<div className="relative flex size-14 items-center justify-center rounded-full bg-primary/10">
							<SparklesIcon className="size-6 animate-spin text-primary" />
						</div>
					</div>
					<div className="text-center">
						<p className="text-sm font-medium">{t('AI tahlil qilinmoqda...')}</p>
						<p className="text-xs text-muted-foreground mt-1">
							{t("Ma'lumotlar qayta ishlanmoqda")}
						</p>
					</div>
				</div>
			</div>
		);
	}

	return (
		<ScrollArea className="h-[calc(100vh-16rem)]">
			<div className="space-y-5 px-4 pb-6">
				{/* Score Rings + Attendance Overview */}
				<div className="grid gap-4 lg:grid-cols-2">
					{/* Score Rings Card */}
					<Card className="overflow-hidden">
						<CardHeader className="p-4 pb-2">
							<div className="flex items-center gap-2">
								<TargetIcon className="size-4 text-primary" />
								<CardTitle className="text-sm font-medium">
									{t("O'rtacha ballar")}
								</CardTitle>
							</div>
						</CardHeader>
						<CardContent className="flex items-center justify-around p-4 pt-2">
							<ScoreRing
								value={scoreAverages.activeness}
								label={t('Faollik')}
								icon={<ZapIcon className="size-3" />}
								color="hsl(142, 76%, 36%)"
							/>
							<ScoreRing
								value={scoreAverages.practice}
								label={t('Amaliyot')}
								icon={<FlameIcon className="size-3" />}
								color="hsl(217, 91%, 60%)"
							/>
							<ScoreRing
								value={scoreAverages.homework}
								label={t('Uy vazifa')}
								icon={<BookOpenIcon className="size-3" />}
								color="hsl(var(--primary))"
							/>
						</CardContent>
					</Card>

					{/* Attendance + Homework Rate Card */}
					<Card className="overflow-hidden">
						<CardHeader className="p-4 pb-2">
							<div className="flex items-center justify-between">
								<div className="flex items-center gap-2">
									<ClockIcon className="size-4 text-primary" />
									<CardTitle className="text-sm font-medium">{t('Davomat')}</CardTitle>
								</div>
								<span className="text-xs text-muted-foreground">
									{totalClasses} {t('dars')}
								</span>
							</div>
						</CardHeader>
						<CardContent className="space-y-3 p-4 pt-2">
							{/* Attendance bar */}
							<div className="flex h-3 w-full overflow-hidden rounded-full bg-muted">
								{totalClasses > 0 && (
									<>
										<div
											className="bg-emerald-500 transition-all duration-500"
											style={{
												width: `${(attendanceCounts.present / totalClasses) * 100}%`,
											}}
										/>
										<div
											className="bg-amber-400 transition-all duration-500"
											style={{
												width: `${(attendanceCounts.late / totalClasses) * 100}%`,
											}}
										/>
										<div
											className="bg-rose-400 transition-all duration-500"
											style={{
												width: `${(attendanceCounts.absent / totalClasses) * 100}%`,
											}}
										/>
									</>
								)}
							</div>
							<div className="flex items-center justify-between text-xs">
								<div className="flex items-center gap-1.5">
									<CheckCircle2Icon className="size-3.5 text-emerald-500" />
									<span>
										{t('Keldi')}{' '}
										<span className="font-semibold">{attendanceCounts.present}</span>
									</span>
								</div>
								<div className="flex items-center gap-1.5">
									<ClockIcon className="size-3.5 text-amber-400" />
									<span>
										{t('Kechikdi')}{' '}
										<span className="font-semibold">{attendanceCounts.late}</span>
									</span>
								</div>
								<div className="flex items-center gap-1.5">
									<XCircleIcon className="size-3.5 text-rose-400" />
									<span>
										{t('Kelmadi')}{' '}
										<span className="font-semibold">{attendanceCounts.absent}</span>
									</span>
								</div>
							</div>

							{/* Homework submission rate */}
							{homeworkRate.total > 0 && (
								<div className="border-t pt-3">
									<div className="flex items-center justify-between text-xs mb-1.5">
										<span className="text-muted-foreground">
											{t('Uy vazifa topshirish')}
										</span>
										<span className="font-semibold">
											{homeworkRate.submitted}/{homeworkRate.total}{' '}
											<span className="text-muted-foreground font-normal">
												({Math.round((homeworkRate.submitted / homeworkRate.total) * 100)}%)
											</span>
										</span>
									</div>
									<div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
										<div
											className="h-full rounded-full bg-primary transition-all duration-500"
											style={{
												width: `${(homeworkRate.submitted / homeworkRate.total) * 100}%`,
											}}
										/>
									</div>
								</div>
							)}
						</CardContent>
					</Card>
				</div>

				{/* Chart */}
				<Card>
					<CardContent className="p-0 pt-4">
						{!chartData?.length ? (
							<EmptyChartMessage
								date={`${formatDateLocal(selectedRange.from)} - ${formatDateLocal(selectedRange.to)}`}
								emphasisText={t('Ballar statistikasi')}
								feedBack={t(
									"Ushbu filtr amallarida ballar statistikasi ni topib bo'lmadi boshqa ma'lumotlarini ko'rish uchun iltimos filtrni o'zgartiring",
								)}
							/>
						) : (
							<AiReportsChart chartData={chartData} />
						)}
					</CardContent>
				</Card>

				{/* Weakest Themes */}
				{weakestThemes.length > 0 && (
					<Card>
						<CardHeader className="p-4 pb-2">
							<div className="flex items-center gap-2">
								<TrendingDownIcon className="size-4 text-rose-500" />
								<CardTitle className="text-sm font-medium">
									{t('Eng past ballik mavzular')}
								</CardTitle>
							</div>
						</CardHeader>
						<CardContent className="p-4 pt-1">
							<div className="space-y-3">
								{weakestThemes.map((theme, index) => {
									const severity =
										theme.avg <= 3
											? 'destructive'
											: theme.avg <= 5
												? 'warning'
												: 'default';
									const barColor =
										theme.avg <= 3
											? 'bg-rose-500'
											: theme.avg <= 5
												? 'bg-amber-500'
												: theme.avg <= 7
													? 'bg-sky-500'
													: 'bg-emerald-500';

									return (
										<div key={theme.name} className="group">
											<div className="flex items-center gap-3">
												<span className="flex size-5 shrink-0 items-center justify-center rounded text-[10px] font-medium text-muted-foreground bg-muted">
													{index + 1}
												</span>
												<div className="flex-1 min-w-0">
													<div className="flex items-center justify-between mb-1">
														<span className="text-sm truncate pr-2">{theme.name}</span>
														<Badge
															variant={severity === 'destructive' ? 'destructive' : 'outline'}
															className={`shrink-0 text-[10px] px-1.5 py-0 h-5 ${
																severity === 'warning'
																	? 'border-amber-300 text-amber-600 dark:border-amber-700 dark:text-amber-400'
																	: ''
															}`}
														>
															{theme.avg}/10
														</Badge>
													</div>
													<div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
														<div
															className={`h-full rounded-full ${barColor} transition-all duration-500`}
															style={{ width: `${(theme.avg / 10) * 100}%` }}
														/>
													</div>
												</div>
											</div>
										</div>
									);
								})}
							</div>
						</CardContent>
					</Card>
				)}

				{/* AI Analysis */}
				{analysisData?.analysis && (
					<Card>
						<CardHeader className="p-4 pb-0">
							<div className="flex items-center gap-2">
								<SparklesIcon className="size-4 text-primary" />
								<CardTitle className="text-sm font-medium">
									{t('AI tahlil natijasi')}
								</CardTitle>
							</div>
						</CardHeader>
						<CardContent className="p-4">
							<MarkdownRenderer>{analysisData.analysis}</MarkdownRenderer>
						</CardContent>
					</Card>
				)}
			</div>
		</ScrollArea>
	);
}
