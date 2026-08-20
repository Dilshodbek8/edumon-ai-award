import { parseAsString, useQueryState } from 'nuqs';
import { usePagination } from '@esm-front/shared/hooks';
import {
	type DataTableAction,
	DataTableActions,
	EllipsesText,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { PageActionsProps } from '@esm-front/shared/interface';
import type { StudentNotifications } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	formatDateLocal,
} from '@esm-front/shared/utils';
import { EditIcon, Trash2 } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import useDeleteNotifications from '../../_hooks/useDeleteNotifications';

interface studentNotificationsColumnsProps {
	setActions: Dispatch<SetStateAction<PageActionsProps>>;
}

export function studentNotificationsColumns({
	setActions,
}: studentNotificationsColumnsProps) {
	const { t } = useTranslation();
	const { handleDelete } = useDeleteNotifications();
	const [id, setId] = useQueryState('id', parseAsString);

	const { take, page } = usePagination();

	function handleEditStudentNotifications(id: string) {
		if (!id) {
			setId(id);
		}
		setActions({
			isOpen: true,
			type: 'update',
		});
	}

	const inlineActions: DataTableAction<StudentNotifications>[] = [
		{
			icon: EditIcon,
			label: t('Tahrirlash'),
			onClick: (row) => handleEditStudentNotifications(row.id),
		},
		{
			icon: Trash2,
			onClick: (row) => handleDelete(row.id),
			label: t("O'chirish"),
			variant: 'destructive',
		},
	];

	const columns: ExtendedColumnDef<StudentNotifications, string[]>[] = [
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
		},
		{
			accessorKey: 'description',
			header: t('Eslatma'),
			width: 200,
			cellId: '1',
			cell: ({ row }) => {
				return <EllipsesText name={row?.original?.description} />;
			},
		},
		{
			accessorKey: 'created_at',
			header: t('Sana'),
			cellId: '2',
			width: 150,
			cell: ({ row }) => {
				const createdAt = row?.original?.created_at;
				const formattedDate = formatDateLocal(createdAt);
				return <p className="w-full max-w-32 truncate">{formattedDate}</p>;
			},
		},
		{
			accessorKey: 'created_by',
			cellId: '3',
			width: 200,
			header: t('Tomonidan yaratilgan'),
			cell: ({ row }) => {
				return (
					<p>
						{`${row?.original?.created_by?.first_name} ${row?.original?.created_by?.last_name}`}
					</p>
				);
			},
		},
		{
			accessorKey: 'actions',
			header: () => <span className="block text-center">{t('Amallar')}</span>,
			width: 100,
			fixed: 'right',
			cellId: '4',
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
