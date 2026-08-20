import {
	type StudentAttendanceDateWithThemeResponseDto,
	type StudentGroupWithRelationsResponseDto,
	useStudentAndGroupControllerGetStudentActivenessStat,
	useStudentAndGroupControllerGetStudentGroups,
	useStudentAndGroupControllerGetStudentGroupThemes,
	useStudentStatControllerGetCoins,
} from '@esm-front/shared';
import { AttendanceStatusEnum } from '@esm-front/shared/enum';
import type {
	APIResponse,
	StudentActivenessType,
} from '@esm-front/shared/types';
import { endOfDay, endOfMonth, format, startOfMonth } from 'date-fns';
import { useEffect, useMemo, useState } from 'react';
import type { DateRange } from 'react-day-picker';
import { useTranslation } from 'react-i18next';
import {
	Area,
	AreaChart,
	CartesianGrid,
	ResponsiveContainer,
	Tooltip,
	type TooltipProps,
	XAxis,
	YAxis,
} from 'recharts';
import { Icon } from '../components/ui/icon';
import { Avatar, Eyebrow, Glass } from '../components/ui/primitives';
import { useApp } from '../store/app-store';
import { useParentStore } from '../store/use-parent-store';
import { DateRangePicker } from './-components/date-range-picker';
import { ProgressKpiCard } from './-components/progress-kpi-card';

// Day-of-week translation keys already living in parent locales
// (Sun→Yak, Mon→Du, …) — reuse so dates respect the active language.
const DOW_KEYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

const ATTENDANCE_ACCENT: Record<string, string> = {
	[AttendanceStatusEnum.PRESENT]: 'hsl(141 70% 50%)',
	[AttendanceStatusEnum.LATE]: 'hsl(34 90% 55%)',
	[AttendanceStatusEnum.ABSENT]: 'hsl(355 75% 60%)',
};

const SERIES_COLOR = {
	homework: '#855cd9', // var(--neon)
	practice: 'hsl(174 65% 55%)', // teal
	activeness: 'hsl(141 70% 55%)', // green
} as const;

function meanOf(values: number[]): number {
	if (values.length === 0) return 0;
	return values.reduce((a, b) => a + b, 0) / values.length;
}

