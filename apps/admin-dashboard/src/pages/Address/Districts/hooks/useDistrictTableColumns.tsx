import type { DistrictType } from '@esm-front/shared/types';
import type { ColumnDef } from '@tanstack/react-table';
import { useTranslation } from 'react-i18next';

import { type DataTableAction, DataTableActions } from '@esm-front/shared-ui';

import { useTranslationHook } from '@esm-front/shared/hooks';

import { formatDateLocal } from '@esm-front/shared/utils';
import { parseAsString, useQueryState } from 'nuqs';
import { EditIcon, Trash2 } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useDeleteDistrict } from './useDeleteDistrict';

interface Props {
	setOpen: Dispatch<SetStateAction<boolean>>;
}

export function useDistrictTableColumns({ setOpen }: Props) {
	const { translate } = useTranslationHook();
	const { t } = useTranslation();

	const { handleDeleteDistrict } = useDeleteDistrict();

	const [, setId] = useQueryState('id', parseAsString);

	function handleUpdate(districtId: string) {
		setId(districtId);
		setOpen(true);
	}

	const inlineActions: DataTableAction<DistrictType>[] = [
		{
			label: t('Tahrirlash'),
			icon: EditIcon,
			onClick: (row) => handleUpdate(row.id),
		},
		{
			label: t("O'chirish"),
			icon: Trash2,
			onClick: (row) => handleDeleteDistrict(row.id),
			variant: 'destructive',
		},
	];

	const columns: ColumnDef<DistrictType>[] = [
		{
			accessorKey: 'name_uz',
			header: t('Nomi'),
			cell: ({ row }) => {
				return <p>{translate(row?.original, 'name')}</p>;
			},
		},
		{
			accessorKey: 'created_at',
			header: t('Yaratilgan sana'),
			cell: ({ row }) => {
				return <span>{formatDateLocal(row?.original?.created_at as string)}</span>;
			},
		},
		{
			header: t('Amallar'),
			id: 'actions',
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
