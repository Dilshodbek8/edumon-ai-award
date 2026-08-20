import { useOrganizationControllerGetAllBranchesByOrgId } from '@esm-front/shared';
import {
	Badge,
	Button,
	type ExtendedColumnDef,
	cn,
} from '@esm-front/shared-ui';
import type { TBranch } from '@esm-front/shared/types';
import { formatDateLocal } from '@esm-front/shared/utils';

import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import { EyeIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import { BranchHeader } from './_components/branch-header';
import { BranchTable } from './_components/branch-table';

export function OrgDetailsBranch() {
	const params = useParams<{ id: string }>();
	const navigate = useNavigate();
	const { t } = useTranslation();

	const { data: branches, isLoading } =
		useOrganizationControllerGetAllBranchesByOrgId<Array<TBranch>>(
			params.id as string,
			{
				query: {
					enabled: !!params.id,
					queryKey: ['branches', { orgId: params.id }],
				},
			},
		);

	const columns: ExtendedColumnDef<TBranch, string>[] = [
		{
			cellId: '0',
			accessorKey: 'order',
			header: 'Nº',
			width: 30,
			cell: ({ row }) => row.index + 1,
		},
		{
			accessorKey: 'name',
			header: t('Filial nomi'),
			cellId: '1',
			width: 300,
		},
		{
			accessorKey: 'created_at',
			header: t('Filial yaratilgan sana'),
			cell: ({ row }) => formatDateLocal(row?.original?.created_at),
			cellId: '2',
			width: 150,
		},
		{
			accessorKey: 'is_active',
			header: t('Holati'),
			width: 100,
			cell: ({ row }) => {
				return (
					<Badge
						className={cn(
							'text-sm',
							row?.original?.is_active
								? 'bg-green-600 hover:bg-green-500'
								: 'bg-red-600 hover:bg-red-500',
						)}
					>
						{row?.original?.is_active ? t('Faol') : t('Faol emas')}
					</Badge>
				);
			},
			cellId: '3',
		},
		{
			cellId: '4',
			cell: ({ row }) => (
				<div className="flex items-center gap-2">
					<Button
						onClick={() => navigate(`/organizations/branch/${row.original.id}`)}
						variant="outline"
						size="icon"
						className="size-9 cursor-pointer"
					>
						<EyeIcon size={ACTIONS_ICON_SIZE} />
					</Button>
				</div>
			),
			width: 100,
			fixed: 'right',
			accessorKey: 'actions',
			header: t('Amallar'),
		},
	];

	return (
		<>
			<BranchHeader total={branches?.length!} />
			<BranchTable columns={columns} isLoading={isLoading} data={branches || []} />
		</>
	);
}
