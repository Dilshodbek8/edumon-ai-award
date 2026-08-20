export function AssignmentCardSkeleton() {
	return (
		<div className="mb-4 animate-pulse rounded-lg bg-white p-4 shadow-sm dark:bg-background">
			<div className="flex items-center justify-between">
				<div className="flex items-center space-x-3">
					<div className="h-10 w-10 rounded-full bg-gray-200 dark:bg-gray-700" />
					<div>
						<div className="mb-2 h-4 w-32 rounded bg-gray-200 dark:bg-gray-700" />
						<div className="h-3 w-20 rounded bg-gray-200 dark:bg-gray-700" />
					</div>
				</div>
				<div className="text-right">
					<div className="mb-1 h-6 w-20 rounded bg-gray-200 dark:bg-gray-700" />
					<div className="h-3 w-24 rounded bg-gray-200 dark:bg-gray-700" />
				</div>
			</div>
			<div className="mt-4 flex items-center justify-between">
				<div className="h-3 w-32 rounded bg-gray-200 dark:bg-gray-700" />
				<div className="h-3 w-28 rounded bg-gray-200 dark:bg-gray-700" />
			</div>
		</div>
	);
}

export function StatisticsCardSkeleton() {
	return (
		<div className="animate-pulse rounded-lg bg-white p-6 shadow-sm">
			<div className="mb-6">
				<div className="mb-2 h-6 w-24 rounded bg-gray-200" />
				<div className="h-4 w-40 rounded bg-gray-200" />
			</div>

			<div className="relative mx-auto mb-6 h-32 w-32">
				<div className="h-full w-full rounded-full border-4 border-gray-200" />
				<div className="absolute inset-0 flex items-center justify-center">
					<div className="text-center">
						<div className="mx-auto mb-1 h-8 w-16 rounded bg-gray-200" />
						<div className="mx-auto h-3 w-14 rounded bg-gray-200" />
					</div>
				</div>
			</div>

			<div className="grid grid-cols-4 gap-4">
				{[...Array(4)].map((_, index) => (
					<div key={index} className="rounded bg-gray-50 p-3">
						<div className="mx-auto mb-2 h-3 w-12 rounded bg-gray-200" />
						<div className="mx-auto h-4 w-16 rounded bg-gray-200" />
					</div>
				))}
			</div>
		</div>
	);
}
