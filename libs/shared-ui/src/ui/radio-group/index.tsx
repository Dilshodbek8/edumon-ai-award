import * as RadioGroupPrimitive from '@radix-ui/react-radio-group';
import * as React from 'react';

import { cn } from '../../lib/utils';

const RadioGroup = React.forwardRef<
	React.ElementRef<typeof RadioGroupPrimitive.Root>,
	React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Root>
>(({ className, ...props }, ref) => {
	return (
		<RadioGroupPrimitive.Root
			className={cn('grid gap-3', className)}
			{...props}
			ref={ref}
		/>
	);
});
RadioGroup.displayName = RadioGroupPrimitive.Root.displayName;

const RadioGroupItem = React.forwardRef<
	React.ElementRef<typeof RadioGroupPrimitive.Item>,
	React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Item> & {
		loading?: boolean;
	}
>(({ className, loading, ...props }, ref) => {
	return (
		<RadioGroupPrimitive.Item
			ref={ref}
			className={cn(
				'aspect-square size-4 rounded-full border border-input shadow-black/5 shadow-sm outline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring/70 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground',
				className,
				loading && 'opacity-70',
			)}
			disabled={loading || props.disabled}
			{...props}
		>
			{loading ? (
				<RadioGroupPrimitive.Indicator className="flex items-center justify-center text-current">
					<svg
						className="animate-spin"
						width="12"
						height="12"
						viewBox="0 0 12 12"
						fill="none"
						xmlns="http://www.w3.org/2000/svg"
					>
						<circle
							cx="6"
							cy="6"
							r="5"
							stroke="currentColor"
							strokeOpacity="0.2"
							strokeWidth="2"
						/>
						<path
							d="M6 1C8.76142 1 11 3.23858 11 6"
							stroke="currentColor"
							strokeWidth="2"
							strokeLinecap="round"
						/>
					</svg>
				</RadioGroupPrimitive.Indicator>
			) : (
				<RadioGroupPrimitive.Indicator className="flex items-center justify-center text-current">
					<svg
						width="6"
						height="6"
						viewBox="0 0 6 6"
						fill="currentcolor"
						xmlns="http://www.w3.org/2000/svg"
					>
						<circle cx="3" cy="3" r="3" />
					</svg>
				</RadioGroupPrimitive.Indicator>
			)}
		</RadioGroupPrimitive.Item>
	);
});
RadioGroupItem.displayName = RadioGroupPrimitive.Item.displayName;

export { RadioGroup, RadioGroupItem };
