import { cn } from '@esm-front/shared-ui';
import { formatNumberWithSpace } from '@esm-front/shared/utils';
import { CoinsIcon, SparklesIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useStudentStore } from '../../../store/student-store';

export function MarketHeader() {
	const { studentData } = useStudentStore();
	const { t } = useTranslation();
	const balance = studentData?.coins ?? 0;
	const hasCoins = balance > 0;

	return (
		<header className="relative mb-6 overflow-hidden rounded-2xl border border-border/60 bg-gradient-to-br from-primary/5 via-background to-amber-500/5 p-6 dark:from-primary/10 dark:via-background dark:to-amber-500/10">
			<span
				aria-hidden
				className="pointer-events-none absolute -top-16 -right-12 h-48 w-48 rounded-full bg-amber-400/20 blur-3xl"
			/>
			<span
				aria-hidden
				className="pointer-events-none absolute -bottom-20 -left-12 h-56 w-56 rounded-full bg-primary/15 blur-3xl"
			/>

			<div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
				<div className="flex-1">
					<span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-background/80 px-3 py-1 font-medium text-[10px] uppercase tracking-[0.18em] text-muted-foreground ring-1 ring-inset ring-border/60 backdrop-blur">
						<SparklesIcon className="h-3 w-3" />
						{t('Bonus do‘koni')}
					</span>
					<h1 className="font-medium text-2xl leading-tight tracking-tight md:text-3xl">
						{t('Mahsulotlar')}
					</h1>
					<p className="mt-1.5 max-w-xl text-muted-foreground text-sm md:text-base">
						{t(
							"Bu yerda siz coinlaringizga ko'ra mahsulotlarni xarid qilishingiz mumkin.",
						)}
					</p>
				</div>

				<div
					className={cn(
						'relative flex items-center gap-4 self-start rounded-xl border bg-background/80 px-4 py-3 backdrop-blur md:self-auto',
						hasCoins ? 'border-amber-500/30' : 'border-border/60',
					)}
				>
					<span
						className={cn(
							'grid h-11 w-11 place-items-center rounded-lg',
							hasCoins
								? 'bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-[0_8px_24px_-10px_rgba(217,119,6,0.6)]'
								: 'bg-muted text-muted-foreground',
						)}
					>
						<CoinsIcon className="h-5 w-5" />
					</span>
					<div className="flex flex-col">
						<span className="font-medium text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
							{t('Coinlar')}
						</span>
						<span className="font-mono font-semibold text-2xl text-foreground tabular-nums tracking-tight">
							{formatNumberWithSpace(balance)}
						</span>
					</div>
				</div>
			</div>
		</header>
	);
}
