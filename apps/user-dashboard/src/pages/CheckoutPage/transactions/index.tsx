import { useCheckTouchedFields, usePagination } from '@esm-front/shared/hooks';
import {
	useTransactionCategoryControllerFindAll,
	useTransactionControllerGetTransaction,
} from '@esm-front/shared';
import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaHeader,
	CredenzaTitle,
	DataTable,
	Pagination,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import { TransactionsTypeEnum } from '@esm-front/shared/enum';
import type {
	CashType,
	Transactions,
	TransactionsCategory,
} from '@esm-front/shared/types';
import { getDefaultDateRange } from '@esm-front/shared/utils';
import { BanknoteIcon, HistoryIcon } from 'lucide-react';
import { type Dispatch, type SetStateAction, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import useUserStore from '../../../store/useUserDataStore';
import { CheckTransactions } from './check-transactions';
import { TransactionsFilter } from './filter-transactions';
import TransactionDetailsModal from './transaction-details-modal';
import { TransactionsHeader } from './transactions-header';
import { ResponsiveTransactionCard } from './transactions-table/responsive-transaction-card';
import { transactionsDataTableCols } from './transactions-table/transactions-table-columns';
import { checkTransactionsActionType } from './utils/main';

export interface TransactionsProps {
	isOpen: boolean;
	type: TransactionsTypeEnum;
}

interface Props {
	cashRegisterResult: CashType[];
	filterOpen: boolean;
	setFilterOpen: Dispatch<SetStateAction<boolean>>;
}

export default function TransactionsComponent({
	cashRegisterResult,
	filterOpen,
	setFilterOpen,
}: Props) {
	// Extract pagination settings (rows per page, current page)
	const { take, page } = usePagination();

	// Get user data from the user store
	const { userData } = useUserStore();

	// local States
	const [actions, setActions] = useState<TransactionsProps>({
		isOpen: false,
		type: TransactionsTypeEnum.INCOME,
	});

	// Selected transaction for the details dialog. Mirrors the Students table
	// pattern: the whole row triggers the detail view, no per-row Action button.
	const [selectedTransaction, setSelectedTransaction] =
		useState<Transactions | null>(null);

	const [, setId] = useQueryState('id', parseAsString);
	const [, setTransactionCategoryId] = useQueryState(
		'transactionCategoryId',
		parseAsString,
	);
	const [from_date] = useQueryState('from_date', parseAsString);
	const [to_date] = useQueryState('to_date', parseAsString);
	const [filter_type] = useQueryState('filter_type', parseAsString);
	const [selectedCategory] = useQueryState('selectedCategory', parseAsString);
	const [filter_cash] = useQueryState('filter_cash', parseAsString);

	const { from_date: defaultFromDate, to_date: defaultToDate } =
		getDefaultDateRange();

	// Prepare the params for the API call
	const params = {
		branch_id: userData?.active_branch_id as string,
		page,
		take,
		from_date: from_date || defaultFromDate?.toISOString(),
		to_date: to_date || defaultToDate?.toISOString(),
		cash_register_id: filter_cash ?? undefined,
		transaction_category_id: selectedCategory ? +selectedCategory : undefined,
		transaction_type_id: filter_type ? +filter_type : undefined,
	};

	// Filter data based on filter values
	const { data, isLoading } = useTransactionControllerGetTransaction<
		APIResponse<Transactions>
	>(params, {
		query: {
			enabled: !!userData?.active_branch_id,
			queryKey: ['transaction', params],
		},
	});

	const { isTouched, hookFormReset } = useCheckTouchedFields();

	const { t } = useTranslation();
	// Get the columns for the data table from a helper function
	const { columns } = transactionsDataTableCols();

	const { data: categories, isLoading: isCategoriesLoading } =
		useTransactionCategoryControllerFindAll<TransactionsCategory[]>();

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty: isTouched,
		onConfirm: ({ modalState }) => {
			if (!modalState) {
				setId(null);
				setTransactionCategoryId(null);
			}
			setActions({
				isOpen: modalState,
				type: actions.type,
			});
			hookFormReset?.();
		},
	});

	return (
		<div>
			<Credenza open={actions.isOpen} onOpenChange={handleStateChange}>
				{/* Transactions Header  */}
				<TransactionsHeader
					setActions={setActions}
					data={(data as APIResponse<Transactions>) || []}
					categories={categories || []}
					isLoading={isCategoriesLoading}
					setIsFilterOpen={setFilterOpen}
				/>

				{filterOpen ? (
					<TransactionsFilter
						cashRegisterResult={cashRegisterResult!}
						categories={categories}
						open={filterOpen}
						isLoading={isCategoriesLoading}
					/>
				) : null}

				<CredenzaContent className="px-0 pb-0 md:w-[500px] md:max-w-[95vw]">
					<CredenzaHeader className="px-4">
						<Button
							variant="outline"
							size="icon"
							className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
						>
							<BanknoteIcon className="h-5 w-5" />
						</Button>
						<CredenzaTitle className="my-2 font-medium">
							{checkTransactionsActionType(actions, t)}
						</CredenzaTitle>
					</CredenzaHeader>
					{/* Transactions Form */}
					<CheckTransactions setActions={setActions} actions={actions} />
				</CredenzaContent>
				{/* Transactions Table */}
				<DataTable
					columns={columns}
					isLoading={isLoading}
					empty={{
						icon: (
							<Button
								variant="outline"
								size="icon"
								className="my-2 h-14 w-14 rounded-full shadow-none bg-background [&_svg:not([class*='size-'])]:size-5"
							>
								<HistoryIcon className="h-6 w-6" />
							</Button>
						),
						title: t('Transaksiyalar mavjud emas'),
						subtitle: t(
							"Hali hech qanday transaksiya yo'q. Filtrni o'zgartirib, boshqa transaksiyalarni ko'rishingiz mumkin.",
						),
					}}
					data={data?.data || []}
					responsiveComponent={
						<ResponsiveTransactionCard
							transactions={data?.data!}
							onSelect={setSelectedTransaction}
						/>
					}
				/>
				<Pagination total={data?.meta?.total} />
			</Credenza>

			<TransactionDetailsModal
				transaction={selectedTransaction}
				open={!!selectedTransaction}
				onOpenChange={(open) => !open && setSelectedTransaction(null)}
			/>
		</div>
	);
}
