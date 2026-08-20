import type { HtmlHTMLAttributes } from 'react';
import { cn } from '../../lib';
import { Card, CardContent } from '../card';
import { Skeleton } from '../skeleton';

interface ProductCardSkeletonProps extends HtmlHTMLAttributes<HTMLDivElement> {}

export function ProductCardSkeleton({
	className,
	...rest
}: ProductCardSkeletonProps) {
	return (
		<Card className={cn('overflow-hidden w-72', className)} {...rest}>
			<CardContent className="p-3">
				<Skeleton className="mb-2 aspect-square w-full rounded-md" />
				<Skeleton className="mb-1 h-3 w-3/4" />
				<Skeleton className="mb-2 h-3 w-1/2" />
				<div className="flex items-center justify-between">
					<Skeleton className="h-4 w-1/3" />
					<Skeleton className="h-6 w-6 rounded-full" />
				</div>
			</CardContent>
		</Card>
	);
}
