import { Skeleton } from '@esm-front/shared-ui';

function SkeletonLeadCard() {
	return (
		<div className="rounded-sm border bg-background">
			<div className="flex items-center justify-between border-b px-2 py-1.5">
				<Skeleton className="h-4 w-24" />
				<Skeleton className="h-4 w-4 rounded" />
			</div>
			<div className="flex flex-col gap-2 px-2 py-1.5">
				<div className="flex items-center gap-2">
					<Skeleton className="h-3.5 w-3.5 rounded" />
					<Skeleton className="h-3.5 w-28" />
				</div>
				<div className="flex items-center gap-2">
					<Skeleton className="h-3.5 w-3.5 rounded" />
					<Skeleton className="h-5 w-5 rounded-full" />
					<Skeleton className="h-3.5 w-20" />
				</div>
				<div className="flex items-center gap-2">
					<Skeleton className="h-3.5 w-3.5 rounded" />
					<Skeleton className="h-3.5 w-24" />
				</div>
			</div>
		</div>
	);
}

function SkeletonSectionHeader() {
	return (
		<div className="flex items-center justify-between py-2">
			<div className="flex items-center gap-2">
				<Skeleton className="h-4 w-20" />
				<Skeleton className="h-5 w-7 rounded-full" />
				<Skeleton className="h-5 w-7 rounded-full" />
			</div>
			<div className="flex items-center gap-1">
				<Skeleton className="h-4 w-4 rounded" />
				<Skeleton className="h-4 w-4 rounded" />
			</div>
		</div>
	);
}

function SkeletonSection({ leadCount }: { leadCount: number }) {
	return (
		<div className="rounded-md border bg-white px-2 pb-2 dark:bg-card">
			<SkeletonSectionHeader />
			<div className="flex flex-col gap-1">
				{Array.from({ length: leadCount }).map((_, i) => (
					<SkeletonLeadCard key={i} />
				))}
			</div>
		</div>
	);
}

function SkeletonColumn({ sections }: { sections: number[] }) {
	return (
		<div className="flex w-80 flex-shrink-0 flex-col overflow-hidden rounded-xl border bg-veil px-3 dark:bg-accent">
			<div className="py-4">
				<div className="flex items-center justify-between">
					<Skeleton className="h-5 w-28" />
					<Skeleton className="h-5 w-5 rounded" />
				</div>
			</div>
			<div className="flex flex-col gap-4 pb-4">
				{sections.map((leadCount, i) => (
					<SkeletonSection key={i} leadCount={leadCount} />
				))}
			</div>
		</div>
	);
}

export function SkeletonBoard() {
	return (
		<div className="flex h-full flex-row gap-3 overflow-x-auto">
			<SkeletonColumn sections={[3, 2]} />
			<SkeletonColumn sections={[2, 1, 2]} />
			<SkeletonColumn sections={[1, 3]} />
		</div>
	);
}