export default function ProgressPage() {
	const { t } = useTranslation();
	const { activeKid, kids } = useApp();
	const activeKidId = useParentStore((s) => s.activeKidId);
	const setActiveKidId = useParentStore((s) => s.setActiveKidId);
	const parentInfo = useParentStore((s) => s.parentInfo);

	// Resolve the real ParentChild row to pull branch_id + canonical
	// student id — same lookup the schedule page uses.
	const activeChild = useMemo(
		() => parentInfo?.children?.find((c) => c.id === activeKid.id) ?? null,
		[parentInfo, activeKid.id],
	);

	// Date range — current month default, parent can override via the
	// always-visible inline calendar (desktop) / popover (mobile).
	const [range, setRange] = useState<DateRange | undefined>(() => {
		const now = new Date();
		return { from: startOfMonth(now), to: endOfDay(now) };
	});

	// Group selection — chips below the kid chips.  Defaults to the first
	// active group once the groups query resolves.  Reset when the kid changes.
	const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
	useEffect(() => {
		setSelectedGroupId(null);
	}, [activeKid.id]);

	// IDOR : ParentChildAccessGuard is deferred (see docs/PARENT_DASHBOARD.md
	// "What's deferred to Phase 2") — every endpoint below trusts the
	// student_id we pass.  Land that guard before this view goes to prod.
	const { data: groupsData, isLoading: groupsLoading } =
		useStudentAndGroupControllerGetStudentGroups<
			StudentGroupWithRelationsResponseDto[]
		>(
			{
				student_id: activeChild?.id ?? '',
				branch_id: activeChild?.branch_id ?? '',
				is_populated: true,
			},
			{
				query: {
					enabled: Boolean(activeChild?.id && activeChild?.branch_id),
					staleTime: 1000 * 60 * 5,
				},
			},
		);

	const groups = useMemo<StudentGroupWithRelationsResponseDto[]>(
		() => (Array.isArray(groupsData) ? groupsData : []),
		[groupsData],
	);

	// Auto-select the first group once they arrive.
	useEffect(() => {
		if (selectedGroupId == null && groups.length > 0) {
			setSelectedGroupId(groups[0].id);
		}
	}, [groups, selectedGroupId]);

	const fromIso = range?.from?.toISOString();
	const toIso = (range?.to ?? range?.from)?.toISOString();

	const { data: activenessData, isLoading: activenessLoading } =
		useStudentAndGroupControllerGetStudentActivenessStat<
			APIResponse<StudentActivenessType>
		>(
			{
				// Backend pagination is 0-indexed and `pageable` defaults to true
				// in `GetPaginationDto`, so `page: '1'` would skip past everything.
				take: '1000',
				page: '0',
				branch_id: activeChild?.branch_id ?? '',
				student_id: activeChild?.id ?? '',
				group_id: selectedGroupId ?? '',
				from_date: fromIso ?? '',
				to_date: toIso ?? '',
			},
			{
				query: {
					enabled: Boolean(
						activeChild?.id &&
							activeChild?.branch_id &&
							selectedGroupId &&
							fromIso &&
							toIso,
					),
					staleTime: 1000 * 60 * 2,
				},
			},
		);

	const { data: coinsData } = useStudentStatControllerGetCoins(
		activeChild?.id ?? '',
		{
			group_id: selectedGroupId ?? undefined,
			from_date: fromIso,
			to_date: toIso,
		},
		{
			query: {
				enabled: Boolean(activeChild?.id && fromIso && toIso),
				staleTime: 1000 * 60 * 2,
			},
		},
	);

	// The activeness-stat response doesn't include the lesson date (only
	// `created_at` of the grade row) or — sometimes — `theme.name`. Join
	// in `student-group-themes` to get the canonical lesson `date` +
	// `theme` for every scheduled lesson in the group. Endpoint has no
	// date filter, so we narrow client-side.
	const { data: themesData, isLoading: themesLoading } =
		useStudentAndGroupControllerGetStudentGroupThemes<
			StudentAttendanceDateWithThemeResponseDto[]
		>(
			{
				student_id: activeChild?.id ?? '',
				group_id: selectedGroupId ?? '',
			},
			{
				query: {
					enabled: Boolean(activeChild?.id && selectedGroupId),
					staleTime: 1000 * 60 * 5,
				},
			},
		);

	const activenessRows = useMemo<StudentActivenessType[]>(
		() => (Array.isArray(activenessData?.data) ? activenessData!.data : []),
		[activenessData],
	);

	// Map: students_attendance_date_id → grade row (when graded).
	const activenessById = useMemo(() => {
		const map = new Map<string, StudentActivenessType>();
		for (const r of activenessRows) {
			if (r.students_attendance_date_id) {
				map.set(r.students_attendance_date_id, r);
			}
		}
		return map;
	}, [activenessRows]);

	// Merged lesson rows — every theme in the date range + (optional) grade.
	type LessonRow = {
		id: string;
		date: string; // ISO lesson date
		theme: string;
		groupName: string;
		activeness: StudentActivenessType | null;
	};

	const lessonRows = useMemo<LessonRow[]>(() => {
		const themes = Array.isArray(themesData) ? themesData : [];
		const fromTime = range?.from ? range.from.getTime() : -Infinity;
		const toTime = (range?.to ?? range?.from)?.getTime() ?? Infinity;
		// Resolve group name once (themes endpoint doesn't carry it).
		const groupName = groups.find((g) => g.id === selectedGroupId)?.name ?? '';

		return themes
			.filter((th) => {
				const ts = new Date(th.date).getTime();
				return ts >= fromTime && ts <= toTime;
			})
			.map<LessonRow>((th) => ({
				id: th.id,
				date: th.date,
				// Orval typed `theme` as `{ [k: string]: unknown }` because the
				// nested theme shape isn't fully declared in the OpenAPI spec;
				// the runtime payload has `name: string`.
				theme: (th.theme as { name?: string } | undefined)?.name ?? '—',
				groupName,
				activeness: activenessById.get(th.id) ?? null,
			}));
	}, [themesData, range, activenessById, groups, selectedGroupId]);

	// ── Derived KPIs ────────────────────────────────────────────────
	// Denominator = total lessons scheduled in the range (themes), so the
	// attendance % reflects "showed up vs. expected" — not just "showed up
	// vs. graded." Numerator/score aggregates still come from graded rows.
	const kpis = useMemo(() => {
		const scheduledTotal = lessonRows.length;
		const gradedRows = lessonRows
			.map((l) => l.activeness)
			.filter((a): a is StudentActivenessType => a !== null);

		const presentCount = gradedRows.filter(
			(r) => r.attendance_type === AttendanceStatusEnum.PRESENT,
		).length;
		const lateCount = gradedRows.filter(
			(r) => r.attendance_type === AttendanceStatusEnum.LATE,
		).length;
		const absentCount = gradedRows.filter(
			(r) => r.attendance_type === AttendanceStatusEnum.ABSENT,
		).length;

		const rowAvgs = gradedRows
			.filter((r) => r.attendance_type !== AttendanceStatusEnum.ABSENT)
			.map(
				(r) =>
					(r.score_for_homework + r.score_for_practice + r.score_for_activeness) / 3,
			);
		const avgScore = Math.round(meanOf(rowAvgs));

		const homeworkDone = gradedRows.filter(
			(r) => r.score_for_homework > 0,
		).length;

		const attendanceRate =
			scheduledTotal === 0
				? 0
				: Math.round(((presentCount + lateCount) / scheduledTotal) * 100);

		const coinsTotal =
			coinsData?.chart_info?.reduce((sum, c) => sum + (c.coins ?? 0), 0) ?? 0;

		return {
			scheduledTotal,
			gradedTotal: gradedRows.length,
			presentCount,
			lateCount,
			absentCount,
			avgScore,
			homeworkDone,
			attendanceRate,
			coinsTotal,
		};
	}, [lessonRows, coinsData]);

	// ── Chart data ──────────────────────────────────────────────────
	// Only graded lessons contribute to the score chart (ungraded lessons
	// have no scores to plot). X axis uses the canonical lesson date.
	const chartData = useMemo(() => {
		const graded = lessonRows.filter((l) => l.activeness !== null);
		const sorted = [...graded].sort((a, b) => a.date.localeCompare(b.date));
		return sorted.map((l) => {
			const a = l.activeness as StudentActivenessType;
			return {
				date: format(new Date(l.date), 'dd MMM'),
				theme: l.theme,
				homework: a.score_for_homework,
				practice: a.score_for_practice,
				activeness: a.score_for_activeness,
			};
		});
	}, [lessonRows]);

	// ── Timeline rows (most recent first) ───────────────────────────
	const timelineRows = useMemo(
		() => [...lessonRows].sort((a, b) => b.date.localeCompare(a.date)),
		[lessonRows],
	);

	const highlightedKidId = activeKidId || activeKid.id;

	// ── Render ──────────────────────────────────────────────────────
	return (
		<div className="space-y-3 px-3 pb-4 pt-3 md:space-y-4 md:p-9">
			{/* Filter rail : kids left, groups right (single row on wide screens,
			    each cluster still wraps internally on narrow ones). */}
			<div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
				<div className="flex flex-wrap items-center gap-2">
					{kids.map((k) => {
						const on = highlightedKidId === k.id;
						return (
							<button
								key={k.id}
								type="button"
								onClick={() => setActiveKidId(k.id)}
								className="flex items-center gap-2 rounded-full border px-3 py-1.5 text-[12px] transition-colors"
								style={{
									background: on ? 'var(--neon-soft-2)' : 'var(--surface-3)',
									borderColor: on ? 'var(--neon-border-strong)' : 'var(--hairline)',
									color: on ? 'var(--ink)' : 'var(--ink-2)',
									fontWeight: on ? 600 : 500,
								}}
							>
								<Avatar initials={k.initials} bg={k.avatarBg} size={20} />
								{k.firstName}
							</button>
						);
					})}
				</div>

				{groups.length > 0 && (
					<div className="flex flex-wrap items-center justify-end gap-2 md:ml-auto">
						<Eyebrow>{t('Guruh')}</Eyebrow>
						<div className="flex flex-wrap justify-end gap-2">
							{groups.map((g) => {
								const on = selectedGroupId === g.id;
								return (
									<button
										key={g.id}
										type="button"
										onClick={() => setSelectedGroupId(g.id)}
										className="rounded-full border px-3 py-1 text-[11.5px] transition-colors"
										style={{
											background: on ? 'var(--neon-soft-2)' : 'var(--surface-3)',
											borderColor: on ? 'var(--neon-border-strong)' : 'var(--hairline)',
											color: on ? 'var(--ink)' : 'var(--ink-2)',
											fontWeight: on ? 600 : 500,
										}}
									>
										{g.name}
									</button>
								);
							})}
						</div>
					</div>
				)}
			</div>

			{/* No child / no groups guards */}
			{!activeChild ? (
				<Glass padding={24}>
					<div className="text-center text-[14px] text-ink-2">
						{t('Farzand tanlanmagan')}
					</div>
				</Glass>
			) : !groupsLoading && groups.length === 0 ? (
				<Glass padding={24}>
					<div className="text-center text-[14px] text-ink-2">
						{t("Faol guruh yo'q")}
					</div>
				</Glass>
			) : (
				<>
					{/* Date picker + KPI grid */}
					<div className="grid gap-4 md:grid-cols-[320px_1fr]">
						<div>
							<Eyebrow className="mb-2 ml-1">{t("Sana oralig'i")}</Eyebrow>
							<DateRangePicker
								range={range}
								onChange={setRange}
								toDate={endOfMonth(new Date())}
							/>
						</div>

						<div className="grid grid-cols-2 gap-3 self-start lg:grid-cols-4">
							<ProgressKpiCard
								label={t('Davomat')}
								value={`${kpis.attendanceRate}%`}
								accent={ATTENDANCE_ACCENT[AttendanceStatusEnum.PRESENT]}
								hint={t('{{p}} keldi · {{l}} kech · {{a}} kelmadi', {
									p: kpis.presentCount,
									l: kpis.lateCount,
									a: kpis.absentCount,
								})}
							/>
							<ProgressKpiCard
								label={t("O'rta ball")}
								value={kpis.avgScore}
								accent={SERIES_COLOR.homework}
								hint={t('Vaz · Am · Fa')}
							/>
							<ProgressKpiCard
								label={t('Vazifalar')}
								value={`${kpis.homeworkDone}/${kpis.scheduledTotal || 0}`}
								accent={SERIES_COLOR.practice}
								hint={t('Bajarilgan')}
							/>
							<ProgressKpiCard
								label={t('Tanga')}
								value={`+${kpis.coinsTotal}`}
								accent="hsl(48 95% 60%)"
								hint={t('Davr ichida')}
							/>
						</div>
					</div>

					{/* Score-trend chart */}
					<Glass padding={16}>
						<div className="mb-3 flex items-center justify-between gap-3">
							<Eyebrow>{t('Ball taraqqiyoti')}</Eyebrow>
							<div className="mono flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-2">
								<span className="flex items-center gap-2">
									<span
										className="inline-block h-2 w-4 rounded-full"
										style={{ background: SERIES_COLOR.homework }}
									/>
									{t('Vazifa')}
								</span>
								<span className="flex items-center gap-2">
									<span
										className="inline-block h-2 w-4 rounded-full"
										style={{ background: SERIES_COLOR.practice }}
									/>
									{t('Amaliyot')}
								</span>
								<span className="flex items-center gap-2">
									<span
										className="inline-block h-2 w-4 rounded-full"
										style={{ background: SERIES_COLOR.activeness }}
									/>
									{t('Faollik')}
								</span>
							</div>
						</div>
						{activenessLoading ? (
							<div className="flex h-[220px] items-center justify-center text-[13.5px] text-ink-2">
								{t('Yuklanmoqda...')}
							</div>
						) : chartData.length === 0 ? (
							<div className="flex h-[220px] items-center justify-center text-[13.5px] text-ink-2">
								{t("Bu davr uchun ma'lumot yo'q")}
							</div>
						) : (
							<div className="h-[260px] w-full">
								<ResponsiveContainer width="100%" height="100%">
									<AreaChart
										data={chartData}
										margin={{ top: 8, right: 8, bottom: 0, left: -16 }}
									>
										<defs>
											<linearGradient id="prog-hw" x1="0" y1="0" x2="0" y2="1">
												<stop
													offset="0%"
													stopColor={SERIES_COLOR.homework}
													stopOpacity={0.55}
												/>
												<stop
													offset="100%"
													stopColor={SERIES_COLOR.homework}
													stopOpacity={0}
												/>
											</linearGradient>
											<linearGradient id="prog-pr" x1="0" y1="0" x2="0" y2="1">
												<stop
													offset="0%"
													stopColor={SERIES_COLOR.practice}
													stopOpacity={0.45}
												/>
												<stop
													offset="100%"
													stopColor={SERIES_COLOR.practice}
													stopOpacity={0}
												/>
											</linearGradient>
											<linearGradient id="prog-ac" x1="0" y1="0" x2="0" y2="1">
												<stop
													offset="0%"
													stopColor={SERIES_COLOR.activeness}
													stopOpacity={0.4}
												/>
												<stop
													offset="100%"
													stopColor={SERIES_COLOR.activeness}
													stopOpacity={0}
												/>
											</linearGradient>
										</defs>
										<CartesianGrid
											stroke="rgba(255,255,255,0.10)"
											strokeDasharray="3 3"
											vertical={false}
										/>
										<XAxis
											dataKey="date"
											stroke="rgba(255,255,255,0.55)"
											tickLine={false}
											axisLine={false}
											tick={{
												fontSize: 11,
												fontWeight: 500,
												fontFamily: 'ui-monospace, monospace',
												fill: 'rgba(255,255,255,0.7)',
											}}
											interval="preserveStartEnd"
											minTickGap={20}
										/>
										<YAxis
											domain={[0, 100]}
											stroke="rgba(255,255,255,0.55)"
											tickLine={false}
											axisLine={false}
											tick={{
												fontSize: 11,
												fontWeight: 500,
												fontFamily: 'ui-monospace, monospace',
												fill: 'rgba(255,255,255,0.7)',
											}}
											width={36}
										/>
										<Tooltip
											content={<ChartTooltip />}
											cursor={{ stroke: 'rgba(133,92,217,0.4)' }}
										/>
										<Area
											type="monotone"
											dataKey="homework"
											stroke={SERIES_COLOR.homework}
											strokeWidth={2}
											fill="url(#prog-hw)"
											isAnimationActive={false}
										/>
										<Area
											type="monotone"
											dataKey="practice"
											stroke={SERIES_COLOR.practice}
											strokeWidth={2}
											fill="url(#prog-pr)"
											isAnimationActive={false}
										/>
										<Area
											type="monotone"
											dataKey="activeness"
											stroke={SERIES_COLOR.activeness}
											strokeWidth={2}
											fill="url(#prog-ac)"
											isAnimationActive={false}
										/>
									</AreaChart>
								</ResponsiveContainer>
							</div>
						)}
					</Glass>

					{/* Per-lesson timeline */}
					<div>
						<Eyebrow className="mb-3 ml-1">{t('Darslar tarixi')}</Eyebrow>
						{activenessLoading || themesLoading ? (
							<Glass padding={20}>
								<div className="text-center text-[13.5px] text-ink-2">
									{t('Yuklanmoqda...')}
								</div>
							</Glass>
						) : timelineRows.length === 0 ? (
							<Glass padding={20}>
								<div className="text-center text-[13.5px] text-ink-2">
									{t("Bu davr uchun ma'lumot yo'q")}
								</div>
							</Glass>
						) : (
							<div className="space-y-2">
								{timelineRows.map((row) => (
									<TimelineRow key={row.id} lesson={row} />
								))}
							</div>
						)}
					</div>
				</>
			)}
		</div>
	);
}

