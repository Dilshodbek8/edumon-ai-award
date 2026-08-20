import {
	Card,
	CardContent,
	CardFooter,
	CardHeader,
} from '@esm-front/shared-ui';

export const PricingSkeletonCard = () => {
	return (
		<Card className="w-full max-w-full overflow-hidden">
			<CardHeader className="pb-0">
				<div className="h-8 w-24 bg-muted rounded-md animate-pulse" />
			</CardHeader>
			<CardContent className="space-y-6">
				<div className="pt-4">
					<div className="h-12 w-48 bg-muted rounded-md animate-pulse" />
				</div>

				<div className="space-y-2">
					<div className="h-4 bg-muted rounded animate-pulse" />
					<div className="h-4 bg-muted rounded animate-pulse" />
					<div className="h-4 bg-muted rounded animate-pulse" />
					<div className="h-4 bg-muted rounded animate-pulse w-3/4" />
				</div>

				<div className="pt-4 space-y-3">
					{Array(5)
						.fill(null)
						.map((_, i) => (
							<div key={i} className="flex items-center gap-2">
								<div className="h-5 w-5 rounded-full bg-muted animate-pulse" />
								<div className="h-4 bg-muted rounded animate-pulse flex-1" />
							</div>
						))}
				</div>
			</CardContent>
			<CardFooter>
				<div className="h-10 w-full bg-muted rounded-lg animate-pulse" />
			</CardFooter>
		</Card>
	);
};
