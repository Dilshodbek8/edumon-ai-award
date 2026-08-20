import { NumberTicker } from '@esm-front/shared-ui';
import { ArrowUpRight } from 'lucide-react';
import { memo, type FC } from 'react';
import type { GeneralSummaryStatType } from './overview-stat';

interface Props {
	readonly stat: GeneralSummaryStatType;
	readonly onClickStat: () => void;
	readonly accent: 'cyan' | 'violet' | 'emerald' | 'amber';
}

const ACCENT_CHIP_CLASS: Record<Props['accent'], string> = {
	cyan: 'fin-icon-chip',
	violet: 'fin-icon-chip fin-icon-chip-violet',
	emerald: 'fin-icon-chip fin-icon-chip-emerald',
	amber: 'fin-icon-chip fin-icon-chip-amber',
};

export const SummaryStatCard: FC<Props> = memo(
	({ stat, onClickStat, accent }) => {
		return (
			<button
				type="button"
				onClick={onClickStat}
				className="fin-card fin-card-interactive group flex flex-col items-stretch p-5 text-left"
			>
				<div className="flex items-start justify-between">
					<span className={ACCENT_CHIP_CLASS[accent]}>{stat.icon}</span>
					<ArrowUpRight
						className="fd-text-muted group-hover:fd-text-accent h-4 w-4 -translate-x-1 translate-y-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100"
						strokeWidth={1.75}
					/>
				</div>

				<div className="mt-5 flex items-baseline gap-1.5">
					<NumberTicker
						value={stat.value}
						className="fin-num fd-title text-[40px] font-semibold leading-none"
					/>
				</div>

				<div className="mt-4 flex items-center justify-between gap-2">
					<span className="fd-text-soft text-[13px] font-medium">{stat?.title}</span>
				</div>
			</button>
		);
	},
);

SummaryStatCard.displayName = 'SummaryStatCard';
