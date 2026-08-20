import { useInView, useMotionValue, useSpring } from 'framer-motion';
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';

import { cn } from '../../lib/utils';

type Props = {
	value: number;
	direction?: 'up' | 'down';
	className?: string;
	delay?: number; // delay in seconds
	decimalPlaces?: number;
	suffix?: ReactNode;
	locale?: string;
};

export function NumberTicker({
	value,
	direction = 'up',
	delay = 0,
	className,
	suffix = '',
	decimalPlaces = 0,
	locale = 'en-US',
}: Props) {
	if (value === null || value === undefined || Number.isNaN(value)) {
		return null;
	}

	const ref = useRef<HTMLSpanElement>(null);
	const [displayValue, setDisplayValue] = useState(value);
	const isInView = useInView(ref, { once: true, margin: '0px' });

	const motionValue = useMotionValue(direction === 'up' ? 0 : value);
	const springValue = useSpring(motionValue, {
		damping: 300,
		stiffness: 100,
	});

	const numberFormatOptions = useMemo(
		() => ({
			minimumFractionDigits: decimalPlaces,
			maximumFractionDigits: decimalPlaces,
		}),
		[decimalPlaces],
	);

	const formattedValue = useMemo(
		() => Intl.NumberFormat(locale, numberFormatOptions).format(displayValue),
		[displayValue, locale, numberFormatOptions],
	);

	useEffect(() => {
		if (isInView) {
			const timeoutId = setTimeout(() => {
				// Determine the target based on direction
				const target = direction === 'up' ? value : 0;
				motionValue.set(target);
			}, delay * 1000);

			return () => clearTimeout(timeoutId);
		}
	}, [isInView, delay, value, motionValue, direction]);

	useEffect(() => {
		const unsubscribe = springValue.on('change', (latest) => {
			setDisplayValue(Number(latest.toFixed(decimalPlaces)));
		});

		return () => unsubscribe();
	}, [springValue, decimalPlaces]);

	// Reset animation when value changes
	useEffect(() => {
		if (isInView) {
			motionValue.set(direction === 'up' ? 0 : value);
			const target = direction === 'up' ? value : 0;
			motionValue.set(target);
		}
	}, [value, motionValue, isInView, direction]);

	return (
		<span
			className={cn(
				'inline-block text-foreground tabular-nums tracking-wider',
				className,
			)}
			ref={ref}
		>
			{formattedValue}
			{suffix}
		</span>
	);
}
