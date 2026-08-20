import { Card, CardContent, Skeleton } from '@esm-front/shared-ui';

interface Props {
	/**
	 * Position in the grid — used to stagger the fade-in animation so cards
	 * cascade into view instead of all appearing simultaneously.
	 */
	index?: number;
}

/**
 * Loading placeholder that mirrors {@link StudentGroupCard} layout-for-layout:
 * avatar + title header, currency + status row, three detail rows under a
 * divider, and the footer link. Proportions are calibrated so the skeleton
 * consumes the same vertical space as the real card — no layout shift when
 * data lands.
 */
export function StudentGroupCardSkeleton({ index = 0 }: Props) {
	return (
		<Card
			className="bg-gray-50 dark:bg-background animate-in fade-in-50 slide-in-from-bottom-1 duration-500 [animation-fill-mode:both]"
			style={{ animationDelay: `${index * 60}ms` }}
		>
			<CardContent className="max-h-64 rounded-lg border bg-background p-4">
				{/* Header: avatar + title + date */}
				<div className="flex gap-4">
					<Skeleton className="size-14 shrink-0 rounded-full ring-1 ring-border/60" />
					<div className="min-w-0 flex-1 space-y-2 pt-1">
						<Skeleton className="h-5 w-44 rounded-md" />
						<Skeleton className="h-3.5 w-24 rounded-md" />
					</div>
				</div>

				{/* Course cost + status badge */}
				<div className="flex items-center justify-between py-2 pl-2">
					<Skeleton className="h-6 w-32 rounded-md" />
					<Skeleton className="h-6 w-20 rounded-full" />
				</div>

				{/* Three detail rows under a divider — mirror the real card's
				    financial_status / student_status / balance block. The first
				    two end with a pill-shaped badge, the third with a numeric
				    text skeleton. */}
				<div className="flex flex-col gap-3 border-t w-full px-0 py-2">
					<div className="flex items-center justify-between">
						<Skeleton className="h-4 w-28 rounded-md" />
						<Skeleton className="h-5 w-20 rounded-full" />
					</div>
					<div className="flex items-center justify-between">
						<Skeleton className="h-4 w-24 rounded-md" />
						<Skeleton className="h-5 w-20 rounded-full" />
					</div>
					<div className="flex items-center justify-between">
						<Skeleton className="h-4 w-16 rounded-md" />
						<Skeleton className="h-4 w-24 rounded-md" />
					</div>
				</div>
			</CardContent>

			{/* SeeDetailsTrigger footer — "Batafsil" + arrow */}
			<div className="flex items-center justify-between p-4">
				<Skeleton className="h-4 w-16 rounded-md" />
				<Skeleton className="h-5 w-5 rounded-sm" />
			</div>
		</Card>
	);
}
