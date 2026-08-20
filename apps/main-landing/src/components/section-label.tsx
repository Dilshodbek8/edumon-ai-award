import { cn } from '@esm-front/shared-ui';

/**
 * Unified section eyebrow. Replaces the old `— LABEL —` mono-uppercase kicker
 * that repeated identically above every section (a templated, "AI-grammar"
 * tell). A small brand tick + a sentence-case mono label reads as a deliberate
 * system instead of scaffolding. `tone="muted"` for secondary contexts
 * (trust band, inline callouts); `tone="invert"` for drenched / dark-on-brand
 * surfaces (e.g. the violet final-CTA panel).
 */
export function SectionLabel({
	children,
	tone = 'brand',
	className,
}: {
	children: React.ReactNode;
	tone?: 'brand' | 'muted' | 'invert';
	className?: string;
}) {
	const text =
		tone === 'brand'
			? 'text-brand'
			: tone === 'invert'
				? 'text-white/90'
				: 'text-muted-foreground';
	const tick =
		tone === 'brand'
			? 'bg-brand'
			: tone === 'invert'
				? 'bg-white'
				: 'bg-muted-foreground/40';

	return (
		<span
			className={cn(
				'inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.1em]',
				text,
				className,
			)}
		>
			<span aria-hidden className={cn('h-3 w-0.5 shrink-0 rounded-full', tick)} />
			{children}
		</span>
	);
}
