import { Card } from '@esm-front/shared-ui';
import type { SalaryCalculationResult } from '@esm-front/shared/types';
import { formatCurrency } from '@esm-front/shared/utils';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

type Props = {
	readonly result: SalaryCalculationResult;
};

/**
 * Per-staff salary summary.
 *
 * Hero total at the top, two supporting contributors (worker retainer / group
 * earnings) below it, and a financial-statement-style per-group breakdown.
 * Tabular currency figures (IBM Plex Mono) keep numbers visually aligned;
 * a single saffron accent on the hero anchors the page without shouting.
 */
export function SalaryStaffSummaryCard({ result }: Props) {
	const { t } = useTranslation();
	const fmt = (n: number) => formatCurrency(n, 'uz-UZ', 'UZS', 0);

	const fixed = result.breakdown?.worker_component?.fixed ?? 0;
	const attendanceHourly =
		result.breakdown?.worker_component?.attendance_hourly ?? 0;
	const workerTotal = result.breakdown?.worker_component?.total ?? 0;
	const groupComponents = result.breakdown?.group_components ?? [];
	const groupsTotal = result.breakdown?.group_components_total ?? 0;
	const total = workerTotal + groupsTotal;

	const fullName =
		[result.staff?.first_name, result.staff?.last_name]
			.filter(Boolean)
			.join(' ') || t('Xodim');

	return (
		<Card className="mt-4 overflow-hidden border-none bg-gradient-to-b from-background to-amber-50/30 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_32px_-12px_rgba(180,120,30,0.18)] dark:from-background dark:to-amber-950/10 dark:shadow-[0_1px_2px_rgba(0,0,0,0.4),0_8px_32px_-12px_rgba(255,200,80,0.08)]">
			<div className="px-6 pt-6 pb-2">
				<motion.div
					initial={{ opacity: 0, y: 8 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
				>
					<div className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
						{t('Ish haqi xulosasi')}
					</div>
					<div className="mt-1 font-medium text-foreground text-lg">{fullName}</div>
				</motion.div>
			</div>

			{/* Hero total */}
			<motion.div
				className="px-6 py-5 border-y border-amber-900/5 dark:border-amber-100/5"
				initial={{ opacity: 0 }}
				animate={{ opacity: 1 }}
				transition={{ duration: 0.5, delay: 0.08 }}
			>
				<div className="flex items-baseline justify-between gap-4">
					<span className="font-serif italic text-base text-muted-foreground">
						{t('Jami')}
					</span>
					<motion.span
						key={total}
						initial={{ opacity: 0, x: 6 }}
						animate={{ opacity: 1, x: 0 }}
						transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
						className="font-mono tabular-nums text-3xl md:text-4xl font-medium text-amber-900 dark:text-amber-200"
					>
						{fmt(total)}
					</motion.span>
				</div>
			</motion.div>

			{/* Two contributing rows */}
			<motion.div
				className="divide-y divide-border/60"
				initial="hidden"
				animate="visible"
				variants={{
					hidden: {},
					visible: { transition: { staggerChildren: 0.05, delayChildren: 0.16 } },
				}}
			>
				<ContributorRow
					label={t("Qat'iy maosh")}
					value={fmt(workerTotal)}
					footnote={
						(fixed > 0 || attendanceHourly > 0) && (
							<>
								{fixed > 0 && (
									<span>
										{t('Bazaviy')}{' '}
										<span className="font-mono tabular-nums">{fmt(fixed)}</span>
									</span>
								)}
								{fixed > 0 && attendanceHourly > 0 && (
									<span className="mx-2 text-border">·</span>
								)}
								{attendanceHourly > 0 && (
									<span>
										{t('Soatlik (davomat)')}{' '}
										<span className="font-mono tabular-nums">
											{fmt(attendanceHourly)}
										</span>
									</span>
								)}
							</>
						)
					}
				/>
				<ContributorRow label={t('Guruhlar bo’yicha')} value={fmt(groupsTotal)} />
			</motion.div>

			{/* Per-group breakdown — financial-statement style */}
			{groupComponents.length > 0 && (
				<motion.div
					className="px-6 py-5 bg-muted/20 dark:bg-muted/10"
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					transition={{ duration: 0.4, delay: 0.32 }}
				>
					<div className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground mb-3">
						{t('Guruhlar kesimida')}
					</div>
					<ul className="space-y-2.5">
						{groupComponents.map((g) => (
							<li key={g.group_id} className="flex items-baseline gap-3">
								<div className="min-w-0 flex-shrink-0">
									<div className="text-sm font-medium text-foreground truncate">
										{g.group_name || t('Guruh')}
									</div>
									<div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-muted-foreground">
										<span className="rounded-sm bg-foreground/5 px-1.5 py-0.5 font-mono uppercase tracking-wider">
											{labelForType(g.type, t)}
										</span>
										<span>·</span>
										<span>
											{g.source === 'GROUP_OVERRIDE'
												? t('Guruh sozlamasi')
												: t('Xodim sozlamasi')}
										</span>
									</div>
								</div>
								<div
									className="flex-1 self-center mb-2 border-b border-dotted border-foreground/15"
									aria-hidden="true"
								/>
								<div className="font-mono tabular-nums text-sm font-medium text-foreground">
									{fmt(g.amount)}
								</div>
							</li>
						))}
					</ul>
				</motion.div>
			)}
		</Card>
	);
}

function ContributorRow({
	label,
	value,
	footnote,
}: {
	label: string;
	value: string;
	footnote?: React.ReactNode;
}) {
	return (
		<motion.div
			className="px-6 py-3.5"
			variants={{
				hidden: { opacity: 0, y: 4 },
				visible: { opacity: 1, y: 0 },
			}}
			transition={{ duration: 0.3 }}
		>
			<div className="flex items-baseline justify-between gap-4">
				<span className="text-sm text-muted-foreground">{label}</span>
				<span className="font-mono tabular-nums text-base font-medium text-foreground">
					{value}
				</span>
			</div>
			{footnote && (
				<div className="mt-1 text-[11px] text-muted-foreground">{footnote}</div>
			)}
		</motion.div>
	);
}

/**
 * Compress backend type slugs into UI-friendly labels. Falls back to the raw
 * slug when an unknown type is encountered.
 */
function labelForType(
	type: string | undefined,
	t: (s: string) => string,
): string {
	switch (type) {
		case 'FIXED_SALARY':
			return t('Qat’iy');
		case 'PERCENTAGE_FROM_STUDENT':
			return t('Foiz');
		case 'FIXED_PER_STUDENT_MONTHLY':
			return t('Talaba');
		case 'HOURLY_RATE':
			return t('Soatlik');
		default:
			return type ?? '—';
	}
}
