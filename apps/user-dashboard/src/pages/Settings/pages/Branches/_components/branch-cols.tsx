import { PermissionAction, PermissionType } from '@esm-front/shared';
import {
	type DataTableAction,
	DataTableActions,
	EllipsesText,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { TBranch } from '@esm-front/shared/types';
import { formatDateLocal } from '@esm-front/shared/utils';
import { EditIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import PermissionChecker from '../../../../../components/permission-handler/permissionChecker';
import { BranchStatus } from './branch-status';

interface Props {
	setOpen: (open: boolean) => void;
}

export function branchCols({ setOpen }: Props) {
	const { t } = useTranslation();

	const [, setId] = useQueryState('id', parseAsString);

	function handleEdit(id: string) {
		setId(id);
		setOpen(true);
	}

	const canUpdateBranch = PermissionChecker({
		action: PermissionAction.UPDATE,
		type: PermissionType.BRANCH,
	});

	const inlineActions: DataTableAction<TBranch>[] = canUpdateBranch
		? [
				{
					icon: EditIcon,
					label: t('Tahrirlash'),
					onClick: (row) => handleEdit(row?.id),
				},
			]
		: [];

	const cols: ExtendedColumnDef<TBranch, string>[] = [
		{
			cellId: '0',
			accessorKey: 'order',
			header: '№',
			width: 30,
			cell: ({ row }) => row.index + 1,
		},
		{
			accessorKey: 'name',
			header: t('Filial nomi'),
			cellId: '1',
			width: 300,
			cell: ({ row }) => {
				return (
					<EllipsesText name={row?.original?.name} side="bottom" align="start" />
				);
			},
		},
		{
			accessorKey: 'created_at',
			header: t('Sana'),
			cell: ({ row }) => {
				return <p> {formatDateLocal(row?.original?.created_at)}</p>;
			},
			cellId: '2',
			width: 100,
		},
		{
			accessorKey: 'is_active',
			header: t('Holati'),
			cell: ({ row }) => {
				return <BranchStatus is_active={row?.original?.is_active} />;
			},
			cellId: '3',
			width: 100,
		},
		{
			accessorKey: 'actions',
			header: () => <span className="block text-center">{t('Amallar')}</span>,
			width: 100,
			cellId: '4',
			fixed: 'right',
			cell: ({ row }) => {
				return (
					<DataTableActions actions={inlineActions} row={row} variant="inline" />
				);
			},
		},
	];

	return cols;
}
