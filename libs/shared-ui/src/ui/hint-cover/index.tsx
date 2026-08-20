import { TOOLTIP_DURATION } from '@esm-front/shared/variables';
import { InfoIcon } from 'lucide-react';
import { cn } from '../../lib';
import { Tooltip, TooltipContent, TooltipTrigger } from '../tooltip';
type HintCoverInfoBaseProps = {
	icon?: React.ReactNode;
	className?: string;
	iconClassName?: string;
	side?: 'top' | 'bottom' | 'left' | 'right';
	align?: 'start' | 'center' | 'end';
	openDelay?: number;
	ariaLabel?: string;
	contentClassName?: string;
};

type WithChildren = { children: React.ReactNode; suggestText?: never };
type WithSuggestText = { suggestText: string; children?: never };

type HintCoverInfoProps = HintCoverInfoBaseProps &
	(WithChildren | WithSuggestText);

export function HintCoverInfo({
	icon,
	className,
	iconClassName,
	children,
	side = 'bottom',
	align = 'start',
	openDelay = TOOLTIP_DURATION,
	ariaLabel = 'Additional info',
	suggestText,
	contentClassName,
}: HintCoverInfoProps) {
	const renderIcon = icon ?? (
		<InfoIcon
			className={cn('size-4 cursor-pointer animate-pulse', iconClassName)}
		/>
	);

	return (
		<Tooltip delayDuration={openDelay}>
			<TooltipTrigger className={cn(className)} asChild>
				<div className="flex items-center gap-2 cursor-help p-1">
					{renderIcon}
					<span className="sr-only">{ariaLabel}</span>
				</div>
			</TooltipTrigger>
			<TooltipContent
				side={side}
				align={align}
				className={cn(
					'w-80 max-w-full text-sm rounded-md px-4 py-3',
					contentClassName,
				)}
			>
				{children ?? suggestText}
			</TooltipContent>
		</Tooltip>
	);
}
