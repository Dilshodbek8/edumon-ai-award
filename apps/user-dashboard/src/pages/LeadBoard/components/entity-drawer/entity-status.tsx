import { LeadStatus } from '@esm-front/shared';
import { Badge } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';

interface Props {
	readonly status: string;
}

export default function EntStatusBadge({ status }: Props) {
	const { t } = useTranslation();

	const options = [
		{
			badge: t('Biriktirilgan'),
			value: LeadStatus.ASSIGNED,
		},
		{
			badge: t('Biriktirilmagan'),
			value: LeadStatus.NOT_ASSIGNED,
		},
	];

	return (
		<Badge
			variant="outline"
			className="bg-lavender font-normal text-primary text-sm border-primary"
		>
			{options.find((option) => option.value === status)?.badge}
		</Badge>
	);
}
