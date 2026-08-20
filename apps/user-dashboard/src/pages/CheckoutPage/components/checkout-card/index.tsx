import { useLocale } from '@esm-front/shared/hooks';
import { Badge, EllipsesText, cn } from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { CashType } from '@esm-front/shared/types';
import { formatCreatedAt, formatCurrency } from '@esm-front/shared/utils';
import { CrownIcon, Pencil, Trash2Icon } from 'lucide-react';
import { type CSSProperties, type MouseEvent, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { useDeleteCash } from '../../_hooks/useDeleteCash';

interface Props {
	readonly cashRegisterResult: CashType;
	readonly setActions: SetPageActions;
}

export function CheckOutCard({ cashRegisterResult, setActions }: Props) {
	const { t } = useTranslation();
	const { currentLanguage, currentLocalDateStringLang } = useLocale();

	const [, setId] = useQueryState('id', parseAsString);
	const { handleDelete, isPending } = useDeleteCash();

	const isMain = !!cashRegisterResult?.is_main;

	function handleEdit(id: string) {
		setId(id);
		setActions({ isOpen: true, type: 'update' });
	}

	const handlePointerMove = useCallback((e: MouseEvent<HTMLDivElement>) => {
		const target = e.currentTarget;
		const rect = target.getBoundingClientRect();
		const x = ((e.clientX - rect.left) / rect.width) * 100;
		const y = ((e.clientY - rect.top) / rect.height) * 100;
		target.style.setProperty('--mx', `${x}%`);
		target.style.setProperty('--my', `${y}%`);
	}, []);

	const auroraStyle: CSSProperties = {
		backgroundImage: isMain
			? 'radial-gradient(120% 140% at var(--mx,20%) var(--my,10%), hsl(var(--primary) / 0.9), hsl(263 70% 40%) 55%, hsl(250 60% 20%) 100%)'
			: undefined,
	};

	return (
		<article
			onMouseMove={isMain ? handlePointerMove : undefined}
			style={auroraStyle}
			className={cn(
				'group/card relative isolate min-w-[22rem] max-w-[26rem] overflow-hidden rounded-2xl border border-white/5 p-[1px] transition-all duration-500',
				isMain
					? 'text-white shadow-[0_20px_60px_-20px_hsl(var(--primary)/0.55)] hover:shadow-[0_25px_80px_-15px_hsl(var(--primary)/0.75)]'
					: 'bg-gradient-to-br from-slate-200/80 via-slate-100 to-white text-foreground shadow-[0_10px_30px_-20px_rgb(15_23_42_/_0.25)] hover:shadow-[0_18px_50px_-20px_rgb(15_23_42_/_0.35)] dark:from-slate-800 dark:via-slate-900 dark:to-slate-950 dark:text-foreground',
			)}
		>
			{isMain && (
				<>
					<span
						aria-hidden="true"
						className="absolute inset-0 -z-10 opacity-60 mix-blend-screen"
						style={{
							backgroundImage:
								'radial-gradient(1px 1px at 20% 30%, rgba(255,255,255,0.6), transparent 60%), radial-gradient(1px 1px at 70% 65%, rgba(255,255,255,0.5), transparent 60%), radial-gradient(1.5px 1.5px at 45% 85%, rgba(255,255,255,0.4), transparent 60%)',
						}}
					/>
					<span
						aria-hidden="true"
						className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-white/20 blur-3xl"
					/>
				</>
			)}

			<div
				className={cn(
					'relative flex h-full flex-col justify-between gap-3 rounded-[15px] px-4 py-3',
					isMain
						? 'bg-[linear-gradient(180deg,rgba(255,255,255,0.04),rgba(0,0,0,0.12))] backdrop-blur-[2px]'
						: 'bg-white/70 dark:bg-slate-900/50',
				)}
			>
				<header className="flex items-start justify-between gap-3">
					<div className="min-w-0 flex-1">
						<p
							className={cn(
								'mb-0.5 flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em]',
								isMain ? 'text-white/70' : 'text-muted-foreground',
							)}
						>
							<span
								className={cn(
									'inline-block h-1.5 w-1.5 rounded-full',
									isMain
										? 'bg-emerald-300 shadow-[0_0_8px_rgb(110,231,183)]'
										: 'bg-emerald-500/80',
								)}
							/>
							{t('Kassa')}
						</p>
						<EllipsesText
							name={cashRegisterResult?.name}
							side="bottom"
							className="font-semibold text-[15px] leading-tight tracking-tight"
							align="start"
						/>
					</div>

					{isMain && (
						<Badge
							variant="outline"
							className="shrink-0 border-white/30 bg-white/15 text-white backdrop-blur-sm"
						>
							<CrownIcon className="mr-1 h-3.5 w-3.5" />
							{t('Asosiy')}
						</Badge>
					)}
				</header>

				<div>
					<p
						className={cn(
							'mb-0.5 text-[9px] font-medium uppercase tracking-[0.2em]',
							isMain ? 'text-white/60' : 'text-muted-foreground/80',
						)}
					>
						{t('Balans')}
					</p>
					<p
						className={cn(
							'font-mono text-[1.4rem] font-medium leading-none tracking-tight tabular-nums',
							isMain ? 'text-white' : 'text-foreground',
						)}
					>
						{formatCurrency(
							cashRegisterResult?.balance,
							currentLocalDateStringLang,
							'UZS',
							0,
						)}
					</p>
				</div>

				<footer
					className={cn(
						'flex items-center justify-between border-t pt-2',
						isMain ? 'border-white/15' : 'border-slate-200/80 dark:border-slate-800',
					)}
				>
					<p
						className={cn(
							'text-xs',
							isMain ? 'text-white/70' : 'text-muted-foreground',
						)}
					>
						{formatCreatedAt(cashRegisterResult?.created_at, currentLanguage)}
					</p>

					<div className="flex items-center gap-1 opacity-80 transition group-hover/card:opacity-100">
						<button
							onClick={() => handleDelete(cashRegisterResult?.id)}
							type="button"
							title={t('Delete')}
							disabled={isPending}
							className={cn(
								'rounded-lg p-1.5 transition-all hover:scale-105',
								isMain
									? 'hover:bg-white/15 hover:text-rose-200'
									: 'hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-500/10',
							)}
						>
							<Trash2Icon className="h-4 w-4" />
						</button>
						<button
							type="button"
							title={t('Edit')}
							onClick={() => handleEdit(cashRegisterResult?.id)}
							className={cn(
								'rounded-lg p-1.5 transition-all hover:scale-105',
								isMain ? 'hover:bg-white/15' : 'hover:bg-primary/10 hover:text-primary',
							)}
						>
							<Pencil className="h-4 w-4" />
						</button>
					</div>
				</footer>
			</div>
		</article>
	);
}
