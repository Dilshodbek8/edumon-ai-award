'use client';
import {
	type MotionStyle,
	motion,
	useMotionTemplate,
	useMotionValue,
	useReducedMotion,
	useSpring,
} from 'framer-motion';
import type React from 'react';
import { type CSSProperties, useRef } from 'react';

interface TiltCardProps {
	children: React.ReactNode;
	className?: string;
	max?: number;
	scale?: number;
	style?: CSSProperties;
}

export function TiltCard({
	children,
	className,
	max = 6,
	scale = 1.01,
	style,
}: TiltCardProps) {
	const ref = useRef<HTMLDivElement>(null);
	const prefersReducedMotion = useReducedMotion();

	const x = useMotionValue(0);
	const y = useMotionValue(0);
	const sx = useSpring(x, { stiffness: 140, damping: 20, mass: 0.4 });
	const sy = useSpring(y, { stiffness: 140, damping: 20, mass: 0.4 });

	const rotateX = useMotionTemplate`${sy}deg`;
	const rotateY = useMotionTemplate`${sx}deg`;

	const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
		if (prefersReducedMotion || !ref.current) return;
		const rect = ref.current.getBoundingClientRect();
		const px = (e.clientX - rect.left) / rect.width - 0.5;
		const py = (e.clientY - rect.top) / rect.height - 0.5;
		x.set(px * max);
		y.set(-py * max);
	};

	const handleLeave = () => {
		x.set(0);
		y.set(0);
	};

	const motionStyle: MotionStyle = {
		rotateX,
		rotateY,
		transformPerspective: 1200,
		transformStyle: 'preserve-3d',
		willChange: 'transform',
		...(style as MotionStyle),
	};

	return (
		<motion.div
			ref={ref}
			onMouseMove={handleMove}
			onMouseLeave={handleLeave}
			whileHover={prefersReducedMotion ? undefined : { scale }}
			transition={{ type: 'spring', stiffness: 200, damping: 25 }}
			style={motionStyle}
			className={className}
		>
			{children}
		</motion.div>
	);
}
