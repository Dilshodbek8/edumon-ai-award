'use client';
import { motion, useReducedMotion } from 'framer-motion';

interface Orb {
	className: string;
	x: number[];
	y: number[];
	scale: number[];
	duration: number;
	delay: number;
}

const ORBS: Orb[] = [
	{
		className:
			'left-[8%] top-[18%] h-72 w-72 bg-[radial-gradient(circle_at_center,_hsl(var(--brand)/0.45),_transparent_65%)]',
		x: [0, 30, -20, 0],
		y: [0, -25, 15, 0],
		scale: [1, 1.1, 0.95, 1],
		duration: 18,
		delay: 0,
	},
	{
		className:
			'right-[6%] top-[8%] h-80 w-80 bg-[radial-gradient(circle_at_center,_hsl(265_90%_70%/0.35),_transparent_65%)]',
		x: [0, -25, 20, 0],
		y: [0, 25, -10, 0],
		scale: [1, 0.95, 1.08, 1],
		duration: 22,
		delay: 1.5,
	},
	{
		className:
			'left-[44%] bottom-[10%] h-96 w-96 bg-[radial-gradient(circle_at_center,_hsl(290_80%_65%/0.3),_transparent_65%)]',
		x: [0, 20, -15, 0],
		y: [0, -15, 25, 0],
		scale: [1, 1.05, 1, 1],
		duration: 26,
		delay: 3,
	},
];

export function FloatingOrbs({ className }: { className?: string }) {
	const prefersReducedMotion = useReducedMotion();

	return (
		<div
			aria-hidden
			className={`pointer-events-none absolute inset-0 overflow-hidden ${className ?? ''}`}
		>
			{ORBS.map((orb, i) => (
				<motion.div
					key={i}
					className={`absolute rounded-full blur-3xl ${orb.className}`}
					initial={{ x: 0, y: 0, scale: 1, opacity: 0.65 }}
					animate={
						prefersReducedMotion
							? { opacity: 0.4 }
							: {
									x: orb.x,
									y: orb.y,
									scale: orb.scale,
									opacity: [0.5, 0.7, 0.55, 0.5],
								}
					}
					transition={{
						duration: orb.duration,
						delay: orb.delay,
						repeat: Number.POSITIVE_INFINITY,
						ease: 'easeInOut',
					}}
				/>
			))}
		</div>
	);
}
