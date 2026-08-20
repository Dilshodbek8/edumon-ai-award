import * as LabelPrimitive from '@radix-ui/react-label';
import { cva } from 'class-variance-authority';
import * as React from 'react';

import { cn } from '../../lib/utils';

const labelVariants = cva(
	'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
);

interface Props
	extends React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root> {
	isRequired?: boolean;
}

const Label = React.forwardRef<
	React.ElementRef<typeof LabelPrimitive.Root>,
	Props
>(({ className, isRequired = false, children, ...props }, ref) => {
	return (
		<LabelPrimitive.Root
			ref={ref}
			className={cn(labelVariants(), className)}
			{...props}
		>
			{children}
			{isRequired && <span className="text-destructive"> *</span>}
		</LabelPrimitive.Root>
	);
});

Label.displayName = LabelPrimitive.Root.displayName;

export { Label };
