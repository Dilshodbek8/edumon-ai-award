import { ClientFeedbackStatus } from '@esm-front/shared';
import { cn } from '@esm-front/shared-ui';
import {
	AlertCircle,
	CheckCircle2,
	CircleSlash,
	Hourglass,
	Inbox,
} from 'lucide-react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';

interface Counts {
	total: number;
	new: number;
	in_review: number;
	in_progress: number;
	resolved: number;
	rejected: number;
}

interface Props {
	counts: Counts;
	active?: ClientFeedbackStatus;
	onSelect: (status?: ClientFeedbackStatus) => void;
}

const CARDS = [
	{
		key: undefined as ClientFeedbackStatus | undefined,
		countKey: 'total' as keyof Counts,
		label: 'Jami',
		icon: Inbox,
		accent: 'text-foreground',
		ring: 'ring-foreground/30',
		dot: 'bg-foreground',
	},
	{
		key: ClientFeedbackStatus.NEW,
		countKey: 'new' as keyof Counts,
		label: 'Yangi',
		icon: AlertCircle,
		accent: 'text-sky-600 dark:text-sky-300',
		ring: 'ring-sky-500/40',
		dot: 'bg-sky-500',
	},
	{
		key: ClientFeedbackStatus.IN_REVIEW,
		countKey: 'in_review' as keyof Counts,
		label: "Ko'rib chiqilmoqda",
		icon: Hourglass,
		accent: 'text-amber-600 dark:text-amber-300',
		ring: 'ring-amber-500/40',
		dot: 'bg-amber-500',
	},
	{
		key: ClientFeedbackStatus.IN_PROGRESS,
		countKey: 'in_progress' as keyof Counts,
		label: 'Bajarilmoqda',
		icon: Hourglass,
		accent: 'text-violet-600 dark:text-violet-300',
		ring: 'ring-violet-500/40',
		dot: 'bg-violet-500',
	},
	{
		key: ClientFeedbackStatus.RESOLVED,
		countKey: 'resolved' as keyof Counts,
		label: 'Hal qilindi',
		icon: CheckCircle2,
		accent: 'text-emerald-600 dark:text-emerald-300',
		ring: 'ring-emerald-500/40',
		dot: 'bg-emerald-500',
	},
	{
		key: ClientFeedbackStatus.REJECTED,
		countKey: 'rejected' as keyof Counts,
		label: 'Rad etildi',
		icon: CircleSlash,
		accent: 'text-rose-600 dark:text-rose-300',
		ring: 'ring-rose-500/40',
		dot: 'bg-rose-500',
	},
] as const;


export const StatsStrip: FC<Props> = ({ counts, active, onSelect }) => {
	const { t } = useTranslation();

	return (
		<div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
			{CARDS.map(({ key, countKey, label, icon: Icon, accent, ring, dot }) => {
				const isActive = active === key;
				const count = counts[countKey];
				return (
					<button
						key={label}
						type="button"
						onClick={() => onSelect(key)}
						className={cn(
							'relative overflow-hidden rounded-xl border bg-card/40 px-4 py-3 text-left transition-all',
							'hover:-translate-y-0.5 hover:shadow-sm',
							isActive
								? 'ring-2 ring-offset-2 ring-offset-background border-transparent ' + ring
								: 'border-border',
						)}
					>
						<span
							aria-hidden
							className={cn('absolute right-3 top-3 h-1.5 w-1.5 rounded-full', dot)}
						/>
						<Icon className={cn('mb-1.5 h-4 w-4', accent)} />
						<div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
							{t(label)}
						</div>
						<div className={cn('mt-0.5 text-2xl font-semibold tabular-nums', accent)}>
							{count}
						</div>
					</button>
				);
			})}
		</div>
	);
};
