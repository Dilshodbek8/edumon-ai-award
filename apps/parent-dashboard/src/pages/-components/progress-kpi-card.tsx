import type { ReactNode } from 'react';
import { Eyebrow, Glass } from '../../components/ui/primitives';

interface KpiCardProps {
	label: string;
	value: ReactNode;
	hint?: ReactNode;
	// Optional left accent color (HSL string), e.g. 'hsl(174 60% 45%)'.
	accent?: string;
}

export function ProgressKpiCard({ label, value, hint, accent }: KpiCardProps) {
	return (
		<Glass padding={14}>
			<div className="relative">
				{accent && (
					<span
						aria-hidden="true"
						className="absolute -left-3.5 top-1 bottom-1 w-[3px] rounded-sm"
						style={{ background: accent, boxShadow: `0 0 14px ${accent}` }}
					/>
				)}
				<Eyebrow>{label}</Eyebrow>
				<div
					className="mt-2.5 font-light leading-none text-ink"
					style={{
						fontSize: '32px',
						fontVariantNumeric: 'tabular-nums',
						fontFamily: 'ui-monospace, "JetBrains Mono", monospace',
					}}
				>
					{value}
				</div>
				{hint != null && (
					<div className="mono mt-2.5 text-[11px] font-medium uppercase tracking-[0.06em] text-ink-2">
						{hint}
					</div>
				)}
			</div>
		</Glass>
	);
}
