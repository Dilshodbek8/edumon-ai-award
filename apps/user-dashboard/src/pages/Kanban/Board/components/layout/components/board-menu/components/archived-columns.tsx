import {
	handleApiError,
	ListStatus,
	useKanbanControllerDeleteBoardList,
	useKanbanControllerUpdateBoardList,
	type BoardItem,
} from '@esm-front/shared';
import { Button, Input, useConfirm } from '@esm-front/shared-ui';
import type { List } from '@esm-front/shared/types';
import { RotateCcw, Trash } from 'lucide-react';
import { useMemo, useState, type Dispatch, type SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../../../../main';

type Props = {
	readonly setStatusArchive: Dispatch<SetStateAction<BoardItem>>;
	readonly data: List[] | undefined;
};

export default function ArchivedColumns(props: Props) {
	const { setStatusArchive, data } = props;
	const { t } = useTranslation();
	const confirm = useConfirm();
	const updateBoardListStatus = useKanbanControllerUpdateBoardList();

	const [searchTerm, setSearchTerm] = useState('');

	const filteredColumns = useMemo(() => {
		if (!data) return [];
		if (!searchTerm.trim()) return data;

		const term = searchTerm.toLowerCase();
		return data.filter((column) => column.title?.toLowerCase().includes(term));
	}, [data, searchTerm]);

	const deleteListMutation = useKanbanControllerDeleteBoardList({
		mutation: {
			onSuccess: () => {
				queryClient.invalidateQueries({
					queryKey: ['archived-items'],
				});
				queryClient.invalidateQueries({
					queryKey: ['kanban/board'],
				});
			},
			onError: (err) => handleApiError(err),
		},
	});

	const updateListStatus = (isMain: boolean, id: string) => {
		if (!isMain) {
			updateBoardListStatus.mutateAsync(
				{ id, data: { status: ListStatus.ACTIVE, is_main: isMain } },
				{
					onSuccess: () => {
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
		} else {
			toast.warning(t('Ushbu ustun asosiy xisoblanadi'));
		}
	};

	const deleteList = ({ id }: { id: string }) => {
		confirm({
			title: t(`Ustunni o'chirib yuborish`),
			body: t(
				"Barcha harakatlar doskadan olib tashlanadi va siz ustunni qayta ocholmaysiz. Bu amalni ortga qaytarib bo'lmaydi.",
			),
			actionButton: t("O'chirish"),
			cancelButton: t('Bekor qilish'),
		}).then(() => {
			deleteListMutation.mutateAsync({ id });
		});
	};

	return (
		<div className="w-full">
			<div className="w-full flex gap-2 items-center justify-between">
				<Input
					value={searchTerm}
					onChange={(e) => setSearchTerm(e.target.value)}
					placeholder={t('Qidirish')}
				/>
				<Button variant="secondary" onClick={() => setStatusArchive('CARD')}>
					{t('Kartalar')}
				</Button>
			</div>
			<div className="flex flex-col gap-2 pt-3">
				{!filteredColumns.length && (
					<div className="border p-3 text-center rounded-sm">
						<h1 className="text-sm font-semibold">
							{searchTerm.trim()
								? t("Qidiruv bo'yicha natija topilmadi")
								: t("Arxivlangan ma'lumotlar mavjud emas")}
						</h1>
					</div>
				)}
				{filteredColumns
					?.filter((column) => 'is_main' in column)
					?.map((column, i) => (
						<div
							className="flex flex-wrap gap-1 items-center justify-between text-sm w-full border p-2 rounded-sm"
							key={`${column.id}-column-${i}`}
						>
							<h3>{column.title}</h3>
							<div className="flex items-center justify-center gap-1">
								<Button
									variant="secondary"
									className="p-1 h-7 gap-1"
									title="Restore column"
									icon={<RotateCcw className="w-4 h-4" />}
									onClick={() => updateListStatus(column.is_main, column.id)}
								>
									{t('Doskaga qaytarish')}
								</Button>
								<Button
									variant="secondary"
									size="icon"
									title="Delete column"
									onClick={() => deleteList({ id: column.id })}
								>
									<Trash className="w-4 h-4" />
								</Button>
							</div>
						</div>
					))}
			</div>
		</div>
	);
}
