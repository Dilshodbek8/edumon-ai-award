import { Badge } from '@esm-front/shared-ui';
import { CheckCircle2, DollarSign, FileText } from 'lucide-react';
import { useTranslation } from 'react-i18next';

type PayrollStatusType = 'DRAFT' | 'APPROVED' | 'PAID';

const STATUS_CONFIG: Record<
	PayrollStatusType,
	{
		variant: 'default' | 'secondary' | 'outline' | 'destructive';
		className: string;
		icon: typeof FileText;
	}
> = {
	DRAFT: {
		variant: 'outline',
		className: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
		icon: FileText,
	},
	APPROVED: {
		variant: 'default',
		className:
			'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
		icon: CheckCircle2,
	},
	PAID: {
		variant: 'default',
		className:
			'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
		icon: DollarSign,
	},
};

const STATUS_LABELS: Record<PayrollStatusType, string> = {
	DRAFT: 'Qoralama',
	APPROVED: 'Tasdiqlangan',
	PAID: "To'langan",
};

interface PayrollStatusBadgeProps {
	readonly status: PayrollStatusType;
	readonly size?: 'sm' | 'md';
}

export function PayrollStatusBadge({
	status,
	size = 'sm',
}: PayrollStatusBadgeProps) {
	const { t } = useTranslation();
	const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.DRAFT;
	const Icon = config.icon;

	return (
		<Badge
			variant={config.variant}
			className={`${config.className} gap-1 ${size === 'md' ? 'px-3 py-1 text-sm' : ''}`}
		>
			<Icon className={size === 'md' ? 'h-4 w-4' : 'h-3 w-3'} />
			{t(STATUS_LABELS[status] ?? status)}
		</Badge>
	);
}
