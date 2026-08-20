import {
	NotificationControllerListRole,
	type StudentGroupWithRelationsResponseDto,
	type StudentHomeworkRangeItemDto,
	useGroupControllerGetGroupsSchedule,
	useNotificationControllerList,
	useNotificationControllerMarkSeen,
	useStudentAndGroupControllerGetStudentActivenessStat,
	useStudentAndGroupControllerGetStudentGroups,
	useStudentHomeworkControllerGetStudentHomeworksByRange,
	useStudentStatControllerGetCoins,
	useTransactionControllerGetTransaction,
} from '@esm-front/shared';
import { ScheduleByEnum } from '@esm-front/shared/enum';
import type {
	APIResponse,
	ScheduleGroup,
	StudentActivenessType,
	Transactions,
} from '@esm-front/shared/types';
import { useQueryClient } from '@tanstack/react-query';
import { addDays, differenceInMinutes, format, startOfDay } from 'date-fns';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../components/ui/icon';
import { Eyebrow, Glass, Tag } from '../components/ui/primitives';
import { formatUZS, useApp } from '../store/app-store';
import { useParentStore } from '../store/use-parent-store';
import { haptic, useTelegramMainButton } from '@esm-front/shared/utils';

const DAY_LABELS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

type ScheduleEventLite = {
	group: string;
	start_time: string;
	end_time: string;
	room?: { name: string } | null;
};

type NotificationRow = {
	id: string;
	type: string;
	title: string;
	body: string;
	seen: boolean;
	created_at: string;
};

type NotificationListResponse = {
	data: NotificationRow[];
};

function formatRelativeLesson(
	t: (k: string, v?: Record<string, unknown>) => string,
	start: Date,
	end: Date,
): string {
	const now = new Date();
	if (now >= start && now <= end) return t('Hozir davom etmoqda');
	const mins = differenceInMinutes(start, now);
	if (mins < 0) return '';
	if (mins < 60) return t('Boshlanishiga {{n}} daq qoldi', { n: mins });
	const h = Math.floor(mins / 60);
	const m = mins % 60;
	if (m === 0) return t('Boshlanishiga {{h}} soat qoldi', { h });
	return t('Boshlanishiga {{h}} soat {{m}} daq qoldi', { h, m });
}

function formatRelativeWhen(
	t: (k: string, v?: Record<string, unknown>) => string,
	iso: string,
): string {
	const d = new Date(iso);
	const diffMs = Date.now() - d.getTime();
	const minutes = Math.floor(diffMs / 60_000);
	if (minutes < 1) return t('hozir');
	if (minutes < 60) return `${minutes} ${t('daq')}`;
	const hours = Math.floor(minutes / 60);
	if (hours < 24) return `${hours} ${t('soat')}`;
	const days = Math.floor(hours / 24);
	if (days < 7) return `${days} ${t('kun')}`;
	return d.toLocaleDateString();
}

