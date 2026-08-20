import { cn } from '@esm-front/shared-ui';
import type { ReactNode } from 'react';

/** Display serif already loaded app-wide (globals.css) — used for headings. */
export const DISPLAY_FONT = '"Fraunces", Georgia, "Times New Roman", serif';

/**
 * Shared editorial shell for the student homework submission pages (text & file).
 * Owns the page width + atmosphere in ONE place so both homework types stay
 * visually identical — change the width here and both pages follow.
 */
export function HomeworkCanvas({
	isDisabled,
	fullHeight,
	children,
}: {
	readonly isDisabled?: boolean;
	/** Test-taking surface: fill the viewport height edge-to-edge instead of a
	 * centered card. Used by the quiz so its content reaches the screen bottom. */
	readonly fullHeight?: boolean;
	readonly children: ReactNode;
}) {
	return (
		<article
			aria-disabled={isDisabled}
			className={cn(
				'relative overflow-hidden border border-border/70 bg-background',
				'shadow-[0_1px_0_0_hsl(var(--border)),0_24px_60px_-32px_hsl(var(--primary)/0.28)]',
				fullHeight
					? 'flex h-[100dvh] w-full flex-col rounded-2xl'
					: 'mx-auto w-full max-w-5xl rounded-3xl',
				isDisabled && 'pointer-events-none select-none opacity-60',
			)}
		>
			{/* Atmosphere: a soft lavender glow anchored top-right + a hairline top rule. */}
			<div
				aria-hidden
				className="pointer-events-none absolute inset-0"
				style={{
					backgroundImage:
						'radial-gradient(120% 90% at 100% -10%, hsl(var(--primary) / 0.10), transparent 55%)',
				}}
			/>
			<div
				aria-hidden
				className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent"
			/>
			{children}
		</article>
	);
}

/** Numbered, serif step marker + tracked label — the editorial spine of the page. */
export function Eyebrow({
	step,
	label,
}: {
	readonly step: string;
	readonly label: string;
}) {
	return (
		<div className="flex items-center gap-3">
			<span
				style={{ fontFamily: DISPLAY_FONT }}
				className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/[0.07] text-base font-medium text-primary ring-1 ring-inset ring-primary/15"
			>
				{step}
			</span>
			<span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
				{label}
			</span>
		</div>
	);
}
