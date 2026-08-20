import {
	type StudentAttendanceDateWithThemeResponseDto,
	type StudentGroupWithRelationsResponseDto,
	type StudentHomeworkRangeItemDto,
	useStudentAndGroupControllerGetStudentGroups,
	useStudentAndGroupControllerGetStudentGroupThemes,
	useStudentHomeworkControllerGetStudentHomeworksByRange,
} from '@esm-front/shared';
import { endOfDay, endOfMonth, format, startOfMonth } from 'date-fns';
import type { TFunction } from 'i18next';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { DateRange } from 'react-day-picker';
import { useTranslation } from 'react-i18next';
import { Icon } from '../components/ui/icon';
import { Avatar, Eyebrow, Glass } from '../components/ui/primitives';
import { useApp } from '../store/app-store';
import { useParentStore } from '../store/use-parent-store';
import { DateRangePicker } from './-components/date-range-picker';
import { HomeworkDetailsModal } from './-components/homework-details-modal';

const DOW_KEYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

// Status accent palette — mirrors the lesson-details modal status dots so
// the visual language stays cohesive across the dashboard.
const STATUS_ACCENT = {
	graded: 'hsl(141 70% 55%)',
	submitted: 'hsl(174 65% 55%)',
	pending: 'hsl(220 10% 55%)',
	overdue: 'hsl(355 75% 60%)',
} as const;

type HomeworkStatus = keyof typeof STATUS_ACCENT;

function deriveStatus(h: StudentHomeworkRangeItemDto): HomeworkStatus {
	if (h.is_graded) return 'graded';
	if (h.has_submitted) return 'submitted';
	const deadline = h.finishes_at ? new Date(h.finishes_at).getTime() : null;
	if (deadline != null && deadline < Date.now()) return 'overdue';
	return 'pending';
}

function statusLabel(t: TFunction, s: HomeworkStatus): string {
	if (s === 'graded') return t('Baholangan');
	if (s === 'submitted') return t('Topshirilgan');
	if (s === 'overdue') return t("Muddat o'tdi");
	return t('Topshirilmagan');
}

function submissionTypeLabel(t: TFunction, type: string): string {
	switch (type) {
		case 'TEXT':
			return t('Yozma matn');
		case 'TEST':
			return t('Test');
		case 'FILE':
			return t('Fayl');
		case 'VOCABULARY':
			return t("Lug'at");
		default:
			return type || '—';
	}
}

