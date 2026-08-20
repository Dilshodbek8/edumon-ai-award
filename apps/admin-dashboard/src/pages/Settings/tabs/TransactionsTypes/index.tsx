import { parseAsString, useQueryState } from 'nuqs';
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
import { Banknote } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import TransactionsTypesForm from './components/transaction-types-form';
import { TransactionsFilter } from './components/transactions-filter';
import { TransactionsHeader } from './components/transactions-header';
import { MobileTransactionsTypesCard } from './components/transactions-table/mobile-transactions-card';
import { useTransactionsTableColumns } from './components/transactions-table/transaction-table-columns';
import { transactionTypeSchema, type TTransactionTypeSchema } from './schema';

export default function TransactionsTypesPage() {
	const { t } = useTranslation();

	const { page, take } = usePagination();

	const [id, setId] = useQueryState('id', parseAsString);
	const [transactionsCategory] = useQueryState('transactionsCategory', parseAsString);

	const [actions, setActions] = useState<PageActionsProps>({
		isOpen: false,
		type: 'create',
	});

	const form = useForm<TTransactionTypeSchema>({
		resolver: zodResolver(transactionTypeSchema(t)),
		mode: 'onChange',
		defaultValues: {
			name_uz: '',
			name_ru: '',
			name_en: '',
			transaction_subject: undefined,
			transaction_category: undefined,
		},
	});

	const generalType = transactionsCategory;

	const {
		formState: { isDirty },
		reset,
	} = form;

	const { columns } = useTransactionsTableColumns({
		setActions,
	});

	const payload = {
		page,
		take,
		transaction_category_id: generalType,
		creator_type: 'ADMINISTRATION',
	};

	const { data: transaction_category, isLoading: isLoadingCategory } =
		useTransactionCategoryControllerFindAll<Array<TransactionsCategory>>();

	const { data: transaction_types, isLoading } =
		useTransactionTypesControllerGetTransactionTypes<
			APIResponse<TransactionsTypes>
		>(
			{
				transaction_category_id: generalType
					? +generalType
					: (transaction_category?.[0]?.id as number),
				page,
				take,
				creator_type: 'ADMINISTRATION',
			},
			{
				query: {
					queryKey: ['transaction-types', removeFalseFields(payload)],
				},
			},
		);

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			if (!modalState) setId(null);
			reset();
			setActions({ isOpen: modalState, type: 'create' });
		},
	});
	return (
		<Form {...form}>
			<TransactionsFilter
				data={transaction_category || []}
				isLoading={isLoadingCategory}
			/>
			<Credenza
				open={actions.isOpen}
				onOpenChange={(open) => handleStateChange(open)}
			>
				<TransactionsHeader
					setActions={setActions}
					total={transaction_types?.meta?.total!}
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
							{t('Transaksiya turini qo’shish')}
						</CredenzaTitle>
					</CredenzaHeader>
					<TransactionsTypesForm setActions={setActions} />
				</CredenzaContent>
			</Credenza>
			<Pagination total={transaction_types?.meta?.total!} />
		</Form>
	);
}