export default function OverviewPage() {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const { activeKid, debtState } = useApp();
	const parentInfo = useParentStore((s) => s.parentInfo);
	const isDebt = debtState === 'debt';
	const isDiscount = debtState === 'discount';

	// Resolve the active child's API-shaped row (carries branch_id + id).
	const activeChild = useMemo(
		() =>
			parentInfo?.children?.find((c) => c.id === activeKid.id) ??
			parentInfo?.children?.[0] ??
			null,
		[parentInfo, activeKid.id],
	);

	const hasChild = Boolean(activeChild?.id && activeChild?.branch_id);

	// ── A. Next Lesson — next 7 days. Pick the first event whose end_time
	//    is in the future (covers both upcoming + in-progress).
	const today = useMemo(() => startOfDay(new Date()), []);
	const lessonRange = useMemo(
		() => ({
			from: today.toISOString(),
			to: addDays(today, 7).toISOString(),
		}),
		[today],
	);
	const { data: scheduleData } = useGroupControllerGetGroupsSchedule<{
		data: ScheduleGroup;
	}>(
		{
			branch_id: activeChild?.branch_id ?? '',
			by: ScheduleByEnum.GROUP,
			student_id: activeChild?.id,
			from_date: lessonRange.from,
			to_date: lessonRange.to,
		},
		{
			query: {
				enabled: hasChild,
				staleTime: 30_000,
				refetchOnWindowFocus: true,
			},
		},
	);

	const nextLesson = useMemo<{
		date: string;
		group: string;
		start: Date;
		end: Date;
		room?: string | null;
	} | null>(() => {
		const map = scheduleData?.data ?? {};
		const now = new Date();
		const candidates: Array<{
			date: string;
			ev: ScheduleEventLite;
			startAt: Date;
			endAt: Date;
		}> = [];
		for (const [dateKey, events] of Object.entries(map)) {
			if (!Array.isArray(events)) continue;
			for (const ev of events as ScheduleEventLite[]) {
				const startAt = new Date(`${dateKey}T${ev.start_time}`);
				const endAt = new Date(`${dateKey}T${ev.end_time}`);
				if (endAt >= now) candidates.push({ date: dateKey, ev, startAt, endAt });
			}
		}
		candidates.sort((a, b) => a.startAt.getTime() - b.startAt.getTime());
		const first = candidates[0];
		if (!first) return null;
		return {
			date: first.date,
			group: first.ev.group,
			start: first.startAt,
			end: first.endAt,
			room: first.ev.room?.name ?? null,
		};
	}, [scheduleData]);

	// ── First active group (for activeness + coins queries).
	const { data: groupsData } = useStudentAndGroupControllerGetStudentGroups<
		StudentGroupWithRelationsResponseDto[]
	>(
		{
			student_id: activeChild?.id ?? '',
			branch_id: activeChild?.branch_id ?? '',
			is_populated: true,
		},
		{
			query: {
				enabled: hasChild,
				staleTime: 60_000 * 5,
			},
		},
	);
	const groups = useMemo<StudentGroupWithRelationsResponseDto[]>(
		() => (Array.isArray(groupsData) ? groupsData : []),
		[groupsData],
	);
	const primaryGroupId = groups[0]?.id ?? null;

	// ── B. & D. Activeness — last 30 days. Drives Attendance card +
	//    the weekly scores sparkline / KPIs.
	const activenessRange = useMemo(
		() => ({
			from: addDays(today, -30).toISOString(),
			to: addDays(today, 1).toISOString(),
		}),
		[today],
	);
	const { data: activenessData } =
		useStudentAndGroupControllerGetStudentActivenessStat<
			APIResponse<StudentActivenessType>
		>(
			{
				take: '1000',
				page: '0',
				branch_id: activeChild?.branch_id ?? '',
				student_id: activeChild?.id ?? '',
				group_id: primaryGroupId ?? '',
				from_date: activenessRange.from,
				to_date: activenessRange.to,
			},
			{
				query: {
					enabled: hasChild && Boolean(primaryGroupId),
					staleTime: 60_000 * 2,
				},
			},
		);

	const activenessRows = useMemo<StudentActivenessType[]>(
		() => (Array.isArray(activenessData?.data) ? activenessData!.data : []),
		[activenessData],
	);

	const attendance = useMemo(() => {
		if (activenessRows.length === 0) return null;
		let present = 0;
		let late = 0;
		let absent = 0;
		for (const r of activenessRows) {
			if (r.attendance_type === 'PRESENT') present++;
			else if (r.attendance_type === 'LATE') late++;
			else if (r.attendance_type === 'ABSENT') absent++;
		}
		const total = present + late + absent;
		if (total === 0) return null;
		const rate = Math.round((present / total) * 100);
		// Build last-7-day mark array. Index 0 = 7 days ago, 6 = today.
		const week: Array<'PRESENT' | 'LATE' | 'ABSENT' | 'NONE'> = Array.from(
			{ length: 7 },
			() => 'NONE',
		);
		for (const r of activenessRows) {
			const created = new Date(r.created_at);
			const dayDiff = Math.floor(
				(today.getTime() - startOfDay(created).getTime()) / 86_400_000,
			);
			if (dayDiff >= 0 && dayDiff < 7) {
				const idx = 6 - dayDiff;
				if (
					r.attendance_type === 'PRESENT' ||
					r.attendance_type === 'LATE' ||
					r.attendance_type === 'ABSENT'
				) {
					week[idx] = r.attendance_type;
				}
			}
		}
		return { rate, present, late, absent, week };
	}, [activenessRows, today]);

	const scores = useMemo(() => {
		if (activenessRows.length === 0) return null;
		// Average across all 30-day rows.
		const valid = activenessRows.filter((r) => r.attendance_type !== 'ABSENT');
		if (valid.length === 0) return null;
		const sum = valid.reduce(
			(acc, r) => ({
				hw: acc.hw + (r.score_for_homework ?? 0),
				pr: acc.pr + (r.score_for_practice ?? 0),
				ac: acc.ac + (r.score_for_activeness ?? 0),
			}),
			{ hw: 0, pr: 0, ac: 0 },
		);
		const avg = {
			hw: Math.round(sum.hw / valid.length),
			pr: Math.round(sum.pr / valid.length),
			ac: Math.round(sum.ac / valid.length),
		};
		// Weekly sparkline: bucket by week-of-year over the 30-day window.
		const buckets: Array<{ sum: number; n: number }> = Array.from(
			{ length: 5 },
			() => ({ sum: 0, n: 0 }),
		);
		for (const r of valid) {
			const dayDiff = Math.floor(
				(today.getTime() - startOfDay(new Date(r.created_at)).getTime()) /
					86_400_000,
			);
			const weekIdx = Math.min(4, Math.max(0, Math.floor((30 - dayDiff) / 6)));
			const composite = Math.round(
				((r.score_for_homework ?? 0) +
					(r.score_for_practice ?? 0) +
					(r.score_for_activeness ?? 0)) /
					3,
			);
			buckets[weekIdx].sum += composite;
			buckets[weekIdx].n += 1;
		}
		const spark = buckets.map((b) => (b.n > 0 ? Math.round(b.sum / b.n) : 0));
		return { avg, spark };
	}, [activenessRows, today]);

	// ── Recent finance activity — drives the Balance card's bottom strip
	//    (last payment date + this-month inflow). 30-day window is enough
	//    for both readings without paginating.
	const financeRange = useMemo(
		() => ({
			from: addDays(today, -30).toISOString(),
			to: addDays(today, 1).toISOString(),
		}),
		[today],
	);
	const { data: txResponse } = useTransactionControllerGetTransaction<
		APIResponse<Transactions>
	>(
		{
			branch_id: activeChild?.branch_id ?? '',
			student_id: activeChild?.id ?? '',
			from_date: financeRange.from,
			to_date: financeRange.to,
			page: '0',
			take: '200',
			pageable: true,
		},
		{
			query: {
				enabled: hasChild,
				staleTime: 60_000 * 2,
			},
		},
	);
	const balanceMeta = useMemo(() => {
		const rows = Array.isArray(txResponse?.data) ? txResponse!.data : [];
		if (rows.length === 0)
			return {
				lastPayment: null as null | { date: Date; amount: number },
				monthInflow: 0,
			};
		// Latest positive (incoming) transaction = "last payment".
		const positives = rows
			.filter((r) => r.amount > 0)
			.sort((a, b) => b.created_at.localeCompare(a.created_at));
		const lastPayment = positives[0]
			? { date: new Date(positives[0].created_at), amount: positives[0].amount }
			: null;
		const monthStart = new Date(today);
		monthStart.setDate(1);
		const monthInflow = rows
			.filter(
				(r) =>
					r.amount > 0 && new Date(r.created_at).getTime() >= monthStart.getTime(),
			)
			.reduce((a, b) => a + b.amount, 0);
		return { lastPayment, monthInflow };
	}, [txResponse, today]);

	// Abbreviate big UZS numbers for the cramped 2-col footer strip
	// (1 230 000 → "1.2M", 450 000 → "450k", 800 → "800"). Keep formatUZS
	// for the hero amount where there's room for the full digit grid.
	const abbreviateUZS = (n: number): string => {
		const abs = Math.abs(n);
		if (abs >= 1_000_000)
			return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
		if (abs >= 1_000) return `${Math.round(n / 1_000)}k`;
		return String(Math.round(n));
	};

	// Short 8-char serial for the receipt stub (mirrors the dossier card
	// pattern on /profile). Stable per-parent — no PII, just visual texture.
	const balanceSerial = (parentInfo?.id ?? '')
		.slice(-8)
		.toUpperCase()
		.padStart(8, '0');

	// ── F. Coins
	const { data: coinsData } = useStudentStatControllerGetCoins(
		activeChild?.id ?? '',
		{ group_id: primaryGroupId ?? undefined },
		{
			query: {
				enabled: hasChild,
				staleTime: 60_000 * 2,
			},
		},
	);
	const coinsTotal = useMemo(() => {
		const arr = (
			coinsData as unknown as
				| { chart_info?: Array<{ coins?: number }> }
				| undefined
		)?.chart_info;
		if (!Array.isArray(arr)) return 0;
		return arr.reduce((a, b) => a + (b.coins ?? 0), 0);
	}, [coinsData]);
	const courseLabel = groups[0]?.name ?? '';

	// ── G. Recent Homework — top 3 unsubmitted in next 14 days.
	const hwRange = useMemo(
		() => ({
			from: today.toISOString(),
			to: addDays(today, 14).toISOString(),
		}),
		[today],
	);
	const { data: hwResponse } =
		useStudentHomeworkControllerGetStudentHomeworksByRange(
			{
				student_id: activeChild?.id ?? '',
				group_id: primaryGroupId ?? '',
				from_date: hwRange.from,
				to_date: hwRange.to,
			},
			{
				query: {
					enabled: hasChild && Boolean(primaryGroupId),
					staleTime: 60_000,
				},
			},
		);
	const pendingHw = useMemo<StudentHomeworkRangeItemDto[]>(() => {
		const list = Array.isArray(hwResponse?.data) ? hwResponse!.data : [];
		return list
			.filter((h) => !h.has_submitted)
			.sort(
				(a, b) =>
					new Date(a.finishes_at ?? 0).getTime() -
					new Date(b.finishes_at ?? 0).getTime(),
			)
			.slice(0, 3);
	}, [hwResponse]);

	// ── H. Announcements — top 3 unread notifications.
	const { data: notifResponse } =
		useNotificationControllerList<NotificationListResponse>(
			{
				role: NotificationControllerListRole.PARENT,
				take: '3',
				page: '1',
				seen: 'false',
			},
			{
				query: {
					staleTime: 30_000,
					refetchOnWindowFocus: true,
				},
			},
		);
	const unreadNotifs = notifResponse?.data ?? [];

	const { mutate: markSeen } = useNotificationControllerMarkSeen();
	const handleNotifClick = (n: NotificationRow) => {
		if (!n.seen) {
			markSeen(
				{ id: n.id },
				{
					onSettled: () => {
						queryClient.invalidateQueries({
							predicate: (q) => {
								const k = q.queryKey?.[0];
								return typeof k === 'string' && k.includes('notification');
							},
						});
					},
				},
			);
		}
		navigate('/notifications');
	};

	// ── Section visibility flags. Hide-when-empty per the plan.
	const showNextLesson = Boolean(nextLesson);
	const showAttendance = Boolean(attendance);
	const showScores = Boolean(scores);
	const showCoinsCourse = coinsTotal > 0 || Boolean(courseLabel);
	const showHomework = pendingHw.length > 0;
	const showNotifs = unreadNotifs.length > 0;

	const rowOneCards = [
		showNextLesson,
		showAttendance,
		true /* balance */,
	].filter(Boolean).length;
	const rowTwoCards = [
		showScores,
		showCoinsCourse,
		showHomework || showNotifs,
	].filter(Boolean).length;

	// Telegram MainButton — sticky native CTA at the bottom of the
	// Telegram client, shown only when the active child is in debt.
	// Tapping triggers a heavy haptic + routes to /finance where the
	// full transaction history + payment options live.
	useTelegramMainButton(
		isDebt
			? {
					text: t("Hozir to'lash"),
					onClick: () => {
						haptic.impact('medium');
						navigate('/finance');
					},
					color: '#F26D78',
					textColor: '#FFFFFF',
				}
			: null,
	);

	return (
		<div className="space-y-3 px-3 pb-4 pt-3 md:space-y-3.5 md:p-9">
			{rowOneCards > 0 && (
				<div
					className={`grid grid-cols-1 gap-3.5 ${
						rowOneCards === 3
							? 'md:grid-cols-3 md:[grid-template-columns:1.6fr_1fr_1fr]'
							: rowOneCards === 2
								? 'md:grid-cols-2'
								: ''
					}`}
				>
					{showNextLesson && nextLesson && (
						<Glass
							padding={24}
							className="relative overflow-hidden"
							style={{
								background:
									'linear-gradient(135deg, rgba(133,92,217,0.14), var(--gradient-fade))',
								border: '1px solid rgba(133,92,217,0.28)',
							}}
						>
							<div
								className="pointer-events-none absolute -right-16 -top-20 h-[300px] w-[300px] rounded-full"
								style={{
									background:
										'radial-gradient(circle, rgba(133,92,217,0.30), transparent 60%)',
									filter: 'blur(30px)',
								}}
							/>
							<div className="relative">
								<div className="mb-3 flex items-center gap-2">
									<span
										className="inline-block h-1.5 w-1.5 rounded-full animate-pulse"
										style={{
											background: 'var(--neon)',
											boxShadow: '0 0 10px var(--neon-glow)',
										}}
									/>
									<Eyebrow color="var(--neon)">
										{formatRelativeLesson(t, nextLesson.start, nextLesson.end)}
									</Eyebrow>
								</div>
								<div className="flex items-baseline gap-3.5">
									<span className="mono text-[52px] font-extralight leading-none tracking-tight text-ink md:text-[72px]">
										{format(nextLesson.start, 'HH:mm')}
									</span>
									<span className="mono text-[20px] text-muted">
										→ {format(nextLesson.end, 'HH:mm')}
									</span>
								</div>
								<div className="mt-4">
									<div className="text-[16px] font-medium tracking-tight text-ink md:text-[18px]">
										{nextLesson.group}
									</div>
									<div className="mono mt-1 text-[12px] text-ink-2">
										{format(nextLesson.start, 'EEE dd MMM')}
										{nextLesson.room ? ` · ${nextLesson.room}` : ''}
									</div>
								</div>
								<div className="mt-5">
									<button
										type="button"
										onClick={() => navigate('/schedule')}
										className="inline-flex h-[38px] items-center gap-1.5 rounded-xl border border-hairline px-4 text-[12.5px] font-medium text-ink hover:bg-[color:var(--surface-hover)]"
									>
										<Icon name="calendar" size={14} /> {t('Jadval')}
									</button>
								</div>
							</div>
						</Glass>
					)}

					{showAttendance && attendance && (
						<Glass padding={20}>
							<div className="flex items-start justify-between">
								<Eyebrow>{t('Davomat · 30 kun')}</Eyebrow>
								<Tag kind="neon" icon="trend">
									{attendance.rate}%
								</Tag>
							</div>
							<div className="mt-3 flex items-baseline gap-1.5">
								<span className="text-[44px] font-light leading-none tracking-tight text-ink md:text-[54px]">
									{attendance.rate}
								</span>
								<span className="mono text-[14px] text-muted">%</span>
							</div>
							<div className="mono mt-1.5 text-[11.5px] text-ink-2">
								{t('{{n}} ta keldi', { n: attendance.present })} ·{' '}
								{t('{{n}} ta kech', { n: attendance.late })} ·{' '}
								{t("{{n}} ta yo'q", { n: attendance.absent })}
							</div>
							<div className="mt-4 flex gap-1">
								{attendance.week.map((s, i) => (
									<div
										key={`day-${i}`}
										className="h-5 flex-1 rounded"
										style={{
											background:
												s === 'PRESENT'
													? 'var(--neon)'
													: s === 'LATE'
														? 'var(--warn)'
														: s === 'ABSENT'
															? 'var(--danger)'
															: 'var(--surface-2)',
											opacity: s === 'NONE' ? 0.5 : 1,
											boxShadow: s === 'PRESENT' ? '0 0 8px var(--neon-glow)' : 'none',
										}}
									/>
								))}
							</div>
							<div className="mono mt-1.5 flex justify-between text-[9.5px] tracking-[0.05em] text-muted">
								{DAY_LABELS.map((d) => (
									<span key={d}>{d}</span>
								))}
							</div>
						</Glass>
					)}

					{/* Balance card — "receipt stub" treatment: top header strip,
					     hero amount, status pill, perforated tear-line, then a
					     final 2-col stats footer (last payment + monthly inflow).
					     Real data — no placeholders. */}
					<Glass
						padding={0}
						className="relative overflow-hidden"
						style={{
							background: isDebt
								? 'linear-gradient(135deg, rgba(242,109,120,0.14), var(--gradient-fade))'
								: isDiscount
									? 'linear-gradient(135deg, rgba(93,208,181,0.10), var(--gradient-fade))'
									: 'linear-gradient(170deg, var(--surface-2) 0%, var(--surface) 65%, var(--surface-3) 100%)',
							border: isDebt ? '1px solid rgba(242,109,120,0.30)' : undefined,
						}}
					>
						<style>{`
							@keyframes balance-tear-shimmer {
								0% { transform: translateX(-100%); opacity: 0; }
								25% { opacity: 1; }
								100% { transform: translateX(120%); opacity: 0; }
							}
							.balance-tear {
								position: relative;
								height: 1px;
								margin: 0 -1px;
								background-image: linear-gradient(
									to right,
									transparent 0,
									var(--hairline-strong) 4px,
									var(--hairline-strong) 9px,
									transparent 9px,
									transparent 14px
								);
								background-size: 14px 1px;
								background-repeat: repeat-x;
							}
							.balance-tear::before,
							.balance-tear::after {
								content: '';
								position: absolute;
								top: -7px;
								width: 14px;
								height: 14px;
								border-radius: 50%;
								background: var(--surface);
								border: 1px solid var(--hairline);
							}
							.balance-tear::before { left: -8px; }
							.balance-tear::after { right: -8px; }
							.balance-tear-beam {
								position: absolute;
								top: -2px;
								left: 0;
								height: 5px;
								width: 50%;
								background: linear-gradient(
									90deg,
									transparent,
									var(--neon-glow),
									transparent
								);
								filter: blur(2px);
								animation: balance-tear-shimmer 1800ms ease-out 480ms 1 both;
								pointer-events: none;
							}
						`}</style>

						{/* TOP STUB — eyebrow + serial */}
						<div className="px-5 pb-1 pt-5">
							<div className="flex items-start justify-between">
								<Eyebrow color={isDebt ? 'var(--danger)' : undefined}>
									{isDebt ? t('Qarz') : t('Balans')}
								</Eyebrow>
								<span
									className="mono text-[9px] tracking-[0.18em] text-muted"
									style={{ fontVariantNumeric: 'tabular-nums' }}
								>
									N°&nbsp;{balanceSerial}
								</span>
							</div>

							<div className="mt-3 flex items-baseline gap-1.5">
								<span
									className="text-[36px] font-light leading-none tracking-tight md:text-[42px]"
									style={{
										color: isDebt ? 'var(--danger)' : 'var(--ink)',
										letterSpacing: '-1.6px',
										fontVariantNumeric: 'tabular-nums',
									}}
								>
									{isDebt
										? formatUZS(activeKid.debt)
										: formatUZS(Math.abs(activeKid.balance))}
								</span>
								<span className="mono text-[13px] text-muted">UZS</span>
							</div>

							{/* Status pill — green for paid, teal for discount, red implicit via debt color above */}
							<div className="mt-3">
								{isDebt ? (
									<span
										className="mono inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[10px] tracking-[0.14em] uppercase"
										style={{
											background: 'rgba(242,109,120,0.14)',
											color: 'var(--danger)',
											border: '1px solid rgba(242,109,120,0.30)',
										}}
									>
										<span
											aria-hidden="true"
											style={{
												display: 'inline-block',
												width: 6,
												height: 6,
												borderRadius: '50%',
												background: 'var(--danger)',
												boxShadow: '0 0 6px var(--danger)',
											}}
										/>
										{t('Qarzdorlik')}
									</span>
								) : isDiscount ? (
									<span
										className="mono inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[10px] tracking-[0.14em] uppercase"
										style={{
											background: 'rgba(93,208,181,0.10)',
											color: 'var(--success, #5DD0B5)',
											border: '1px solid rgba(93,208,181,0.32)',
										}}
									>
										<span
											aria-hidden="true"
											style={{
												display: 'inline-block',
												width: 6,
												height: 6,
												borderRadius: '50%',
												background: 'var(--success, #5DD0B5)',
											}}
										/>
										{t('Chegirma')}
									</span>
								) : (
									<span
										className="mono inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[10px] tracking-[0.14em] uppercase"
										style={{
											background: 'var(--neon-soft)',
											color: 'var(--neon)',
											border: '1px solid var(--neon-border)',
											boxShadow: '0 0 12px var(--neon-glow)',
										}}
									>
										<span
											aria-hidden="true"
											style={{
												display: 'inline-block',
												width: 6,
												height: 6,
												borderRadius: '50%',
												background: 'var(--neon)',
												boxShadow: '0 0 6px var(--neon-glow)',
											}}
										/>
										{t("TO'LANGAN")}
									</span>
								)}
							</div>
						</div>

						{/* RECEIPT TEAR — perforated divider with one-shot shimmer */}
						<div className="relative mt-5">
							<div className="balance-tear" aria-hidden="true" />
							<div className="balance-tear-beam" aria-hidden="true" />
						</div>

						{/* BOTTOM STUB — last payment + this-month inflow */}
						<div className="grid grid-cols-2 gap-3 px-5 pb-4 pt-3">
							<div>
								<div
									className="mono text-[9px] tracking-[0.14em] text-muted uppercase"
									style={{ letterSpacing: '0.14em' }}
								>
									{t("Oxirgi to'lov")}
								</div>
								{balanceMeta.lastPayment ? (
									<>
										<div
											className="mono mt-1 text-[16px] font-medium leading-tight text-ink"
											style={{ fontVariantNumeric: 'tabular-nums' }}
										>
											+{abbreviateUZS(balanceMeta.lastPayment.amount)}
										</div>
										<div
											className="mono mt-0.5 text-[10px] tracking-[0.04em] text-muted"
											style={{ fontVariantNumeric: 'tabular-nums' }}
										>
											{format(balanceMeta.lastPayment.date, 'dd MMM')}
										</div>
									</>
								) : (
									<div
										className="mono mt-1 text-[12px] text-muted"
										style={{ letterSpacing: '0.04em' }}
									>
										—
									</div>
								)}
							</div>
							<div className="border-l border-hairline pl-3">
								<div
									className="mono text-[9px] tracking-[0.14em] text-muted uppercase"
									style={{ letterSpacing: '0.14em' }}
								>
									{t('Bu oy kirim')}
								</div>
								<div
									className="mono mt-1 text-[16px] font-medium leading-tight"
									style={{
										color: balanceMeta.monthInflow > 0 ? 'var(--neon)' : 'var(--ink-2)',
										fontVariantNumeric: 'tabular-nums',
										textShadow:
											balanceMeta.monthInflow > 0 ? '0 0 8px var(--neon-glow)' : 'none',
									}}
								>
									{balanceMeta.monthInflow > 0
										? `+${abbreviateUZS(balanceMeta.monthInflow)}`
										: '—'}
								</div>
								<div
									className="mono mt-0.5 text-[10px] tracking-[0.04em] text-muted"
									style={{ fontVariantNumeric: 'tabular-nums' }}
								>
									{format(today, 'MMMM').toUpperCase()}
								</div>
							</div>
						</div>

						{/* DEBT-ONLY: pay CTA bolted onto the bottom stub */}
						{isDebt && (
							<div className="px-5 pb-5">
								<button
									type="button"
									onClick={() => navigate('/finance')}
									className="inline-flex h-[38px] w-full items-center justify-center gap-1.5 rounded-[10px] text-[12.5px] font-semibold tracking-tight"
									style={{
										background: 'var(--danger)',
										color: '#fff',
										boxShadow: '0 8px 20px rgba(242,109,120,0.30)',
									}}
								>
									{t("Payme orqali to'lash")}{' '}
									<Icon name="arrow-r" size={13} strokeWidth={2.2} />
								</button>
							</div>
						)}
					</Glass>
				</div>
			)}

			{rowTwoCards > 0 && (
				<div
					className={`grid grid-cols-1 gap-3.5 ${
						rowTwoCards === 3
							? 'lg:[grid-template-columns:1.4fr_1fr_1.3fr]'
							: rowTwoCards === 2
								? 'lg:grid-cols-2'
								: ''
					}`}
				>
					{showScores && scores && (
						<Glass padding={22}>
							<div className="mb-4 flex items-start justify-between">
								<div>
									<Eyebrow>{t('Bu hafta · holat')}</Eyebrow>
									<div className="mt-1.5 text-[16px] font-medium tracking-tight text-ink md:text-[18px]">
										{activeKid.firstName}
									</div>
								</div>
								<Tag kind="neon" icon="trend">
									{t("yo'lda")}
								</Tag>
							</div>

							<div className="mb-5 grid grid-cols-3 gap-4">
								{[
									{ l: t('Vazifalar'), v: scores.avg.hw },
									{ l: t('Amaliyot'), v: scores.avg.pr },
									{ l: t('Faollik'), v: scores.avg.ac },
								].map((s) => (
									<div key={s.l}>
										<div className="mono text-[10px] uppercase tracking-[0.05em] text-muted">
											{s.l}
										</div>
										<div className="mt-1.5 flex items-baseline gap-1.5">
											<span className="text-[26px] font-light leading-none tracking-tight text-ink md:text-[30px]">
												{s.v}
											</span>
										</div>
										<div
											className="mt-2 h-[3px] overflow-hidden rounded-sm"
											style={{ background: 'var(--surface-2)' }}
										>
											<div
												className="h-full"
												style={{
													width: `${Math.min(100, s.v)}%`,
													background: 'var(--neon)',
													boxShadow: '0 0 6px var(--neon-glow)',
												}}
											/>
										</div>
									</div>
								))}
							</div>

							<svg
								viewBox="0 0 480 80"
								width="100%"
								height="80"
								preserveAspectRatio="none"
								aria-hidden="true"
							>
								<defs>
									<linearGradient id="ovr-grad" x1="0" y1="0" x2="0" y2="1">
										<stop offset="0%" stopColor="#855CD9" stopOpacity="0.35" />
										<stop offset="100%" stopColor="#855CD9" stopOpacity="0" />
									</linearGradient>
								</defs>
								{(() => {
									const v = scores.spark;
									const x = (i: number) =>
										v.length > 1 ? i * (480 / (v.length - 1)) : 240;
									const y = (val: number) => 80 - (val / 100) * 70;
									const d = v
										.map((vv, i) => `${i === 0 ? 'M' : 'L'} ${x(i)} ${y(vv)}`)
										.join(' ');
									const f = `${d} L 480 80 L 0 80 Z`;
									return (
										<g>
											<path d={f} fill="url(#ovr-grad)" />
											<path d={d} fill="none" stroke="#855CD9" strokeWidth="2" />
											{v.map((vv, i) => (
												<circle
													key={`spark-${i}`}
													cx={x(i)}
													cy={y(vv)}
													r={i === v.length - 1 ? 4 : 2.5}
													fill="#855CD9"
												/>
											))}
										</g>
									);
								})()}
							</svg>
						</Glass>
					)}

					{showCoinsCourse && (
						<Glass padding={22}>
							{courseLabel && (
								<>
									<Eyebrow>{t('Kurs')}</Eyebrow>
									<div className="mt-1 text-[18px] font-medium tracking-tight text-ink">
										{courseLabel}
									</div>
								</>
							)}
							{coinsTotal > 0 && (
								<div
									className={`rounded-xl border p-3.5 ${courseLabel ? 'mt-5' : ''}`}
									style={{
										background: 'var(--surface)',
										borderColor: 'var(--hairline)',
									}}
								>
									<div className="mono text-[10px] tracking-[0.05em] text-muted uppercase">
										{t('Yutilgan tangalar')}
									</div>
									<div className="mt-1 text-[32px] font-light tracking-tight text-ink">
										{coinsTotal}
									</div>
									<div className="mono mt-1 text-[11px] text-muted">
										{t('Vazifa, davomat va faollik uchun')}
									</div>
								</div>
							)}
						</Glass>
					)}

					{(showHomework || showNotifs) && (
						<Glass padding={22}>
							{showHomework && (
								<>
									<div className="mb-3 flex items-center justify-between">
										<Eyebrow>{t("So'nggi vazifalar")}</Eyebrow>
										<button
											type="button"
											onClick={() => navigate('/homework')}
											className="mono text-[10px] text-neon hover:underline"
										>
											{t('Barchasi')} →
										</button>
									</div>
									<div className="space-y-2">
										{pendingHw.map((h) => (
											<button
												key={h.id}
												type="button"
												onClick={() => navigate('/homework')}
												className="block w-full rounded-[10px] border p-3 text-left transition-colors hover:bg-[color:var(--surface-hover)]"
												style={{
													background: 'var(--surface-3)',
													borderColor: 'var(--hairline)',
												}}
											>
												<div className="flex items-start justify-between gap-2">
													<div className="min-w-0 flex-1">
														<div className="mono text-[9.5px] uppercase tracking-[0.05em] text-muted">
															{h.submission_type ?? ''}
														</div>
														<div className="mt-1 line-clamp-2 text-[12.5px] font-medium text-ink">
															{h.theme?.name ?? t('Mavzu nomalum')}
														</div>
													</div>
													{h.finishes_at && (
														<Tag kind="warn">{format(new Date(h.finishes_at), 'dd MMM')}</Tag>
													)}
												</div>
											</button>
										))}
									</div>
								</>
							)}

							{showNotifs && (
								<>
									<div
										className={`mb-2 flex items-center justify-between ${
											showHomework ? 'mt-5' : ''
										}`}
									>
										<Eyebrow>{t("E'lonlar")}</Eyebrow>
										<button
											type="button"
											onClick={() => navigate('/notifications')}
											className="mono text-[10px] text-neon hover:underline"
										>
											{t('Barchasi')} →
										</button>
									</div>
									<div className="space-y-2">
										{unreadNotifs.map((n) => (
											<button
												key={n.id}
												type="button"
												onClick={() => handleNotifClick(n)}
												className="flex w-full gap-2.5 rounded-[10px] border p-2.5 text-left transition-colors hover:bg-[color:var(--surface-hover)]"
												style={{
													background: 'var(--neon-soft)',
													borderColor: 'var(--neon-border)',
												}}
											>
												<div className="min-w-0 flex-1">
													<div className="line-clamp-1 text-[12px] font-medium text-ink">
														{n.title}
													</div>
													<div className="mono mt-0.5 text-[10px] text-muted">
														{formatRelativeWhen(t, n.created_at)} {t('oldin')}
													</div>
												</div>
												<span
													className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
													style={{
														background: 'var(--neon)',
														boxShadow: '0 0 6px var(--neon-glow)',
													}}
												/>
											</button>
										))}
									</div>
								</>
							)}
						</Glass>
					)}
				</div>
			)}
		</div>
	);
}
