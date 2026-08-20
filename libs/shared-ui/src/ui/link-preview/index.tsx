import {
	AnimatePresence,
	motion,
	useMotionValue,
	useSpring,
} from 'framer-motion';
import { encode } from 'qss';
import type React from 'react';
import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '../../lib/utils';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '../hover-card';

export type LinkPreviewProps = {
	children: React.ReactNode;
	readonly url: string;
	readonly className?: string;
	readonly quality?: number;
	readonly layout?: string;
} & (
	| { isStatic: true; imageSrc: string }
	| { isStatic?: false; imageSrc?: never }
);

export const LinkPreview = ({
	children,
	url,
	className,
	isStatic = false,
	imageSrc = '',
}: LinkPreviewProps) => {
	let src: string;
	if (!isStatic) {
		const params = encode({
			url,
			screenshot: true,
			meta: false,
			embed: 'screenshot.url',
			colorScheme: 'dark',
			'viewport.isMobile': true,
			'viewport.deviceScaleFactor': 1,
		});
		src = `https://api.microlink.io/?${params}`;
	} else {
		src = imageSrc;
	}

	const springConfig = { stiffness: 100, damping: 15 };
	const x = useMotionValue(0);

	const translateX = useSpring(x, springConfig);

	const handleMouseMove = useCallback(
		(event: React.MouseEvent<HTMLAnchorElement, MouseEvent> | undefined) => {
			if (!event) return;
			const targetRect = event.currentTarget.getBoundingClientRect();
			const eventOffsetX = event.clientX - targetRect.left;
			const offsetFromCenter = (eventOffsetX - targetRect.width / 2) / 2; // Reduce the effect to make it subtle
			x.set(offsetFromCenter);
		},
		[x], // Dependency array includes 'x' since it's used in the callback
	);

	const animateMotion = {
		opacity: 1,
		y: 0,
		scale: 1,
		transition: {
			type: 'spring',
			stiffness: 260,
			damping: 20,
		},
	};

	return (
		<HoverCard openDelay={50} closeDelay={100}>
			<HoverCardTrigger
				onMouseMove={handleMouseMove}
				className={cn('text-foreground', className)}
				href={url}
			>
				{children}
			</HoverCardTrigger>

			<HoverCardContent
				className="w-80 border-none bg-transparent shadow-none"
				side="top"
				align="center"
			>
				<AnimatePresence>
					<motion.div
						initial={{ opacity: 0, y: 20, scale: 0.6 }}
						animate={animateMotion}
						exit={{ opacity: 0, y: 20, scale: 0.6 }}
						style={{
							x: translateX,
						}}
					>
						<Link
							to={url}
							target="_blank"
							className="block rounded-xl border-2 border-transparent bg-background p-1 shadow hover:border-neutral-200 dark:hover:border-neutral-800"
							style={{ fontSize: 0 }}
						>
							<img
								src={isStatic ? imageSrc : src}
								className="h-full w-full rounded-lg"
								alt="preview-image"
							/>
						</Link>
					</motion.div>
				</AnimatePresence>
			</HoverCardContent>
		</HoverCard>
	);
};
