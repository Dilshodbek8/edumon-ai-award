import { DataTable, type ExtendedColumnDef } from '@esm-front/shared-ui';
import type { TBranch } from '@esm-front/shared/types';
import { formatDateLocal } from '@esm-front/shared/utils';
import { MinusIcon } from 'lucide-react';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { MobileBranches } from '../../../org-branch/_components/mobile-branches';

type BranchInfoType = {
	branch: TBranch;
};

const BranchInfo: React.FC<BranchInfoType> = React.memo(({ branch }) => {
	const { t } = useTranslation();

	const columns: ExtendedColumnDef<TBranch, string>[] = [
		{
			accessorKey: 'name',
			header: t('Filial nomi'),
			cellId: '0',
			cell: ({ row }) => <p>{row.original.name}</p>,
		},
		{
			accessorKey: 'address',
			cellId: '1',
			header: t("Ko'cha raqami"),
			cell: ({ row }) => {
				const street = row.original.address?.street;
				return street ? <p>{street}</p> : <MinusIcon />;
			},
		},
		{
			accessorKey: 'address.house_number',
			header: t('Uy raqami'),
			cellId: '2',
			cell: ({ row }) => {
				const houseNumber = row.original.address?.house_number;
				return houseNumber ? <p>{houseNumber}</p> : <MinusIcon />;
			},
		},
		{
			cellId: '3',
			accessorKey: 'created_at',
			header: t('Yaratilgan sana'),
			cell: ({ row }) => <p>{formatDateLocal(row.original.created_at)}</p>,
		},
	];

	const data = useMemo(() => (branch ? [branch] : []), [branch]);

	return (
		<DataTable
			responsiveComponent={<MobileBranches data={data} />}
			columns={columns}
			data={data}
		/>
	);
});

export default BranchInfo;
