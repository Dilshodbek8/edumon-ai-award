import { Button } from '@esm-front/shared-ui';
import { CheckCircle2, DollarSign } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PayrollStatusBadge } from './payroll-status-badge';

type PayrollStatus = 'DRAFT' | 'APPROVED' | 'PAID';

const ACTION_CONFIG: Record<
	string,
	{ icon: typeof CheckCircle2; variant: 'default' | 'outline' | 'destructive' }
> = {
	APPROVED: { icon: CheckCircle2, variant: 'default' },
	PAID: { icon: DollarSign, variant: 'default' },
};

interface PayrollControlsProps {
	readonly currentStatus: PayrollStatus;
	readonly actions: Array<{
		status: PayrollStatus;
		label: string;
		isPrimary: boolean;
	}>;
	readonly onTransition: (status: PayrollStatus) => Promise<boolean>;
	readonly disabled?: boolean;
}

export function PayrollControls({
	currentStatus,
	actions,
	onTransition,
	disabled = false,
}: PayrollControlsProps) {
	const { t } = useTranslation();
	const [loading, setLoading] = useState<PayrollStatus | null>(null);

	async function handleTransition(targetStatus: PayrollStatus) {
		setLoading(targetStatus);
		try {
			await onTransition(targetStatus);
		} finally {
			setLoading(null);
		}
	}

	if (currentStatus === 'PAID') {
		return (
			<div className="flex items-center gap-2">
				<PayrollStatusBadge status={currentStatus} size="md" />
				<span className="text-sm text-muted-foreground">
					{t("Maosh to'landi. Boshqa o'zgartirishlar mumkin emas.")}
				</span>
			</div>
		);
	}

	return (
		<div className="flex flex-wrap items-center gap-2">
			<PayrollStatusBadge status={currentStatus} size="md" />

			<div className="h-6 w-px bg-border mx-1" />

			{actions.map((action) => {
				const Icon = ACTION_CONFIG[action.status]?.icon ?? CheckCircle2;
				return (
					<Button
						key={action.status}
						type="button"
						variant="default"
						size="sm"
						disabled={disabled || loading !== null}
						loading={loading === action.status}
						onClick={() => handleTransition(action.status)}
						className="gap-1.5"
					>
						<Icon className="h-4 w-4" />
						{action.label}
					</Button>
				);
			})}
		</div>
	);
}