interface TimelineRowProps {
	lesson: {
		id: string;
		date: string;
		theme: string;
		groupName: string;
		activeness: StudentActivenessType | null;
	};
}

function TimelineRow({ lesson }: TimelineRowProps) {
	const { t } = useTranslation();
	const dt = new Date(lesson.date);
	const dateValid = !Number.isNaN(dt.getTime());
	const dayKey = dateValid ? DOW_KEYS[dt.getDay()] : null;
	const dayNum = dateValid ? format(dt, 'dd') : '—';
	const monthShort = dateValid ? format(dt, 'MMM') : '';

	const ungraded = lesson.activeness == null;
	const attendanceType = lesson.activeness?.attendance_type;
	const accent = ungraded
		? 'hsl(220 10% 55%)'
		: (ATTENDANCE_ACCENT[attendanceType ?? ''] ?? 'hsl(220 10% 55%)');
	const pillBg = accent.replace('hsl(', 'hsla(').replace(')', ' / 0.12)');

	return (
		<Glass padding={14}>
			<div className="flex items-stretch gap-3">
				<div className="w-1 shrink-0 rounded-sm" style={{ background: accent }} />
				<div
					className="grid grid-cols-[auto_1fr_auto] items-center gap-3 md:grid-cols-[64px_1fr_auto] md:gap-5"
					style={{ flex: 1 }}
				>
					{/* Date */}
					<div className="flex flex-col items-center">
						<div
							className="font-light leading-none text-ink"
							style={{
								fontSize: '24px',
								fontVariantNumeric: 'tabular-nums',
								fontFamily: 'ui-monospace, monospace',
							}}
						>
							{dayNum}
						</div>
						{dayKey && (
							<div className="mono mt-1.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink-2">
								{t(dayKey)} · {monthShort}
							</div>
						)}
					</div>

					{/* Theme + group + attendance pill */}
					<div className="min-w-0">
						<div className="line-clamp-1 text-[15px] font-semibold tracking-tight text-ink">
							{lesson.theme}
						</div>
						<div className="mono mt-1.5 line-clamp-1 flex flex-wrap items-center gap-1.5 text-[11px] text-ink-2">
							{lesson.groupName && (
								<>
									<Icon name="user" size={12} />
									<span>{lesson.groupName}</span>
								</>
							)}
							<span
								className="ml-1 inline-flex items-center gap-1 rounded-full px-2 py-[3px] text-[10px] font-semibold uppercase tracking-[0.1em]"
								style={{ color: accent, background: pillBg }}
							>
								<span
									className="inline-block h-1.5 w-1.5 rounded-full"
									style={{ background: accent }}
								/>
								{ungraded ? t('Baholanmagan') : t(attendanceType ?? '')}
							</span>
						</div>
					</div>

					{/* Scores — only render when graded */}
					{ungraded ? (
						<div className="mono text-[11px] uppercase tracking-[0.1em] text-ink-2">
							{t('Hali baholanmadi')}
						</div>
					) : (
						<div className="mono flex items-center gap-4 text-[11px] tracking-[0.04em] text-ink-2">
							<ScoreCell
								label={t('Vaz')}
								value={lesson.activeness!.score_for_homework}
								color={SERIES_COLOR.homework}
							/>
							<ScoreCell
								label={t('Am')}
								value={lesson.activeness!.score_for_practice}
								color={SERIES_COLOR.practice}
							/>
							<ScoreCell
								label={t('Fa')}
								value={lesson.activeness!.score_for_activeness}
								color={SERIES_COLOR.activeness}
							/>
						</div>
					)}
				</div>
			</div>
		</Glass>
	);
}

