import { DataTable, type ExtendedColumnDef } from '@esm-front/shared-ui';
import type { AdminUsersType } from '@esm-front/shared/types';
import { useTranslation } from 'react-i18next';
import { formatPhoneNumberIntl } from 'react-phone-number-input';

export default function UserInfo({ user }: { user: AdminUsersType }) {
	const { t } = useTranslation();

	const cols: ExtendedColumnDef<AdminUsersType, string>[] = [
		{
			id: 'name',
			header: t('FIO'),
			cell: ({ row }) =>
				`${row?.original?.first_name} ${row?.original?.last_name}`,
		},
		{
			id: 'phone_number',
			header: t('Tel'),
			cell: ({ row }) => formatPhoneNumberIntl(row?.original?.phone_number),
		},
	];

	return <DataTable columns={cols} data={[user]} />;
}
