import {
	handleApiError,
	useVirtualRoleControllerRemove,
} from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import {
	type DataTableAction,
	DataTableActions,
	EllipsesText,
	type ExtendedColumnDef,
	useConfirm,
} from '@esm-front/shared-ui';
import type { RoleData } from '@esm-front/shared/types';
import { calculatePaginatedRowIndex } from '@esm-front/shared/utils';
import { EditIcon, MinusIcon, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../main';

export function useRolePageColumns() {
	const { t } = useTranslation();
	const { isPending, mutateAsync } = useVirtualRoleControllerRemove({
		mutation: {
			onSuccess: () => {
				toast.success(t('Rol muvaffaqiyatli oʻchirildi'));
				queryClient.invalidateQueries({ queryKey: ['virtual-role'] });
			},
			onError: (err) => handleApiError(err),
		},
	});
	const confirm = useConfirm();
	const navigate = useNavigate();
	const { page, take } = usePagination();

	const handleDeleteRolesById = (id: string) => {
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

	const inlineActions: DataTableAction<RoleData>[] = [
		{
			label: t('Tahrirlash'),
			icon: EditIcon,
			onClick: (row) => navigate(`/roles/${row?.id}`),
		},
		{
			label: t("O'chirish"),
			icon: Trash2,
			onClick: (row) => handleDeleteRolesById(row?.id),
			variant: 'destructive',
		},
	];

	const columns: ExtendedColumnDef<RoleData, string>[] = [
		{
			accessorKey: 'order',
			header: 'Nº',
			width: 30,
			cell: ({ row }) =>
				calculatePaginatedRowIndex({
					page,
					take,
					rowIndex: row.index,
				}),
			cellId: '0',
		},
		{
			accessorKey: 'name_uz',
			header: t('Nomi'),
			cell: ({ row }) => {
				return (
					<EllipsesText name={row?.original?.name} side="bottom" align="start" />
				);
			},
			width: 250,
			cellId: '1',
		},
		{
			accessorKey: 'description_uz',
			header: t('Tavsif'),
			cell: ({ row }) => {
				if (row?.original?.description) {
					return (
						<EllipsesText
							name={row?.original?.description}
							side="bottom"
							align="start"
						/>
					);
				}
				return <MinusIcon />;
			},
			width: 200,
			cellId: '2',
		},
		{
			header: t('Amallar'),
			id: 'actions',
			width: 100,
			cellId: '3',
			fixed: 'right',
			cell: ({ row }) => {
				return <DataTableActions actions={inlineActions} row={row} />;
			},
		},
	];

	return {
		columns,
	};
}