function ScoreCell({
	label,
	value,
	color,
}: {
	label: string;
	value: number;
	color: string;
}) {
	const isZero = value <= 0;
	return (
		<div className="flex flex-col items-end">
			<span
				className="leading-none"
				style={{
					fontSize: '16px',
					fontWeight: isZero ? 400 : 700,
					color: isZero ? 'var(--ink-2)' : 'var(--ink)',
					fontVariantNumeric: 'tabular-nums',
				}}
			>
				{value}
			</span>
			<span
				className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.12em]"
				style={{ color }}
			>
				{label}
			</span>
		</div>
	);
}

// Custom tooltip — Glass card with theme + 3 score columns.
function ChartTooltip({
	active,
	payload,
	label,
}: TooltipProps<number, string>) {
	const { t } = useTranslation();
	if (!active || !payload || payload.length === 0) return null;
	const datum = payload[0]?.payload as
		| {
				theme?: string;
				homework?: number;
				practice?: number;
				activeness?: number;
		  }
		| undefined;
	if (!datum) return null;
	return (
		<div
			className="rounded-lg border px-3 py-2"
			style={{
				background: 'rgba(20, 18, 28, 0.95)',
				borderColor: 'var(--hairline-strong)',
				backdropFilter: 'blur(8px)',
				boxShadow: '0 10px 30px rgba(0,0,0,0.45)',
			}}
		>
			<div className="mono text-[9px] uppercase tracking-[0.12em] text-muted">
				{label}
			</div>
			{datum.theme && datum.theme !== '—' && (
				<div className="mt-1 line-clamp-2 max-w-[200px] text-[11.5px] font-medium text-ink">
					{datum.theme}
				</div>
			)}
			<div className="mt-2.5 flex flex-col gap-1 text-[12px] text-ink">
				<span className="flex items-center gap-2">
					<span
						aria-hidden="true"
						className="inline-block h-1.5 w-3 rounded-full"
						style={{ background: SERIES_COLOR.homework }}
					/>
					<span className="text-ink-2">{t('Vazifa')}</span>
					<span
						className="ml-auto font-semibold tabular-nums"
						style={{ color: SERIES_COLOR.homework }}
					>
						{datum.homework ?? 0}
					</span>
				</span>
				<span className="flex items-center gap-2">
					<span
						aria-hidden="true"
						className="inline-block h-1.5 w-3 rounded-full"
						style={{ background: SERIES_COLOR.practice }}
					/>
					<span className="text-ink-2">{t('Amaliyot')}</span>
					<span
						className="ml-auto font-semibold tabular-nums"
						style={{ color: SERIES_COLOR.practice }}
					>
						{datum.practice ?? 0}
					</span>
				</span>
				<span className="flex items-center gap-2">
					<span
						aria-hidden="true"
						className="inline-block h-1.5 w-3 rounded-full"
						style={{ background: SERIES_COLOR.activeness }}
					/>
					<span className="text-ink-2">{t('Faollik')}</span>
					<span
						className="ml-auto font-semibold tabular-nums"
						style={{ color: SERIES_COLOR.activeness }}
					>
						{datum.activeness ?? 0}
					</span>
				</span>
			</div>
		</div>
	);
}
