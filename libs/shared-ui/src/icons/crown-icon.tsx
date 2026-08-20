import { cn } from '../lib/utils';

interface CrownIconProps {
	readonly width?: string;
	readonly height?: string;
	readonly color?: string;
	readonly fill?: string;
	readonly className?: string;
}
export function CrownIcon({
	className,
	fill = 'none',
	width = '48',
	height = '48',
}: CrownIconProps) {
	return (
		<svg
			className={cn(className)}
			width={width}
			height={height}
			viewBox="0 0 24 24"
			fill={fill}
			xmlns="http://www.w3.org/2000/svg"
		>
			<path
				d="M2.5 17.5L4.5 8.5L8.5 10.5L12 2.5L15.5 10.5L19.5 8.5L21.5 17.5H2.5Z"
				fill="#FFD700"
				stroke="#FFD700"
				strokeWidth="2"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}
