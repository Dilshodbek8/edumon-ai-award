import type { SalaryCalculationResult } from '@esm-front/shared/types';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

type Props = {
	readonly results: SalaryCalculationResult[];
	readonly period: { from?: Date; to?: Date };
	readonly aggregateHash?: string;
	readonly isLoading?: boolean;
};

/**
 * Quarterly-ledger style hero strip. Aggregates the calculation across every
 * staff result and stages it as a private-bank statement: a giant tabular
 * total flanked by an editorial italic label, with supporting line items
 * marching beneath separated by thin saffron rules.
 */
export function PayrollSummaryStrip({
	results,
	period,
	aggregateHash,
	isLoading,
}: Props) {
	const { t, i18n } = useTranslation();

	const staffCount = results.length;
	const grandTotal = results.reduce((acc, r) => acc + (r.net_amount ?? 0), 0);

	const periodLabel = formatPeriod(period.from, period.to, i18n.language);
	const issueStamp = formatIssueStamp(period.to ?? period.from, i18n.language);

	return (
		<motion.section
			initial={{ opacity: 0, y: 12 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
			aria-label={t('Maoshlar xulosasi')}
			className="relative mb-5 overflow-hidden rounded-3xl border border-amber-900/10 bg-[radial-gradient(ellipse_at_top_right,_rgba(245,200,120,0.18),_transparent_55%),linear-gradient(180deg,_hsl(var(--background))_0%,_rgba(255,247,232,0.55)_100%)] shadow-[0_1px_2px_rgba(0,0,0,0.04),0_30px_60px_-40px_rgba(180,120,30,0.35)] dark:border-amber-200/10 dark:bg-[radial-gradient(ellipse_at_top_right,_rgba(245,200,120,0.08),_transparent_55%),linear-gradient(180deg,_hsl(var(--background))_0%,_rgba(60,40,15,0.4)_100%)]"
		>
			{/* Ornamental top rule with corner ticks */}
			<div className="pointer-events-none absolute inset-x-6 top-0 flex items-center">
				<span className="block h-px flex-1 bg-gradient-to-r from-transparent via-amber-700/25 to-transparent dark:via-amber-200/15" />
			</div>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute left-6 top-3 h-2 w-2 border-l border-t border-amber-700/40 dark:border-amber-200/30"
			/>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute right-6 top-3 h-2 w-2 border-r border-t border-amber-700/40 dark:border-amber-200/30"
			/>

			<div className="px-6 pt-9 pb-6 md:px-10 md:pt-11 md:pb-7">
				{/* Issue + grand total */}
				<div className="flex flex-col">
					<div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
						<span className="text-base text-amber-900/80 dark:text-amber-200/80">
							{t('Maosh hisob-kitobi')}
						</span>
						<span
							aria-hidden="true"
							className="hidden h-3 w-px bg-amber-900/20 dark:bg-amber-200/20 md:inline-block"
						/>
						<span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
							№ {issueStamp}
						</span>
					</div>

					<div className="mt-1 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
						{t('Davr')} · {periodLabel}
					</div>

					<motion.div
						key={grandTotal}
						initial={{ opacity: 0, y: 6 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.55, delay: 0.12 }}
						className="mt-5 flex items-baseline gap-2"
					>
						<span className="font-mono text-base text-amber-900/60 dark:text-amber-200/60">
							UZS
						</span>
						<span className="font-mono tabular-nums text-4xl font-medium leading-none text-amber-900 md:text-[44px] lg:text-5xl dark:text-amber-100">
							{isLoading ? '—' : fmtPlain(grandTotal)}
						</span>
					</motion.div>

					<p className="mt-3 max-w-md text-sm text-muted-foreground">
						{staffCount > 0
							? t(
									"{{count}} ta xodim uchun yig'ma to'lov majburiyati. Tasdiqlashdan oldin tekshiring.",
									{ count: staffCount },
								)
							: t(
									"Davr tanlang — hisob-kitob avtomatik ishga tushadi va xodimlar bo'yicha tafsilot pastda paydo bo'ladi.",
								)}
					</p>
				</div>
			</div>

			{/* Decorative bottom marquee — verification stamp lives here */}
			<div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-amber-900/10 bg-amber-50/40 px-6 py-2.5 md:px-10 dark:border-amber-200/10 dark:bg-amber-950/20">
				<span
					aria-hidden="true"
					className="inline-block h-1.5 w-1.5 rotate-45 bg-amber-700/50 dark:bg-amber-200/40"
				/>
				<span className="font-mono text-[10px] uppercase tracking-[0.28em] text-amber-900/70 dark:text-amber-200/70">
					{t("To'lov hujjati")} · {t('Qoralama')}
				</span>
				{aggregateHash && (
					<>
						<span
							aria-hidden="true"
							className="hidden h-3 w-px bg-amber-900/15 md:inline-block dark:bg-amber-200/15"
						/>
						<span
							className="font-mono text-[10px] uppercase tracking-[0.22em] text-amber-900/60 dark:text-amber-200/60"
							title={aggregateHash}
						>
							REF · {aggregateHash.slice(0, 8)}…{aggregateHash.slice(-4)}
						</span>
					</>
				)}
				<span
					aria-hidden="true"
					className="ml-auto block h-px flex-1 max-w-[28%] bg-gradient-to-r from-transparent via-amber-700/20 to-transparent dark:via-amber-200/15"
				/>
				<span className="text-[11px] text-amber-900/70 dark:text-amber-200/70">
					{t('imzogacha qoralama hisoblanadi')}
				</span>
			</div>
		</motion.section>
	);
}

function fmtPlain(n: number) {
	// Render the hero number without the currency suffix so we can stage "UZS"
	// as a separate small mark to the left, like a financial publication.
	return new Intl.NumberFormat('uz-UZ', {
		maximumFractionDigits: 0,
	}).format(Math.round(n));
}

function formatPeriod(
	from: Date | undefined,
	to: Date | undefined,
	locale: string,
) {
	if (!from || !to) return '—';
	// Some locales (notably uz) render 'short' months as opaque codes ("M04"),
	// so we fall back to numeric DD.MM for a readable, ledger-friendly look.
	const useNumeric = locale?.startsWith('uz');
	const opts: Intl.DateTimeFormatOptions = useNumeric
		? { day: '2-digit', month: '2-digit' }
		: { day: '2-digit', month: 'short' };
	const f = new Intl.DateTimeFormat(locale, opts).format(from);
	const tt = new Intl.DateTimeFormat(locale, {
		...opts,
		year: 'numeric',
	}).format(to);
	return `${f} — ${tt}`;
}

function formatIssueStamp(d: Date | undefined, locale: string) {
	if (!d) return '—';
	const month = new Intl.DateTimeFormat(locale, { month: '2-digit' }).format(d);
	const year = d.getFullYear();
	return `${year}.${month}`;
}
