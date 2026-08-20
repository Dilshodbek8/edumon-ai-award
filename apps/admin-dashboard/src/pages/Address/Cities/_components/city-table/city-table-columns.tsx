import { useTranslationHook } from '@esm-front/shared/hooks';
import { handleApiError, useCityControllerRemove } from '@esm-front/shared';
import {
	type DataTableAction,
	DataTableActions,
	useConfirm,
} from '@esm-front/shared-ui';
import type { CityType } from '@esm-front/shared/types';
import type { ColumnDef } from '@tanstack/react-table';
import { Edit, Trash2 } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../main';

interface CityTableColumnsProps {
	setOpen: Dispatch<SetStateAction<boolean>>;
}

export function cityTableColumns({ setOpen }: CityTableColumnsProps) {
	const { t } = useTranslation();
	const deleteMutation = useCityControllerRemove();
	const confirm = useConfirm();
	const [, setId] = useQueryState('id', parseAsString);
	const { translate } = useTranslationHook();

	function handleDeleteCityById(id: string) {
		confirm({
			title: t("Ushbu shaharni o'chirmoqchimisiz?"),
			actionButton: t("O'chirish"),
			body: t("Bu amal shaharni o'chiradi."),
			cancelButton: t('Bekor qilish'),
		}).then(() => {
			deleteMutation.mutate(
				{ id },
				{
					onSuccess: () => {
						toast.success(t("Shahar muvaffaqiyatli o'chirildi"));
						queryClient.invalidateQueries({ queryKey: ['catalog/city'] });
					},
					onError: (err) => {
						handleApiError(err);
					},
				},
			);
		});
	}

	function handleEditCityById(cityId: string) {
		setOpen(true);
		setId(cityId);
	}

	const inlineActions: DataTableAction<CityType>[] = [
		{
			label: t('Tahrirlash'),
			icon: Edit,
			onClick: (row) => {
				handleEditCityById(row.id?.toString());
			},
		},
		{
			label: t("O'chirish"),
			icon: Trash2,
			variant: 'destructive',
			onClick: (row) => {
				handleDeleteCityById(row.id?.toString());
			},
		},
	];

	const columns: ColumnDef<CityType>[] = [
		{
			accessorKey: 'name_uz',
			header: t('Nomi'),
			cell: ({ row }) => {
				return <p>{translate(row?.original, 'name')}</p>;
			},
		},
		{
			header: t('Davlat'),
			cell: ({ row }) => {
				return <p>{translate(row?.original?.country, 'name')}</p>;
			},
		},
		{
			header: t('Amallar'),
			id: 'actions',
			cell: ({ row }) => {
				return (
					<DataTableActions actions={inlineActions} row={row} variant="inline" />
				);
			},
		},
	];

	return {
		columns,
	};
}
