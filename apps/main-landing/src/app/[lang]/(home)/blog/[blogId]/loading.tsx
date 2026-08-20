import { Skeleton } from '@esm-front/shared-ui';

export default function Loading() {
	return (
		<div className="container max-w-5xl py-6 lg:py-12 h-[calc(100vh-100px)]">
			{/* Publication date skeleton */}
			<div className="mb-2">
				<Skeleton className="h-4 w-40" />
			</div>

			{/* Title skeleton */}
			<div className="mb-8 space-y-2">
				<Skeleton className="h-12 w-full" />
				<Skeleton className="h-12 w-3/4" />
			</div>

			{/* Author info skeleton */}
			<div className="mb-8 flex items-center space-x-3">
				<div className="space-y-1">
					<Skeleton className="h-4 w-24" />
					<Skeleton className="h-3 w-16" />
				</div>
			</div>

			{/* Featured image skeleton */}
			<div className="mb-8">
				<Skeleton className="h-300 w-full rounded-lg" />
			</div>

			{/* Content skeleton - blockquote */}
			<div className="mb-8 rounded-lg border p-6">
				<Skeleton className="mb-2 h-4 w-full" />
				<Skeleton className="h-4 w-3/4" />
			</div>

			{/* Article content skeleton */}
			<div className="space-y-6">
				<div className="space-y-2">
					<Skeleton className="h-4 w-full" />
					<Skeleton className="h-4 w-full" />
					<Skeleton className="h-4 w-3/4" />
				</div>
			</div>
		</div>
	);
}
