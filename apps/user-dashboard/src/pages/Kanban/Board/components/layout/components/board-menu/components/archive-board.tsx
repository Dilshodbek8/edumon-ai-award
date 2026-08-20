import {
	BoardItem,
	useKanbanControllerGetBoardArchivedItems,
} from '@esm-front/shared';
import { Button } from '@esm-front/shared-ui';
import type { BoardCardModel, List } from '@esm-front/shared/types';
import { Archive } from 'lucide-react';
import { useState, type Dispatch, type SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import type { TBoardMenuActions } from '..';
import useBoardStore from '../../../../../store/useBoardData';
import ArchivedColumns from './archived-columns';
import ArchivedTasks from './archived-tasks';

type Props = {
	setIdActionMenu: Dispatch<SetStateAction<TBoardMenuActions>>;
	idActionMenu: TBoardMenuActions;
};

function BoardArchive({ setIdActionMenu, idActionMenu }: Props) {
	const { t } = useTranslation();
	const { boardData } = useBoardStore();
	const [statusArchive, setStatusArchive] = useState<BoardItem>(BoardItem.CARD);

	const { data } = useKanbanControllerGetBoardArchivedItems<
		Array<BoardCardModel | List>
	>(
		boardData?.id as string,
		{
			itemType: statusArchive,
		},
		{
			query: {
				enabled: !!boardData?.id && idActionMenu?.id === 'archive',
				queryKey: [
					'archived-items',
					{
						id: boardData?.id,
						itemType: statusArchive,
					},
				],
			},
		},
	);

	if (idActionMenu.id === 'archive') {
		return (
			<>
				{statusArchive === BoardItem.CARD && (
					<ArchivedTasks
						setStatusArchive={setStatusArchive}
						data={data as BoardCardModel[] | undefined}
					/>
				)}
				{statusArchive === BoardItem.LIST && (
					<ArchivedColumns
						setStatusArchive={setStatusArchive}
						data={data as List[] | undefined}
					/>
				)}
			</>
		);
	}

	return (
		<>
			{idActionMenu.id === 'menu' && (
				<li className="w-full">
					<Button
						className="w-full justify-start py-1 px-2 gap-2 flex"
						variant="ghost"
						onClick={() => setIdActionMenu({ title: t('Arxiv'), id: 'archive' })}
					>
						<Archive className="w-5 h-5" />
						<span className="text-sm font-medium">{t('Arxiv')}</span>
					</Button>
				</li>
			)}
		</>
	);
}

export default BoardArchive;
