import { useTranslationHook, usePagination } from '@esm-front/shared/hooks';
import { parseAsString, useQueryState } from 'nuqs';
import {
	Badge,
	type DataTableAction,
	DataTableActions,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { TAutoCoin } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	formatDateLocal,
	formatNumberWithSpace,
} from '@esm-front/shared/utils';
import { EditIcon, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useDeleteAutoCoin } from '../../_hooks/use-delete-coin';

interface Props {
	readonly setActions: SetPageActions;
}

export function useAutoCoinTableColumns({ setActions }: Props) {
	const { t } = useTranslation();

	const [, setId] = useQueryState('id', parseAsString);
	const { translate } = useTranslationHook();
	const { handleDeleteAutoCoin } = useDeleteAutoCoin();

	const { page, take } = usePagination();
	function handleEditAutoCoin(id: string) {
		setId(id);
		setActions({ isOpen: true, type: 'update' });
	}

	const inlineActions: DataTableAction<TAutoCoin>[] = [
		{
			icon: EditIcon,
			label: t('Tahrirlash'),
			onClick: (row) => handleEditAutoCoin(row.id),
		},
		{
			icon: Trash2,
			label: t("O'chirish"),
			onClick: (row) => handleDeleteAutoCoin(row.id),
			variant: 'destructive',
		},
	];

	const columns: ExtendedColumnDef<TAutoCoin, string[]>[] = [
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
			accessorKey: 'max',
			header: t('Maximal tanga miqdori'),
			cellId: '2',
			cell: ({ row }) => {
				return <p>{formatNumberWithSpace(row?.original?.max)}</p>;
			},
		},
		{
			accessorKey: 'min',
			header: t('Minimal tanga miqdori'),
			cellId: '3',
			cell: ({ row }) => {
				return (
					<div>
						{row?.original?.min ? (
							formatNumberWithSpace(row?.original?.min)
						) : (
							<Badge>{t('Faqat belgilangan tanga')}</Badge>
						)}
					</div>
				);
			},
		},
		{
			accessorKey: 'auto_coin_type',
			header: t('Tanga turi'),
			cellId: '4',
			cell: ({ row }) => {
				return (
					<div className="flex flex-col gap-1">
						<h2 className="font-medium text-sm">
							{translate(row?.original?.auto_coin_type, 'name')}
						</h2>
						<p className="text-xs text-muted-foreground">
							{translate(row?.original?.auto_coin_type, 'description')}
						</p>
					</div>
				);
			},
		},
		{
			accessorKey: 'created_at',
			header: t('Sana'),
			cellId: '5',
			cell: ({ row }) => {
				return <p>{formatDateLocal(row?.original?.created_at)}</p>;
			},
		},
		{
			header: t('Amallar'),
			id: 'actions',
			cellId: '5',
			cell: ({ row }) => {
				return <DataTableActions row={row} actions={inlineActions} />;
			},
		},
	];

	return {
		columns,
	};
}
