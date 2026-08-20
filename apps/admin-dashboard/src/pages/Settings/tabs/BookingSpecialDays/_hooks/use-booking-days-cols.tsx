import {
	Badge,
	type DataTableAction,
	DataTableActions,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { TBookingSpecialDays } from '@esm-front/shared/types';
import { EditIcon, Trash2 } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { useDeleteBookingSpecialDays } from './use-delete-bsd';

interface Props {
	setOpen: Dispatch<SetStateAction<boolean>>;
}

export function useBookingDaysCols({ setOpen }: Props) {
	const { t } = useTranslation();

	const [, setId] = useQueryState('id', parseAsString);
	const handleUpdate = (dayId: string) => {
		setId(dayId);
		setOpen(true);
	};

	const { handleDelete } = useDeleteBookingSpecialDays();

	const inlineActions: DataTableAction<TBookingSpecialDays>[] = [
		{
			label: t('Tahrirlash'),
			icon: EditIcon,
			onClick: (row) => handleUpdate(row.id),
		},
		{
			label: t("O'chirish"),
			icon: Trash2,
			onClick: (row) => handleDelete(row.id),
			variant: 'destructive',
		},
	];

	const cols: ExtendedColumnDef<TBookingSpecialDays, string>[] = [
		{
			cellId: '0',
			accessorKey: 'order',
			header: 'Nº',
			width: 30,
			cell: ({ row }) => {
				return row?.index + 1;
			},
		},
		{
			accessorKey: 'formatted_date',
			header: t('Sana'),
		},
		{
			accessorKey: 'is_working',
			header: t('Ish kuni'),
			cell: ({ row }) => {
				return (
					<div>
						{row.original.is_working ? (
							<Badge>{t('Ha')}</Badge>
						) : (
							<Badge variant="secondary">{t("Yo'q")}</Badge>
						)}
					</div>
				);
			},
		},

		{
			cellId: '4',
			accessorKey: 'actions',
			header: t('Amallar'),
			width: 100,
			cell: ({ row }) => {
				return (
					<DataTableActions row={row} actions={inlineActions} variant="inline" />
				);
			},
		},
	];

	return cols;
}
