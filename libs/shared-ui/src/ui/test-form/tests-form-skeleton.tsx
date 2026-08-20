import { Skeleton } from '@esm-front/shared-ui';

interface TestsFormSkeletonProps {
	variant?: 'ielts' | 'general';
}

export function TestsFormSkeleton({ variant = 'ielts' }: TestsFormSkeletonProps) {
	return (
		<div className="animate-in fade-in-50 duration-500">
			{/* Metadata header - matches IELTSTestMetadata / GeneralTestForm header */}
			<div className="border-b bg-white px-6 py-4 shadow-sm">
				<div className="mx-auto max-w-7xl">
					<Skeleton className="mb-3 h-6 w-48" />
					<div className="grid gap-4 md:grid-cols-2">
						<div className="space-y-1">
							<Skeleton className="h-4 w-20" />
							<Skeleton className="h-9 w-full" />
						</div>
						<div className="space-y-1">
							<Skeleton className="h-4 w-16" />
							<Skeleton className="h-9 w-full" />
						</div>
					</div>
					<div className="mt-4 space-y-1">
						<Skeleton className="h-4 w-24" />
						<Skeleton className="h-9 w-full" />
					</div>
					<div className="mt-4">
						<Skeleton className="h-14 w-full rounded-lg" />
					</div>
				</div>
			</div>

			{variant === 'ielts' && (
				<>
					{/* Skill selector tabs */}
					<div className="w-full border-b bg-white">
						<div className="flex justify-center gap-1 pt-2">
							{Array(4)
								.fill(0)
								.map((_, i) => (
									<Skeleton key={i} className="h-10 w-28 rounded-t-lg" />
								))}
						</div>
					</div>

					{/* Content area */}
					<div className="container mx-auto w-full max-w-4xl space-y-4 py-6 pb-28">
						<IELTSSectionsSkeleton />
					</div>
				</>
			)}

			{variant === 'general' && (
				<div className="container mx-auto w-full max-w-4xl space-y-4 py-6 pb-28">
					<GeneralQuestionsSkeleton />
				</div>
			)}
		</div>
	);
}

function IELTSSectionsSkeleton() {
	return (
		<>
			{Array(2)
				.fill(0)
				.map((_, sectionIndex) => (
					<div
						key={sectionIndex}
						className="overflow-hidden rounded-lg border-2 border-gray-200"
					>
						{/* Section header */}
						<div className="flex items-center justify-between bg-muted/40 p-4">
							<div className="flex items-center gap-3">
								<Skeleton className="h-5 w-5 rounded" />
								<div>
									<Skeleton className="mb-1 h-5 w-40" />
									<Skeleton className="h-3 w-28" />
								</div>
							</div>
							<div className="flex items-center gap-2">
								<Skeleton className="h-8 w-8 rounded" />
								<Skeleton className="h-8 w-8 rounded" />
							</div>
						</div>

						{/* Section content */}
						<div className="space-y-4 bg-white p-6">
							<div className="grid gap-4 md:grid-cols-2">
								<div className="space-y-1">
									<Skeleton className="h-4 w-24" />
									<Skeleton className="h-9 w-full" />
								</div>
								<div className="space-y-1">
									<Skeleton className="h-4 w-32" />
									<Skeleton className="h-9 w-full" />
								</div>
							</div>

							<div className="space-y-1">
								<Skeleton className="h-4 w-20" />
								<Skeleton className="h-32 w-full rounded-lg" />
							</div>

							{/* Question group */}
							<div className="overflow-hidden rounded-lg border-2 border-gray-100">
								<div className="flex items-center justify-between bg-muted/20 p-3">
									<div className="flex items-center gap-2">
										<Skeleton className="h-4 w-4 rounded" />
										<Skeleton className="h-4 w-36" />
									</div>
									<div className="flex items-center gap-2">
										<Skeleton className="h-7 w-7 rounded" />
										<Skeleton className="h-7 w-7 rounded" />
									</div>
								</div>
								<div className="space-y-3 bg-white p-4">
									<div className="grid gap-4 md:grid-cols-2">
										<div className="space-y-1">
											<Skeleton className="h-4 w-28" />
											<Skeleton className="h-9 w-full" />
										</div>
										<div className="space-y-1">
											<Skeleton className="h-4 w-28" />
											<Skeleton className="h-9 w-full" />
										</div>
									</div>
									<div className="space-y-2">
										<Skeleton className="h-20 w-full rounded-lg" />
										<Skeleton className="h-20 w-full rounded-lg" />
									</div>
								</div>
							</div>
						</div>
					</div>
				))}
		</>
	);
}

function GeneralQuestionsSkeleton() {
	return (
		<>
			{Array(4)
				.fill(0)
				.map((_, questionIndex) => (
					<div
						key={questionIndex}
						className="overflow-hidden rounded-lg border-2 border-gray-200"
					>
						<div className="flex items-center justify-between bg-muted/40 p-4">
							<div className="flex items-center gap-3">
								<Skeleton className="h-5 w-5 rounded" />
								<Skeleton className="h-5 w-32" />
							</div>
							<div className="flex items-center gap-2">
								<Skeleton className="h-8 w-8 rounded" />
								<Skeleton className="h-8 w-8 rounded" />
							</div>
						</div>

						<div className="space-y-4 bg-white p-6">
							<div className="grid gap-4 md:grid-cols-2">
								<div className="space-y-1">
									<Skeleton className="h-4 w-24" />
									<Skeleton className="h-9 w-full" />
								</div>
								<div className="space-y-1">
									<Skeleton className="h-4 w-24" />
									<Skeleton className="h-9 w-full" />
								</div>
							</div>
							<div className="space-y-1">
								<Skeleton className="h-4 w-20" />
								<Skeleton className="h-24 w-full rounded-lg" />
							</div>
							<div className="space-y-2">
								<Skeleton className="h-10 w-full" />
								<Skeleton className="h-10 w-full" />
								<Skeleton className="h-10 w-full" />
								<Skeleton className="h-10 w-full" />
							</div>
						</div>
					</div>
				))}
		</>
	);
}
