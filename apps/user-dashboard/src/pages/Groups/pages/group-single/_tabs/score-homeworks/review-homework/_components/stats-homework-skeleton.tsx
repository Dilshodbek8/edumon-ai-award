import { Card, CardContent, CardHeader } from '@esm-front/shared-ui';

export default function StatHomeworkSkeleton() {
	return (
		<Card className="w-max min-w-80">
			<CardHeader className="pb-5">
				<div className="h-8 w-32 animate-pulse rounded-md bg-gray-200" />
			</CardHeader>
			<CardContent>
				<div className="flex flex-col items-center gap-8 md:flex-row">
					{/* Skeleton circular progress chart */}
					<div className="relative h-48 w-48 flex-shrink-0">
						<div className="h-full w-full animate-pulse rounded-full bg-gray-200" />
						<div className="absolute inset-0 flex items-center justify-center">
							<div className="h-12 w-24 animate-pulse rounded-md bg-gray-300" />
						</div>
					</div>

					<div className="grid w-full grid-cols-2 gap-4">
						{[...Array(4)].map((_, index) => (
							<SkeletonStatBox key={index} />
						))}
					</div>
				</div>
			</CardContent>
		</Card>
	);
}
function SkeletonStatBox() {
	return (
		<div className="flex flex-col items-center rounded-lg bg-gray-50 p-4">
			<div className="mb-2 h-6 w-16 animate-pulse rounded-md bg-gray-200" />
			<div className="h-8 w-24 animate-pulse rounded-md bg-gray-300" />
		</div>
	);
}
