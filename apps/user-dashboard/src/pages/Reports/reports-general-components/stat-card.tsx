import { cn } from '@esm-front/shared-ui';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

/**
 * Shared KPI / metric tile for every Reports view.
 *
 * Replaces the seven hand-rolled card grids that had drifted apart (4 different
 * hover behaviours, 2 radii, 2 paddings, 2 structures). One component → one
 * vocabulary. These tiles are read-only, so the hover is a subtle border +
 * shadow (200ms, no scale/translate), never an interactive-looking transform.
 *
 * Tone class strings are written out in full (no `bg-${tone}-50` interpolation)
 * so Tailwind's purge keeps them.
 */
export type StatCardTone =
	| 'blue'
	| 'teal'
	| 'green'
	| 'emerald'
	| 'red'
	| 'rose'
	| 'orange'
	| 'yellow'
	| 'purple'
	| 'slate'
	| 'gray';

type ToneClasses = {
	card: string;
	icon: string;
	label: string;
	value: string;
	sub: string;
	badge: string;
};

// card = bg + border + hover:border (light + dark). The base class adds the
// shared hover:shadow-sm + transition. Text shades are tuned for ≥4.5:1 on the
// tinted background (yellow runs darker than the rest for that reason).
const TONES: Record<StatCardTone, ToneClasses> = {
	blue: {
		card:
			'bg-blue-50 border-blue-100 hover:border-blue-300 dark:bg-blue-900/20 dark:border-blue-800/40 dark:hover:border-blue-700',
		icon: 'text-blue-600 dark:text-blue-400',
		label: 'text-blue-700 dark:text-blue-300',
		value: 'text-blue-900 dark:text-white',
		sub: 'text-blue-700 dark:text-blue-400',
		badge: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
	},
	teal: {
		card:
			'bg-teal-50 border-teal-100 hover:border-teal-300 dark:bg-teal-900/20 dark:border-teal-800/40 dark:hover:border-teal-700',
		icon: 'text-teal-600 dark:text-teal-400',
		label: 'text-teal-700 dark:text-teal-300',
		value: 'text-teal-900 dark:text-white',
		sub: 'text-teal-700 dark:text-teal-400',
		badge: 'bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300',
	},
	green: {
		card:
			'bg-green-50 border-green-100 hover:border-green-300 dark:bg-green-900/20 dark:border-green-800/40 dark:hover:border-green-700',
		icon: 'text-green-600 dark:text-green-400',
		label: 'text-green-700 dark:text-green-300',
		value: 'text-green-900 dark:text-white',
		sub: 'text-green-700 dark:text-green-400',
		badge: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
	},
	emerald: {
		card:
			'bg-emerald-50 border-emerald-100 hover:border-emerald-300 dark:bg-emerald-900/20 dark:border-emerald-800/40 dark:hover:border-emerald-700',
		icon: 'text-emerald-600 dark:text-emerald-400',
		label: 'text-emerald-700 dark:text-emerald-300',
		value: 'text-emerald-900 dark:text-white',
		sub: 'text-emerald-700 dark:text-emerald-400',
		badge:
			'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
	},
	red: {
		card:
			'bg-red-50 border-red-100 hover:border-red-300 dark:bg-red-900/20 dark:border-red-800/40 dark:hover:border-red-700',
		icon: 'text-red-600 dark:text-red-400',
		label: 'text-red-700 dark:text-red-300',
		value: 'text-red-900 dark:text-white',
		sub: 'text-red-700 dark:text-red-400',
		badge: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
	},
	rose: {
		card:
			'bg-rose-50 border-rose-100 hover:border-rose-300 dark:bg-rose-900/20 dark:border-rose-800/40 dark:hover:border-rose-700',
		icon: 'text-rose-600 dark:text-rose-400',
		label: 'text-rose-700 dark:text-rose-300',
		value: 'text-rose-900 dark:text-white',
		sub: 'text-rose-700 dark:text-rose-400',
		badge: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
	},
	orange: {
		card:
			'bg-orange-50 border-orange-100 hover:border-orange-300 dark:bg-orange-900/20 dark:border-orange-800/40 dark:hover:border-orange-700',
		icon: 'text-orange-600 dark:text-orange-400',
		label: 'text-orange-700 dark:text-orange-300',
		value: 'text-orange-900 dark:text-white',
		sub: 'text-orange-700 dark:text-orange-400',
		badge:
			'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300',
	},
	yellow: {
		card:
			'bg-yellow-50 border-yellow-100 hover:border-yellow-300 dark:bg-yellow-900/20 dark:border-yellow-800/40 dark:hover:border-yellow-700',
		icon: 'text-yellow-600 dark:text-yellow-400',
		label: 'text-yellow-800 dark:text-yellow-300',
		value: 'text-yellow-900 dark:text-white',
		sub: 'text-yellow-800 dark:text-yellow-300',
		badge:
			'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300',
	},
	purple: {
		card:
			'bg-purple-50 border-purple-100 hover:border-purple-300 dark:bg-purple-900/20 dark:border-purple-800/40 dark:hover:border-purple-700',
		icon: 'text-purple-600 dark:text-purple-400',
		label: 'text-purple-700 dark:text-purple-300',
		value: 'text-purple-900 dark:text-white',
		sub: 'text-purple-700 dark:text-purple-400',
		badge:
			'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300',
	},
	slate: {
		card:
			'bg-slate-50 border-slate-100 hover:border-slate-300 dark:bg-slate-900/20 dark:border-slate-800/40 dark:hover:border-slate-700',
		icon: 'text-slate-600 dark:text-slate-400',
		label: 'text-slate-700 dark:text-slate-300',
		value: 'text-slate-900 dark:text-white',
		sub: 'text-slate-700 dark:text-slate-400',
		badge: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
	},
	gray: {
		card:
			'bg-gray-50 border-gray-100 hover:border-gray-300 dark:bg-gray-900/20 dark:border-gray-700/40 dark:hover:border-gray-700',
		icon: 'text-gray-600 dark:text-gray-400',
		label: 'text-gray-700 dark:text-gray-300',
		value: 'text-gray-900 dark:text-white',
		sub: 'text-gray-700 dark:text-gray-400',
		badge: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
	},
};

