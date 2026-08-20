import type { TransactionsCategory } from '@esm-front/shared/types';

interface ITransactionsCategoryBadgeColor {
	data: TransactionsCategory[] | undefined;
	id: number;
}
export function transactionsCategoryBadge({
	id,
	data,
}: ITransactionsCategoryBadgeColor) {
	if (data) {
		for (let i = 0; i < data.length; i++) {
			if (data[i].id === id) {
				return data[i];
			}
		}
	}
}
