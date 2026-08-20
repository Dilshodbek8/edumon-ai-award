import { useGroupControllerGetGroupsSchedule } from '@esm-front/shared';
import { ScheduleByEnum } from '@esm-front/shared/enum';
import type { ScheduleGroup } from '@esm-front/shared/types';
import { addDays, format, startOfWeek } from 'date-fns';
import { useEffect, useMemo, useState } from 'react';
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { Icon } from '../components/ui/icon';
import { Avatar, Eyebrow, Glass, Tag } from '../components/ui/primitives';
import { useApp } from '../store/app-store';
import { useParentStore } from '../store/use-parent-store';

const HOURS = [
	'09',
	'10',
	'11',
	'12',
	'13',
	'14',
	'15',
	'16',
	'17',
	'18',
	'19',
];

// JS Date.getDay() → translation key already present in parent locales
// (Mon/Tue/.../Sun → "Du"/"Se"/.../"Yak" in uz).
const DAY_LABELS: Record<number, string> = {
	0: 'Sun',
	1: 'Mon',
	2: 'Tue',
	3: 'Wed',
	4: 'Thu',
	5: 'Fri',
	6: 'Sat',
};

// Backend returns `start_time` / `end_time` as `HH:MM:SS` strings.
function hh(s: string): string {
	return s.slice(0, 2);
}
function hhmm(s: string): string {
	return s.slice(0, 5);
}

// Subset of the API event shape needed by the details modal — `room` is
// optional in the openapi schema even though it's always populated when
// `by=GROUP`.
interface SelectedEvent {
	date: string;
	group: string;
	start_time: string;
	end_time: string;
	room?: { name: string } | null;
}

