import type {
	TransactionSubjectEnum,
	TransactionTypesCreator,
} from '../../enum/transactions/transaction-type';
import type { TransactionsCategory } from '../transactions-category';

export type TransactionsTypes = {
	name_uz: string;
	name_ru?: string | null;
	name_en?: string | null;
	branches: string[];
	creator_type: TransactionTypesCreator;
	transaction_subject: TransactionSubjectEnum;
	transaction_category_id: number;
	id: number;
	transaction_category: TransactionsCategory;
};
