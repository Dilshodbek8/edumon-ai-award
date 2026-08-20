import { DataTable } from '@esm-front/shared-ui';
import type { AdminUsersType, ParentData } from '@esm-front/shared/types';
import type { ColumnDef } from '@tanstack/react-table';
import { useTranslation } from 'react-i18next';

export default function UserParentInfo({ user }: { user: AdminUsersType }) {
	const { t } = useTranslation();

	const columns: ColumnDef<ParentData>[] = [
		{
			accessorKey: 'first_name',
			header: t('Ismi'),
		},
		{
			accessorKey: 'last_name',
			header: t('Familiya'),
		},
	];

	return (
		<DataTable
			columns={columns}
			data={user?.parents || []}
			empty={{
				title: t("Ota ona ma'lumotlari mavjud emas"),
				subtitle: t("Hali ota ona ma'lumotlari qo'shilmagan"),
			}}
		/>
	);
}
