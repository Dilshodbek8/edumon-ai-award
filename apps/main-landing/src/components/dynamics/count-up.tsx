'use client';
import { animate, useInView, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

interface CountUpProps {
	to: number;
	duration?: number;
	decimals?: number;
	prefix?: string;
	suffix?: string;
	separator?: string;
	className?: string;
	delay?: number;
}

function formatNumber(value: number, decimals: number, separator: string) {
	const fixed = value.toFixed(decimals);
	const [intPart, decPart] = fixed.split('.');
	const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, separator);
	return decPart ? `${grouped}.${decPart}` : grouped;
}

export function CountUp({
	to,
	duration = 1.6,
	decimals = 0,
	prefix = '',
	suffix = '',
	separator = ' ',
	className,
	delay = 0,
}: CountUpProps) {
	const ref = useRef<HTMLSpanElement | null>(null);
	const inView = useInView(ref, { once: true, amount: 0.6 });
	const prefersReducedMotion = useReducedMotion();
	const [display, setDisplay] = useState(prefersReducedMotion ? to : 0);

	useEffect(() => {
		if (!inView) return;
		if (prefersReducedMotion) {
			setDisplay(to);
			return;
		}
		const controls = animate(0, to, {
			duration,
			delay,
			ease: [0.16, 1, 0.3, 1],
			onUpdate: (v) => setDisplay(v),
		});
		return () => controls.stop();
	}, [inView, to, duration, delay, prefersReducedMotion]);

	return (
		<span ref={ref} className={className}>
			{prefix}
			{formatNumber(display, decimals, separator)}
			{suffix}
		</span>
	);
}
