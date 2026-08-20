import type { CashType } from '../cash';
import type { GroupData } from '../group';
import type { PaymentMethodType } from '../payment-methods';
import type { StudentType } from '../student';
import type { TransactionsCategory } from '../transactions-category';
import type { TransactionsTypes } from '../transactions-types';

export type TransactionAllocation = {
	id: string;
	transaction_id: string;
	group_id: string;
	amount: number;
	created_at?: string;
	group?: Pick<GroupData, 'id' | 'name'> | null;
};

export type Transactions = {
	id: string;
	code: string;
	branch_id: string;
	student_id: string | null;
	group_id: string | null;
	staff_id: string | null;
	transaction_type_id: number;
	payment_method_id: number;
	created_at: string;
	description: string;
	cash_register_id: string;
	created_by: string;
	amount: number;
	cash_register: CashType;
	payment_method: PaymentMethodType;
	transaction_type: TransactionsTypes;
	transaction_category_id: number;
	to_register_id: string | null;
	student?: StudentType;
	group?: GroupData;
	allocations?: TransactionAllocation[];
	transaction_category?: TransactionsCategory;
	createdBy?: {
		first_name: string;
		last_name: string;
		id: string;
	};
	staff?: {
		first_name: string;
		last_name: string;
		id: string;
	};
};
