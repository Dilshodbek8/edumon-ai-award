import { Skeleton } from '../ui/skeleton';

export function SuspensePageSkeleton() {
	return (
		<div className="mt-2">
			<div className="animate-in fade-in-50 duration-500 space-y-6">
				<div className="border rounded-lg overflow-hidden">
					<div className="p-4 border-b bg-muted/30">
						<div className="grid grid-cols-2 gap-4">
							<Skeleton className="h-6 w-full" />
							<Skeleton className="h-6 w-1/3 ml-auto" />
						</div>
					</div>

					{Array(3)
						.fill(0)
						.map((_, index) => (
							<div key={index} className="p-4 border-b last:border-0">
								<div className="grid grid-cols-2 gap-4">
									<Skeleton className="h-6 w-3/4" />
									<Skeleton className="h-6 w-1/2 ml-auto" />
								</div>
							</div>
						))}
				</div>

				<div className="flex flex-col items-center justify-center py-16 opacity-70">
					<Skeleton className="h-16 w-16 rounded-full mb-6" />
					<Skeleton className="h-7 w-64 mb-3" />
					<Skeleton className="h-5 w-80" />
				</div>
			</div>
		</div>
	);
}
