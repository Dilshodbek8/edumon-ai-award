import { Skeleton, cn } from '@esm-front/shared-ui';
import type React from 'react';
import { type FC, type ReactNode, useMemo } from 'react';

interface StatsCardProps extends React.HTMLAttributes<HTMLDivElement> {
	title: string;
	value: string;
	helperText?: string;
	className?: string;
	loading?: boolean;
	icon?: ReactNode;
	accent?: 'amber' | 'ink' | 'moss' | 'plum';
	eyebrow?: string;
}

const accentMap: Record<NonNullable<StatsCardProps['accent']>, string> = {
	amber: 'before:bg-amber-500 text-amber-600 dark:text-amber-400',
	ink: 'before:bg-foreground text-foreground',
	moss: 'before:bg-emerald-600 text-emerald-700 dark:text-emerald-400',
	plum: 'before:bg-rose-500 text-rose-600 dark:text-rose-400',
};

export const StatsCard: FC<StatsCardProps> = (props) => {
	const {
		title,
		value,
		icon,
		helperText = '',
		loading,
		className = '',
		accent = 'ink',
		eyebrow,
		...rest
	} = props;

	const content = useMemo(() => {
		return (
			<div
				className={cn(
					'group relative flex h-full flex-col justify-between overflow-hidden',
					'rounded-none border border-border/70 bg-background px-6 pt-7 pb-6',
					'transition-[border-color,transform] duration-300 ease-out',
					'hover:-translate-y-[2px] hover:border-foreground/40',
					'before:absolute before:left-0 before:top-0 before:h-full before:w-[3px]',
					'before:opacity-90 before:transition-transform before:duration-500',
					'before:origin-top before:scale-y-[0.35] hover:before:scale-y-100',
					accentMap[accent],
					className,
				)}
			>
				{/* faint grid texture */}
				<div
					aria-hidden
					className="pointer-events-none absolute inset-0 opacity-[0.035] [background-image:linear-gradient(to_right,currentColor_1px,transparent_1px),linear-gradient(to_bottom,currentColor_1px,transparent_1px)] [background-size:22px_22px]"
				/>

				<div className="relative z-10 flex items-start justify-between gap-4">
					<div className="flex flex-col gap-1.5">
						{eyebrow && (
							<span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground/80">
								{eyebrow}
							</span>
						)}
						<span className="max-w-[18ch] font-medium text-[13px] leading-snug text-foreground/90">
							{title}
						</span>
					</div>
					{icon && (
						<span
							className={cn(
								'flex h-9 w-9 items-center justify-center rounded-full',
								'border border-border/70 bg-background/80 backdrop-blur',
								'[&_svg]:h-4 [&_svg]:w-4',
							)}
						>
							{icon}
						</span>
					)}
				</div>

				<div className="relative z-10 mt-8 flex items-baseline gap-2">
					{loading ? (
						<Skeleton className="h-10 w-20" />
					) : (
						<span
							className={cn(
								'font-serif text-5xl leading-none tracking-tight',
								'tabular-nums [font-variant-numeric:tabular-nums]',
							)}
						>
							{value}
						</span>
					)}
				</div>

				{helperText && (
					<p className="relative z-10 mt-4 max-w-[32ch] text-[11.5px] leading-relaxed text-muted-foreground">
						{helperText}
					</p>
				)}
			</div>
		);
	}, [title, value, icon, helperText, loading, className, accent, eyebrow]);

	return (
		<div {...rest} className="h-full">
			{content}
		</div>
	);
};
