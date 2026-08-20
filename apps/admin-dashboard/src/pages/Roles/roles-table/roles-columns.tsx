import { usePagination } from '@esm-front/shared/hooks';
import type { RoleData } from '@esm-front/shared/types';
import { calculatePaginatedRowIndex } from '@esm-front/shared/utils';
import {
	type DataTableAction,
	DataTableActions,
	EllipsesText,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import { EditIcon, MinusIcon, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

interface Props {
	handleRemoveRoleById(id: string): void;
}

export function useRolePageColumns({ handleRemoveRoleById }: Props) {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { page, take } = usePagination();

	const inlineActions: DataTableAction<RoleData>[] = [
		{
			icon: EditIcon,
			label: t('Tahrirlash'),
			onClick: (row: RoleData) => navigate(`/roles/${row?.id}`),
		},
		{
			icon: Trash2,
			label: t("O'chirish"),
			variant: 'destructive',
			onClick: (row: RoleData) => handleRemoveRoleById(row?.id),
		},
	];

	const columns: ExtendedColumnDef<RoleData, string>[] = [
		{
			accessorKey: 'order',
			header: 'Nº',
			width: 30,
			cell: ({ row }) =>
				calculatePaginatedRowIndex({ page, take, rowIndex: row?.index }),
			cellId: '0',
		},
		{
			accessorKey: 'name',
			header: t('Nomi'),
			cell: ({ row }) => (
				<EllipsesText name={row?.original?.name} side="bottom" align="start" />
			),
			width: 250,
			cellId: '1',
		},
		{
			accessorKey: 'description',
			header: t('Tavsif'),
			cell: ({ row }) =>
				row?.original?.description ? (
					<EllipsesText
						name={row?.original?.description}
						side="bottom"
						align="start"
					/>
				) : (
					<MinusIcon />
				),
			width: 200,
			cellId: '2',
		},
		{
			header: () => <span className="block text-center">{t('Amallar')}</span>,
			id: 'actions',
			width: 100,
			cellId: '3',
			fixed: 'right',
			cell: ({ row }) => (
				<DataTableActions row={row} actions={inlineActions} variant="inline" />
			),
		},
	];

	return { columns };
}
