import { parseAsString, useQueryState } from 'nuqs';
import { usePagination } from '@esm-front/shared/hooks';
import {
	type DataTableAction,
	DataTableActions,
	EllipsesText,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { PageActionsProps } from '@esm-front/shared/interface';
import type { StudentNotesType } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	formatDateLocal,
} from '@esm-front/shared/utils';
import { EditIcon, Trash2 } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { useDeleteStudentNotes } from '../../_hooks/useDeleteStudentNotes';

interface StudentNotesColumnsProps {
	setActions: Dispatch<SetStateAction<PageActionsProps>>;
}

export function StudentNotesColumns({ setActions }: StudentNotesColumnsProps) {
	const { t } = useTranslation();
	const [id, setId] = useQueryState('id', parseAsString);
	const { handleDelete } = useDeleteStudentNotes();

	const { take, page } = usePagination();

	function handleEditStudentNotes(id: string) {
		if (!id) {
			setId(id);
		}
		setActions({
			isOpen: true,
			type: 'update',
		});
	}

	const inlineActions: DataTableAction<StudentNotesType>[] = [
		{
			icon: EditIcon,
			label: t('Tahrirlash'),
			onClick: (row) => handleEditStudentNotes(row.id),
		},
		{
			icon: Trash2,
			onClick: (row) => handleDelete(row.id),
			label: t("O'chirish"),
			variant: 'destructive',
		},
	];

	const columns: ExtendedColumnDef<StudentNotesType, string[]>[] = [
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
			header: t('Izoh'),
			cellId: '1',
			width: 300,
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
			header: t('Tomonidan yaratilgan'),
			width: 200,
			cellId: '3',
			cell: ({ row }) => {
				return (
					<>
						{`${row?.original?.created_by?.first_name} ${row?.original?.created_by?.last_name}`}
					</>
				);
			},
		},
		{
			accessorKey: 'actions',
			header: () => <span className="block text-center">{t('Amallar')}</span>,
			width: 100,
			cellId: '4',
			fixed: 'right',
			cell: ({ row }) => {
				return (
					<DataTableActions actions={inlineActions} row={row} variant="inline" />
				);
			},
		},
	];

	return {
		columns,
	};
}
