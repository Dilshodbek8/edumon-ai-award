import { Flame } from 'lucide-react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@esm-front/shared-ui';

/** Streak thresholds where the multiplier levels up. */
const TIERS = [
	{ at: 3, multiplier: 2 },
	{ at: 5, multiplier: 3 },
	{ at: 8, multiplier: 5 },
	{ at: 13, multiplier: 10 },
] as const;

const MAX_STREAK = 13;

const multiplierFor = (streak: number): number => {
	if (streak >= 13) return 10;
	if (streak >= 8) return 5;
	if (streak >= 5) return 3;
	if (streak >= 3) return 2;
	return 1;
};

/** Heat look per multiplier tier — the fever identity, used nowhere else. */
const heat = (multiplier: number) => {
	switch (multiplier) {
		case 10:
			return {
				segment: 'bg-gradient-to-r from-fuchsia-500 to-red-500',
				chip:
					'bg-gradient-to-r from-fuchsia-500 to-red-500 text-white shadow-md shadow-red-500/30',
				flame: 'fill-white text-white',
			};
		case 5:
			return {
				segment: 'bg-red-500',
				chip: 'bg-red-500/15 text-red-600 dark:text-red-300',
				flame: 'fill-red-500 text-red-500',
			};
		case 3:
			return {
				segment: 'bg-orange-500',
				chip: 'bg-orange-500/15 text-orange-600 dark:text-orange-300',
				flame: 'fill-orange-500 text-orange-500',
			};
		case 2:
			return {
				segment: 'bg-amber-400',
				chip: 'bg-amber-400/20 text-amber-600 dark:text-amber-300',
				flame: 'fill-amber-500 text-amber-500',
			};
		default:
			return {
				segment: 'bg-primary/60',
				chip: 'bg-muted text-muted-foreground',
				flame: 'text-muted-foreground',
			};
	}
};

interface Props {
	readonly streak: number;
}

/**
 * The Streak Fever combo strip: 13 segments with milestone markers at each
 * multiplier tier, a heat ramp that intensifies as the streak climbs, and the
 * current multiplier chip that pops on level-up.
 */
export const FeverMeter: FC<Props> = ({ streak }) => {
	const { t } = useTranslation();
	const multiplier = multiplierFor(streak);
	const look = heat(multiplier);
	const filled = Math.min(streak, MAX_STREAK);
	const nextTier = TIERS.find((tier) => streak < tier.at);

	return (
		<div data-testid="fever-meter" className="w-full">
			<div className="flex items-center gap-3">
				{/* Segmented heat track */}
				<div className="flex flex-1 items-center gap-1">
					{Array.from({ length: MAX_STREAK }, (_, i) => {
						const seg = i + 1;
						const isMilestone = TIERS.some((tier) => tier.at === seg);
						return (
							<div
								key={seg}
								className={cn(
									'h-2 flex-1 rounded-full transition-colors duration-300',
									seg <= filled ? look.segment : 'bg-muted',
									isMilestone && seg > filled && 'ring-1 ring-inset ring-border',
									isMilestone && 'h-3',
								)}
							/>
						);
					})}
				</div>

				{/* Multiplier chip — keyed so a tier change re-triggers the pop */}
				<div
					key={multiplier}
					className={cn(
						'flex shrink-0 items-center gap-1 rounded-full px-3 py-1 font-extrabold tabular-nums transition-colors',
						'motion-safe:animate-in motion-safe:zoom-in-75 motion-safe:duration-300',
						look.chip,
					)}
				>
					<Flame
						className={cn(
							'h-4 w-4',
							look.flame,
							multiplier >= 3 && 'motion-safe:animate-pulse',
						)}
					/>
					×{multiplier}
				</div>
			</div>

			<p className="mt-1 text-right text-[11px] font-medium text-muted-foreground tabular-nums">
				{nextTier
					? t("{{count}} ta to'g'ri javob → ×{{next}}", {
							count: nextTier.at - streak,
							next: nextTier.multiplier,
						})
					: t('MAKSIMAL FEVER!')}
			</p>
		</div>
	);
};
