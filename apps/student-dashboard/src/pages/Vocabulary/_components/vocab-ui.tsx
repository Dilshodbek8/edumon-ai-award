import { cn } from '@esm-front/shared-ui';
import type { ReactNode } from 'react';

/**
 * Shared "Lexicon" design kit for the Vocabulary section — an editorial,
 * dictionary-styled language. Fraunces (loaded app-wide) for headwords, IBM
 * Plex Mono (loaded app-wide) for phonetics/labels. Violet (--primary) is used
 * as a sharp INK accent (rules, markers, active state), not a gradient wash.
 */
export const DISPLAY_FONT = '"Fraunces", Georgia, "Times New Roman", serif';
export const MONO_FONT =
	'"IBM Plex Mono", ui-monospace, SFMono-Regular, monospace';

/** Quiet, refined word-state treatment — marginalia dot + tinted label. */
export const WORD_STATE_META: Record<
	string,
	{ dot: string; text: string; ring: string }
> = {
	NEW: {
		dot: 'bg-sky-400',
		text: 'text-sky-700 dark:text-sky-300',
		ring: 'ring-sky-400/30',
	},
	LEARNING: {
		dot: 'bg-violet-400',
		text: 'text-violet-700 dark:text-violet-300',
		ring: 'ring-violet-400/30',
	},
	MEMORIZING: {
		dot: 'bg-amber-400',
		text: 'text-amber-700 dark:text-amber-300',
		ring: 'ring-amber-400/30',
	},
	MASTERED: {
		dot: 'bg-emerald-400',
		text: 'text-emerald-700 dark:text-emerald-300',
		ring: 'ring-emerald-400/30',
	},
};

/** A tracked editorial label, optionally led by a serif marker (№, A, etc.). */
export function SectionLabel({
	marker,
	children,
	className,
}: {
	marker?: ReactNode;
	children: ReactNode;
	className?: string;
}) {
	return (
		<div className={cn('flex items-center gap-2.5', className)}>
			{marker != null && (
				<span
					style={{ fontFamily: DISPLAY_FONT }}
					className="flex h-7 min-w-7 items-center justify-center rounded-lg bg-primary/[0.07] px-1.5 text-sm font-medium text-primary ring-1 ring-inset ring-primary/15"
				>
					{marker}
				</span>
			)}
			<span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
				{children}
			</span>
		</div>
	);
}

/**
 * Hairline rule with a faint violet bloom in the middle — the editorial spine
 * used between sections and under headers.
 */
export function InkRule({ className }: { className?: string }) {
	return (
		<div
			aria-hidden
			className={cn(
				'h-px w-full bg-gradient-to-r from-transparent via-primary/30 to-transparent',
				className,
			)}
		/>
	);
}

/**
 * Staggered fade-up reveal helper — returns inline style for index-based delay.
 * Pairs with the `vocab-reveal` keyframe in globals.css.
 */
export function revealStyle(index: number, step = 55): React.CSSProperties {
	return { animationDelay: `${index * step}ms` };
}

/** Editorial empty state — soft marker tile + serif title + quiet hint. */
export function EmptyState({
	icon,
	title,
	hint,
}: {
	icon: ReactNode;
	title: string;
	hint?: string;
}) {
	return (
		<div className="flex flex-col items-center justify-center px-6 py-16 text-center">
			<div className="flex size-16 items-center justify-center rounded-2xl bg-primary/[0.06] text-primary/70 ring-1 ring-inset ring-primary/10">
				{icon}
			</div>
			<p
				style={{ fontFamily: DISPLAY_FONT }}
				className="mt-4 text-lg font-semibold text-foreground"
			>
				{title}
			</p>
			{hint != null && (
				<p className="mt-1 max-w-xs text-sm text-muted-foreground">{hint}</p>
			)}
		</div>
	);
}
