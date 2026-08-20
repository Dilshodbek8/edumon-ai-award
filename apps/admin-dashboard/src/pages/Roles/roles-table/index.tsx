import {
	handleApiError,
	useVirtualRoleControllerRemove,
} from '@esm-front/shared';
import type { RoleData } from '@esm-front/shared/types';
import { DataTable, useConfirm } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { queryClient } from '../../../main';
import RoleDataTableMobile from './role-data-table-mobile';
import { useRolePageColumns } from './roles-columns';

type Props = {
	data: Array<RoleData>;
	isLoading: boolean;
};

export function RolesTable({ data, isLoading }: Props) {
	const navigate = useNavigate();
	const { t } = useTranslation();
	const confirm = useConfirm();

	const { mutateAsync, isPending } = useVirtualRoleControllerRemove({
		mutation: {
			onSuccess: () => {
				toast.success(t('Rol muvaffaqiyatli oʻchirildi'));
				queryClient.invalidateQueries({ queryKey: ['virtual-role'] });
			},
			onError: (err) => handleApiError(err),
		},
	});

	const handleRemoveRoleById = (id: string) => {
		confirm({
			title: t("Ushbu rolni o'chirib tashlamoqchimisiz?"),
			body: t("Bu amalni ortga qaytarib bo'lmaydi"),
			actionButton: t('Oʻchirish'),
			cancelButton: t('Bekor qilish'),
			isPending,
		}).then(() => {
			mutateAsync({ id });
		});
	};

	const { columns } = useRolePageColumns({ handleRemoveRoleById });

	return (
		<DataTable
			isLoading={isLoading}
			columns={columns}
			data={data ? data : []}
			responsiveComponent={
				<RoleDataTableMobile
					data={data}
					handleRemoveRoleById={handleRemoveRoleById}
				/>
			}
			onRowClick={(row) => navigate(`/roles/${row?.id}`)}
		/>
	);
}
