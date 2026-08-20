import {
	type DataTableAction,
	DataTableActions,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { AdminUsersType } from '@esm-front/shared/types';
import { EditIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatPhoneNumberIntl } from 'react-phone-number-input';

export function ModeratorsTableColumns() {
	const { t } = useTranslation();

	const inlineActions: DataTableAction<AdminUsersType>[] = [
		{
			label: t('Tahrirlash'),
			icon: EditIcon,
			onClick: () => {},
		},
	];

	const columns: ExtendedColumnDef<AdminUsersType, string>[] = [
		{
			accessorKey: 'id',
			header: 'Nº',
			cell: ({ row }) => row.index + 1,
			cellId: '0',
			width: 20,
		},
		{
			accessorKey: 'first_name',
			header: t('FIO'),
			width: 230,
			cellId: '1',
			cell: ({ row }) =>
				`${row?.original?.first_name} ${row?.original?.last_name}`,
		},
		{
			accessorKey: 'phone_number',
			width: 230,
			cellId: '2',
			header: t('Nazoratchi telefon raqami'),
			cell: ({ row }) => formatPhoneNumberIntl(row?.original?.phone_number),
		},
		{
			accessorKey: 'actions',
			cellId: '3',
			width: 100,
			header: t('Amallar'),
			fixed: 'right',
			cell: ({ row }) => {
				return (
					<DataTableActions row={row} actions={inlineActions} variant="inline" />
				);
			},
		},
	];

	return columns;
}
