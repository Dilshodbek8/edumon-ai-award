import { Skeleton } from '@esm-front/shared-ui';

export function CashCardSkeleton() {
	return (
		<div className="relative min-w-[22rem] max-w-[26rem] overflow-hidden rounded-2xl border border-slate-200/70 bg-gradient-to-br from-slate-100 to-white p-5 dark:border-slate-800 dark:from-slate-900 dark:to-slate-950">
			<div className="flex items-start justify-between">
				<div className="flex-1">
					<Skeleton className="h-2.5 w-16 rounded-full" />
					<Skeleton className="mt-2 h-5 w-40 rounded-md" />
				</div>
				<Skeleton className="h-6 w-14 rounded-full" />
			</div>
			<div className="mt-8">
				<Skeleton className="h-2.5 w-14 rounded-full" />
				<Skeleton className="mt-2 h-8 w-56 rounded-md" />
			</div>
			<div className="mt-6 flex items-center justify-between border-slate-200/80 border-t pt-3 dark:border-slate-800">
				<Skeleton className="h-3 w-24 rounded-full" />
				<div className="flex gap-2">
					<Skeleton className="h-7 w-7 rounded-lg" />
					<Skeleton className="h-7 w-7 rounded-lg" />
				</div>
			</div>
		</div>
	);
}
