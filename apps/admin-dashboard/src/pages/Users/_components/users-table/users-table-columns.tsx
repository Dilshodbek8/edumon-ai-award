import { usePagination } from '@esm-front/shared/hooks';
import type { ExtendedColumnDef } from '@esm-front/shared-ui';
import type { AdminUsersType } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	formatDateLocal,
} from '@esm-front/shared/utils';
import { useTranslation } from 'react-i18next';
import { formatPhoneNumberIntl } from 'react-phone-number-input';

export function adminUsersTableColumns() {
	const { t } = useTranslation();

	const { page, take } = usePagination();

	const columns: ExtendedColumnDef<AdminUsersType, string>[] = [
		{
			accessorKey: 'order',
			header: 'Nº',
			cellId: '0',
			width: 20,
			fixed: 'left',
			cell: ({ row }) => {
				return calculatePaginatedRowIndex({
					rowIndex: row?.index,
					take,
					page,
				});
			},
		},
		{
			header: t('FIO'),
			cellId: '1',
			accessorKey: 'first_name',
			width: 300,
			cell: ({ row }) =>
				`${row?.original?.first_name} ${row?.original?.last_name}`,
		},
		{
			accessorKey: 'phone_number',
			cellId: '2',
			width: 200,
			header: t('Tel'),
			cell: ({ row }) => formatPhoneNumberIntl(row?.original?.phone_number),
		},
		{
			accessorKey: 'created_at',
			cellId: '3',
			width: 200,
			header: t("Qo'shilgan sana"),
			cell: ({ row }) => formatDateLocal(row?.original?.created_at),
		},
	];

	return {
		columns,
	};
}
