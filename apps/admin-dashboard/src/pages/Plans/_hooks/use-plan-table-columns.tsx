import {
	type DataTableAction,
	DataTableActions,
	EllipsesText,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { TPlanType } from '@esm-front/shared/types';
import { EditIcon, MinusIcon, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useDeletePlan } from './use-delete-plan';

export function usePlansTableColumns() {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { handleDelete } = useDeletePlan();

	const inlineActions: DataTableAction<TPlanType>[] = [
		{
			label: t('Tahrirlash'),
			icon: EditIcon,
			onClick: (row) => {
				navigate(`/plans/create/?id=${row.id}`);
			},
		},
		{
			label: t("O'chirish"),
			icon: Trash2,
			variant: 'destructive',
			onClick: (row) => {
				handleDelete(row.id);
			},
		},
	];

	const columns: ExtendedColumnDef<TPlanType, string>[] = [
		{
			accessorKey: 'name',
			header: t('Tarif nomi'),
			cell: ({ row }) => <div className="font-medium">{row.original.name}</div>,
			cellId: '0',
			width: 200,
		},
		{
			accessorKey: 'description',
			header: t('Tarif haqida'),
			cellId: '1',
			width: 300,
			cell: ({ row }) => {
				if (!row?.original?.description) {
					return <MinusIcon />;
				}
				return (
					<EllipsesText
						side="bottom"
						name={row.original.description}
						align="center"
					/>
				);
			},
		},

		{
			accessorKey: 'actions',
			header: t('Amallar'),
			cellId: '2',
			width: 100,
			fixed: 'right',
			cell: ({ row }) => (
				<DataTableActions actions={inlineActions} row={row} variant="inline" />
			),
		},
	];

	return { columns };
}
