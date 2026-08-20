import { Badge, cn } from '@esm-front/shared-ui';
import { ProductRequestStatusEnum } from '@esm-front/shared/enum';
import { productRequestsStatusOptions } from '@esm-front/shared/variables';
import { useTranslation } from 'react-i18next';

const statusStyles = {
	[ProductRequestStatusEnum.IN_PROCESS]: 'bg-[#FEDF89] text-[#B54708]',
	[ProductRequestStatusEnum.REJECTED]: 'bg-red-600 text-white',
	[ProductRequestStatusEnum.DELIVERED]: 'bg-green-600 text-white',
	[ProductRequestStatusEnum.ACCEPTED]: 'bg-blue-600 text-white',
};

export function RequestsStatus({
	status,
}: {
	status: ProductRequestStatusEnum;
}) {
	const { t } = useTranslation();
	const currentStatus = productRequestsStatusOptions(t).find(
		(item) => item.value === status,
	);

	return (
		<Badge
			className={cn(
				'w-max rounded-2xl border text-xs',
				currentStatus &&
					statusStyles[currentStatus.value as keyof typeof statusStyles],
			)}
		>
			{currentStatus?.label}
		</Badge>
	);
}
