import { TooltipArrow } from '@radix-ui/react-tooltip';
import type { Alignment, Side } from '../popover';

import { TOOLTIP_DURATION } from '@esm-front/shared/variables';
import { cn } from '../../lib';
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip';

interface DynamicTooltipProps {
	content: React.ReactNode;
	children: React.ReactNode;
	side?: Side;
	align?: Alignment;
	sideOffset?: number;
	className?: string;
	withArrow?: boolean;
	delayDuration?: number;
	disabled?: boolean;
}

export function DynamicTooltip({
	content,
	children,
	side = 'top',
	align = 'center',
	sideOffset = 4,
	className,
	withArrow,
	delayDuration = TOOLTIP_DURATION,
	disabled = false,
}: DynamicTooltipProps) {
	return (
		<Tooltip delayDuration={delayDuration}>
			<TooltipTrigger
				className={cn(
					'cursor-pointer font-normal text-sm',
					disabled && 'cursor-not-allowed opacity-50',
				)}
				disabled={disabled}
				asChild
			>
				{children}
			</TooltipTrigger>
			<TooltipContent
				side={side}
				align={align}
				sideOffset={sideOffset}
				className={className}
			>
				{content}
				{withArrow && <TooltipArrow className="fill-primary" />}
			</TooltipContent>
		</Tooltip>
	);
}
