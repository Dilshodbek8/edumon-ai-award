import { Slot } from '@radix-ui/react-slot';
import { type VariantProps, cva } from 'class-variance-authority';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/utils';

const buttonVariants = cva(
	"inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-semibold transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[2px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
	{
		variants: {
			variant: {
				default: 'bg-primary text-primary-foreground shadow-xs hover:bg-primary/90',
				destructive:
					'bg-destructive text-white shadow-xs hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60',
				outline:
					'border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:bg-background dark:border-input dark:hover:bg-background/50',
				secondary:
					'bg-secondary text-secondary-foreground shadow-xs hover:bg-secondary/80',
				ghost:
					'hover:bg-accent hover:text-accent-foreground border border-transparent dark:hover:bg-accent/50 hover:text-accent-foreground hover:border-gray-200 dark:hover:border-gray-800',
				link: 'text-primary underline-offset-4 hover:underline',
				outlined: 'border-2 border-primary text-primary bg-transparent rounded-xl',
			},
			size: {
				default: 'h-10 px-4',
				sm: 'h-9 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5',
				lg: 'h-10 rounded-md px-5 has-[>svg]:px-3',
				icon: 'h-9 w-9 p-2 rounded-full',
				md: 'h-10 rounded-md px-5 has-[>svg]:px-3',
			},
		},
		defaultVariants: {
			variant: 'default',
			size: 'default',
		},
	},
);
export interface ButtonProps
	extends React.ButtonHTMLAttributes<HTMLButtonElement>,
		VariantProps<typeof buttonVariants> {
	asChild?: boolean;
	loading?: boolean;
	icon?: React.ReactNode;
	direction?: 'left' | 'right';
	full?: boolean;
}

// Define Button component
const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
	(
		{
			className,
			variant,
			size = 'md',
			asChild = false,
			full = false,
			direction,
			loading,
			icon,
			type = undefined,
			disabled,
			...props
		},
		ref,
	) => {
		const Comp = asChild ? Slot : 'button';
		const { t } = useTranslation();
		const isDisabled = disabled || loading;

		return (
			<Comp
				className={cn(buttonVariants({ variant, size }), className, {
					'cursor-not-allowed': isDisabled,
					'w-full': full,
					'flex gap-2': icon,
					'flex-row-reverse': direction === 'right',
				})}
				type={type}
				ref={ref}
				disabled={isDisabled}
				{...props}
			>
				{icon}
				{loading ? <span>{t('Loading...')}</span> : props.children}
			</Comp>
		);
	},
);
Button.displayName = 'Button';

export { Button, buttonVariants };
