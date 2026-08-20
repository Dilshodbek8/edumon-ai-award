import { type FC, useEffect, useState } from 'react';

type ScoreColor = 'emerald' | 'sky' | 'amber';

interface ScoreBarProps {
	readonly label: string;
	readonly value: number | null | undefined;
	readonly color: ScoreColor;
	readonly max?: number;
	readonly animationDelayMs?: number;
}

const MAX_SCORE_DEFAULT = 10;

const FILL_CLASSES: Record<ScoreColor, string> = {
	emerald: 'bg-emerald-500',
	sky: 'bg-sky-500',
	amber: 'bg-amber-500',
};

function formatValue(value: number): string {
	return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

export const ScoreBar: FC<ScoreBarProps> = ({
	label,
	value,
	color,
	max = MAX_SCORE_DEFAULT,
	animationDelayMs = 0,
}) => {
	const [mounted, setMounted] = useState(false);

	useEffect(() => {
		setMounted(true);
	}, []);

	const safeValue = value ?? 0;
	const pct = Math.min(100, (safeValue / max) * 100);
	const displayValue = formatValue(safeValue);

	return (
		<div
			role="group"
			aria-label={`${label}: ${displayValue} out of ${max}`}
			className="grid grid-cols-[64px_1fr_32px] items-center gap-3"
		>
			<span className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">
				{label}
			</span>
			<span className="h-1.5 rounded-full bg-muted overflow-hidden">
				<span
					className={`block h-full rounded-full transition-[width] duration-500 ease-out ${FILL_CLASSES[color]}`}
					style={{
						width: `${mounted ? pct : 0}%`,
						transitionDelay: `${animationDelayMs}ms`,
					}}
				/>
			</span>
			<span className="text-right font-bold tabular-nums text-sm text-foreground">
				{displayValue}
			</span>
		</div>
	);
};
