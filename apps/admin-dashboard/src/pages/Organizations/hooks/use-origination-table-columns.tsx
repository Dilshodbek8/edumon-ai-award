import { usePagination } from '@esm-front/shared/hooks';
import { Button, type ExtendedColumnDef } from '@esm-front/shared-ui';
import type { OrganizationType } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	formatDateLocal,
} from '@esm-front/shared/utils';
import { Edit, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatPhoneNumberIntl } from 'react-phone-number-input';
import { useNavigate } from 'react-router-dom';

interface Props {
	readonly deleteOrganization: (id: string) => void;
	readonly updateOrganization: (id: string) => void;
}

export function useOrganizationDataTableColumns({
	deleteOrganization,
	updateOrganization,
}: Props) {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { page, take } = usePagination();

	const columns: ExtendedColumnDef<OrganizationType, string>[] = [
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
			fixed: 'left',
		},
		{
			accessorKey: 'name',
			cellId: '1',
			width: 400,
			header: t('Tashkilot nomi'),
			cell: ({ row }) => {
				return <div className="flex items-center gap-2">{row.original.name}</div>;
			},
		},
		{
			accessorKey: 'phone_number',
			cellId: '2',
			width: 300,
			header: t('Tashkilot telefon raqami'),
			cell: ({ row }) => {
				return (
					<p className="text-sm">
						{formatPhoneNumberIntl(row?.original?.phone_number)}
					</p>
				);
			},
		},
		{
			accessorKey: 'business_owner.first_name',
			cellId: '3',
			width: 300,
			header: t('FIO'),
			cell: ({ row }) => {
				return (
					<p>{`${row?.original?.business_owner?.first_name} ${row?.original?.business_owner?.last_name}`}</p>
				);
			},
		},

		{
			accessorKey: 'business_owner.phone_number',
			cellId: '4',
			width: 300,
			header: t('Boshqaruvchi telefon raqami'),
			cell: ({ row }) => {
				return (
					<a href={`tel:${row.original.business_owner.phone_number}`} type="tel">
						{formatPhoneNumberIntl(row.original.business_owner.phone_number)}
					</a>
				);
			},
		},
		{
			accessorKey: 'created_at',
			cellId: '5',
			width: 200,
			header: t('Yaratilgan sana'),
			cell: ({ row }) => {
				return (
					<p className="text-sm">{formatDateLocal(row?.original?.created_at)}</p>
				);
			},
		},
		{
			accessorKey: 'actions',
			header: t('Amallar'),
			width: 140,
			cellId: '6',
			fixed: 'right',
			cell: ({ row }) => {
				return (
					<div className="flex content-center items-center gap-3">
						<Button
							onClick={() => updateOrganization(row.original.id)}
							size="icon"
							className="cursor-pointer rounded-full text-primary hover:bg-primary/10 hover:text-primary"
							variant="outline"
							type="button"
						>
							<Edit />
						</Button>

						<Button
							onClick={() => deleteOrganization(row.original.id)}
							size="icon"
							className="size-9 cursor-pointer rounded-full text-destructive hover:bg-destructive/10 hover:text-destructive"
							variant="outline"
							type="button"
						>
							<Trash2 />
						</Button>
					</div>
				);
			},
		},
	];

	return columns;
}
