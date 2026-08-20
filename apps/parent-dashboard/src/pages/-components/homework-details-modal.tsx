import { useStudentHomeworkControllerGetSingleStudentHomework } from '@esm-front/shared';
import type { StudentHomeworkRangeItemDto } from '@esm-front/shared';
import { format } from 'date-fns';
import DOMPurify from 'dompurify';
import type { TFunction } from 'i18next';
import { useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '../../components/ui/icon';
import { Eyebrow, Glass } from '../../components/ui/primitives';

interface HomeworkDetailsModalProps {
	homework: StudentHomeworkRangeItemDto;
	// Resolved client-side from student-group-themes; passed in so the
	// modal stays a pure presentation component. Backend can't join
	// this in without a Kafka deadlock (see homework.tsx for context).
	lessonDate?: string | null;
	lessonFormattedDate?: string | null;
	onClose: () => void;
}

const STATUS_ACCENT = {
	graded: 'hsl(141 70% 55%)',
	submitted: 'hsl(174 65% 55%)',
	pending: 'hsl(220 10% 55%)',
	overdue: 'hsl(355 75% 60%)',
} as const;

type LessonStatus = keyof typeof STATUS_ACCENT;

function deriveStatus(h: StudentHomeworkRangeItemDto): LessonStatus {
	if (h.is_graded) return 'graded';
	if (h.has_submitted) return 'submitted';
	const deadline = h.finishes_at ? new Date(h.finishes_at).getTime() : null;
	if (deadline != null && deadline < Date.now()) return 'overdue';
	return 'pending';
}

function statusLabel(t: TFunction, s: LessonStatus): string {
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

export function HomeworkDetailsModal({
	homework,
	lessonDate,
	lessonFormattedDate,
	onClose,
}: HomeworkDetailsModalProps) {
	const { t } = useTranslation();
	const status = deriveStatus(homework);
	const accent = STATUS_ACCENT[status];
	const pillBg = accent.replace('hsl(', 'hsla(').replace(')', ' / 0.14)');

	// Body scroll lock while open — calendar / list behind shouldn't drift.
	useEffect(() => {
		const prev = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		return () => {
			document.body.style.overflow = prev;
		};
	}, []);

	// Lazy-load the rich single-homework detail (carries description,
	// feedback text, optional answer body, section/skill scores). The
	// list response already includes the basics; this fills in the rest.
	const { data: detail, isLoading: detailLoading } =
		useStudentHomeworkControllerGetSingleStudentHomework(homework.id, {
			query: {
				enabled: Boolean(homework.id),
				staleTime: 1000 * 60 * 2,
			},
		});

	const finishesLabel = homework.finishes_at
		? format(new Date(homework.finishes_at), 'EEE, d MMM yyyy · HH:mm')
		: '—';
	const assignedLabel = homework.created_at
		? format(new Date(homework.created_at), 'EEE, d MMM yyyy')
		: '—';
	// Prefer the pre-formatted lesson string ("14.05.2026 10:00") that
	// the general microservice returns via student-group-themes — it
	// includes the exact start time in the org's preferred format. Fall
	// back to a date-fns reformat of `lessonDate` when only the raw ISO
	// was passed in. Both props come from the parent page's client-side
	// join (backend can't do it without a Kafka deadlock).
	const lessonLabel =
		lessonFormattedDate && lessonFormattedDate.length > 0
			? lessonFormattedDate
			: lessonDate
				? format(new Date(lessonDate), 'EEE, d MMM yyyy · HH:mm')
				: null;

	// Feedback comes from a TipTap rich-text editor as HTML (e.g.
	// `<p class="text-node">…</p>`). Strip tags via DOMPurify so the
	// modal renders clean plain text instead of leaking `<p>` markup
	// to the user. Whitespace between block-level elements is
	// preserved as line breaks below.
	const feedbackRaw = homework.feedback || detail?.feedback || '';
	const feedbackText = useMemo(() => {
		if (!feedbackRaw) return '';
		// Strip ALL tags + attributes, decode entities, return text.
		const stripped = DOMPurify.sanitize(feedbackRaw, {
			ALLOWED_TAGS: [],
			ALLOWED_ATTR: [],
			KEEP_CONTENT: true,
		});
		// TipTap separates paragraphs by closing/opening `<p>` tags
		// which leave no whitespace once stripped. Insert a newline
		// between adjacent block elements so multi-paragraph feedback
		// stays readable.
		return (
			feedbackRaw
				.replace(/<\/(p|div|li|h[1-6])>/gi, '$&\n')
				.replace(/<br\s*\/?>(?!$)/gi, '\n')
				.replace(/<[^>]+>/g, '')
				.replace(/&nbsp;/g, ' ')
				.replace(/&amp;/g, '&')
				.replace(/&lt;/g, '<')
				.replace(/&gt;/g, '>')
				.replace(/[ \t]+/g, ' ')
				.replace(/\n[ \t]+/g, '\n')
				.replace(/\n{3,}/g, '\n\n')
				.trim() || stripped
		);
	}, [feedbackRaw]);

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
			<style>{`
				@keyframes parent-modal-fade {
					from { opacity: 0; }
					to   { opacity: 1; }
				}
				@keyframes parent-modal-rise {
					from { opacity: 0; transform: translateY(14px) scale(0.985); }
					to   { opacity: 1; transform: translateY(0)    scale(1); }
				}
			`}</style>

			<div
				className="w-full max-w-lg"
				onClick={(e) => e.stopPropagation()}
				onKeyDown={(e) => e.stopPropagation()}
				style={{
					animation: 'parent-modal-rise 320ms cubic-bezier(0.22, 1, 0.36, 1) both',
				}}
			>
				<Glass padding={0}>
					<div className="relative overflow-hidden rounded-[inherit]">
						{/* Neon sweep — matches LessonDetailsModal */}
						<div
							aria-hidden="true"
							className="pointer-events-none absolute inset-0"
							style={{
								background:
									'radial-gradient(120% 80% at 0% 0%, rgba(133,92,217,0.22), transparent 55%), radial-gradient(80% 60% at 100% 100%, rgba(46,199,130,0.08), transparent 60%)',
							}}
						/>
						<div
							aria-hidden="true"
							className="pointer-events-none absolute inset-x-0 top-0 h-px"
							style={{
								background:
									'linear-gradient(90deg, transparent, rgba(133,92,217,0.55) 30%, rgba(133,92,217,0.55) 70%, transparent)',
							}}
						/>

						{/* Header */}
						<div className="relative flex items-start justify-between gap-3 px-5 pt-5">
							<div className="flex items-center gap-2">
								<span
									aria-hidden="true"
									className="inline-block h-1.5 w-1.5 rounded-full"
									style={{ background: accent }}
								/>
								<Eyebrow>{t('Vazifa')}</Eyebrow>
								<span
									className="mono inline-flex items-center gap-1 rounded-full px-2 py-[3px] text-[10px] font-semibold uppercase tracking-[0.1em]"
									style={{ color: accent, background: pillBg }}
								>
									{statusLabel(t, status)}
								</span>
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

						{/* Title */}
						<div className="relative px-5 pb-4 pt-1">
							<h2 className="line-clamp-3 text-[20px] font-semibold leading-[1.2] tracking-tight text-ink">
								{homework.theme?.name ?? t('Mavzu nomalum')}
							</h2>
							<div
								aria-hidden="true"
								className="mt-3 h-px w-12"
								style={{ background: 'hsl(174 60% 40%)' }}
							/>
						</div>

						{/* Score band */}
						<div
							className="relative border-y border-hairline px-5 py-5"
							style={{
								background:
									'linear-gradient(180deg, rgba(133,92,217,0.07), transparent 80%)',
							}}
						>
							<div className="flex items-baseline gap-3">
								<span
									className="mono font-light leading-none tracking-tight text-ink"
									style={{
										fontSize: '36px',
										fontVariantNumeric: 'tabular-nums',
									}}
								>
									{homework.is_graded ? Math.round(homework.score) : '—'}
								</span>
								<span className="mono text-[16px] text-ink-2">
									/ {homework.max_score ?? '—'}
								</span>
								<span className="mono ml-auto text-[10px] uppercase tracking-[0.15em] text-ink-2">
									{submissionTypeLabel(t, homework.submission_type)}
								</span>
							</div>
							{homework.is_graded ? (
								<div className="mono mt-2 text-[11px] uppercase tracking-[0.12em] text-ink-2">
									{t('Olingan ball')}
								</div>
							) : (
								<div className="mono mt-2 text-[11px] uppercase tracking-[0.12em] text-ink-2">
									{homework.has_submitted
										? t('Topshirilgan · baholanmadi')
										: t('Hali topshirilmagan')}
								</div>
							)}
						</div>

						{/* Metadata grid */}
						<div className="relative grid grid-cols-[auto_1fr] gap-x-6 gap-y-4 px-5 py-5">
							{lessonLabel && (
								<>
									<div className="mono pt-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink-2">
										{t('Dars sanasi')}
									</div>
									<div className="flex items-center gap-2 text-[14px] text-ink">
										<Icon name="calendar" size={14} />
										<span>{lessonLabel}</span>
									</div>
								</>
							)}

							<div className="mono pt-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink-2">
								{t('Muddat')}
							</div>
							<div className="text-[14px] text-ink">{finishesLabel}</div>

							<div className="mono pt-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink-2">
								{t('Tayinlangan')}
							</div>
							<div className="text-[14px] text-ink">{assignedLabel}</div>

							<div className="mono pt-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink-2">
								{t('Turi')}
							</div>
							<div className="flex items-center gap-2 text-[14px] text-ink">
								<Icon name="book" size={14} />
								<span>{submissionTypeLabel(t, homework.submission_type)}</span>
							</div>
						</div>

						{/* Feedback — TipTap HTML, stripped to plain text via
						    DOMPurify (see `feedbackText` memo above). Whitespace
						    between paragraphs is preserved via `whiteSpace:
						    pre-line` so multi-line feedback stays readable. */}
						{feedbackText && (
							<div className="relative border-t border-hairline px-5 py-5">
								<Eyebrow>{t("O'qituvchi izohi")}</Eyebrow>
								<div
									className="mt-2 rounded-md border-l-2 px-3 py-2 text-[13.5px] leading-relaxed text-ink"
									style={{
										borderColor: 'hsl(174 60% 40%)',
										background: 'var(--surface-3)',
										whiteSpace: 'pre-line',
										wordBreak: 'break-word',
									}}
								>
									{feedbackText}
								</div>
							</div>
						)}

						{/* Type-specific hint */}
						{!detailLoading && detail && (
							<TypeSpecificFooter
								submissionType={homework.submission_type}
								detail={detail as unknown as Record<string, unknown>}
							/>
						)}
					</div>
				</Glass>
			</div>
		</div>
	);
}

interface TypeSpecificFooterProps {
	submissionType: string;
	// Loosely typed because the SingleStudentHomeworkResponseDto carries
	// type-specific data under different shapes (test answers, IELTS
	// section_scores, vocabulary card stats). We sniff a couple of fields
	// without forcing the whole shape — full per-type breakdowns are
	// deferred to a later phase per the plan.
	detail: Record<string, unknown>;
}

function TypeSpecificFooter({
	submissionType,
	detail,
}: TypeSpecificFooterProps) {
	const { t } = useTranslation();
	const description =
		typeof (detail as { description?: unknown }).description === 'string'
			? ((detail as { description: string }).description as string)
			: null;
	const fileUrl =
		typeof (detail as { file_url?: unknown }).file_url === 'string'
			? ((detail as { file_url: string }).file_url as string)
			: null;

	if (!description && submissionType !== 'FILE') return null;

	return (
		<div className="relative border-t border-hairline px-5 py-5">
			{description && (
				<>
					<Eyebrow>{t('Topshiriq')}</Eyebrow>
					<div className="mt-2 line-clamp-6 text-[13.5px] leading-relaxed text-ink-2">
						{description}
					</div>
				</>
			)}
			{submissionType === 'FILE' && fileUrl && (
				<a
					href={fileUrl}
					target="_blank"
					rel="noopener noreferrer"
					className="mt-3 inline-flex items-center gap-2 text-[13px] font-semibold underline"
					style={{ color: 'var(--neon)' }}
				>
					<Icon name="doc" size={13} />
					{t('Faylni yuklab olish')}
				</a>
			)}
		</div>
	);
}
