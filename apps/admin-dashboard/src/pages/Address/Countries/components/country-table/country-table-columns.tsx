import { useTranslationHook } from '@esm-front/shared/hooks';
import {
	handleApiError,
	useCountryControllerRemove,
} from '@esm-front/shared';
import {
	type DataTableAction,
	DataTableActions,
	useConfirm,
} from '@esm-front/shared-ui';
import type { CountryType } from '@esm-front/shared/types';
import { formatDateLocal } from '@esm-front/shared/utils';
import type { ColumnDef } from '@tanstack/react-table';
import { EditIcon, Trash2 } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../main';

interface CountryTableColumnsProps {
	setOpen: Dispatch<SetStateAction<boolean>>;
}

export function countryTableColumns({ setOpen }: CountryTableColumnsProps) {
	const { t } = useTranslation();
	const deleteMutation = useCountryControllerRemove();
	const confirm = useConfirm();
	const [, setId] = useQueryState('id', parseAsString);

	const { translate } = useTranslationHook();

	function handleDeleteCountryById(id: string) {
		if (!id) return;

		confirm({
			title: t("Ushbu davlatni o'chirmoqchimisiz?"),
			actionButton: t("O'chirish"),
			body: t("Bu amal davlatni o'chiradi."),
			cancelButton: t('Bekor qilish'),
		}).then(() => {
			deleteMutation.mutateAsync(
				{ id },
				{
					onSuccess: () => {
						toast.success(t(`Davlat muvaffaqiyatli o'chirildi`));
						queryClient.invalidateQueries({ queryKey: ['catalog/country'] });
					},
					onError: (err) => {
						handleApiError(err);
					},
				},
			);
		});
	}

	function handleEditCountryById(countryId: string) {
		setOpen(true);
		setId(countryId);
	}

	const inlineActions: DataTableAction<CountryType>[] = [
		{
			label: t('Tahrirlash'),
			icon: EditIcon,
			onClick: (row) => handleEditCountryById(row.id?.toString()),
		},
		{
			label: t("O'chirish"),
			icon: Trash2,
			onClick: (row) => handleDeleteCountryById(row.id?.toString()),
			variant: 'destructive',
		},
	];

	const columns: ColumnDef<CountryType>[] = [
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
				return (
					<div className="font-medium">
						{formatDateLocal(row?.original?.created_at)}
					</div>
				);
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