export interface StatCardProps {
	/** Optional leading icon, rendered inline before the label. */
	icon?: LucideIcon;
	/** Short metric name. */
	label: ReactNode;
	/** The metric itself — a number, a formatted string, or a <NumberTicker />. */
	value: ReactNode;
	/** Optional supporting line under the value. */
	subtitle?: ReactNode;
	/** Colour family. Defaults to a neutral slate. */
	tone?: StatCardTone;
	/** Optional pill in the top-right corner (e.g. a share "33%"). */
	badge?: ReactNode;
	className?: string;
}

export default function StatCard({
	icon: Icon,
	label,
	value,
	subtitle,
	tone = 'slate',
	badge,
	className,
}: StatCardProps) {
	const c = TONES[tone];
	return (
		<div
			className={cn(
				// h-full + flex column so cards in a grid row share one height and the
				// value pins to the bottom (mt-auto) — labels can wrap to 1-3 lines
				// without knocking the numbers out of alignment across the row.
				'relative flex h-full flex-col items-center rounded-xl border p-4 text-center transition-all duration-200 hover:shadow-sm',
				c.card,
				className,
			)}
		>
			{badge != null && (
				<span
					className={cn(
						'absolute right-2 top-2 inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums',
						c.badge,
					)}
				>
					{badge}
				</span>
			)}

			{Icon && <Icon className={cn('mb-1.5 h-5 w-5 shrink-0', c.icon)} />}

			{/* Full label, wraps instead of truncating (no more "Umumiy dar…"). */}
			<span
				className={cn(
					'w-full text-balance text-sm font-medium leading-snug',
					c.label,
				)}
			>
				{label}
			</span>

			<div className={cn('mt-auto pt-2 text-2xl font-bold tabular-nums', c.value)}>
				{value}
			</div>

			{subtitle != null && <p className={cn('mt-1 text-xs', c.sub)}>{subtitle}</p>}
		</div>
	);
}
