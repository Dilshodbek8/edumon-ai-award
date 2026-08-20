import type { TFunction } from 'i18next';
import { ProductRequestStatusEnum } from '../enum';

export const productRequestsStatusOptions = (t: TFunction) => [
	{
		label: t('Qabul qilingan'),
		value: ProductRequestStatusEnum.ACCEPTED,
	},
	{
		label: t('Rad etilgan'),
		value: ProductRequestStatusEnum.REJECTED,
	},
	{
		label: t('Jarayonda'),
		value: ProductRequestStatusEnum.IN_PROCESS,
	},
	{
		label: t('Yetkazib berildi'),
		value: ProductRequestStatusEnum.DELIVERED,
	},
];
