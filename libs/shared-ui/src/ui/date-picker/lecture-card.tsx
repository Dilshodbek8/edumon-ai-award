import type React from 'react';
import type { FC } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink3 } from '../../icons/external-link';
import { cn } from '../../lib/utils';
import { buttonVariants } from '../button';
import { Card, CardContent } from '../card';

interface LectureCardProps extends React.HTMLAttributes<HTMLDivElement> {
	title: string;
	instructor: string;
	eventScheduleIcon: string;
	lectureCardFooterElement?: JSX.Element;
	navigateURL?: string;
}

export const LectureCard: FC<LectureCardProps> = ({
	title,
	instructor,
	lectureCardFooterElement,
	eventScheduleIcon,
	className,
	navigateURL,
	...props
}) => {
	return (
		<Card
			className={cn('transition-all shadow-sm hover:shadow-md p-2', className)}
			{...props}
		>
			<CardContent className="p-3 relative">
				<div className="absolute -left-2 top-5 bottom-0 w-1 bg-primary rounded-xl h-14" />
				<div className="flex items-center justify-between gap-3">
					<div className="flex items-center gap-3">
						<div className="flex-shrink-0 rounded-md p-px bg-muted-foreground/20">
							<img
								src={eventScheduleIcon || '/placeholder.svg'}
								className="h-12 w-12"
								alt="lecture-icon"
							/>
						</div>
						<div className="min-w-0">
							<h4 className="font-medium text-sm truncate max-w-44">{title}</h4>
							<p className="text-sm text-primary">{instructor}</p>
						</div>
					</div>
					<Link
						to={navigateURL || '#'}
						className={cn(
							buttonVariants({ variant: 'secondary', size: 'icon' }),
							"[&_svg:not([class*='size-'])]:size-3",
						)}
					>
						<ExternalLink3 width={9} height={9} />
					</Link>
				</div>

				{lectureCardFooterElement}
			</CardContent>
		</Card>
	);
};
