import { TransactionSubject } from '@esm-front/shared';
import { t } from 'i18next';

export const transactionSubject = [
	{
		value: TransactionSubject.STUDENT,
		label: t('Talaba'),
	},
	{
		value: TransactionSubject.STAFF,
		label: t('Xodim'),
	},
	{
		value: TransactionSubject.OTHER,
		label: t('Boshqa'),
	},
];
