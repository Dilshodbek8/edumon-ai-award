import { Card, CardContent, CardHeader, Skeleton } from '@esm-front/shared-ui';

export default function ResourcesGridSkeleton() {
	// Create an array of 5 items to match the number of resources
	const skeletonItems = Array.from({ length: 5 }, (_, i) => i);

	return (
		<section className="w-full bg-background">
			<div className="grid grid-cols-1 gap-6 p-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
				{skeletonItems.map((_, index) => (
					<Card key={index} className="overflow-hidden">
						<CardHeader className="p-0">
							<Skeleton className="aspect-[3/4] w-full" />
						</CardHeader>
						<CardContent className="space-y-2 p-4">
							<Skeleton className="h-4 w-full" />
							<Skeleton className="h-4 w-2/3" />
							<Skeleton className="h-3 w-1/2" />
						</CardContent>
					</Card>
				))}
			</div>
		</section>
	);
}
