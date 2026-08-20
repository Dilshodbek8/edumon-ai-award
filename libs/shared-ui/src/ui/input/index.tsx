import * as React from 'react';
import { cn } from './../../lib/utils';

export interface InputProps
	extends React.InputHTMLAttributes<HTMLInputElement> {
	isRequired?: boolean;
	startIcon?: React.JSX.Element;
	endIcon?: React.JSX.Element;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
	(
		{
			className,
			type = 'text',
			isRequired,

			startIcon,
			endIcon,
			...props
		},
		ref,
	) => {
		return (
			<div className="relative w-full">
				{startIcon && (
					<div className="-translate-y-1/2 absolute top-1/2 left-1.5 transform">
						{startIcon}
					</div>
				)}
				<input
					type={type}
					className={cn(
						'file:text-foreground shadow-sm font-normal placeholder:font-medium placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground border-input flex h-10 w-full min-w-0 rounded-md border bg-background px-3 py-1 text-sm shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50',
						'focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[2px]',
						'aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive',
						className,
					)}
					ref={ref}
					{...props}
				/>
				{endIcon && (
					<div className="-translate-y-1/2 absolute top-1/2 right-3 transform">
						{endIcon}
					</div>
				)}
			</div>
		);
	},
);
