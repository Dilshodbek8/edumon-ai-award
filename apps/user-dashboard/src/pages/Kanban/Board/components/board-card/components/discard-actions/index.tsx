import {
	handleApiError,
	ListStatus,
	useKanbanControllerDeleteBoardListCard,
	useKanbanControllerUpdateBoardListCard,
} from '@esm-front/shared';
import { useConfirm } from '@esm-front/shared-ui';
import type { BoardCardModel } from '@esm-front/shared/types';
import { Archive, Minus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../../../main';

type Props = {
	task: BoardCardModel;
	setTaskModalOpen: (value: boolean) => void;
};

export default function TaskDiscardActions({ task, setTaskModalOpen }: Props) {
	const { t } = useTranslation();
	const updateMutation = useKanbanControllerUpdateBoardListCard();
	const deleteMutation = useKanbanControllerDeleteBoardListCard();
	const confirm = useConfirm();

	const activate = () => {
		updateMutation.mutate(
			{
				id: task.id,
				data: { status: ListStatus.ACTIVE, task_status: task.task_status },
			},
			{
				onSuccess: () => {
					setTaskModalOpen(false);
					queryClient.invalidateQueries({
						queryKey: ['kanban/board'],
					});
					queryClient.invalidateQueries({
						queryKey: ['archived-items'],
					});
				},
				onError: (err) => handleApiError(err),
			},
		);
	};

	const handleArchive = () => {
		updateMutation.mutate(
			{
				id: task.id,
				data: { status: ListStatus.ARCHIVED, task_status: task.task_status },
			},
			{
				onSuccess: () => {
					setTaskModalOpen(false);
					queryClient.invalidateQueries({ queryKey: ['kanban/board'] });
					queryClient.invalidateQueries({ queryKey: ['archived-items'] });
					toast.success(t('Vazifa arxivdan chiqarildi'));
				},
				onError: (err) => handleApiError(err),
			},
		);
	};
	const deleteTask = () => {
		confirm({
			title: t(`Kartani o'chirib yuborish`),
			body: t(
				"Barcha harakatlar doskadan olib tashlanadi va siz kartani qayta ocholmaysiz. Bu amalni ortga qaytarib bo'lmaydi.",
			),
			actionButton: t("O'chirish"),
			cancelButton: t('Bekor qilish'),
			isPending: deleteMutation.isPending,
		}).then(() => {
			deleteMutation.mutate(
				{ id: task.id },
				{
					onSuccess: () => {
						toast.success(t("Muvaffaqiyatli o'chirildi"));
						setTaskModalOpen(false);
						queryClient.invalidateQueries({
							queryKey: ['kanban/board'],
						});
						queryClient.invalidateQueries({
							queryKey: ['archived-items'],
						});
					},
					onError: (err) => handleApiError(err),
				},
			);
		});
	};

	return (
		<div className="flex flex-col gap-1">
			{task.status === ListStatus.ACTIVE && (
				<button
					type="button"
					disabled={updateMutation.isPending}
					className="flex w-full items-center gap-2 rounded-md bg-secondary px-3 py-2 text-sm font-medium text-secondary-foreground transition-colors hover:brightness-90 disabled:opacity-50 disabled:pointer-events-none"
					onClick={handleArchive}
				>
					<Archive className="w-4 h-4" /> {t('Arxiv')}
				</button>
			)}
			{task.status === ListStatus.ARCHIVED && (
				<button
					type="button"
					disabled={updateMutation.isPending}
					className="flex w-full items-center gap-2 rounded-md bg-secondary px-3 py-2 text-sm font-medium text-secondary-foreground transition-colors hover:brightness-90 disabled:opacity-50 disabled:pointer-events-none"
					onClick={activate}
				>
					<Archive className="w-4 h-4" /> {t('Arxivdan chiqarish')}
				</button>
			)}
			<button
				type="button"
				disabled={deleteMutation.isPending || updateMutation.isPending}
				className="flex w-full items-center gap-2 rounded-md bg-destructive px-3 py-2 text-sm font-medium text-destructive-foreground transition-colors hover:bg-destructive/90 disabled:opacity-50 disabled:pointer-events-none"
				onClick={deleteTask}
			>
				<Minus className="w-4 h-4" /> {t("O'chirish")}
			</button>
		</div>
	);
}
