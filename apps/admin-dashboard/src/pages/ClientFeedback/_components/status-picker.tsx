import { ClientFeedbackStatus } from '@esm-front/shared';
import { cn } from '@esm-front/shared-ui';
import {
	AlertCircle,
	CheckCircle2,
	CircleSlash,
	Hourglass,
	PlayCircle,
} from 'lucide-react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';

interface Props {
	value: ClientFeedbackStatus;
	onChange: (next: ClientFeedbackStatus) => void;
}

const OPTIONS = [
	{
		key: ClientFeedbackStatus.NEW,
		label: 'Yangi',
		icon: AlertCircle,
		active: 'border-sky-500/60 bg-sky-500/10 text-sky-700 dark:text-sky-300',
	},
	{
		key: ClientFeedbackStatus.IN_REVIEW,
		label: "Ko'rib chiqilmoqda",
		icon: Hourglass,
		active: 'border-amber-500/60 bg-amber-500/10 text-amber-700 dark:text-amber-300',
	},
	{
		key: ClientFeedbackStatus.IN_PROGRESS,
		label: 'Bajarilmoqda',
		icon: PlayCircle,
		active: 'border-violet-500/60 bg-violet-500/10 text-violet-700 dark:text-violet-300',
	},
	{
		key: ClientFeedbackStatus.RESOLVED,
		label: 'Hal qilindi',
		icon: CheckCircle2,
		active: 'border-emerald-500/60 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
	},
	{
		key: ClientFeedbackStatus.REJECTED,
		label: 'Rad etildi',
		icon: CircleSlash,
		active: 'border-rose-500/60 bg-rose-500/10 text-rose-700 dark:text-rose-300',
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

export const StatusPicker: FC<Props> = ({ value, onChange }) => {
	const { t } = useTranslation();
	return (
		<div
			className="grid grid-cols-1 gap-1.5"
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
							'inline-flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-all',
							selected
								? active
								: 'border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground',
						)}
					>
						<span className="flex items-center gap-2">
							<Icon className="h-4 w-4" />
							{t(label)}
						</span>
						{selected && (
							<span className="h-2 w-2 rounded-full bg-current" aria-hidden />
						)}
					</button>
				);
			})}
		</div>
	);
};
