import { Eraser, SlidersHorizontal, X } from 'lucide-react';
import type { FC, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/utils';

export interface FilterChip {
	key: string;
	label: string;
	onRemove: () => void;
}

interface FilterPanelProps {
	/** One chip per active filter. The chip count drives the panel header copy. */
	activeChips: FilterChip[];
	/** Called when the user clicks "Clear all". Only rendered when there is at least one active chip. */
	onClearAll: () => void;
	/** The filter form fields (usually a responsive grid). */
	children: ReactNode;
	className?: string;
}

/**
 * Shared filter panel chrome — gradient background, header with icon and
 * active-count label, per-filter removable chips, and a "Clear all" action.
 *
 * Consumers own the form state and decide which filters produce chips; this
 * component only renders the visual shell and delegates removal via
 * `FilterChip.onRemove`.
 */
export const FilterPanel: FC<FilterPanelProps> = ({
	activeChips,
	onClearAll,
	children,
	className,
}) => {
	const { t } = useTranslation();
	const activeCount = activeChips.length;

	return (
		<div
			data-filter-panel
			className={cn(
				'relative mt-3 overflow-hidden rounded-xl border border-primary/15 bg-gradient-to-br from-lavender/60 via-background to-background shadow-[0_1px_0_0_rgba(255,255,255,0.6)_inset,0_1px_2px_0_rgba(16,24,40,0.04)] animate-in fade-in slide-in-from-top-2 duration-300',
				className,
			)}
		>
			{/* Decorative corner accent */}
			<div
				aria-hidden="true"
				className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-primary/10 blur-3xl"
			/>

			<div className="relative flex flex-col gap-2.5 p-3">
				{/* Panel header */}
				<div className="flex flex-wrap items-center justify-between gap-2 border-b border-primary/10 pb-2">
					<div className="flex items-center gap-2">
						<div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/10 text-primary ring-1 ring-inset ring-primary/20">
							<SlidersHorizontal className="h-3.5 w-3.5" />
						</div>
						<div className="flex items-center gap-2 leading-tight">
							<h2 className="text-sm font-semibold tracking-tight text-foreground">
								{t('Filtrlar')}
							</h2>
							<span className="text-xs text-muted-foreground">
								{activeCount > 0
									? `· ${activeCount} ${t('ta filter faol')}`
									: `· ${t('Hech qanday filter tanlanmagan')}`}
							</span>
						</div>
					</div>

					{activeCount > 0 && (
						<button
							type="button"
							onClick={onClearAll}
							className="group inline-flex items-center gap-1.5 rounded-md border border-transparent px-2 py-1 text-xs font-medium text-muted-foreground transition-all hover:border-destructive/20 hover:bg-destructive/5 hover:text-destructive focus:outline-none focus:ring-2 focus:ring-destructive/30"
						>
							<Eraser className="h-3.5 w-3.5 transition-transform group-hover:-rotate-12" />
							{t('Barchasini tozalash')}
						</button>
					)}
				</div>

				{/* Active filter chips */}
				{activeCount > 0 && (
					<div className="flex flex-wrap gap-1">
						{activeChips.map((chip) => (
							<button
								key={chip.key}
								type="button"
								onClick={chip.onRemove}
								aria-label={`${t('Tozalash')}: ${chip.label}`}
								className="group inline-flex items-center gap-1 rounded-full border border-primary/20 bg-background/80 px-2 py-0.5 text-[11px] font-medium text-foreground shadow-sm backdrop-blur-sm transition-all hover:border-destructive/40 hover:bg-destructive/5 hover:text-destructive focus:outline-none focus:ring-2 focus:ring-primary/30"
							>
								<span className="h-1.5 w-1.5 rounded-full bg-primary transition-colors group-hover:bg-destructive" />
								{chip.label}
								<X className="h-3 w-3 text-muted-foreground transition-colors group-hover:text-destructive" />
							</button>
						))}
					</div>
				)}

				{children}
			</div>
		</div>
	);
};
