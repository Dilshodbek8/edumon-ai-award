import { type VariantProps, cva } from 'class-variance-authority';

import { forwardRef } from 'react';
import { cn } from '../../lib/utils';

const badgeVariants = cva(
	'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
	{
		variants: {
			variant: {
				default: 'border-transparent bg-primary text-primary-foreground',
				secondary:
					'border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80',
				destructive:
					'border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80',
				outline: 'text-foreground',
			},
		},
		defaultVariants: {
			variant: 'default',
		},
	},
);

export interface BadgeProps
	extends React.HTMLAttributes<HTMLDivElement>,
		VariantProps<typeof badgeVariants> {
	disabled?: boolean;
}

const Badge = forwardRef<HTMLDivElement, BadgeProps>(
	({ className, variant, disabled, ...props }, ref) => {
		return (
			<div
				ref={ref}
				className={cn(
					badgeVariants({ variant }),
					disabled && 'cursor-not-allowed font-normal opacity-50',
					className,
				)}
				{...props}
			/>
		);
	},
);

Badge.displayName = 'Badge';

export { Badge, badgeVariants };
