import { Badge, cn } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';

interface BranchStatusProps {
	is_active: boolean;
}

export function BranchStatus({ is_active }: BranchStatusProps) {
	const { t } = useTranslation();
	return (
		<Badge
			className={cn(
				'text-sm',
				is_active
					? 'bg-green-600 hover:bg-green-500'
					: 'bg-red-600 hover:bg-red-500',
			)}
		>
			{is_active ? t('Faol') : t('Faol emas')}
		</Badge>
	);
}
