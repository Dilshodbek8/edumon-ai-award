import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import { motion } from 'framer-motion';
import * as React from 'react';

import { cn } from '../../lib/utils';

type CheckboxProps = React.ComponentPropsWithoutRef<
	typeof CheckboxPrimitive.Root
> & {
	iconSize?: {
		width: number;
		height: number;
	};
};

const Checkbox = React.forwardRef<
	React.ElementRef<typeof CheckboxPrimitive.Root>,
	CheckboxProps
>(({ className, iconSize = { width: 13, height: 13 }, ...props }, ref) => {
	const isChecked = props.checked;
	return (
		<CheckboxPrimitive.Root {...props} asChild>
			<motion.button
				className={cn(
					'peer size-5 flex dark:data-[state=unchecked]:bg-gray-800 items-center justify-center border bg-gray-200 dark:border-gray-700 shrink-0 rounded-sm transition-border duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground checked:bg-primary checked:text-primary-foreground',
					className,
				)}
				ref={ref}
			>
				<CheckboxPrimitive.Indicator forceMount asChild>
					<motion.svg
						xmlns="http://www.w3.org/2000/svg"
						fill="none"
						viewBox="0 0 24 24"
						strokeWidth="4"
						width={iconSize.width}
						height={iconSize.height}
						stroke="currentColor"
						initial="unchecked"
						animate={isChecked ? 'checked' : 'unchecked'}
					>
						<motion.path
							strokeLinecap="round"
							strokeLinejoin="round"
							d="M4.5 12.75l6 6 9-13.5"
							variants={{
								checked: {
									pathLength: 1,
									opacity: 1,
									transition: {
										duration: 0.1,
										delay: 0.1,
									},
								},
								unchecked: {
									pathLength: 0,
									opacity: 0,
									transition: {
										duration: 0.1,
									},
								},
							}}
						/>
					</motion.svg>
				</CheckboxPrimitive.Indicator>
			</motion.button>
		</CheckboxPrimitive.Root>
	);
});

Checkbox.displayName = CheckboxPrimitive.Root.displayName;

export { Checkbox, type CheckboxProps };
