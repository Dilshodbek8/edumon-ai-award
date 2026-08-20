import { TransactionsTypeEnum } from '@esm-front/shared/enum';
import type { Dispatch, JSX, SetStateAction } from 'react';
import type { TransactionsProps } from '..';
import { IncomeForm } from './IncomeForm';
import { OutComeForm } from './OutComeForm';
import { TransferForm } from './Transfer';

interface Props {
	actions: TransactionsProps;
	setActions: Dispatch<SetStateAction<TransactionsProps>>;
}

export function CheckTransactions({
	setActions,
	actions,
}: Props): JSX.Element | null {
	switch (actions.type) {
		case TransactionsTypeEnum.INCOME:
			return <IncomeForm setActions={setActions} />;
		case TransactionsTypeEnum.OUTCOME:
			return <OutComeForm setActions={setActions} />;
		case TransactionsTypeEnum.PENALTY:
			return <TransferForm setActions={setActions} />;
		default:
			return null; // Fallback to prevent rendering issues
	}
}