export default function HomeworkPage() {
	const { t } = useTranslation();
	const { activeKid, kids } = useApp();
	const activeKidId = useParentStore((s) => s.activeKidId);
	const setActiveKidId = useParentStore((s) => s.setActiveKidId);
	const parentInfo = useParentStore((s) => s.parentInfo);

	// Resolve the real ParentChild row — same pattern as schedule + progress.
	const activeChild = useMemo(
		() => parentInfo?.children?.find((c) => c.id === activeKid.id) ?? null,
		[parentInfo, activeKid.id],
	);

	const [range, setRange] = useState<DateRange | undefined>(() => {
		const now = new Date();
		return { from: startOfMonth(now), to: endOfDay(now) };
	});

	const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
	useEffect(() => {
		setSelectedGroupId(null);
	}, [activeKid.id]);

	const [selectedHomework, setSelectedHomework] =
		useState<StudentHomeworkRangeItemDto | null>(null);

	// Which lesson cards are expanded. Default: just the most-recent
	// lesson — keeps the page scannable when there are 12+ lessons.
	const [expandedLessons, setExpandedLessons] = useState<Set<string>>(
		() => new Set(),
	);
	const initializedRef = useRef(false);

	// Groups for the active child — feeds the group chip rail.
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

	useEffect(() => {
		if (selectedGroupId == null && groups.length > 0) {
			setSelectedGroupId(groups[0].id);
		}
	}, [groups, selectedGroupId]);

	const fromIso = range?.from?.toISOString();
	const toIso = (range?.to ?? range?.from)?.toISOString();

	// IDOR: see docs/PARENT_DASHBOARD.md "What's deferred to Phase 2" — the
	// gateway route still trusts any student_id paired with a valid JWT.
	const { data: homeworkResponse, isLoading: homeworkLoading } =
		useStudentHomeworkControllerGetStudentHomeworksByRange(
			{
				student_id: activeChild?.id ?? '',
				group_id: selectedGroupId ?? '',
				from_date: fromIso,
				to_date: toIso,
			},
			{
				query: {
					enabled: Boolean(activeChild?.id && selectedGroupId && fromIso && toIso),
					staleTime: 1000 * 60 * 2,
				},
			},
		);

	const homeworkList = useMemo<StudentHomeworkRangeItemDto[]>(
		() => (Array.isArray(homeworkResponse?.data) ? homeworkResponse!.data : []),
		[homeworkResponse],
	);

	// Lesson dates live in the general microservice's StudentAttendanceDates
	// table — backend-side joining caused a Kafka deadlock (course → general
	// → course), so we fetch + join client-side. Same pattern the progress
	// page uses.
	const { data: themesData } = useStudentAndGroupControllerGetStudentGroupThemes<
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

	// Map attendance-date-id → { date, formatted_date } for O(1) lookup
	// when rendering homework rows.
	const lessonDateMap = useMemo(() => {
		const map = new Map<string, { date: string; formattedDate: string }>();
		const themes = Array.isArray(themesData) ? themesData : [];
		for (const th of themes) {
			if (th?.id && th.date) {
				map.set(th.id, {
					date: th.date,
					formattedDate: th.formatted_date ?? '',
				});
			}
		}
		return map;
	}, [themesData]);

	// Group homework rows by `student_attendance_date_id` so each lesson
	// renders as one section with its homework cards underneath. Sort
	// groups by the lesson date (desc) — falls back to row.created_at
	// when the lesson date isn't resolved yet.
	type HomeworkGroup = {
		attendanceDateId: string | null;
		lessonDate: string | null;
		lessonFormattedDate: string;
		themeName: string;
		sortKey: string;
		items: StudentHomeworkRangeItemDto[];
	};

	const homeworkGroups = useMemo<HomeworkGroup[]>(() => {
		const buckets = new Map<string, HomeworkGroup>();
		for (const hw of homeworkList) {
			const key = hw.student_attendance_date_id ?? '__unscheduled__';
			const lessonInfo = hw.student_attendance_date_id
				? lessonDateMap.get(hw.student_attendance_date_id)
				: null;
			let bucket = buckets.get(key);
			if (!bucket) {
				bucket = {
					attendanceDateId: hw.student_attendance_date_id ?? null,
					lessonDate: lessonInfo?.date ?? null,
					lessonFormattedDate: lessonInfo?.formattedDate ?? '',
					themeName: hw.theme?.name?.trim() || t('Mavzu nomalum'),
					sortKey: lessonInfo?.date ?? hw.created_at ?? '',
					items: [],
				};
				buckets.set(key, bucket);
			}
			bucket.items.push(hw);
		}
		return Array.from(buckets.values()).sort((a, b) =>
			b.sortKey.localeCompare(a.sortKey),
		);
	}, [homeworkList, lessonDateMap, t]);

	// Auto-expand just the most-recent lesson on first load of each
	// (kid, group) combo. Resetting the ref + state when those change
	// makes the freshly-fetched list open at the top.
	useEffect(() => {
		initializedRef.current = false;
		setExpandedLessons(new Set());
	}, [activeKid.id, selectedGroupId]);

	useEffect(() => {
		if (initializedRef.current || homeworkGroups.length === 0) return;
		const firstKey = homeworkGroups[0].attendanceDateId ?? '__unscheduled__';
		setExpandedLessons(new Set([firstKey]));
		initializedRef.current = true;
	}, [homeworkGroups]);

	const toggleLesson = (key: string) => {
		setExpandedLessons((prev) => {
			const next = new Set(prev);
			if (next.has(key)) next.delete(key);
			else next.add(key);
			return next;
		});
	};

	const expandAll = () => {
		setExpandedLessons(
			new Set(homeworkGroups.map((g) => g.attendanceDateId ?? '__unscheduled__')),
		);
	};
	const collapseAll = () => setExpandedLessons(new Set());

	const highlightedKidId = activeKidId || activeKid.id;

	return (
		<div className="space-y-3 px-3 pb-4 pt-3 md:space-y-4 md:p-9">
			{/* Filter rail */}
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
					{/* Date picker + list header */}
					<div className="grid gap-4 md:grid-cols-[320px_1fr]">
						<div>
							<Eyebrow className="mb-2 ml-1">{t("Sana oralig'i")}</Eyebrow>
							<DateRangePicker
								range={range}
								onChange={setRange}
								toDate={endOfMonth(new Date())}
							/>
						</div>

						<div>
							<div className="mb-3 flex items-center justify-between gap-3">
								<div className="flex items-center gap-3">
									<Eyebrow>{t('Vazifalar')}</Eyebrow>
									<span className="mono text-[11px] uppercase tracking-[0.1em] text-ink-2">
										{homeworkLoading
											? t('Yuklanmoqda...')
											: t('{{n}} dars · {{m}} vazifa', {
													n: homeworkGroups.length,
													m: homeworkList.length,
												})}
									</span>
								</div>
								{homeworkGroups.length > 1 && (
									<div className="mono flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.1em]">
										<button
											type="button"
											onClick={expandAll}
											className="rounded-md border px-2 py-1 transition-colors hover:bg-[var(--surface-3)]"
											style={{
												borderColor: 'var(--hairline)',
												color: 'var(--ink-2)',
											}}
										>
											{t('Hammasini ochish')}
										</button>
										<button
											type="button"
											onClick={collapseAll}
											className="rounded-md border px-2 py-1 transition-colors hover:bg-[var(--surface-3)]"
											style={{
												borderColor: 'var(--hairline)',
												color: 'var(--ink-2)',
											}}
										>
											{t('Hammasini yopish')}
										</button>
									</div>
								)}
							</div>
							{homeworkLoading ? (
								<Glass padding={20}>
									<div className="text-center text-[13.5px] text-ink-2">
										{t('Yuklanmoqda...')}
									</div>
								</Glass>
							) : homeworkList.length === 0 ? (
								<Glass padding={24}>
									<div className="text-center text-[13.5px] text-ink-2">
										{t("Bu davr uchun vazifa yo'q")}
									</div>
								</Glass>
							) : (
								<div className="space-y-2.5">
									{homeworkGroups.map((group) => {
										const key = group.attendanceDateId ?? '__unscheduled__';
										return (
											<HomeworkLessonSection
												key={key}
												group={group}
												isOpen={expandedLessons.has(key)}
												onToggle={() => toggleLesson(key)}
												onOpen={(hw) => setSelectedHomework(hw)}
											/>
										);
									})}
								</div>
							)}
						</div>
					</div>
				</>
			)}

			{selectedHomework && (
				<HomeworkDetailsModal
					homework={selectedHomework}
					lessonDate={
						selectedHomework.student_attendance_date_id
							? (lessonDateMap.get(selectedHomework.student_attendance_date_id)
									?.date ?? null)
							: null
					}
					lessonFormattedDate={
						selectedHomework.student_attendance_date_id
							? (lessonDateMap.get(selectedHomework.student_attendance_date_id)
									?.formattedDate ?? null)
							: null
					}
					onClose={() => setSelectedHomework(null)}
				/>
			)}
		</div>
	);
}

