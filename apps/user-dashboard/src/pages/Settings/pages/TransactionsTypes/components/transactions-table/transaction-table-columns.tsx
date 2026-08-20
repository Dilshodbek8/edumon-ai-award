import { useTranslationHook, usePagination } from '@esm-front/shared/hooks';
import {
	Badge,
	type DataTableAction,
	DataTableActions,
	EllipsesText,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import { TransactionTypesCreator } from '@esm-front/shared/enum';
import type { PageActionsProps } from '@esm-front/shared/interface';
import type { TransactionsTypes } from '@esm-front/shared/types';
import { parseAsString, useQueryState } from 'nuqs';
import { calculatePaginatedRowIndex } from '@esm-front/shared/utils';
import { EditIcon, Trash2Icon } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { transactionSubject } from '../../constants/transaction-subject';
import { useDeleteTransactionTypes } from '../../hooks/useDeleteTransactionTypes';

interface TransactionsTableColumnsProps {
	setActions: Dispatch<SetStateAction<PageActionsProps>>;
}

export function useTransactionsTableColumns({
	setActions,
}: TransactionsTableColumnsProps) {
	const { t } = useTranslation();

	const [, setId] = useQueryState('id', parseAsString);

	const { handleDeleteTransactionType } = useDeleteTransactionTypes();

	function handleUpdate(id: number) {
		setId(String(id));
		setActions({ isOpen: true, type: 'update' });
	}

	const { translate } = useTranslationHook();

	const { page, take } = usePagination();

	const inlineActions: DataTableAction<TransactionsTypes>[] = [
		{
			icon: EditIcon,
			variant: 'default',
			onClick: (row) => handleUpdate(row.id),
			label: t('Tahrirlash'),
		},
		{
			icon: Trash2Icon,
			variant: 'destructive',
			onClick: (row) => handleDeleteTransactionType(row.id),
			label: t("O'chirish"),
		},
	];

	const columns: ExtendedColumnDef<TransactionsTypes, string[]>[] = [
		{
			cellId: '0',
			accessorKey: 'order',
			header: 'Nº',
			width: 30,
			cell: ({ row }) => {
				return calculatePaginatedRowIndex({
					rowIndex: row?.index,
					take,
					page,
				});
			},
		},
		{
			accessorKey: 'name_uz',
			header: t('Nomi'),
			width: 250,
			cellId: '1',
			cell: ({ row }) => {
				return <EllipsesText name={translate(row?.original, 'name')} />;
			},
		},
		{
			accessorKey: 'transaction_category_id',
			header: t('Kategoriya'),
			cellId: '2',
			width: 100,
			cell: ({ row }) => {
				return (
					<Badge className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500">
						{translate(row?.original?.transaction_category, 'name')}
					</Badge>
				);
			},
		},

		{
			accessorKey: 'transaction_subject',
			header: t('Tranzaksiya obyekti'),
			cellId: '3',
			width: 100,
			cell: ({ row }) => {
				return (
					<Badge variant="outline" className="text-sm font-normal">
						{
							transactionSubject.find(
								(item) => item.value === row?.original?.transaction_subject,
							)?.label
						}
					</Badge>
				);
			},
		},
		{
			accessorKey: 'actions',
			header: () => <span className="block text-center">{t('Amallar')}</span>,
			fixed: 'right',
			cellId: '4',
			width: 100,
			cell: ({ row }) => {
				const isAdminCreated =
					row?.original?.creator_type === TransactionTypesCreator.ADMINISTRATION;
				if (isAdminCreated) {
					return null;
				}
				return (
					<DataTableActions row={row} actions={inlineActions} variant="inline" />
				);
			},
		},
	];

	return {
		columns,
	};
}
