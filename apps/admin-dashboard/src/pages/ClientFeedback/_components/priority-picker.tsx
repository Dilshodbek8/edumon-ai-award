import { ClientFeedbackPriority } from '@esm-front/shared';
import { cn } from '@esm-front/shared-ui';
import { Flame, Minus, TrendingUp } from 'lucide-react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';

interface Props {
	value: ClientFeedbackPriority;
	onChange: (next: ClientFeedbackPriority) => void;
}

const OPTIONS = [
	{
		key: ClientFeedbackPriority.LOW,
		label: 'Past',
		icon: Minus,
		active: 'border-slate-400 bg-slate-500/10 text-slate-700 dark:text-slate-200',
	},
	{
		key: ClientFeedbackPriority.MEDIUM,
		label: "O'rta",
		icon: TrendingUp,
		active: 'border-amber-400 bg-amber-500/10 text-amber-700 dark:text-amber-300',
	},
	{
		key: ClientFeedbackPriority.HIGH,
		label: 'Yuqori',
		icon: Flame,
		active: 'border-rose-400 bg-rose-500/10 text-rose-700 dark:text-rose-300',
	},
] as const;


function radioKeyHandler<T>(
	items: readonly T[],
	current: T | undefined,
	onChange: (next: T) => void,
) {
	return (e: React.KeyboardEvent<HTMLElement>) => {
		if (
			e.key !== 'ArrowLeft' &&
			e.key !== 'ArrowRight' &&
			e.key !== 'ArrowUp' &&
			e.key !== 'ArrowDown'
		) {
			return;
		}
		e.preventDefault();
		const idx = items.findIndex((i) => i === current);
		const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1;
		const nextIdx = (idx + dir + items.length) % items.length;
		onChange(items[nextIdx]);
	};
}

export const PriorityPicker: FC<Props> = ({ value, onChange }) => {
	const { t } = useTranslation();
	return (
		<div
			className="grid grid-cols-3 gap-2"
			role="radiogroup"
			onKeyDown={radioKeyHandler(
				OPTIONS.map((o) => o.key),
				value,
				onChange,
			)}
		>
			{OPTIONS.map(({ key, label, icon: Icon, active }) => {
				const selected = value === key;
				return (
					<button
						key={key}
						type="button"
						role="radio"
						aria-checked={selected}
						tabIndex={selected ? 0 : -1}
						onClick={() => onChange(key)}
						className={cn(
							'inline-flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-xs font-medium transition-all',
							selected
								? active
								: 'border-border bg-background text-muted-foreground hover:border-primary/40',
						)}
					>
						<Icon className="h-3.5 w-3.5" />
						{t(label)}
					</button>
				);
			})}
		</div>
	);
};
