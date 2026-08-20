import {
	Card,
	CardContent,
	CardFooter,
	CardHeader,
	DatePickerIcon,
	EllipsesText,
	cn,
} from '@esm-front/shared-ui';
import type { TStudentCoin } from '@esm-front/shared/types';
import {
	formatCreatedAtWithTime,
	formatDateLocal,
	formatNumberWithSpace,
} from '@esm-front/shared/utils';
import {
	Activity,
	BookOpen,
	Clock,
	Coins,
	Minus,
	Sparkles,
	TrendingDown,
	TrendingUp,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface Props {
	readonly coin: TStudentCoin;
	readonly index?: number;
}

export function StudentCoinCard({ coin, index = 0 }: Props) {
	const { t } = useTranslation();

	const amount = coin?.coin ?? 0;
	const isNegative = amount < 0;
	const isPositive = amount > 0;

	const tone = isNegative ? 'negative' : isPositive ? 'positive' : 'neutral';

	const toneStyles = {
		positive: {
			bar: 'bg-gradient-to-b from-emerald-400 via-emerald-500 to-teal-600',
			tile:
				'bg-gradient-to-br from-emerald-50 to-emerald-100 text-emerald-600 ring-emerald-200/60 dark:from-emerald-500/10 dark:to-emerald-500/5 dark:text-emerald-300 dark:ring-emerald-400/20',
			amount: 'text-emerald-600 dark:text-emerald-400',
			glow: 'from-emerald-400/10 via-emerald-400/0 to-transparent',
			Icon: TrendingUp,
			sign: '+',
		},
		negative: {
			bar: 'bg-gradient-to-b from-rose-400 via-rose-500 to-red-600',
			tile:
				'bg-gradient-to-br from-rose-50 to-rose-100 text-rose-600 ring-rose-200/60 dark:from-rose-500/10 dark:to-rose-500/5 dark:text-rose-300 dark:ring-rose-400/20',
			amount: 'text-rose-600 dark:text-rose-400',
			glow: 'from-rose-400/10 via-rose-400/0 to-transparent',
			Icon: TrendingDown,
			sign: '',
		},
		neutral: {
			bar: 'bg-gradient-to-b from-slate-300 to-slate-400',
			tile:
				'bg-gradient-to-br from-slate-50 to-slate-100 text-slate-600 ring-slate-200/60 dark:from-slate-500/10 dark:to-slate-500/5 dark:text-slate-300 dark:ring-slate-400/20',
			amount: 'text-foreground',
			glow: 'from-slate-400/10 via-slate-400/0 to-transparent',
			Icon: Minus,
			sign: '',
		},
	}[tone];

	const TrendIcon = toneStyles.Icon;

	const creatorName =
		`${coin?.created_by?.first_name ?? ''} ${coin?.created_by?.last_name ?? ''}`.trim();
	const creatorInitials = creatorName
		.split(/\s+/)
		.filter(Boolean)
		.slice(0, 2)
		.map((chunk) => chunk[0]?.toUpperCase())
		.join('');

	const hasDescription = Boolean(coin?.description);
	const breakdown = coin?.student_attendance_coins;

	return (
		<Card
			className={cn(
				'group relative flex flex-col overflow-hidden rounded-2xl border-border/60',
				'bg-card/80 backdrop-blur-sm shadow-[0_1px_2px_rgba(15,23,42,0.04)]',
				'transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[0_20px_40px_-20px_rgba(15,23,42,0.18)]',
				'fade-in-0 slide-in-from-bottom-2 animate-in fill-mode-backwards',
			)}
			style={{ animationDelay: `${Math.min(index, 12) * 45}ms` }}
		>
			{/* Left accent bar — the sign of the transaction at a glance */}
			<div
				aria-hidden
				className={cn(
					'absolute top-0 bottom-0 left-0 w-1 rounded-r-full',
					toneStyles.bar,
				)}
			/>

			{/* Ambient glow in the top-right corner */}
			<div
				aria-hidden
				className={cn(
					'pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full blur-3xl bg-gradient-to-br opacity-70 transition-opacity duration-500 group-hover:opacity-100',
					toneStyles.glow,
				)}
			/>

			<CardHeader className="relative z-10 flex flex-row items-start justify-between gap-4 space-y-0 p-5 pb-3">
				<div className="min-w-0 space-y-1">
					<div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
						<Coins className="h-3 w-3" />
						<span>{t("Balans o'zgarishi")}</span>
					</div>
					<div
						className={cn(
							'flex items-baseline gap-1.5 font-semibold text-3xl leading-none tracking-tight tabular-nums md:text-4xl',
							toneStyles.amount,
						)}
					>
						<span>
							{toneStyles.sign}
							{formatNumberWithSpace(amount)}
						</span>
						<span className="font-medium text-[13px] text-muted-foreground">
							{t('coins')}
						</span>
					</div>
				</div>

				<div
					className={cn(
						'flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ring-1 shadow-sm transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3',
						toneStyles.tile,
					)}
				>
					<TrendIcon className="h-5 w-5" strokeWidth={2.25} />
				</div>
			</CardHeader>

			<CardContent className="relative z-10 flex-1 space-y-3 p-5 pt-2">
				{hasDescription ? (
					<div className="relative overflow-hidden rounded-xl border border-border/60 bg-muted/40 p-3 text-sm leading-relaxed">
						<div className="absolute top-2 right-2 text-muted-foreground/40">
							<Sparkles className="h-3.5 w-3.5" />
						</div>
						<EllipsesText name={coin?.description ?? ''} />
					</div>
				) : (
					<div className="grid grid-cols-3 divide-x divide-border/60 rounded-xl border border-border/60 bg-muted/30">
						<StatCell
							icon={<BookOpen className="h-3.5 w-3.5" />}
							label={t('Amaliyot')}
							value={String(
								formatNumberWithSpace(breakdown?.score_for_practice ?? 0) ?? 0,
							)}
						/>
						<StatCell
							icon={<Activity className="h-3.5 w-3.5" />}
							label={t('Faollik')}
							value={String(
								formatNumberWithSpace(breakdown?.score_for_activeness ?? 0) ?? 0,
							)}
						/>
						<StatCell
							icon={<Sparkles className="h-3.5 w-3.5" />}
							label={t('Uy vazifa')}
							value={String(
								formatNumberWithSpace(breakdown?.score_for_homework ?? 0) ?? 0,
							)}
						/>
					</div>
				)}
			</CardContent>

			<CardFooter className="relative z-10 mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-border/60 p-5 pt-3">
				<div className="flex min-w-0 items-center gap-2">
					<div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-lavender text-[11px] font-semibold text-primary ring-1 ring-primary/15">
						{creatorInitials || '—'}
					</div>
					<span className="truncate font-medium text-xs text-foreground/80">
						{creatorName || t("Noma'lum")}
					</span>
				</div>

				<div className="flex items-center gap-3 text-[11px] font-medium text-muted-foreground tabular-nums">
					<span className="flex items-center gap-1">
						<DatePickerIcon className="h-3.5 w-3.5" />
						{formatDateLocal(coin?.created_at)}
					</span>
					<span className="h-3 w-px bg-border" />
					<span className="flex items-center gap-1">
						<Clock className="h-3.5 w-3.5" />
						{formatCreatedAtWithTime(coin?.created_at)}
					</span>
				</div>
			</CardFooter>
		</Card>
	);
}

interface StatCellProps {
	readonly icon: React.ReactNode;
	readonly label: string;
	readonly value: string;
}

function StatCell({ icon, label, value }: StatCellProps) {
	return (
		<div className="flex flex-col items-center gap-1 px-2 py-3 text-center">
			<span className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
				{icon}
				{label}
			</span>
			<span className="font-semibold text-sm tabular-nums text-foreground">
				{value}
			</span>
		</div>
	);
}
