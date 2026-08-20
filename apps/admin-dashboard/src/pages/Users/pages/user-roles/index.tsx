import { DataTable } from '@esm-front/shared-ui';
import type { AdminUsersType, UserRolesType } from '@esm-front/shared/types';
import { formatDateLocal } from '@esm-front/shared/utils';
import type { ColumnDef } from '@tanstack/react-table';
import { useTranslation } from 'react-i18next';

export default function UserRoles({ user }: { user: AdminUsersType }) {
	const { t } = useTranslation();

	const columns: ColumnDef<UserRolesType>[] = [
		{
			accessorKey: 'role.name',
			header: t('Nomi'),
		},
		{
			accessorKey: 'role.description',
			header: t('Tavsif'),
		},
		{
			accessorKey: 'role.created_at',
			header: t("Qo'shildi"),
			cell: ({ row }) => <p>{formatDateLocal(row.original.role.created_at)}</p>,
		},
	];

	return (
		<div>
			<DataTable
				empty={{
					title: t('Foydalanuvchi rollari topilmadi'),
					subtitle: t('Foydalanuvchi rollari mavjudemas'),
				}}
				columns={columns}
				data={user?.user_roles?.length ? user?.user_roles : []}
			/>
		</div>
	);
}