export default function SchedulePage() {
	const { t } = useTranslation();
	const { activeKid, kids } = useApp();
	const activeKidId = useParentStore((s) => s.activeKidId);
	const setActiveKidId = useParentStore((s) => s.setActiveKidId);
	const parentInfo = useParentStore((s) => s.parentInfo);

	// The synthesized `Kid` only carries the branch *name*. Pull the real
	// `ParentChild` row to get `branch_id` + the canonical student id for
	// the schedule query — mirrors student-dashboard's `studentData` usage.
	const activeChild = useMemo(
		() => parentInfo?.children?.find((c) => c.id === activeKid.id) ?? null,
		[parentInfo, activeKid.id],
	);

	// Mon → Sun window. Student-dashboard uses month-to-today via
	// `getDefaultDateRange()`, but the parent grid is hour×day and overflows
	// past a week. Spec calls this view a "weekly timetable per child".
	const { fromDate, toDate, days } = useMemo(() => {
		const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
		return {
			fromDate: weekStart,
			toDate: addDays(weekStart, 6),
			days: Array.from({ length: 7 }, (_, i) => {
				const d = addDays(weekStart, i);
				return {
					date: format(d, 'yyyy-MM-dd'),
					dayLabel: DAY_LABELS[d.getDay()],
					dayNum: format(d, 'dd'),
				};
			}),
		};
	}, []);

	// IDOR note: `ParentChildAccessGuard` is deferred per
	// docs/PARENT_DASHBOARD.md — the gateway only verifies authentication.
	// Wire that guard before this view goes to production.
	const { data, isLoading } = useGroupControllerGetGroupsSchedule<{
		data: ScheduleGroup;
	}>(
		{
			branch_id: activeChild?.branch_id ?? '',
			by: ScheduleByEnum.GROUP,
			student_id: activeChild?.id,
			from_date: fromDate.toISOString(),
			to_date: toDate.toISOString(),
		},
		{
			query: {
				enabled: Boolean(activeChild?.branch_id && activeChild?.id),
				staleTime: 1000 * 60 * 5,
			},
		},
	);

	const schedule = data?.data ?? {};
	const hasAnyEvent = Object.values(schedule).some(
		(e) => Array.isArray(e) && e.length > 0,
	);

	// Highlight the chip matching the resolved active kid even when the
	// persisted `activeKidId` is still empty (first-login fallback to kids[0]).
	const highlightedId = activeKidId || activeKid.id;

	// Lesson-details modal — mirrors student-dashboard's `EventDetailsModal`
	// (title + date + time + room). Re-rendered as a Glass sheet to match
	// the parent-dashboard aesthetic instead of shared-ui's Dialog.
	const [selectedEvent, setSelectedEvent] = useState<SelectedEvent | null>(null);

	useEffect(() => {
		if (!selectedEvent) return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') setSelectedEvent(null);
		};
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	}, [selectedEvent]);

	return (
		<div className="space-y-3 px-3 pb-4 pt-3 md:space-y-3.5 md:p-9">
			<div className="flex flex-wrap items-center gap-2">
				{kids.map((k) => {
					const on = highlightedId === k.id;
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

			{!activeChild ? (
				<Glass padding={24}>
					<div className="text-center text-[13px] text-muted">
						{t('Farzand tanlanmagan')}
					</div>
				</Glass>
			) : isLoading ? (
				<Glass padding={24}>
					<div className="text-center text-[13px] text-muted">
						{t('Yuklanmoqda...')}
					</div>
				</Glass>
			) : !hasAnyEvent ? (
				<Glass padding={24}>
					<div className="text-center text-[13px] text-muted">
						{t("Bu hafta uchun dars jadvali yo'q")}
					</div>
				</Glass>
			) : (
				<>
					<Glass padding={0} className="hidden md:block overflow-hidden">
						<div
							className="grid border-b border-hairline"
							style={{
								gridTemplateColumns: `60px repeat(${days.length}, 1fr)`,
							}}
						>
							<div />
							{days.map((d) => (
								<div
									key={d.date}
									className="border-l border-hairline px-3 py-3 text-center"
								>
									<div className="mono text-[10px] uppercase tracking-[0.05em] text-muted">
										{t(d.dayLabel)}
									</div>
									<div className="mt-0.5 text-[18px] font-light text-ink">
										{d.dayNum}
									</div>
								</div>
							))}
						</div>
						<div className="relative">
							{HOURS.map((h) => (
								<div
									key={h}
									className="grid border-b border-hairline"
									style={{
										gridTemplateColumns: `60px repeat(${days.length}, 1fr)`,
									}}
								>
									<div className="mono px-3 py-2 text-right text-[10px] tracking-[0.05em] text-muted">
										{h}:00
									</div>
									{days.map((d) => {
										const events = (schedule[d.date] ?? []).filter(
											(e) => hh(e.start_time) === h,
										);
										return (
											<div
												key={d.date + h}
												className="relative min-h-[68px] border-l border-hairline"
											>
												{events.map((e, i) => {
													const start = Number.parseInt(hh(e.start_time), 10);
													const end = Number.parseInt(hh(e.end_time), 10);
													const span = Math.max(1, end - start);
													return (
														<button
															key={`${d.date}-${e.start_time}-${i}`}
															type="button"
															onClick={() =>
																setSelectedEvent({
																	date: d.date,
																	group: e.group,
																	start_time: e.start_time,
																	end_time: e.end_time,
																	room: e.room,
																})
															}
															className="absolute inset-x-1 top-1 z-10 cursor-pointer rounded-lg p-2 text-left transition-transform hover:-translate-y-px focus:outline-none focus:ring-2 focus:ring-[var(--neon-border-strong)]"
															style={{
																height: `${span * 68 - 8}px`,
																background:
																	'linear-gradient(180deg, rgba(133,92,217,0.18), rgba(133,92,217,0.06))',
																borderLeft: '3px solid hsl(174 60% 40%)',
																boxShadow: '0 6px 18px rgba(133,92,217,0.20)',
															}}
														>
															<div className="mono text-[9.5px] tracking-[0.05em] text-ink-2">
																{hhmm(e.start_time)}–{hhmm(e.end_time)}
															</div>
															<div className="mt-1 line-clamp-2 text-[11.5px] font-semibold text-ink">
																{e.group}
															</div>
															<div className="mono mt-1 line-clamp-1 text-[9.5px] text-muted">
																{e.room?.name ?? '—'}
															</div>
														</button>
													);
												})}
											</div>
										);
									})}
								</div>
							))}
						</div>
					</Glass>

					<div className="space-y-3 md:hidden">
						{days.map((d) => {
							const events = schedule[d.date] ?? [];
							if (events.length === 0) return null;
							return (
								<div key={d.date}>
									<div className="mb-2 flex items-baseline gap-2 px-1">
										<div className="text-[20px] font-light text-ink">{d.dayNum}</div>
										<div className="mono text-[10px] uppercase tracking-[0.05em] text-muted">
											{t(d.dayLabel)}
										</div>
									</div>
									<div className="space-y-2">
										{events.map((e, i) => (
											<button
												key={`${d.date}-${e.start_time}-${i}`}
												type="button"
												onClick={() =>
													setSelectedEvent({
														date: d.date,
														group: e.group,
														start_time: e.start_time,
														end_time: e.end_time,
														room: e.room,
													})
												}
												className="block w-full text-left"
											>
												<Glass padding={14}>
													<div className="flex items-center gap-3">
														<div
															className="h-10 w-1 rounded-sm"
															style={{ background: 'hsl(174 60% 40%)' }}
														/>
														<div className="min-w-0 flex-1">
															<div className="flex items-center justify-between gap-2">
																<div className="mono text-[11px] tracking-[0.05em] text-ink-2">
																	{hhmm(e.start_time)} — {hhmm(e.end_time)}
																</div>
																<Tag kind="muted">{e.group}</Tag>
															</div>
															<div className="mt-1 line-clamp-2 text-[13.5px] font-medium tracking-tight text-ink">
																{e.group}
															</div>
															<div className="mono mt-1 flex items-center gap-1.5 text-[10.5px] text-muted">
																<Icon name="user" size={11} />
																{e.room?.name ?? '—'}
															</div>
														</div>
														<Avatar
															initials={activeKid.initials}
															bg={activeKid.avatarBg}
															size={32}
														/>
													</div>
												</Glass>
											</button>
										))}
									</div>
								</div>
							);
						})}
					</div>
				</>
			)}

			{selectedEvent && (
				<LessonDetailsModal
					event={selectedEvent}
					childInitials={activeKid.initials}
					childName={activeKid.firstName}
					childAvatarBg={activeKid.avatarBg}
					onClose={() => setSelectedEvent(null)}
				/>
			)}
		</div>
	);
}

interface LessonDetailsModalProps {
	event: SelectedEvent;
	childInitials: string;
	childName: string;
	childAvatarBg: string;
	onClose: () => void;
}

// Day-of-week translation keys already living in parent locales
// (Sun→Yak, Mon→Du, …) — reuse so the dossier respects the active language.
const DOW_KEYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

// Status of the lesson relative to "now". Drives the relative-time pill
// in the hero band (e.g. "BOSHLANISHIGA 1 SOAT 20 DAQIQA").
type LessonStatus =
	| { kind: 'upcoming'; minutes: number }
	| { kind: 'ongoing' }
	| { kind: 'ended'; minutes: number };

function computeLessonStatus(
	date: string,
	startTime: string,
	endTime: string,
): LessonStatus | null {
	const start = new Date(`${date}T${startTime}`);
	const end = new Date(`${date}T${endTime}`);
	if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return null;
	const now = Date.now();
	if (now < start.getTime()) {
		return {
			kind: 'upcoming',
			minutes: Math.round((start.getTime() - now) / 60000),
		};
	}
	if (now <= end.getTime()) return { kind: 'ongoing' };
	return { kind: 'ended', minutes: Math.round((now - end.getTime()) / 60000) };
}

function formatMinutes(t: TFunction, mins: number) {
	const h = Math.floor(mins / 60);
	const m = mins % 60;
	if (h === 0) return t('{{m}} daq', { m });
	if (m === 0) return t('{{h}} soat', { h });
	return t('{{h}} soat {{m}} daq', { h, m });
}

function LessonDetailsModal({
	event,
	childInitials,
	childName,
	childAvatarBg,
	onClose,
}: LessonDetailsModalProps) {
	const { t } = useTranslation();

	// Body scroll lock while the dossier is open — the underlying calendar
	// should feel pinned, not adrift.
	useEffect(() => {
		const prev = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		return () => {
			document.body.style.overflow = prev;
		};
	}, []);

	const dateBits = useMemo(() => {
		const d = new Date(event.date);
		if (Number.isNaN(d.getTime())) {
			return { dow: '', dayNum: '', monthYear: '', full: event.date };
		}
		return {
			dow: DOW_KEYS[d.getDay()],
			dayNum: format(d, 'd'),
			monthYear: format(d, 'MMM yyyy'),
			full: format(d, 'EEEE, MMM d, yyyy'),
		};
	}, [event.date]);

	const durationMinutes = useMemo(() => {
		const start = new Date(`${event.date}T${event.start_time}`);
		const end = new Date(`${event.date}T${event.end_time}`);
		if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;
		return Math.max(0, Math.round((end.getTime() - start.getTime()) / 60000));
	}, [event.date, event.start_time, event.end_time]);

	const status = useMemo(
		() => computeLessonStatus(event.date, event.start_time, event.end_time),
		[event.date, event.start_time, event.end_time],
	);

	const statusLabel = useMemo(() => {
		if (!status) return '';
		if (status.kind === 'ongoing') return t('Hozir davom etmoqda');
		if (status.kind === 'upcoming') {
			return t('Boshlanishiga {{rel}} qoldi', {
				rel: formatMinutes(t, status.minutes),
			});
		}
		return t('{{rel}} oldin tugadi', {
			rel: formatMinutes(t, status.minutes),
		});
	}, [status, t]);

	const statusAccent =
		status?.kind === 'ongoing'
			? 'hsl(141 70% 50%)'
			: status?.kind === 'upcoming'
				? 'hsl(174 60% 50%)'
				: 'hsl(220 10% 55%)';

	return (
		<div
			className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-md md:items-center md:p-4"
			onClick={onClose}
			onKeyDown={(e) => {
				if (e.key === 'Escape') onClose();
			}}
			role="dialog"
			aria-modal="true"
			style={{ animation: 'parent-modal-fade 220ms ease-out both' }}
		>
			{/* One-shot keyframes for the dossier — scoped to this modal. */}
			<style>{`
				@keyframes parent-modal-fade {
					from { opacity: 0; }
					to   { opacity: 1; }
				}
				@keyframes parent-modal-rise {
					from { opacity: 0; transform: translateY(14px) scale(0.985); }
					to   { opacity: 1; transform: translateY(0)    scale(1); }
				}
				@keyframes parent-status-pulse {
					0%, 100% { box-shadow: 0 0 0 0 rgba(46, 199, 130, 0.55); }
					50%      { box-shadow: 0 0 0 5px rgba(46, 199, 130, 0); }
				}
			`}</style>

			<div
				className="w-full max-w-md"
				onClick={(e) => e.stopPropagation()}
				onKeyDown={(e) => e.stopPropagation()}
				style={{
					animation: 'parent-modal-rise 320ms cubic-bezier(0.22, 1, 0.36, 1) both',
				}}
			>
				<Glass padding={0}>
					<div className="relative overflow-hidden rounded-[inherit]">
						{/* Decorative neon sweep — top-left fade. */}
						<div
							aria-hidden="true"
							className="pointer-events-none absolute inset-0"
							style={{
								background:
									'radial-gradient(120% 80% at 0% 0%, rgba(133,92,217,0.22), transparent 55%), radial-gradient(80% 60% at 100% 100%, rgba(46,199,130,0.08), transparent 60%)',
							}}
						/>
						{/* Top neon hairline. */}
						<div
							aria-hidden="true"
							className="pointer-events-none absolute inset-x-0 top-0 h-px"
							style={{
								background:
									'linear-gradient(90deg, transparent, rgba(133,92,217,0.55) 30%, rgba(133,92,217,0.55) 70%, transparent)',
							}}
						/>

						{/* HEADER : eyebrow + close ──────────────────────── */}
						<div className="relative flex items-start justify-between gap-3 px-5 pt-5">
							<div className="min-w-0 flex-1">
								<div className="flex items-center gap-2">
									<span
										aria-hidden="true"
										className="inline-block h-1.5 w-1.5 rounded-full"
										style={{
											background: statusAccent,
											animation:
												status?.kind === 'ongoing'
													? 'parent-status-pulse 1.6s ease-out infinite'
													: undefined,
										}}
									/>
									<Eyebrow>{t('Dars batafsil')}</Eyebrow>
								</div>
							</div>
							<button
								type="button"
								onClick={onClose}
								className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-[var(--surface-3)]"
								aria-label={t('Yopish')}
							>
								<Icon name="x" size={14} />
							</button>
						</div>

						{/* GROUP TITLE ────────────────────────────────────── */}
						<div className="relative px-5 pb-4 pt-1">
							<h2 className="line-clamp-2 text-[22px] font-semibold leading-[1.15] tracking-tight text-ink">
								{event.group}
							</h2>
							<div
								aria-hidden="true"
								className="mt-3 h-px w-12"
								style={{ background: 'hsl(174 60% 40%)' }}
							/>
						</div>

						{/* HERO TIME BAND ─────────────────────────────────── */}
						<div
							className="relative border-y border-hairline px-5 py-6"
							style={{
								background:
									'linear-gradient(180deg, rgba(133,92,217,0.07), transparent 80%)',
							}}
						>
							<div className="flex items-baseline gap-2">
								<span
									className="mono font-light leading-none tracking-tight text-ink"
									style={{ fontSize: '40px', fontVariantNumeric: 'tabular-nums' }}
								>
									{hhmm(event.start_time)}
								</span>
								<span className="mono text-[18px] font-light text-muted">→</span>
								<span
									className="mono font-light leading-none tracking-tight text-ink"
									style={{ fontSize: '40px', fontVariantNumeric: 'tabular-nums' }}
								>
									{hhmm(event.end_time)}
								</span>
							</div>
							<div className="mono mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] uppercase tracking-[0.15em] text-muted">
								<span>
									{t('Davomiyligi')}:{' '}
									<span className="text-ink-2">{formatMinutes(t, durationMinutes)}</span>
								</span>
								{statusLabel && (
									<>
										<span aria-hidden="true" className="opacity-40">
											·
										</span>
										<span style={{ color: statusAccent }}>{statusLabel}</span>
									</>
								)}
							</div>
						</div>

						{/* META GRID : SANA / XONA / FARZAND ──────────────── */}
						<div className="relative grid grid-cols-[auto_1fr] gap-x-6 gap-y-4 px-5 py-5">
							{/* Sana */}
							<div className="mono pt-1 text-[10px] uppercase tracking-[0.12em] text-muted">
								{t('Sana')}
							</div>
							<div className="flex items-baseline gap-3">
								<span
									className="font-light leading-none text-ink"
									style={{ fontSize: '26px', fontVariantNumeric: 'tabular-nums' }}
								>
									{dateBits.dayNum}
								</span>
								<div className="min-w-0">
									<div className="mono text-[11px] uppercase tracking-[0.15em] text-ink-2">
										{t(dateBits.dow)}
									</div>
									<div className="mono mt-0.5 text-[10px] uppercase tracking-[0.08em] text-muted">
										{dateBits.monthYear}
									</div>
								</div>
							</div>

							{/* Xona */}
							<div className="mono pt-1 text-[10px] uppercase tracking-[0.12em] text-muted">
								{t('Xona')}
							</div>
							<div className="flex items-center gap-2 text-[14px] text-ink">
								<Icon name="pin" size={14} />
								<span className="truncate">{event.room?.name ?? '—'}</span>
							</div>

							{/* Farzand */}
							<div className="mono pt-1 text-[10px] uppercase tracking-[0.12em] text-muted">
								{t('Farzand')}
							</div>
							<div className="flex items-center gap-2 text-[14px] text-ink">
								<Avatar initials={childInitials} bg={childAvatarBg} size={22} />
								<span className="truncate">{childName}</span>
							</div>
						</div>
					</div>
				</Glass>
			</div>
		</div>
	);
}
