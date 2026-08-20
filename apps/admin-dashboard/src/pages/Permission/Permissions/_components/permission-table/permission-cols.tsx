import { useTranslationHook } from '@esm-front/shared/hooks';
import {
	handleApiError,
	usePermissionControllerRemove,
	type PermissionEntity,
} from '@esm-front/shared';
import {
	type DataTableAction,
	DataTableActions,
	type ExtendedColumnDef,
	useConfirm,
} from '@esm-front/shared-ui';
import { scopeOptions } from '@esm-front/shared/variables';
import { MinusIcon, Pen, Trash2Icon } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../main';

interface Props {
	setOpen: Dispatch<SetStateAction<boolean>>;
}

export function permissionTableColumns({ setOpen }: Props) {
	const confirm = useConfirm();
	const [, setId] = useQueryState('id', parseAsString);
	const { t } = useTranslation();
	const deleteMutation = usePermissionControllerRemove({
		mutation: {
			onSuccess: () => {
				queryClient.invalidateQueries({ queryKey: ['permission'] });
				toast.success(t("Ruxsat muvaffaqiyatli o'chirildi"));
			},
			onError: (error) => handleApiError(error),
		},
	});
	const { translate } = useTranslationHook();
	const scope = scopeOptions(t);

	function handleDelete(id: string) {
		confirm({
			title: t("Ushbu ruxsatni o'chirmoqchimisiz?"),
			actionButton: t("O'chirish"),
			body: t("Bu amal ruxsatni o'chiradi."),
			cancelButton: t('Bekor qilish'),
		}).then(() => {
			deleteMutation.mutate({ id });
		});
	}

	function handleUpdate(permissionId: string) {
		setId(permissionId);
		setOpen(true);
	}

	const inlineActions: DataTableAction<PermissionEntity>[] = [
		{
			label: t('Tahrirlash'),
			icon: Pen,
			onClick: (row) => handleUpdate(row.id),
		},
		{
			label: t("O'chirish"),
			icon: Trash2Icon,
			onClick: (row) => handleDelete(row.id),
			variant: 'destructive',
		},
	];

	const columns: ExtendedColumnDef<PermissionEntity, string>[] = [
		{
			cellId: '0',
			accessorKey: 'name_uz',
			header: t('Nomi'),
			fixed: 'left',
			width: 200,
			cell: ({ row }) => {
				return <p>{translate(row?.original, 'name')}</p>;
			},
		},
		{
			cellId: '1',
			accessorKey: 'description_uz',
			header: t('Tavsifi'),
			width: 200,
			cell: ({ row }) => {
				if (!translate(row?.original, 'description')) {
					return <MinusIcon />;
				}
				return (
					<p className="max-w-xs truncate">
						{translate(row?.original, 'description')}
					</p>
				);
			},
		},
		{
			cellId: '2',
			accessorKey: 'scope',
			header: t('Qamrovi'),
			width: 200,
			cell: ({ row }) => {
				return <p>{scope.find((x) => x.value === row?.original?.scope)?.label}</p>;
			},
		},
		{
			cellId: '3',
			accessorKey: 'permission_type',
			header: t('Turi'),
			width: 200,
			cell: ({ row }) => {
				return row?.original?.permission_type ? (
					<p className="font-mono text-xs">{row.original.permission_type}</p>
				) : (
					<MinusIcon />
				);
			},
		},
		{
			cellId: '4',
			accessorKey: 'permission_action',
			header: t('Amal'),
			width: 150,
			cell: ({ row }) => {
				return row?.original?.permission_action ? (
					<p className="font-mono text-xs">{row.original.permission_action}</p>
				) : (
					<MinusIcon />
				);
			},
		},

		{
			cellId: '5',
			header: t('Amallar'),
			id: 'actions',
			fixed: 'right',
			width: 100,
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
}
