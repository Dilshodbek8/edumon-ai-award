import {
	type BoardItem,
	handleApiError,
	ListStatus,
	useKanbanControllerDeleteBoardListCard,
	useKanbanControllerUpdateBoardListCard,
} from '@esm-front/shared';
import { Button, Input, useConfirm } from '@esm-front/shared-ui';
import type { BoardCardModel } from '@esm-front/shared/types';
import type { Dispatch, SetStateAction } from 'react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../../../../main';
import ArchivedTask from '../../../../content-retirement';

type Props = {
	readonly setStatusArchive: Dispatch<SetStateAction<BoardItem>>;
	readonly data: BoardCardModel[] | undefined;
};

export default function ArchivedTasks({ data, setStatusArchive }: Props) {
	const { t } = useTranslation();
	const [searchTerm, setSearchTerm] = useState('');
	const updateMutation = useKanbanControllerUpdateBoardListCard();
	const deleteMutation = useKanbanControllerDeleteBoardListCard();
	const confirm = useConfirm();

	const filteredTasks = useMemo(() => {
		if (!data) return [];
		if (!searchTerm.trim()) return data;

		const term = searchTerm.toLowerCase();
		return data.filter((task) => task.title?.toLowerCase().includes(term));
	}, [data, searchTerm]);

	const activate = (task: BoardCardModel) => {
		updateMutation.mutate(
			{
				id: task.id,
				data: { status: ListStatus.ACTIVE, task_status: task?.task_status },
			},
			{
				onSuccess: () => {
					queryClient.invalidateQueries({
						queryKey: ['archived-items'],
					});
					queryClient.invalidateQueries({
						queryKey: ['kanban/board'],
					});
					toast.success(t('Vazifa qayta ochildi'));
				},
				onError: (err) => handleApiError(err),
			},
		);
	};

	const handleRemoveTask = (taskId: string) => {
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
				{ id: taskId },
				{
					onSuccess: () => {
						queryClient.invalidateQueries({
							queryKey: ['kanban/board'],
						});
						queryClient.invalidateQueries({
							queryKey: ['archived-items'],
						});
						toast.success(t("Vazifa o'chirildi"));
					},
					onError: (err) => handleApiError(err),
				},
			);
		});
	};

	return (
		<div className="w-full">
			<div className="w-full flex gap-2 items-center justify-between">
				<Input
					placeholder={t('Qidirish')}
					value={searchTerm}
					onChange={(e) => setSearchTerm(e.target.value)}
				/>
				<Button variant="secondary" onClick={() => setStatusArchive('LIST')}>
					{t('Ustunlar')}
				</Button>
			</div>
			<div className="flex flex-col gap-2.5 pt-3">
				{!filteredTasks.length && (
					<div className="border p-3 text-center rounded-sm">
						<h1 className="text-sm font-semibold">
							{searchTerm.trim()
								? t("Qidiruv bo'yicha natija topilmadi")
								: t("Arxivlangan ma'lumotlar mavjud emas")}
						</h1>
					</div>
				)}

				{filteredTasks.map((task, i) => {
					return (
						<div key={`${task.id}-archived-task-${i}`} className="flex flex-col">
							<ArchivedTask task={task} key={`${i}-task-archive`} />
							<div className="flex items-start justify-start gap-2">
								<Button variant={'link'} onClick={() => activate(task)}>
									{t('Arxivdan chiqarish')}
								</Button>
								・
								<Button variant={'link'} onClick={() => handleRemoveTask(task.id)}>
									{t("O'chirish")}
								</Button>
							</div>
						</div>
					);
				})}
			</div>
		</div>
	);
}
