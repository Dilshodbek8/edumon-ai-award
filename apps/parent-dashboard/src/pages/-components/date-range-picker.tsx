import { format } from 'date-fns';
import { useEffect, useId, useRef, useState } from 'react';
import { type DateRange, DayPicker } from 'react-day-picker';
// react-day-picker v9 ships its grid layout in this base stylesheet — without
// it the calendar collapses into an unstyled vertical strip. Imported once
// (side-effectful global CSS); the scoped overrides below win on specificity.
import 'react-day-picker/style.css';
import { useTranslation } from 'react-i18next';
import { Icon } from '../../components/ui/icon';
import { Glass } from '../../components/ui/primitives';

interface DateRangePickerProps {
	range: DateRange | undefined;
	onChange: (range: DateRange | undefined) => void;
	// Optional bounds (e.g. block future dates)
	toDate?: Date;
	className?: string;
}

/**
 * Parent-dashboard date range picker.
 *
 * Renders inline on md+ screens; on smaller screens it collapses to a
 * button that opens a popover. Scoped CSS overrides theme `react-day-picker`
 * v9's default light styles to match the dark/neon palette via CSS variables
 * already defined in `globals.css` (`--neon`, `--neon-soft-2`, `--ink`, ...).
 */
export function DateRangePicker({
	range,
	onChange,
	toDate,
	className = '',
}: DateRangePickerProps) {
	const { t } = useTranslation();
	const scopeId = useId().replace(/[:]/g, '');
	const scopeClass = `rdp-scope-${scopeId}`;
	const [openMobile, setOpenMobile] = useState(false);
	const popoverRef = useRef<HTMLDivElement | null>(null);

	// Close the mobile popover on outside click / Escape.
	useEffect(() => {
		if (!openMobile) return;
		const onPointer = (e: PointerEvent) => {
			if (!popoverRef.current?.contains(e.target as Node)) setOpenMobile(false);
		};
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') setOpenMobile(false);
		};
		window.addEventListener('pointerdown', onPointer);
		window.addEventListener('keydown', onKey);
		return () => {
			window.removeEventListener('pointerdown', onPointer);
			window.removeEventListener('keydown', onKey);
		};
	}, [openMobile]);

	const summary =
		range?.from && range?.to
			? `${format(range.from, 'dd MMM')} – ${format(range.to, 'dd MMM yyyy')}`
			: range?.from
				? format(range.from, 'dd MMM yyyy')
				: t("Sana oralig'i");

	const picker = (
		<div className={`${scopeClass}`}>
			{/* Scoped theme overrides — react-day-picker v9 default CSS skipped
				    on purpose; everything is restated against the parent palette. */}
			<style>{`
				.${scopeClass} .rdp-root {
					/* All v9 theming runs through these CSS variables — overriding
					   them is what flips the calendar from default blue-on-white to
					   the parent-dashboard's neon-on-dark palette. */
					--rdp-accent-color: var(--neon);
					--rdp-accent-background-color: var(--neon-soft);
					--rdp-day-height: 36px;
					--rdp-day-width: 36px;
					--rdp-day_button-height: 32px;
					--rdp-day_button-width: 32px;
					--rdp-day_button-border-radius: 8px;
					--rdp-day_button-border: 1px solid transparent;
					--rdp-selected-border: 0;
					--rdp-today-color: var(--neon);
					--rdp-range_middle-background-color: var(--neon-soft);
					--rdp-range_middle-color: var(--ink);
					--rdp-range_start-color: var(--neon-ink);
					--rdp-range_start-date-background-color: var(--neon);
					--rdp-range_end-color: var(--neon-ink);
					--rdp-range_end-date-background-color: var(--neon);
					--rdp-nav_button-height: 28px;
					--rdp-nav_button-width: 28px;
					--rdp-weekday-opacity: 1;
					font-family: inherit;
					color: var(--ink);
				}
				.${scopeClass} .rdp-months { gap: 8px; }
				.${scopeClass} .rdp-month_caption {
					font-size: 13px;
					font-weight: 700;
					letter-spacing: 0.06em;
					color: var(--ink);
					text-transform: uppercase;
				}
				.${scopeClass} .rdp-button_previous,
				.${scopeClass} .rdp-button_next {
					color: var(--ink-2);
					border-radius: 999px;
					transition: background 120ms ease, color 120ms ease;
				}
				.${scopeClass} .rdp-button_previous:hover,
				.${scopeClass} .rdp-button_next:hover {
					background: var(--surface-3);
					color: var(--ink);
				}
				.${scopeClass} .rdp-weekday {
					font-family: 'JetBrains Mono', ui-monospace, monospace;
					font-size: 10.5px;
					font-weight: 600;
					letter-spacing: 0.12em;
					text-transform: uppercase;
					color: var(--ink-2);
					padding-bottom: 6px;
				}
				.${scopeClass} .rdp-day_button {
					font-size: 13px;
					font-weight: 500;
					font-variant-numeric: tabular-nums;
					color: var(--ink);
					transition: background 100ms ease, color 100ms ease;
				}
				.${scopeClass} .rdp-day_button:hover:not([disabled]) {
					background: var(--surface-3);
				}
				.${scopeClass} .rdp-day.rdp-outside .rdp-day_button {
					color: var(--muted);
					opacity: 0.55;
				}
				.${scopeClass} .rdp-today:not(.rdp-selected) .rdp-day_button {
					color: var(--neon);
					font-weight: 600;
				}
				/* Range visuals — explicit overrides so v9's gradient backgrounds
				   don't leak the light lavender default. */
				.${scopeClass} .rdp-range_start,
				.${scopeClass} .rdp-range_end,
				.${scopeClass} .rdp-range_middle {
					background: var(--neon-soft);
				}
				.${scopeClass} .rdp-range_start {
					background: linear-gradient(90deg, transparent 0%, transparent 50%, var(--neon-soft) 50%, var(--neon-soft) 100%);
				}
				.${scopeClass} .rdp-range_end {
					background: linear-gradient(90deg, var(--neon-soft) 0%, var(--neon-soft) 50%, transparent 50%, transparent 100%);
				}
				.${scopeClass} .rdp-range_start.rdp-range_end {
					background: transparent;
				}
				.${scopeClass} .rdp-range_start .rdp-day_button,
				.${scopeClass} .rdp-range_end .rdp-day_button {
					background: var(--neon);
					color: var(--neon-ink);
					box-shadow: 0 4px 14px var(--neon-glow);
					border-color: transparent;
				}
				.${scopeClass} .rdp-day_button[disabled] {
					color: var(--muted);
					opacity: 0.4;
					cursor: not-allowed;
				}
			`}</style>
			<DayPicker
				mode="range"
				selected={range}
				onSelect={onChange}
				numberOfMonths={1}
				weekStartsOn={1}
				toDate={toDate}
				showOutsideDays
			/>
		</div>
	);

	return (
		<div className={className}>
			{/* Desktop : inline card */}
			<div className="hidden md:block">
				<Glass padding={14}>{picker}</Glass>
			</div>

			{/* Mobile : trigger + popover */}
			<div className="relative md:hidden" ref={popoverRef}>
				<button
					type="button"
					onClick={() => setOpenMobile((v) => !v)}
					className="flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-[12px]"
					style={{
						background: 'var(--surface-3)',
						borderColor: 'var(--hairline)',
						color: 'var(--ink)',
					}}
					aria-expanded={openMobile}
					aria-haspopup="dialog"
				>
					<span className="flex items-center gap-2">
						<Icon name="calendar" size={14} />
						<span className="mono text-[11px] tracking-[0.04em]">{summary}</span>
					</span>
					<Icon name="chev-d" size={12} />
				</button>
				{openMobile && (
					<div className="absolute inset-x-0 top-[calc(100%+8px)] z-40">
						<Glass padding={12}>{picker}</Glass>
					</div>
				)}
			</div>
		</div>
	);
}
