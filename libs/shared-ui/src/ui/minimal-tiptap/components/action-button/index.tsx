import type { TooltipContentProps } from '@radix-ui/react-tooltip';
import React, { type ReactNode } from 'react';
import { cn } from '../../../../lib/utils';
import { Button } from '../../../button';
import { Tooltip, TooltipContent, TooltipTrigger } from '../../../tooltip';
import type { ButtonViewReturnComponentProps } from '../../types';
import { getShortcutKeys } from '../../utils';

export interface ActionButtonProps {
	/* Icon name to display */
	icon?: ReactNode;
	/* Button title */
	title?: string;
	/* Tooltip text */
	tooltip?: string;
	/* Whether the button is disabled */
	disabled?: boolean;
	/* Keyboard shortcut keys */
	shortcutKeys?: string[];
	/* Custom CSS class */
	customClass?: string;
	/* Loading state */
	loading?: boolean;
	/* Tooltip options */
	tooltipOptions?: TooltipContentProps;
	/* Button color */
	color?: string;
	/* Click action handler */
	action?: ButtonViewReturnComponentProps['action'];
	/* Active state checker */
	isActive?: ButtonViewReturnComponentProps['isActive'];
	/* Child components */
	children?: React.ReactNode;
	/* Whether to render as child */
	asChild?: boolean;
	/* Whether it's an upload button */
	upload?: boolean;
	onClick?: (e: React.MouseEvent) => void;
}

const ActionButton = React.forwardRef<
	HTMLButtonElement,
	Partial<ActionButtonProps>
>((props, ref) => {
	const {
		icon,
		tooltip,
		disabled = false,
		customClass = '',
		loading,
		shortcutKeys = [],
		tooltipOptions = {},
		action,
		isActive,
		children,
		asChild = false,
		upload = false,
		onClick,
		...rest
	} = props;

	return (
		<Tooltip>
			<TooltipTrigger asChild>
				<Button
					data-state={isActive?.() ? 'on' : 'off'}
					onClick={action}
					ref={ref}
					size="icon"
					type="button"
					loading={loading}
					variant="ghost"
					className={cn(customClass, 'size-8')}
					disabled={disabled}
					{...(rest as Omit<typeof rest, 'loading'>)}
				>
					{icon}
					{children}
				</Button>
			</TooltipTrigger>

			{tooltip && (
				<TooltipContent
					side="top"
					align="start"
					withArrow={false}
					{...tooltipOptions}
				>
					<div className="flex max-w-24 flex-col items-center text-center text-sm">
						<div>{tooltip}</div>
						{!!shortcutKeys?.length && (
							<span>
								{getShortcutKeys(shortcutKeys)
									.map((key) => key.symbol)
									.join(' + ')}
							</span>
						)}
					</div>
				</TooltipContent>
			)}
		</Tooltip>
	);
});

export { ActionButton };
