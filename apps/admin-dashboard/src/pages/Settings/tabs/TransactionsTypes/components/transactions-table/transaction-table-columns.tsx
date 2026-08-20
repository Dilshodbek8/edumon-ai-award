import { useTranslationHook, usePagination } from '@esm-front/shared/hooks';
import { parseAsString, useQueryState } from 'nuqs';
import {
	Badge,
	type DataTableAction,
	DataTableActions,
	EllipsesText,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { PageActionsProps } from '@esm-front/shared/interface';
import type { TransactionsTypes } from '@esm-front/shared/types';
import { calculatePaginatedRowIndex } from '@esm-front/shared/utils';
import { Edit, Trash2 } from 'lucide-react';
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
			icon: Edit,
			variant: 'default',
			onClick: (row) => handleUpdate(row.id),
			label: t('Tahrirlash'),
		},
		{
			icon: Trash2,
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
			header: t('Nomi (UZ)'),
			width: 200,
			cellId: '1',
			cell: ({ row }) => {
				return <EllipsesText name={row?.original?.name_uz} />;
			},
		},
		{
			accessorKey: 'name_ru',
			header: t('Nomi (RU)'),
			width: 200,
			cellId: '1a',
			cell: ({ row }) => {
				return <EllipsesText name={row?.original?.name_ru || '-'} />;
			},
		},
		{
			accessorKey: 'name_en',
			header: t('Nomi (EN)'),
			width: 200,
			cellId: '1b',
			cell: ({ row }) => {
				return <EllipsesText name={row?.original?.name_en || '-'} />;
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
			header: t('Amallar'),
			fixed: 'right',
			cellId: '4',
			width: 100,
			cell: ({ row }) => {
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
