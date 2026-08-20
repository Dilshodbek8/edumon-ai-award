import { memo, type CSSProperties } from 'react';

export type IconName =
	| 'home'
	| 'calendar'
	| 'doc'
	| 'chart'
	| 'wallet'
	| 'bell'
	| 'globe'
	| 'check'
	| 'x'
	| 'plus'
	| 'chev-r'
	| 'chev-l'
	| 'chev-d'
	| 'mic'
	| 'book'
	| 'card'
	| 'lock'
	| 'logout'
	| 'sms'
	| 'tg'
	| 'user'
	| 'star'
	| 'phone'
	| 'pin'
	| 'settings'
	| 'trend'
	| 'gift'
	| 'flag'
	| 'arrow-r'
	| 'eye'
	| 'eye-off'
	| 'sun'
	| 'moon';

interface IconProps {
	name: IconName;
	size?: number;
	color?: string;
	strokeWidth?: number;
	className?: string;
	style?: CSSProperties;
}

const PATHS: Record<IconName, string> = {
	home: 'M3 11l9-8 9 8M5 10v10h14V10',
	calendar: 'M4 6h16M7 3v3M17 3v3M5 9h14v11H5z',
	doc: 'M7 3h7l5 5v13H7zM14 3v6h6',
	chart: 'M3 19V5M3 19h16M7 16V11M11 16V8M15 16V13M19 16V9',
	wallet: 'M3 7h15a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2zM16 13h2',
	bell: 'M6 16V11a6 6 0 1112 0v5l1.5 2h-15zM10 20a2 2 0 004 0',
	globe:
		'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3a13.5 13.5 0 010 18M12 3a13.5 13.5 0 000 18',
	check: 'M5 12l5 5L20 7',
	x: 'M6 6l12 12M18 6L6 18',
	plus: 'M12 5v14M5 12h14',
	'chev-r': 'M9 5l7 7-7 7',
	'chev-l': 'M15 19l-7-7 7-7',
	'chev-d': 'M5 9l7 7 7-7',
	mic: 'M12 3a3 3 0 00-3 3v6a3 3 0 006 0V6a3 3 0 00-3-3zM5 11a7 7 0 0014 0M12 18v3',
	book: 'M4 4h11a3 3 0 013 3v13H7a3 3 0 01-3-3zM4 4v13M18 17H7',
	card: 'M3 7h18v11H3zM3 11h18',
	lock: 'M7 11V8a5 5 0 0110 0v3M5 11h14v9H5z',
	logout: 'M9 5H4v14h5M14 9l4 3-4 3M18 12H8',
	sms: 'M3 6h18v11H8l-4 4V6z',
	tg: 'M3 11l18-7-3 16-6-4-3 4v-5l9-7-11 6z',
	user: 'M5 21a7 7 0 0114 0M12 12a4 4 0 100-8 4 4 0 000 8z',
	star: 'M12 3l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
	phone:
		'M5 4h3l2 5-2 1a11 11 0 005 5l1-2 5 2v3a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z',
	pin: 'M12 21s-7-7-7-12a7 7 0 1114 0c0 5-7 12-7 12zM12 11a2 2 0 100-4 2 2 0 000 4z',
	settings:
		'M12 9a3 3 0 100 6 3 3 0 000-6zM19 12l1.5-2-1.5-2-2.5.5-1-2L14 4l-2 2-2-2-1.5 2.5-1 2L5 8l-1.5 2L5 12l-1.5 2L5 16l2.5-.5 1 2L10 20l2-2 2 2 1.5-2.5 1-2 2.5.5 1.5-2L19 12z',
	trend: 'M3 17l6-6 4 4 8-8M14 7h7v7',
	gift:
		'M3 9h18v4H3zM5 13v8h14v-8M12 9V5a2 2 0 10-4 0M12 9V5a2 2 0 114 0M12 9v12',
	flag: 'M5 21V4M5 4h12l-2 4 2 4H5',
	'arrow-r': 'M5 12h14M13 5l7 7-7 7',
	eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z',
	'eye-off':
		'M3 3l18 18M10 5.1A9 9 0 0122 12c-.7 1-1.6 2-2.7 2.9M14 14a3 3 0 01-4-4M6 6c-1.4 1-2.6 2.4-3.4 3.7-.4.6-.4 1.4 0 2C4.4 14.5 7.8 18 12 18c1.4 0 2.7-.3 3.9-.8',
	sun: 'M12 4V2M12 22v-2M4 12H2M22 12h-2M5.6 5.6L4.2 4.2M19.8 19.8l-1.4-1.4M5.6 18.4l-1.4 1.4M19.8 4.2l-1.4 1.4M12 8a4 4 0 100 8 4 4 0 000-8z',
	moon: 'M21 12.8A9 9 0 0111.2 3a7 7 0 109.8 9.8z',
};

function IconImpl({
	name,
	size = 18,
	color = 'currentColor',
	strokeWidth = 1.7,
	className,
	style,
}: IconProps) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 24 24"
			fill="none"
			stroke={color}
			strokeWidth={strokeWidth}
			strokeLinecap="round"
			strokeLinejoin="round"
			className={className}
			style={style}
			aria-hidden="true"
		>
			<path d={PATHS[name]} />
		</svg>
	);
}

export const Icon = memo(IconImpl);
