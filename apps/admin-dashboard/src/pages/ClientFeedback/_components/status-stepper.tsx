import { ClientFeedbackStatus } from '@esm-front/shared';
import { cn } from '@esm-front/shared-ui';
import {
	AlertCircle,
	CheckCircle2,
	CircleSlash,
	Hourglass,
} from 'lucide-react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';

interface Props {
	current: ClientFeedbackStatus;
}

const STEPS = [
	{
		key: ClientFeedbackStatus.NEW,
		label: 'Yangi',
		icon: AlertCircle,
		tone: 'sky',
	},
	{
		key: ClientFeedbackStatus.IN_REVIEW,
		label: "Ko'rib chiqilmoqda",
		icon: Hourglass,
		tone: 'amber',
	},
	{
		key: ClientFeedbackStatus.IN_PROGRESS,
		label: 'Bajarilmoqda',
		icon: Hourglass,
		tone: 'violet',
	},
	{
		key: ClientFeedbackStatus.RESOLVED,
		label: 'Hal qilindi',
		icon: CheckCircle2,
		tone: 'emerald',
	},
] as const;

const TONE_BG: Record<string, string> = {
	sky: 'bg-sky-500 text-white',
	amber: 'bg-amber-500 text-white',
	violet: 'bg-violet-500 text-white',
	emerald: 'bg-emerald-500 text-white',
};

export const StatusStepper: FC<Props> = ({ current }) => {
	const { t } = useTranslation();

	if (current === ClientFeedbackStatus.REJECTED) {
		return (
			<div className="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/5 px-3 py-2 text-rose-700 dark:text-rose-300">
				<CircleSlash className="h-4 w-4" />
				<span className="text-sm font-medium">{t('Rad etilgan murojaat')}</span>
			</div>
		);
	}

	const currentIdx = STEPS.findIndex((s) => s.key === current);

	return (
		<ol className="relative grid grid-cols-4 gap-2">
			{STEPS.map((step, idx) => {
				const Icon = step.icon;
				const done = idx < currentIdx;
				const here = idx === currentIdx;
				return (
					<li key={step.key} className="flex flex-col items-center text-center">
						<span
							className={cn(
								'grid h-9 w-9 place-items-center rounded-full border-2 transition-all',
								here && TONE_BG[step.tone] + ' border-transparent shadow',
								done && 'bg-foreground/80 border-transparent text-background',
								!done && !here && 'border-border bg-background text-muted-foreground',
							)}
						>
							<Icon className="h-4 w-4" />
						</span>
						<span
							className={cn(
								'mt-1.5 text-[11px] leading-tight',
								here ? 'font-medium text-foreground' : 'text-muted-foreground',
							)}
						>
							{t(step.label)}
						</span>
					</li>
				);
			})}
			{/* connector line */}
			<span
				aria-hidden
				className="pointer-events-none absolute left-[12%] right-[12%] top-[18px] -z-10 h-0.5 bg-border"
			/>
		</ol>
	);
};
