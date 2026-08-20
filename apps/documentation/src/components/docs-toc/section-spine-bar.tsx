import { cn, Sheet, SheetContent, SheetTrigger } from '@esm-front/shared-ui';
import { ChevronDown } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';
import { useDocOutline } from './use-doc-outline';

interface SectionSpineBarProps {
	className?: string;
}

/**
 * The section spine, collapsed for phones and tablets.
 *
 * Below `xl` the right-hand rail has nowhere to live, and the previous build
 * simply hid it (`hidden lg:flex`) — so a reader on a phone could not see the
 * sections of a page or jump between them at all. This is the same spine turned
 * on its side: one sticky row naming the current section with the read
 * progress drawn along its bottom edge, opening into the full list.
 */
export default function SectionSpineBar({
	className = '',
}: SectionSpineBarProps) {
	const { t } = useTranslation();
	const { pathname } = useLocation();
	const { headings, activeId, activeIndex, progress, goTo } = useDocOutline();
	const [open, setOpen] = useState(false);

	// A page change swaps the outline underneath the sheet; close it.
	useEffect(() => setOpen(false), [pathname]);

	if (headings.length < 2) return null;

	const current = headings[Math.max(activeIndex, 0)];
	const position = Math.max(activeIndex, 0) + 1;
	const minLevel = Math.min(...headings.map((heading) => heading.level));

	return (
		<div
			className={cn(
				'sticky top-[var(--header-height)] z-30 border-b border-border bg-background/95 backdrop-blur-md',
				className,
			)}
		>
			{/* the spine, laid on its side */}
			<span
				aria-hidden
				className="absolute inset-x-0 bottom-0 h-px origin-left bg-primary transition-transform duration-200 ease-out motion-reduce:transition-none"
				style={{ transform: `scaleX(${progress})` }}
			/>

			<Sheet open={open} onOpenChange={setOpen}>
				<SheetTrigger asChild>
					<button
						type="button"
						className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left sm:px-6"
					>
						<span aria-hidden className="h-3.5 w-[3px] rounded-full bg-primary" />
						<span className="docs-eyebrow shrink-0">{t('Ushbu sahifada')}</span>
						<span className="min-w-0 flex-1 truncate text-[0.8125rem] font-medium text-foreground">
							{current?.text}
						</span>
						<span className="shrink-0 font-mono text-[0.6875rem] tabular-nums text-muted-foreground">
							{position}/{headings.length}
						</span>
						<ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
					</button>
				</SheetTrigger>

				<SheetContent
					side="bottom"
					className="h-auto max-h-[70dvh] gap-0 rounded-t-2xl p-0"
				>
					{/* `pr-12` keeps the counter clear of the sheet's own close button,
					    which is absolutely positioned in this same corner. */}
					<div className="flex items-center justify-between px-5 pb-3 pr-12 pt-5">
						<span className="docs-eyebrow">{t('Ushbu sahifada')}</span>
						<span className="font-mono text-[0.6875rem] tabular-nums text-muted-foreground">
							{position}/{headings.length}
						</span>
					</div>

					<nav className="max-h-[calc(70dvh-4.5rem)] overflow-y-auto overscroll-contain px-3 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
						<ul className="flex flex-col">
							{headings.map((heading) => {
								const isActive = heading.id === activeId;
								const indent = Math.min(heading.level - minLevel, 2);

								return (
									<li key={heading.id}>
										<button
											type="button"
											onClick={() => {
												setOpen(false);
												goTo(heading.id);
											}}
											aria-current={isActive ? 'location' : undefined}
											className={cn(
												'flex min-h-11 w-full items-center gap-3 rounded-lg pr-3 text-left text-sm transition-colors',
												isActive
													? 'bg-accent font-medium text-foreground'
													: 'text-muted-foreground active:bg-accent/60',
											)}
											style={{ paddingLeft: `${0.75 + indent * 0.875}rem` }}
										>
											<span
												aria-hidden
												className={cn(
													'h-[3px] shrink-0 rounded-full',
													isActive
														? 'w-3 bg-primary'
														: 'w-1.5 bg-[hsl(var(--docs-ink-soft))] opacity-45',
												)}
											/>
											<span className="min-w-0 py-2">{heading.text}</span>
										</button>
									</li>
								);
							})}
						</ul>
					</nav>
				</SheetContent>
			</Sheet>
		</div>
	);
}
