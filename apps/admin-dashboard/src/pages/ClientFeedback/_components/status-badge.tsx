import { ClientFeedbackStatus } from '@esm-front/shared';
import { Badge, cn } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';

const STATUS_STYLES: Record<ClientFeedbackStatus, string> = {
	[ClientFeedbackStatus.NEW]:
		'border-sky-400/40 bg-sky-500/10 text-sky-600 dark:text-sky-300',
	[ClientFeedbackStatus.IN_REVIEW]:
		'border-amber-400/40 bg-amber-500/10 text-amber-600 dark:text-amber-300',
	[ClientFeedbackStatus.IN_PROGRESS]:
		'border-violet-400/40 bg-violet-500/10 text-violet-600 dark:text-violet-300',
	[ClientFeedbackStatus.RESOLVED]:
		'border-emerald-400/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300',
	[ClientFeedbackStatus.REJECTED]:
		'border-rose-400/40 bg-rose-500/10 text-rose-600 dark:text-rose-300',
};

const STATUS_LABELS: Record<ClientFeedbackStatus, string> = {
	[ClientFeedbackStatus.NEW]: 'Yangi',
	[ClientFeedbackStatus.IN_REVIEW]: "Ko'rib chiqilmoqda",
	[ClientFeedbackStatus.IN_PROGRESS]: 'Bajarilmoqda',
	[ClientFeedbackStatus.RESOLVED]: 'Hal qilindi',
	[ClientFeedbackStatus.REJECTED]: 'Rad etildi',
};

export function StatusBadge({ status }: { status: ClientFeedbackStatus }) {
	const { t } = useTranslation();
	return (
		<Badge
			variant="outline"
			className={cn('font-medium', STATUS_STYLES[status])}
		>
			{t(STATUS_LABELS[status])}
		</Badge>
	);
}
