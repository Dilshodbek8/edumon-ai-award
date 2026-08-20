import { useKanbanControllerGetSingleBoard } from '@esm-front/shared';
import { parseAsString, useQueryState } from 'nuqs';
import {
	type DataTableAction,
	DataTableActions,
	EllipsesText,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { GroupNotesType } from '@esm-front/shared/types';
import { formatDateLocal } from '@esm-front/shared/utils';
import { EditIcon, Trash2Icon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useDeleteGroupNotes } from '../../_hooks/useDeleteGroupNotes';

type createColumnsProps = {
	setActions: SetPageActions;
};

export function GroupNotesColumns({ setActions }: createColumnsProps): {
	columns: ExtendedColumnDef<GroupNotesType, string>[];
} {
	const { t } = useTranslation();
	const [, setId] = useQueryState('id', parseAsString);
	const navigate = useNavigate();
	const { deleteGroupNotesById } = useDeleteGroupNotes();

	const [selectedBoardId, setSelectedBoardId] = useState<string | null>(null);
	const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

	const { isSuccess, isLoading, error } = useKanbanControllerGetSingleBoard(
		selectedBoardId!,
		{
			members: [],
		},
		{
			query: {
				enabled: !!selectedBoardId,
				retry: false,
				staleTime: 0,
			},
		},
	);

	useEffect(() => {
		if (error) {
			toast.error(t("Board mavjud emas yoki o'chirilgan."));
			setSelectedBoardId(null);
			setSelectedTaskId(null);
		}
		if (isSuccess && selectedBoardId && selectedTaskId) {
			navigate(`/kanban/${selectedBoardId}?task_id=${selectedTaskId}`);
			// Reset the selected IDs after navigation
			setSelectedBoardId(null);
			setSelectedTaskId(null);
		}
	}, [isSuccess, selectedBoardId, selectedTaskId, navigate]);

	const updateGroupNotesById = (noteId: string) => {
		setId(noteId);
		setActions({ isOpen: true, type: 'update' });
	};

	const inlineActions: DataTableAction<GroupNotesType>[] = [
		{
			icon: EditIcon,
			label: t('Tahrirlash'),
			onClick: (row) => updateGroupNotesById(row.id),
		},
		{
			icon: Trash2Icon,
			label: t("O'chirish"),
			onClick: (row) => deleteGroupNotesById(row.id),
			variant: 'destructive',
		},
	];

	const columns: ExtendedColumnDef<GroupNotesType, string>[] = [
		{
			cellId: '0',
			accessorKey: 'order',
			header: 'Nº',
			width: 30,
			cell: ({ row }) => row.index + 1,
		},
		{
			cellId: '1',
			accessorKey: 'note',
			header: t('Izoh'),
			width: 240,
			cell: ({ row }) => (
				<EllipsesText
					name={row?.original?.note}
					className="max-w-xl"
					side="bottom"
					align="start"
				/>
			),
		},
		{
			cellId: '2',
			accessorKey: 'created_by',
			header: t('Tomonidan yaratildi'),
			width: 200,
			cell: ({ row }) => (
				<p>
					{`${row?.original?.created_by?.first_name} ${row?.original?.created_by?.last_name}`}
				</p>
			),
		},
		{
			cellId: '3',
			accessorKey: 'group_id',
			header: t('Havola'),
			width: 160,
			cell: ({ row }) => {
				const boardId = row.original.board_id;
				const taskId = row.original.task_id;

				const isDisabled = !boardId || !taskId;

				const handleClick = () => {
					if (isDisabled) return;
					setSelectedBoardId(boardId);
					setSelectedTaskId(taskId);
				};

				// Show loading text while fetching
				const isThisRowLoading =
					selectedBoardId === boardId && selectedTaskId === taskId && isLoading;

				return isDisabled ? (
					<span className="text-muted-foreground cursor-not-allowed">
						{t("Vazifani ko'rish")}
					</span>
				) : (
					<button
						type="button"
						onClick={handleClick}
						className="text-primary underline disabled:cursor-not-allowed"
						disabled={isThisRowLoading}
					>
						{isThisRowLoading ? t('Yuklanmoqda...') : t("Vazifani ko'rish")}
					</button>
				);
			},
		},
		{
			cellId: '4',
			accessorKey: 'created_at',
			header: t('Sana'),
			width: 120,
			cell: ({ row }) => <p>{formatDateLocal(row?.original?.created_at)}</p>,
		},
		{
			accessorKey: 'actions',
			header: () => <span className="block text-center">{t('Amallar')}</span>,
			cellId: '5',
			width: 100,
			cell: ({ row }) => (
				<DataTableActions row={row} actions={inlineActions} variant="inline" />
			),
		},
	];

	// handle error toast once board fetch fails
	if (selectedBoardId && !isLoading && !isSuccess) {
		toast.error(t("Board mavjud emas yoki o'chirilgan."));
		setSelectedBoardId(null);
		setSelectedTaskId(null);
	}

	return {
		columns,
	};
}
