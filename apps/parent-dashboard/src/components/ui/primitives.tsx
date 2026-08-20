import { memo, type CSSProperties, type ReactNode } from 'react';
import { Icon, type IconName } from './icon';

interface GlassProps {
	children: ReactNode;
	className?: string;
	padding?: number;
	style?: CSSProperties;
	onClick?: () => void;
	as?: 'div' | 'button';
}

function GlassImpl({
	children,
	className = '',
	padding = 18,
	style,
	onClick,
	as = 'div',
}: GlassProps) {
	const Tag = as as 'div';
	return (
		<Tag
			onClick={onClick}
			className={`glass ${
				onClick ? 'cursor-pointer transition-shadow hover:shadow-card-hover' : ''
			} ${className}`}
			style={{ padding, ...style }}
		>
			{children}
		</Tag>
	);
}

export const Glass = memo(GlassImpl);

interface EyebrowProps {
	children: ReactNode;
	className?: string;
	color?: string;
	style?: CSSProperties;
}

function EyebrowImpl({ children, className = '', color, style }: EyebrowProps) {
	return (
		<div className={`eyebrow ${className}`} style={{ color, ...style }}>
			{children}
		</div>
	);
}

export const Eyebrow = memo(EyebrowImpl);

interface TagProps {
	children: ReactNode;
	kind?: 'neon' | 'success' | 'warn' | 'danger' | 'muted';
	icon?: IconName;
	className?: string;
}

const TAG_PALETTE: Record<
	NonNullable<TagProps['kind']>,
	{ bg: string; fg: string; border: string }
> = {
	neon: {
		bg: 'var(--neon-soft-2)',
		fg: 'var(--neon)',
		border: 'var(--neon-border)',
	},
	success: {
		bg: 'rgba(93,208,181,0.14)',
		fg: 'var(--success)',
		border: 'rgba(93,208,181,0.30)',
	},
	warn: {
		bg: 'rgba(242,184,92,0.14)',
		fg: 'var(--warn)',
		border: 'rgba(242,184,92,0.30)',
	},
	danger: {
		bg: 'var(--danger-soft)',
		fg: 'var(--danger)',
		border: 'var(--danger-border)',
	},
	muted: {
		bg: 'var(--surface-hover)',
		fg: 'var(--ink-2)',
		border: 'var(--hairline)',
	},
};

function TagImpl({ children, kind = 'muted', icon, className = '' }: TagProps) {
	const c = TAG_PALETTE[kind];
	return (
		<span
			className={`mono inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-eyebrow ${className}`}
			style={{
				background: c.bg,
				color: c.fg,
				border: `1px solid ${c.border}`,
				letterSpacing: '0.05em',
			}}
		>
			{icon && <Icon name={icon} size={10} strokeWidth={2.2} />}
			{children}
		</span>
	);
}

export const Tag = memo(TagImpl);

interface AvatarProps {
	initials: string;
	bg?: string;
	size?: number;
	ring?: boolean;
}

function AvatarImpl({ initials, bg, size = 32, ring = false }: AvatarProps) {
	return (
		<div
			className="grid place-items-center rounded-full font-bold text-white"
			style={{
				width: size,
				height: size,
				background: bg ?? 'linear-gradient(135deg, #B86CFF, #FF7AB6)',
				fontSize: size * 0.36,
				boxShadow: ring ? '0 0 0 2px var(--neon-border-strong)' : undefined,
			}}
			aria-hidden="true"
		>
			{initials}
		</div>
	);
}

export const Avatar = memo(AvatarImpl);
