import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/utils';

interface Props extends HTMLAttributes<HTMLDivElement> {
	children: ReactNode;
}

export function Wrapper({ children, ...rest }: Props) {
	return (
		<div
			{...rest}
			className={cn('h-full rounded-lg bg-background p-3', rest.className)}
		>
			{children}
		</div>
	);
}
