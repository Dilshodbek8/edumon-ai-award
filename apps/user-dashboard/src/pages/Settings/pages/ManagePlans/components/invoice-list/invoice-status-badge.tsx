import { Badge, cn } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';

interface Props {
	status: string;
}

const BADGE_STYLES =
	'gap-1 rounded-full border px-3 py-0.5 text-sm font-normal focus:ring-0 focus:ring-offset-0';

export const InvoiceStatusBadge: React.FC<Props> = ({ status }) => {
	const { t } = useTranslation();

	console.log(status);

	const invoicesStatusMap = {
		PAID: {
			label: t('Toʻlangan'),
			badge:
				'bg-green-100 border-green-200 text-green-700 dark:bg-green-900 dark:border-green-800 dark:text-green-300',
		},
		UNPAID: {
			label: t('Toʻlanmagan'),
			badge:
				'bg-red-100 border-red-200 text-red-700 dark:bg-red-900 dark:border-red-800 dark:text-red-300',
		},
		PENDING: {
			label: t('Kutilmoqda'),
			badge:
				'bg-yellow-100 border-yellow-300 text-yellow-700 dark:bg-yellow-900 dark:border-yellow-800 dark:text-yellow-300',
		},
		EXPIRED: {
			label: t('Muddati tugadi'),
			badge:
				'bg-red-100 border-red-200 text-red-700 dark:bg-red-900 dark:border-red-800 dark:text-red-300',
		},
	};
	return (
		<Badge
			variant="outline"
			className={cn(
				BADGE_STYLES,
				invoicesStatusMap[status as keyof typeof invoicesStatusMap]?.badge,
			)}
		>
			{invoicesStatusMap[status as keyof typeof invoicesStatusMap]?.label}
		</Badge>
	);
};