interface HomeworkLessonSectionProps {
	group: {
		attendanceDateId: string | null;
		lessonDate: string | null;
		lessonFormattedDate: string;
		themeName: string;
		items: StudentHomeworkRangeItemDto[];
	};
	isOpen: boolean;
	onToggle: () => void;
	onOpen: (hw: StudentHomeworkRangeItemDto) => void;
}

function HomeworkLessonSection({
	group,
	isOpen,
	onToggle,
	onOpen,
}: HomeworkLessonSectionProps) {
	const { t } = useTranslation();
	const dt = group.lessonDate ? new Date(group.lessonDate) : null;
	const dateValid = dt != null && !Number.isNaN(dt.getTime());
	const dayNum = dateValid ? format(dt as Date, 'dd') : '—';
	const dayKey = dateValid ? DOW_KEYS[(dt as Date).getDay()] : null;
	const monthShort = dateValid ? format(dt as Date, 'MMM yyyy') : '';

	// Aggregate per-section stats: how many graded / total, sum of scores.
	const stats = useMemo(() => {
		const total = group.items.length;
		const graded = group.items.filter((i) => i.is_graded).length;
		const sumScore = group.items
			.filter((i) => i.is_graded)
			.reduce((sum, i) => sum + i.score, 0);
		return { total, graded, sumScore };
	}, [group.items]);

	return (
		<Glass padding={0}>
			<div className="relative overflow-hidden rounded-[inherit]">
				{/* Neon top hairline — only when expanded, otherwise the
				    collapsed cards stay quieter so a list of 12 doesn't
				    overwhelm. */}
				{isOpen && (
					<div
						aria-hidden="true"
						className="pointer-events-none absolute inset-x-0 top-0 h-px"
						style={{
							background:
								'linear-gradient(90deg, transparent, rgba(133,92,217,0.45) 30%, rgba(133,92,217,0.45) 70%, transparent)',
						}}
					/>
				)}

				{/* Lesson header — click anywhere to expand/collapse. */}
				<button
					type="button"
					onClick={onToggle}
					aria-expanded={isOpen}
					className="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--surface-3)] focus:outline-none focus:ring-2 focus:ring-[var(--neon-border-strong)]"
					style={{
						background: isOpen
							? 'linear-gradient(180deg, rgba(133,92,217,0.05), transparent 90%)'
							: undefined,
						borderBottom: isOpen ? '1px solid var(--hairline)' : undefined,
					}}
				>
					<div className="flex min-w-0 items-center gap-3">
						{/* Date block — compact. */}
						<div className="flex shrink-0 items-baseline gap-1.5">
							<span
								className="font-light leading-none text-ink"
								style={{
									fontSize: '24px',
									fontVariantNumeric: 'tabular-nums',
									fontFamily: 'ui-monospace, monospace',
								}}
							>
								{dayNum}
							</span>
							<span className="mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-ink-2">
								{dayKey ? `${t(dayKey)} · ${monthShort}` : t('Sana nomalum')}
							</span>
						</div>
						<div
							aria-hidden="true"
							className="h-7 w-px shrink-0"
							style={{ background: 'var(--hairline)' }}
						/>
						{/* Theme + status dots */}
						<div className="min-w-0 flex-1">
							<div className="line-clamp-1 text-[13.5px] font-semibold tracking-tight text-ink">
								{group.themeName}
							</div>
							<div className="mt-1 flex items-center gap-1.5">
								{group.items.map((hw) => {
									const s = deriveStatus(hw);
									const c = STATUS_ACCENT[s];
									return (
										<span
											key={hw.id}
											aria-hidden="true"
											className="inline-block h-2 w-2 rounded-full"
											style={{
												background: c,
												boxShadow: s === 'graded' ? `0 0 6px ${c}` : undefined,
												opacity: s === 'pending' ? 0.55 : 1,
											}}
											title={`${submissionTypeLabel(t, hw.submission_type)} · ${statusLabel(t, s)}`}
										/>
									);
								})}
							</div>
						</div>
					</div>
					<div className="mono flex shrink-0 items-center gap-3 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-2">
						<span>
							{t('{{graded}}/{{total}} baholangan', {
								graded: stats.graded,
								total: stats.total,
							})}
						</span>
						{stats.graded > 0 && (
							<>
								<span aria-hidden="true" className="opacity-40">
									·
								</span>
								<span className="text-ink">
									Σ <span className="tabular-nums">{stats.sumScore}</span>
								</span>
							</>
						)}
						<span
							aria-hidden="true"
							className="inline-flex h-6 w-6 items-center justify-center rounded-full"
							style={{
								background: 'var(--surface-3)',
								transition: 'transform 220ms ease',
								transform: isOpen ? 'rotate(90deg)' : 'rotate(0deg)',
								color: 'var(--ink-2)',
							}}
						>
							<Icon name="chev-r" size={12} />
						</span>
					</div>
				</button>

				{/* Body — grid-rows trick for smooth height animation
				    without measuring. Inner div is the actual content
				    container; outer grid collapses to 0 rows when closed. */}
				<div
					className="grid transition-[grid-template-rows] duration-300 ease-out"
					style={{ gridTemplateRows: isOpen ? '1fr' : '0fr' }}
					aria-hidden={!isOpen}
				>
					<div style={{ overflow: 'hidden', minHeight: 0 }}>
						<div className="space-y-2 p-3">
							{group.items.map((hw) => (
								<HomeworkCard key={hw.id} homework={hw} onOpen={() => onOpen(hw)} />
							))}
						</div>
					</div>
				</div>
			</div>
		</Glass>
	);
}

