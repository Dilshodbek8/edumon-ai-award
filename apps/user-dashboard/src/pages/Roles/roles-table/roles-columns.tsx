import { PermissionAction, PermissionType } from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import {
	type DataTableAction,
	DataTableActions,
	EllipsesText,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { RoleData } from '@esm-front/shared/types';
import { calculatePaginatedRowIndex } from '@esm-front/shared/utils';
import { EditIcon, MinusIcon, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import PermissionChecker from '../../../components/permission-handler/permissionChecker';

interface Props {
	handleRemoveRoleById(id: string): void;
}

export function useRolePageColumns({ handleRemoveRoleById }: Props) {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { page, take } = usePagination();

	const canUpdateRole = PermissionChecker({
		action: PermissionAction.UPDATE,
		type: PermissionType.ROLE_AND_PERMISSION,
	});
	const canDeleteRole = PermissionChecker({
		action: PermissionAction.DELETE,
		type: PermissionType.ROLE_AND_PERMISSION,
	});

	const inlineActions: DataTableAction<RoleData>[] = [
		...(canUpdateRole
			? [
					{
						icon: EditIcon,
						label: t('Tahrirlash'),
						onClick: (row: RoleData) => navigate(row?.id),
					},
				]
			: []),
		...(canDeleteRole
			? [
					{
						icon: Trash2,
						label: t("O'chirish"),
						variant: 'destructive' as const,
						onClick: (row: RoleData) => handleRemoveRoleById(row?.id),
					},
				]
			: []),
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
			accessorKey: 'name_uz',
			header: t('Nomi'),
			cell: ({ row }) => {
				return (
					<EllipsesText name={row?.original?.name} side="bottom" align="start" />
				);
			},
			width: 250,
			cellId: '1',
		},
		{
			accessorKey: 'description_uz',
			header: t('Tavsif'),
			cell: ({ row }) => {
				if (row?.original?.description) {
					return (
						<EllipsesText
							name={row?.original?.description}
							side="bottom"
							align="start"
						/>
					);
				}
				return <MinusIcon />;
			},
			width: 200,
			cellId: '2',
		},
		{
			header: () => <span className="block text-center">{t('Amallar')}</span>,
			id: 'actions',
			width: 100,
			cellId: '3',
			fixed: 'right',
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
