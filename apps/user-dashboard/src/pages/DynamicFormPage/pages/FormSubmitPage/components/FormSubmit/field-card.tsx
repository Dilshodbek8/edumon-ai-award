import { cn } from '@esm-front/shared-ui';
import type { FC, ReactNode } from 'react';

interface FieldCardProps {
	number?: number | string;
	children: ReactNode;
	className?: string;
}

export const FieldCard: FC<FieldCardProps> = ({
	number,
	children,
	className,
}) => {
	return (
		<div
			className={cn(
				'group relative rounded-xl border border-border/60 bg-background',
				'px-4 py-4 sm:rounded-2xl sm:px-6 sm:py-5',
				'transition-[box-shadow,border-color,transform] duration-300 ease-out',
				'hover:border-foreground/20 hover:shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(0,0,0,0.12)]',
				'focus-within:border-foreground/40 focus-within:shadow-[0_1px_2px_rgba(0,0,0,0.04),0_16px_40px_-16px_rgba(0,0,0,0.18)]',
				// left accent bar
				'before:pointer-events-none before:absolute before:left-0 before:top-4 before:bottom-4',
				'before:w-[2px] before:rounded-full before:bg-foreground/10',
				'before:transition-[background-color,transform,opacity] before:duration-300',
				'focus-within:before:bg-foreground focus-within:before:scale-y-100',
				'sm:before:top-5 sm:before:bottom-5',
				className,
			)}
		>
			{number !== undefined && (
				<span
					className={cn(
						'absolute -top-2 left-4 inline-flex h-[18px] items-center justify-center sm:-top-2.5 sm:left-5 sm:h-5',
						'rounded-full border border-border/60 bg-background px-1.5 sm:px-2',
						'font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground sm:text-[9.5px] sm:tracking-[0.2em]',
						'transition-colors duration-300',
						'group-focus-within:border-foreground/60 group-focus-within:text-foreground',
					)}
				>
					Q{typeof number === 'number' ? String(number).padStart(2, '0') : number}
				</span>
			)}
			{children}
		</div>
	);
};
