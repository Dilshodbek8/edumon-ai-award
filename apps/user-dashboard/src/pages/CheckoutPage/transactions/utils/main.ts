import type { CashType, TransactionsCategory } from '@esm-front/shared/types';
import type { TFunction } from 'i18next';
import type { FieldError, FieldErrorsImpl, Merge } from 'react-hook-form';
import type { TransactionsProps } from '..';

export function checkTransactionsActionType(
	{ type }: TransactionsProps,
	t: TFunction,
) {
	const typeMap: Record<string, string> = {
		INCOME: t('Kirim'),
		OUTCOME: t('Chiqim'),
		PENALTY: t("Ko'chirish"),
	};

	return typeMap[type];
}

export function hasEmptyBalance(wallets: CashType[]): boolean {
	if (!wallets || wallets.length === 0) {
		return false; // Return false if wallets is null or empty
	}

	if (wallets?.length === 1) return true;

	// Check if any wallet has a balance less than or equal to zero
	for (let i = 0; i < wallets.length; i++) {
		if (wallets[i].balance <= 0) {
			return true; // Return true if an empty balance is found
		}
	}

	return false; // Return false if no empty balances are found
}

export function checkCategoryBtnColorClass(item: TransactionsCategory) {
	const colorClasses = {
		INCOME: 'bg-green-500 text-white hover:bg-green-500 hover:text-white',
		OUTCOME: 'bg-red-200 text-red-500 hover:bg-red-200 hover:text-red-500',
		TRANSFER:
			'bg-violet-200 text-violet-500 hover:bg-violet-200 hover:text-violet-500',
	};

	return colorClasses[item?.type as keyof typeof colorClasses];
}

export interface errTransactionType {
	transaction_type_id?:
		| Merge<
				FieldError,
				FieldErrorsImpl<{
					subject: string;
					id: string;
				}>
		  >
		| undefined;
}
