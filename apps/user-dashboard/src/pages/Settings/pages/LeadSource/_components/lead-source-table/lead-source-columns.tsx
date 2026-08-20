import { PermissionAction, PermissionType } from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import {
	Badge,
	type DataTableAction,
	DataTableActions,
	EllipsesText,
	type ExtendedColumnDef,
	cn,
} from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { LeadSourceType } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	shareSubmissionURL,
} from '@esm-front/shared/utils';
import PermissionChecker from '@user-dashboard/components/permission-handler/permissionChecker';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { EditIcon, MinusIcon, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { parseAsString, useQueryState } from 'nuqs';
import { useDeleteLeadSource } from '../../_hooks/useDeleteLeadSource';

type Props = {
	setActions: SetPageActions;
};

export function LeadSourceColumns({ setActions }: Props) {
	const { t } = useTranslation();
	const [, setId] = useQueryState('id', parseAsString);

	const { take, page } = usePagination();

	// Handle Delete Function
	const { handleDeleteLeadSource } = useDeleteLeadSource();

	const { userData } = useUserStore();

	/* Handle Update Function */
	const updateLeadSourceById = (id: string) => {
		setId(id);
		setActions({ isOpen: true, type: 'update' });
	};

	const canUpdateLeadSource = PermissionChecker({
		action: PermissionAction.UPDATE,
		type: PermissionType.LEAD_SOURCE,
	});
	const canDeleteLeadSource = PermissionChecker({
		action: PermissionAction.DELETE,
		type: PermissionType.LEAD_SOURCE,
	});

	const inlineActions: DataTableAction<LeadSourceType>[] = [
		...(canUpdateLeadSource
			? [
					{
						icon: EditIcon,
						label: t('Tahrirlash'),
						onClick: (row: LeadSourceType) => updateLeadSourceById(row.id),
					},
				]
			: []),
		...(canDeleteLeadSource
			? [
					{
						icon: Trash2,
						label: t("O'chirish"),
						variant: 'destructive' as const,
						onClick: (row: LeadSourceType) => handleDeleteLeadSource(row?.id),
					},
				]
			: []),
	];

	const columns: ExtendedColumnDef<LeadSourceType, string>[] = [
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
			accessorKey: 'name',
			cellId: '1',
			header: t('Manba nomi'),
			width: 300,
			cell: ({ row }) => {
				return (
					<EllipsesText name={row?.original?.name} side="bottom" align="center" />
				);
			},
		},
		{
			cellId: '2',
			accessorKey: 'standard_form',
			header: t('Dinamik shakl'),
			width: 150,
			cell: ({ row }) => {
				return (
					<div className="flex gap-2">
						<Badge
							className={cn('bg-green-500 text-white', {
								'bg-red-500': !row?.original?.standard_form_id,
							})}
							variant="outline"
						>
							{row?.original?.standard_form_id ? t('Mavjud') : t('Mavjud emas')}
						</Badge>
					</div>
				);
			},
		},
		{
			accessorKey: 'share_url',
			header: t('Havola'),
			cellId: '3',
			width: 150,
			cell: ({ row }) => {
				if (row?.original?.standard_form) {
					const shareURL = row?.original?.standard_form?.shareURL;

					return (
						<Link
							target="_blank"
							className="text-blue-500 underline"
							to={shareSubmissionURL(shareURL, userData?.active_branch_id as string)}
							key={row.original.id}
						>
							{t('Batafsil')}
						</Link>
					);
				}
				return <MinusIcon key={row.original.id} />;
			},
		},
		{
			accessorKey: 'actions',
			header: () => <span className="block text-center">{t('Amallar')}</span>,
			cellId: '4',
			width: 100,
			fixed: 'right',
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
