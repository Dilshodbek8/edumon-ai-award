import {
	PermissionAction,
	PermissionType,
	useRoomControllerRemove,
} from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import {
	type DataTableAction,
	DataTableActions,
	DataTableColumnHeader,
	type ExtendedColumnDef,
	useConfirm,
} from '@esm-front/shared-ui';
import type { RoomType } from '@esm-front/shared/types';
import { calculatePaginatedRowIndex } from '@esm-front/shared/utils';
import PermissionChecker from '@user-dashboard/components/permission-handler/permissionChecker';
import { queryClient } from '@user-dashboard/main';
import { EditIcon, Trash2Icon } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { parseAsString, useQueryState } from 'nuqs';

interface Props {
	setOpen: Dispatch<SetStateAction<boolean>>;
}

export const roomsTableColumns = ({ setOpen }: Props) => {
	const deleteMutation = useRoomControllerRemove({
		mutation: {
			onSuccess: () => {
				queryClient.invalidateQueries({ queryKey: ['rooms'] });
				toast.success(t('Xona muvaffaqiyatli oʻchirildi'));
			},
			onError: () => {
				toast.warn(
					t(
						"Ushbu xona guruhga ulangan o'chirish uchun guruh xonasini o'zgartiring",
					),
					{
						className: 'text-xs',
					},
				);
			},
		},
	});
	const { t } = useTranslation();
	const confirm = useConfirm();

	const { page, take } = usePagination();

	const [, setId] = useQueryState('id', parseAsString);

	const delRoom = (id: string) => {
		confirm({
			title: t('Haqiqatdan ham bu xonani oʻchirib tashlamoqchimisiz?'),
			actionButton: t("O'chirish"),
			cancelButton: t('Bekor qilish'),
			body: t("Bu amalni ortga qaytarib bo'lmaydi"),
		}).then(() => {
			deleteMutation.mutate({ id });
		});
	};

	const editRoom = (id: string) => {
		setOpen(true);
		setId(id);
	};

	const canUpdateRoom = PermissionChecker({
		action: PermissionAction.UPDATE,
		type: PermissionType.ROOM,
	});
	const canDeleteRoom = PermissionChecker({
		action: PermissionAction.DELETE,
		type: PermissionType.ROOM,
	});

	const inlineActions: DataTableAction<RoomType>[] = [
		...(canUpdateRoom
			? [
					{
						icon: EditIcon,
						onClick: (row: RoomType) => editRoom(row.id),
						label: t('Tahrirlash'),
					},
				]
			: []),
		...(canDeleteRoom
			? [
					{
						icon: Trash2Icon,
						label: t("O'chirish"),
						onClick: (row: RoomType) => delRoom(row.id),
						variant: 'destructive' as const,
					},
				]
			: []),
	];

	const columns: ExtendedColumnDef<RoomType, string[]>[] = [
		{
			cellId: '0',
			accessorKey: 'order',
			header: 'Nº',
			width: 30,
			cell: ({ row }) =>
				calculatePaginatedRowIndex({ page, take, rowIndex: row.index }),
		},
		{
			accessorKey: 'name',
			header: t('Nomi'),
		},
		{
			accessorKey: 'seats',
			header: ({ column }) => {
				return <DataTableColumnHeader column={column} title={t("O'rindiqlar")} />;
			},
			enableSorting: true,
		},
		{
			accessorKey: 'actions',
			header: () => <span className="block text-center">{t('Amallar')}</span>,
			cell: ({ row }) => {
				return (
					<DataTableActions row={row} actions={inlineActions} variant="inline" />
				);
			},
		},
	];

	return {
		columns,
	};
};
