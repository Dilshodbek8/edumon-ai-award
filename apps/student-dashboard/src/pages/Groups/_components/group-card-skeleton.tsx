import { Card, CardContent, Skeleton } from '@esm-front/shared-ui';

interface Props {
	/**
	 * Position in the grid — used to stagger the fade-in animation so cards
	 * cascade into view instead of all appearing simultaneously.
	 */
	index?: number;
}

/**
 * Loading placeholder that mirrors {@link GroupCard} pixel-for-pixel: same
 * radii, borders, padding, and breakpoint-scaled sizes. Matching the real
 * component's dimensions is the entire point — when the data arrives there
 * should be zero layout shift.
 */
export function GroupCardSkeleton({ index = 0 }: Props) {
	return (
		<Card
			className="bg-gray-50 dark:bg-background animate-in fade-in-50 slide-in-from-bottom-1 duration-500 [animation-fill-mode:both]"
			style={{ animationDelay: `${index * 60}ms` }}
		>
			<CardContent className="max-h-40 rounded-lg border bg-background p-3 sm:p-4">
				<div className="flex gap-3 sm:gap-4">
					<Skeleton className="size-10 sm:size-14 shrink-0 rounded-full ring-1 ring-border/60" />
					<div className="min-w-0 flex-1 space-y-2 pt-1">
						<Skeleton className="h-5 sm:h-6 w-[72%] rounded-md" />
						<Skeleton className="h-3 sm:h-3.5 w-24 rounded-md" />
					</div>
				</div>
				<div className="flex items-center justify-between pt-3 sm:pt-4 pl-1 sm:pl-2">
					<Skeleton className="h-5 sm:h-6 w-28 rounded-md" />
					<Skeleton className="h-6 w-16 rounded-full" />
				</div>
			</CardContent>
			<div className="flex items-center justify-between p-2">
				<Skeleton className="h-4 w-16 rounded-md" />
				<Skeleton className="h-4 w-4 rounded-sm" />
			</div>
		</Card>
	);
}
