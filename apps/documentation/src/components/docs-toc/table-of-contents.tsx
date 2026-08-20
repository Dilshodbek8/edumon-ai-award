import { cn } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';
import { useDocOutline } from './use-doc-outline';

interface TableOfContentsProps {
	className?: string;
}

/**
 * The desktop section spine.
 *
 * Not a list of links with a coloured active row — a hairline the reader is
 * travelling down. The part above the current section is drawn in the accent
 * colour and the active tick sits on it, so the rail doubles as a gauge of how
 * much of the page is left. The mobile bar in `section-spine-bar.tsx` is the
 * same object collapsed to one row.
 */
export default function TableOfContents({
	className = '',
}: TableOfContentsProps) {
	const { t } = useTranslation();
	const { headings, activeId, progress, goTo } = useDocOutline();

	if (!headings.length) return null;

	const minLevel = Math.min(...headings.map((heading) => heading.level));

	return (
		<aside className={cn('flex-col', className)} aria-label={t('Ushbu sahifada')}>
			<div className="docs-eyebrow mb-4">{t('Ushbu sahifada')}</div>

			<nav className="relative">
				{/* the spine: a track the whole page long, drawn in the accent colour
				    up to where the reader has got to */}
				<span
					aria-hidden
					className="absolute inset-y-0 left-0 w-px bg-[hsl(var(--docs-rule))]"
				/>
				<span
					aria-hidden
					className="absolute inset-y-0 left-0 w-px origin-top bg-primary transition-transform duration-200 ease-out motion-reduce:transition-none"
					style={{ transform: `scaleY(${progress})` }}
				/>

				<ul className="flex flex-col gap-px">
					{headings.map((heading) => {
						const isActive = heading.id === activeId;
						const indent = Math.min(heading.level - minLevel, 2);

						return (
							<li key={heading.id} className="relative">
								<button
									type="button"
									onClick={() => goTo(heading.id)}
									aria-current={isActive ? 'location' : undefined}
									className={cn(
										'group flex w-full items-start gap-2.5 py-1.5 pr-1 text-left text-[0.8125rem] leading-snug transition-colors',
										isActive
											? 'text-foreground font-medium'
											: 'text-muted-foreground hover:text-foreground',
									)}
									style={{ paddingLeft: `${0.875 + indent * 0.75}rem` }}
								>
									{/* the tick */}
									<span
										aria-hidden
										className={cn(
											'absolute left-0 top-[0.6875rem] h-[3px] rounded-full transition-all duration-200 ease-out motion-reduce:transition-none',
											isActive
												? 'w-2.5 bg-primary'
												: 'w-1.5 bg-[hsl(var(--docs-ink-soft))] opacity-45 group-hover:opacity-90',
										)}
									/>
									<span className="min-w-0">{heading.text}</span>
								</button>
							</li>
						);
					})}
				</ul>
			</nav>
		</aside>
	);
}
