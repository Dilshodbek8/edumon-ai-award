import { useKanbanControllerGetSingleBoard } from '@esm-front/shared';
import {
	type DataTableAction,
	DataTableActions,
	EllipsesText,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { LeadCommentType } from '@esm-front/shared/types';
import { formatDateLocal } from '@esm-front/shared/utils';
import { EditIcon, MinusIcon, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import useLeadCommentActions from '../../hooks/use-entity-comment-actions';

type Props = {
	readonly setActions: SetPageActions;
};

export default function leadCommentDataTableColumns({
	setActions,
}: Props): ExtendedColumnDef<LeadCommentType, string>[] {
	const { t } = useTranslation();
	const { deleteLeadCommentById, updateLeadCommentById } = useLeadCommentActions(
		{ setActions },
	);
	const navigate = useNavigate();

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
				queryKey: ['kanban', { boardId: selectedBoardId }],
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

	const inlineActions: DataTableAction<LeadCommentType>[] = [
		{
			icon: EditIcon,
			label: t('Tahrirlash'),
			onClick: (row) => updateLeadCommentById(row.id),
		},
		{
			icon: Trash2,
			label: t("O'chirish"),
			onClick: (row) => deleteLeadCommentById(row?.id),
			variant: 'destructive',
		},
	];

	const columns: ExtendedColumnDef<LeadCommentType, string>[] = [
		{
			cellId: '0',
			accessorKey: 'order',
			header: 'Nº',
			width: 30,
			cell: ({ row }) => row.index + 1,
		},
		{
			accessorKey: 'text',
			header: t('Eslatma'),
			cell: ({ row }) => {
				return (
					<EllipsesText side="bottom" align="center" name={row?.original?.text} />
				);
			},
		},
		{
			cellId: '2',
			accessorKey: 'created_by',
			header: t('Tomonidan yaratildi'),
			width: 200,
			cell: ({ row }) => {
				if (
					!row?.original?.created_by?.first_name ||
					!row?.original?.created_by?.last_name
				)
					return <MinusIcon />;
				return (
					<p>
						{`${row?.original?.created_by?.first_name} ${row?.original?.created_by?.last_name}`}
					</p>
				);
			},
		},
		{
			cellId: '3',
			accessorKey: 'created_at',
			header: t('Sana'),
			width: 120,
			cell: ({ row }) => <p>{formatDateLocal(row?.original?.created_at)}</p>,
		},
		{
			cellId: '4',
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
			accessorKey: 'actions',
			header: () => <span className="block text-center">{t('Amallar')}</span>,
			cellId: '5',
			width: 100,
			fixed: 'right',
			cell: ({ row }) => {
				return (
					<DataTableActions row={row} actions={inlineActions} variant="inline" />
				);
			},
		},
	];

	return columns;
}
