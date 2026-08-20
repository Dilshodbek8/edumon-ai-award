export default function FormCardSkeleton() {
	return (
		<div className="overflow-hidden rounded-2xl border border-border/70 bg-background">
			<div className="relative h-36 w-full animate-pulse bg-gradient-to-br from-muted to-muted/50">
				<div className="absolute top-3 left-3 h-3 w-28 rounded bg-white/50 dark:bg-neutral-800/70" />
				<div className="absolute top-3 right-3 h-8 w-8 rounded-md bg-white/70 dark:bg-neutral-800/70" />
				<div className="absolute bottom-3 left-3 h-5 w-20 rounded-full bg-white/60 dark:bg-neutral-800/70" />
			</div>

			<div className="space-y-3 px-5 pt-5 pb-4">
				<div className="h-5 w-3/5 animate-pulse rounded bg-muted" />
				<div className="h-3.5 w-11/12 animate-pulse rounded bg-muted/70" />
				<div className="h-3.5 w-4/6 animate-pulse rounded bg-muted/70" />
				<div className="h-3 w-24 animate-pulse rounded bg-muted/50" />
			</div>

			<div className="flex items-center justify-between border-t border-border/60 px-5 py-3">
				<div className="h-3 w-24 animate-pulse rounded bg-muted" />
				<div className="flex items-center gap-4">
					<div className="h-3 w-10 animate-pulse rounded bg-muted" />
					<div className="h-3 w-10 animate-pulse rounded bg-muted" />
				</div>
			</div>
		</div>
	);
}
