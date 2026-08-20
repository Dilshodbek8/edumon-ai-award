import {
	useTransactionCategoryControllerFindAll,
	useTransactionTypesControllerGetTransactionTypes,
} from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaHeader,
	CredenzaTitle,
	DataTable,
	Form,
	Pagination,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type { PageActionsProps } from '@esm-front/shared/interface';
import type {
	TransactionsCategory,
	TransactionsTypes,
} from '@esm-front/shared/types';
import { removeFalseFields } from '@esm-front/shared/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { Banknote } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import TransactionsTypesForm from './components/transaction-types-form';
import { TransactionsFilter } from './components/transactions-filter';
import { TransactionsHeader } from './components/transactions-header';
import { MobileTransactionsTypesCard } from './components/transactions-table/mobile-transactions-card';
import { useTransactionsTableColumns } from './components/transactions-table/transaction-table-columns';
import { transactionTypeSchema, type TTransactionTypeSchema } from './schema';

export default function TransactionsTypesPage() {
	const { t } = useTranslation();
	/** user data */
	const { userData } = useUserStore();

	const { page, take } = usePagination();

	/** Query params */
	const [id, setId] = useQueryState('id', parseAsString);
	const [transactionsCategory] = useQueryState(
		'transactionsCategory',
		parseAsString,
	);

	const [actions, setActions] = useState<PageActionsProps>({
		isOpen: false,
		type: 'create',
	});

	/** FORM */
	const form = useForm<TTransactionTypeSchema>({
		resolver: zodResolver(transactionTypeSchema(t)),
		mode: 'onChange',
		defaultValues: {
			name_uz: '',
			transaction_subject: undefined,
			transaction_category: undefined,
			branches: [],
		},
	});

	const generalType = transactionsCategory;

	const {
		formState: { isDirty },
		reset,
		setValue,
	} = form;

	// Update branches when userData loads
	useEffect(() => {
		if (userData?.active_branch_id) {
			setValue('branches', [userData.active_branch_id]);
		}
	}, [userData?.active_branch_id, setValue]);

	/** Columns */
	const { columns } = useTransactionsTableColumns({
		setActions,
	});

	const { data: transaction_category, isLoading: isLoadingCategory } =
		useTransactionCategoryControllerFindAll<Array<TransactionsCategory>>();

	// Get all transaction types
	const resolvedCategoryId = generalType ? +generalType : undefined;

	const payload = {
		branch_id: userData?.active_branch_id as string,
		page,
		take,
		transaction_category_id: resolvedCategoryId,
	};

	const { data: transaction_types, isLoading } =
		useTransactionTypesControllerGetTransactionTypes<
			APIResponse<TransactionsTypes>
		>(
			{
				branch_id: userData?.active_branch_id as string,
				transaction_category_id: resolvedCategoryId as number | undefined,
				page,
				take,
			},
			{
				query: {
					queryKey: ['transaction-types', removeFalseFields(payload)],
					enabled: !!userData?.active_branch_id,
				},
			},
		);

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			if (!modalState) setId(null);
			reset({
				name_uz: '',
				transaction_subject: undefined,
				transaction_category: undefined,
				branches: userData?.active_branch_id ? [userData.active_branch_id] : [],
			});
			setActions({ isOpen: modalState, type: 'create' });
		},
	});

	return (
		<Form {...form}>
			<Credenza
				open={actions.isOpen}
				onOpenChange={(open) => handleStateChange(open)}
			>
				<TransactionsHeader
					setActions={setActions}
					total={transaction_types?.meta?.total!}
					filterSlot={
						<TransactionsFilter
							data={transaction_category || []}
							isLoading={isLoadingCategory}
						/>
					}
				/>
				<DataTable
					columns={columns}
					responsiveComponent={
						<MobileTransactionsTypesCard
							setActions={setActions}
							transaction_types={transaction_types?.data || []}
						/>
					}
					isLoading={isLoading}
					data={transaction_types?.data || []}
				/>
				<CredenzaContent className="w-full max-w-full px-0 pb-0 md:max-w-md ">
					<CredenzaHeader className="px-4">
						<Button
							variant="outline"
							size="icon"
							className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
						>
							<Banknote className="h-5 w-5" />
						</Button>
						<CredenzaTitle className="my-3 font-medium">
							{t("Transaksiya turini qo'shish")}
						</CredenzaTitle>
					</CredenzaHeader>
					<TransactionsTypesForm setActions={setActions} />
				</CredenzaContent>
			</Credenza>
			<Pagination total={transaction_types?.meta?.total!} />
		</Form>
	);
}
