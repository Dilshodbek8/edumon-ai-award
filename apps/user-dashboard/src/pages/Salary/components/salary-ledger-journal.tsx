import { Card } from '@esm-front/shared-ui';
import type {
	SalaryCalculationResult,
	SalaryPayrollLineItem,
} from '@esm-front/shared/types';
import {
	formatCurrency,
	renderLineItemDescriptor,
} from '@esm-front/shared/utils';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

type Props = {
	readonly result: SalaryCalculationResult;
};

/**
 * Journal-style ledger of every line item that built up the staff member's
 * salary. Each row reads like a single accounting entry: date · description ·
 * (qty × rate) · amount. Sections group BASE_SALARY (worker retainer) and
 * REVENUE_SHARE per group, with subtotals and a reconciliation footer.
 *
 * Inspired by private-bank quarterly statements: dramatic typography for the
 * numbers, restrained ornamentation between sections, and a hash stamp at the
 * bottom that anchors the document to a specific calculation.
 */
export function SalaryLedgerJournal({ result }: Props) {
	const { t } = useTranslation();
	const fmt = (n: number) => formatCurrency(n, 'uz-UZ', 'UZS', 0);

	const groupNames = new Map(
		(result.breakdown?.group_components ?? []).map((g) => [
			g.group_id,
			g.group_name,
		]),
	);
	const sections = groupLineItems(result.line_items ?? [], groupNames, t);
	const fullName =
		[result.staff?.first_name, result.staff?.last_name]
			.filter(Boolean)
			.join(' ') || t('Xodim');

	const workerFixed = result.breakdown?.worker_component?.fixed ?? 0;
	const workerHourly =
		result.breakdown?.worker_component?.attendance_hourly ?? 0;
	const workerTotal = result.breakdown?.worker_component?.total ?? 0;
	const groupsTotal = result.breakdown?.group_components_total ?? 0;
	const advances = result.breakdown?.advances ?? result.advance_deducted ?? 0;
	const bonuses = result.breakdown?.bonuses ?? 0;
	const penalties = result.breakdown?.penalties ?? 0;
	const gross = result.gross_amount ?? workerTotal + groupsTotal;
	const net = result.net_amount ?? gross - advances + bonuses - penalties;

	if (!result.line_items || result.line_items.length === 0) {
		return null;
	}

	return (
		<motion.div
			initial={{ opacity: 0, y: 8 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
		>
			<Card className="mt-4 overflow-hidden border-amber-900/10 bg-gradient-to-b from-background to-amber-50/20 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_30px_60px_-40px_rgba(180,120,30,0.25)] dark:border-amber-200/10 dark:from-background dark:to-amber-950/10">
				{/* Cover */}
				<header className="flex flex-wrap items-end justify-between gap-3 border-b border-dashed border-amber-900/15 px-6 pt-6 pb-4 md:px-8 dark:border-amber-200/10">
					<div>
						<div className="font-mono text-[10px] uppercase tracking-[0.28em] text-amber-900/80 dark:text-amber-200/80">
							{t('Hisob-kitob jurnali')}
						</div>
						<h2 className="mt-1 text-2xl md:text-3xl font-medium leading-tight text-foreground">
							{fullName}
						</h2>
					</div>
					<div className="text-right">
						<div className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
							{t('Yozuvlar')}
						</div>
						<div className="font-mono tabular-nums text-base font-medium text-foreground">
							{result.line_items.length}
						</div>
					</div>
				</header>

				{/* Sections */}
				<div className="divide-y divide-amber-900/10 dark:divide-amber-200/10">
					{sections.map((section) => (
						<JournalSection key={section.id} section={section} fmt={fmt} t={t} />
					))}
				</div>

				{/* Reconciliation footer — financial-statement style */}
				<footer className="bg-amber-50/50 px-6 py-5 md:px-8 dark:bg-amber-950/15">
					<div className="font-mono text-[10px] uppercase tracking-[0.28em] text-amber-900/80 mb-3 dark:text-amber-200/80">
						{t('Yakuniy hisob')}
					</div>
					<dl className="space-y-1.5">
						{workerFixed > 0 && (
							<ReconciliationRow label={t("Qat'iy maosh")} value={fmt(workerFixed)} />
						)}
						{workerHourly > 0 && (
							<ReconciliationRow
								label={t('Soatlik (davomat)')}
								value={fmt(workerHourly)}
							/>
						)}
						{groupsTotal > 0 && (
							<ReconciliationRow
								label={t("Guruhlar bo'yicha ulush")}
								value={fmt(groupsTotal)}
							/>
						)}
					</dl>

					<div className="my-3 border-t border-amber-900/15 dark:border-amber-200/15" />

					<dl className="space-y-1.5">
						<ReconciliationRow label={t('Jami (gross)')} value={fmt(gross)} strong />
						{advances > 0 && (
							<ReconciliationRow
								label={t('Avans ushlangan')}
								value={`-${fmt(advances)}`}
							/>
						)}
						{bonuses > 0 && (
							<ReconciliationRow label={t('Bonus')} value={`+${fmt(bonuses)}`} />
						)}
						{penalties > 0 && (
							<ReconciliationRow label={t('Jarima')} value={`-${fmt(penalties)}`} />
						)}
					</dl>

					<div
						className="my-3 border-t border-amber-900/30 dark:border-amber-200/25"
						style={{ borderTopStyle: 'double', borderTopWidth: 3 }}
					/>

					<div className="flex items-baseline justify-between gap-4">
						<span className="text-base text-amber-900/80 dark:text-amber-200/80">
							{t("To'lashga")}
						</span>
						<span className="font-mono tabular-nums text-3xl md:text-4xl font-medium text-amber-900 dark:text-amber-100">
							{fmt(net)}
						</span>
					</div>

					{/* Hash stamp */}
					{result.calculation_hash && (
						<div className="mt-5 flex flex-wrap items-center gap-2 border-t border-dashed border-amber-900/15 pt-3 dark:border-amber-200/10">
							<span
								aria-hidden="true"
								className="inline-block h-1.5 w-1.5 rotate-45 bg-amber-700/50 dark:bg-amber-200/40"
							/>
							<span className="font-mono text-[10px] uppercase tracking-[0.28em] text-amber-900/70 dark:text-amber-200/70">
								{t('Tasdiqlash kaliti')}
							</span>
							<span
								className="font-mono text-[10px] tracking-wider text-muted-foreground break-all"
								title={result.calculation_hash}
							>
								{result.calculation_hash.slice(0, 12)}…
								{result.calculation_hash.slice(-8)}
							</span>
						</div>
					)}
				</footer>
			</Card>
		</motion.div>
	);
}

function JournalSection({
	section,
	fmt,
	t,
}: {
	section: GroupedSection;
	fmt: (n: number) => string;
	t: (k: string, opts?: Record<string, unknown>) => string;
}) {
	return (
		<section className="px-6 py-5 md:px-8">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<div className="flex items-center gap-2">
					<span
						className={[
							'rounded-sm px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.18em]',
							section.kind === 'BASE_SALARY'
								? 'bg-amber-900/10 text-amber-900 dark:bg-amber-200/10 dark:text-amber-200'
								: 'bg-foreground/5 text-foreground',
						].join(' ')}
					>
						{section.kind === 'BASE_SALARY'
							? t('Bazaviy')
							: typeChipLabel(section.lineType, t)}
					</span>
					<h3 className="text-base font-medium text-foreground">
						{section.title || t("Bo'lim")}
					</h3>
				</div>
				<div className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
					{section.items.length}{' '}
					{section.items.length === 1 ? t('yozuv') : t('yozuvlar')}
				</div>
			</div>

			<ol className="mt-3 space-y-2">
				{section.items.map((item, idx) => (
					<JournalRow
						key={
							item.attendance_date_id || item.transaction_id || `${section.id}-${idx}`
						}
						item={item}
						index={idx}
						fmt={fmt}
					/>
				))}
			</ol>

			{/* Subtotal */}
			<div className="mt-3 flex items-baseline gap-3 border-t border-dotted border-amber-900/20 pt-2.5 dark:border-amber-200/15">
				<span className="text-[13px] text-muted-foreground">
					{t("Bo'lim jami")}
				</span>
				<span
					aria-hidden="true"
					className="flex-1 self-center mb-1 border-b border-dotted border-amber-900/15 dark:border-amber-200/10"
				/>
				<span className="font-mono tabular-nums text-sm font-medium text-amber-900 dark:text-amber-100">
					{fmt(section.subtotal)}
				</span>
			</div>
		</section>
	);
}

function JournalRow({
	item,
	index,
	fmt,
}: {
	item: SalaryPayrollLineItem;
	index: number;
	fmt: (n: number) => string;
}) {
	const { t } = useTranslation();
	const date = formatLessonDate(lineItemDateRaw(item));
	const meta = formatRateMeta(item);
	const description = renderLineItemDescriptor(item.descriptor, t);
	const isPrediction = !!item.is_prediction;
	// Set by mergePerStudentRows: one journal row per lesson, N students summed.
	const mergedStudents = item.student_count_snapshot ?? 0;
	return (
		<li className="grid grid-cols-[2.25rem_5.5rem_1fr_auto] items-baseline gap-3 md:grid-cols-[2.25rem_6.5rem_1fr_auto]">
			<span className="font-mono tabular-nums text-[10px] text-muted-foreground/70">
				{String(index + 1).padStart(2, '0')}
			</span>
			<span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
				{date}
			</span>
			<span className="min-w-0">
				<span className="flex min-w-0 items-baseline gap-1.5">
					<span
						className={[
							'truncate text-sm',
							isPrediction ? 'text-muted-foreground' : 'text-foreground',
						].join(' ')}
					>
						{description}
						{mergedStudents > 1 && ` — ${t('{{n}} talaba', { n: mergedStudents })}`}
					</span>
					{isPrediction && (
						<span className="shrink-0 rounded-sm border border-dashed border-amber-700/40 px-1 py-px font-mono text-[9px] uppercase tracking-[0.14em] text-amber-700 dark:border-amber-300/40 dark:text-amber-300">
							{t('Prognoz')}
						</span>
					)}
				</span>
				{meta && (
					<span className="mt-0.5 block font-mono text-[10px] tracking-wider text-muted-foreground/80">
						{meta}
					</span>
				)}
			</span>
			<span
				className={[
					'font-mono tabular-nums text-sm',
					isPrediction
						? 'text-muted-foreground'
						: 'text-emerald-700 dark:text-emerald-400',
				].join(' ')}
			>
				{fmt(item.amount)}
			</span>
		</li>
	);
}

function ReconciliationRow({
	label,
	value,
	strong = false,
}: {
	label: string;
	value: string;
	strong?: boolean;
}) {
	return (
		<div className="flex items-baseline gap-3">
			<span
				className={[
					'text-sm',
					strong ? 'font-medium text-foreground' : 'text-muted-foreground',
				].join(' ')}
			>
				{label}
			</span>
			<span
				aria-hidden="true"
				className="flex-1 self-center mb-1 border-b border-dotted border-foreground/15"
			/>
			<span
				className={[
					'font-mono tabular-nums text-sm',
					strong ? 'font-medium text-foreground' : 'text-foreground',
				].join(' ')}
			>
				{value}
			</span>
		</div>
	);
}

type GroupedSection = {
	id: string;
	kind: 'BASE_SALARY' | 'GROUP';
	lineType: string;
	title: string;
	items: SalaryPayrollLineItem[];
	subtotal: number;
};

function groupLineItems(
	items: SalaryPayrollLineItem[],
	groupNames: Map<string, string>,
	t: (k: string, opts?: Record<string, unknown>) => string,
): GroupedSection[] {
	const baseItems = items.filter((i) => i.type === 'BASE_SALARY');
	const others = items.filter((i) => i.type !== 'BASE_SALARY');

	const sections: GroupedSection[] = [];

	if (baseItems.length > 0) {
		sections.push({
			id: 'base',
			kind: 'BASE_SALARY',
			lineType: 'BASE_SALARY',
			title: t('Bazaviy maosh'),
			items: baseItems,
			subtotal: baseItems.reduce((s, i) => s + (i.amount ?? 0), 0),
		});
	}

	// Group everything else by group_id (or by type when no group_id)
	const buckets = new Map<string, SalaryPayrollLineItem[]>();
	for (const item of others) {
		const key = item.group_id || item.type;
		const list = buckets.get(key) ?? [];
		list.push(item);
		buckets.set(key, list);
	}

	for (const [key, list] of buckets) {
		const sample = list[0];
		const groupName = sample.group_id
			? groupNames.get(sample.group_id)
			: undefined;
		sections.push({
			id: key,
			kind: 'GROUP',
			lineType: sample.type,
			title:
				groupName ||
				(sample.group_id
					? t('Guruh {{id}}…', { id: sample.group_id.slice(0, 6) })
					: typeSectionTitle(sample.type, t)),
			// Chronological — attendance and norm rows arrive as separate runs
			// from the engine and would otherwise interleave out of order.
			items: sortByLineItemDate(mergePerStudentRows(list)),
			subtotal: list.reduce((s, i) => s + (i.amount ?? 0), 0),
		});
	}

	return sections;
}

function sortByLineItemDate(
	items: SalaryPayrollLineItem[],
): SalaryPayrollLineItem[] {
	return [...items].sort((a, b) => {
		const aTime = parseLineItemDate(lineItemDateRaw(a))?.getTime();
		const bTime = parseLineItemDate(lineItemDateRaw(b))?.getTime();
		if (aTime == null && bTime == null) return 0;
		if (aTime == null) return 1; // undated rows sink to the bottom
		if (bTime == null) return -1;
		return aTime - bTime;
	});
}

/** Pay types that emit one engine row per student per lesson. */
const PER_STUDENT_TYPES = new Set(['REVENUE_SHARE', 'PER_STUDENT']);

/**
 * Collapse per-student rows of the SAME lesson into one journal row: amount
 * summed, `student_count_snapshot` = number of students. The engine pays the
 * teacher from each student, so a 2-student lesson is genuinely two line
 * items — but in the journal that read as a duplicated date.
 */
function mergePerStudentRows(
	items: SalaryPayrollLineItem[],
): SalaryPayrollLineItem[] {
	const merged: SalaryPayrollLineItem[] = [];
	const byLesson = new Map<string, SalaryPayrollLineItem>();
	for (const item of items) {
		if (!PER_STUDENT_TYPES.has(item.type) || !item.student_id) {
			merged.push(item);
			continue;
		}
		const key = `${item.type}|${item.attendance_date_id ?? lineItemDateRaw(item) ?? ''}`;
		const existing = byLesson.get(key);
		if (!existing) {
			const clone = { ...item, student_count_snapshot: 1 };
			byLesson.set(key, clone);
			merged.push(clone);
		} else {
			existing.amount = (existing.amount ?? 0) + (item.amount ?? 0);
			existing.student_count_snapshot = (existing.student_count_snapshot ?? 1) + 1;
		}
	}
	return merged;
}

/** Date for a line item: lesson_date, else the descriptor's day (HOURLY/NORM rows). */
function lineItemDateRaw(item: SalaryPayrollLineItem): string | undefined {
	if (item.lesson_date) return item.lesson_date;
	const descriptor = item.descriptor as { date?: string } | undefined;
	return descriptor?.date;
}

/**
 * Parse "DD.MM.YYYY[ HH:mm]" (API contract) or ISO "YYYY-MM-DD". The DD.MM
 * regex MUST run before `new Date(raw)`: V8 reads "03.06.2026" as US
 * MM.DD.YYYY, silently swapping day/month for days ≤ 12 (rendered "06/12")
 * while days > 12 fell through to the regex ("13.06").
 */
function parseLineItemDate(raw: string | undefined): Date | null {
	if (!raw) return null;
	const dotted = raw.match(/^(\d{2})\.(\d{2})\.(\d{4})/);
	if (dotted) {
		return new Date(Number(dotted[3]), Number(dotted[2]) - 1, Number(dotted[1]));
	}
	const iso = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
	if (iso) return new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
	const native = new Date(raw);
	return Number.isNaN(native.getTime()) ? null : native;
}

function formatLessonDate(raw: string | undefined): string {
	const parsed = parseLineItemDate(raw);
	if (!parsed) return '—';
	// Always DD.MM — one format for every row regardless of locale.
	const day = String(parsed.getDate()).padStart(2, '0');
	const month = String(parsed.getMonth() + 1).padStart(2, '0');
	return `${day}.${month}`;
}

function formatRateMeta(item: SalaryPayrollLineItem): string | null {
	if (item.type === 'BASE_SALARY') {
		return `${item.quantity} × ${formatNumber(item.rate_snapshot)}`;
	}
	if (item.type === 'REVENUE_SHARE') {
		const pct = Math.round((item.rate_snapshot ?? 0) * 100);
		const students = item.student_count_snapshot ?? 0;
		// quantity is the per-student base; merged rows multiply by headcount.
		return students > 1
			? `${pct}% × ${formatNumber(item.quantity)} × ${students}`
			: `${pct}% × ${formatNumber(item.quantity)}`;
	}
	return null;
}

function formatNumber(n: number) {
	return new Intl.NumberFormat('uz-UZ', { maximumFractionDigits: 2 }).format(n);
}

function typeChipLabel(type: string, t: (k: string) => string): string {
	switch (type) {
		case 'REVENUE_SHARE':
			return t('Foiz');
		case 'HOURLY':
		case 'HOURLY_RATE':
			return t('Soatlik');
		case 'PER_LESSON':
			return t('Darslik');
		case 'PER_STUDENT':
		case 'FIXED_PER_STUDENT_MONTHLY':
			return t('Talaba');
		case 'ADVANCE_DEDUCTION':
			return t('Avans');
		case 'MANUAL_BONUS':
			return t('Bonus');
		case 'MANUAL_PENALTY':
			return t('Jarima');
		default:
			return type;
	}
}

function typeSectionTitle(type: string, t: (k: string) => string): string {
	switch (type) {
		case 'ADVANCE_DEDUCTION':
			return t("To'langan avans");
		case 'MANUAL_BONUS':
			return t('Bonus');
		case 'MANUAL_PENALTY':
			return t('Jarima');
		case 'BASE_SALARY':
			return t('Bazaviy maosh');
		case 'HOURLY':
		case 'HOURLY_RATE':
			return t('Soatlik tarif');
		case 'PER_LESSON':
			return t('Darslar uchun');
		case 'PER_STUDENT':
		case 'FIXED_PER_STUDENT_MONTHLY':
			return t("O'quvchilar uchun");
		case 'REVENUE_SHARE':
			return t('Foiz ulush');
		default:
			return type;
	}
}