interface HomeworkCardProps {
	homework: StudentHomeworkRangeItemDto;
	onOpen: () => void;
}

function HomeworkCard({ homework, onOpen }: HomeworkCardProps) {
	const { t } = useTranslation();
	const status = deriveStatus(homework);
	const accent = STATUS_ACCENT[status];
	const pillBg = accent.replace('hsl(', 'hsla(').replace(')', ' / 0.12)');

	return (
		<button
			type="button"
			onClick={onOpen}
			className="block w-full text-left transition-transform hover:-translate-y-px focus:outline-none focus:ring-2 focus:ring-[var(--neon-border-strong)]"
		>
			<Glass padding={14}>
				<div className="flex items-stretch gap-3">
					<div className="w-1 shrink-0 rounded-sm" style={{ background: accent }} />
					<div
						className="grid grid-cols-[auto_1fr_auto] items-center gap-3 md:gap-5"
						style={{ flex: 1 }}
					>
						{/* Type pill */}
						<div className="flex shrink-0 items-center gap-2">
							<Icon name="book" size={14} />
							<span className="mono text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-2">
								{submissionTypeLabel(t, homework.submission_type)}
							</span>
						</div>

						{/* Status + feedback preview */}
						<div className="min-w-0">
							<span
								className="mono inline-flex items-center gap-1 rounded-full px-2 py-[3px] text-[10px] font-semibold uppercase tracking-[0.1em]"
								style={{ color: accent, background: pillBg }}
							>
								<span
									className="inline-block h-1.5 w-1.5 rounded-full"
									style={{ background: accent }}
								/>
								{statusLabel(t, status)}
							</span>
						</div>

						{/* Score */}
						<div className="flex flex-col items-end gap-0.5">
							<div
								className="mono leading-none"
								style={{
									fontSize: '20px',
									fontWeight: homework.is_graded ? 700 : 500,
									color: homework.is_graded ? 'var(--ink)' : 'var(--ink-2)',
									fontVariantNumeric: 'tabular-nums',
								}}
							>
								{homework.is_graded ? Math.round(homework.score) : '—'}
								<span className="mono text-[12px] text-ink-2">
									/{homework.max_score ?? '—'}
								</span>
							</div>
							<span className="mono text-[9.5px] uppercase tracking-[0.12em] text-ink-2">
								{t('Ball')}
							</span>
						</div>
					</div>
				</div>
			</Glass>
		</button>
	);
}
