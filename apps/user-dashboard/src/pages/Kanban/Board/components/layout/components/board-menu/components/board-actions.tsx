import {
	handleApiError,
	PermissionAction,
	PermissionType,
	useKanbanControllerDeleteBoard,
} from '@esm-front/shared';
import { Button, useConfirm } from '@esm-front/shared-ui';
import { Minus } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import type { TBoardMenuActions } from '..';
import PermissionWrapper from '../../../../../../../../components/permission-handler/permissionWrapper';
import { queryClient } from '../../../../../../../../main';
import useBoardStore from '../../../../../store/useBoardData';
import BoardArchive from './archive-board';
import SetBoardBackground from './board-background';

type BoardActionsListPropsType = {
	setIdActionMenu: Dispatch<SetStateAction<TBoardMenuActions>>;
	idActionMenu: TBoardMenuActions;
};

function BoardMenuActionsList({
	idActionMenu,
	setIdActionMenu,
}: BoardActionsListPropsType) {
	const { t } = useTranslation();
	const delateMutation = useKanbanControllerDeleteBoard();
	const { boardData } = useBoardStore();

	const confirm = useConfirm();
	const navigate = useNavigate();

	const handleDeleteBoard = () => {
		if (boardData && !boardData.is_main) {
			confirm({
				title: t(`Doskani o'chirib yuborish`),
				body: t(
					"Barcha harakatlar doskadan olib tashlanadi va siz Doskani qayta ocholmaysiz. Bu amalni ortga qaytarib bo'lmaydi.",
				),
				actionButton: t("O'chirish"),
				cancelButton: t('Bekor qilish'),
			}).then(() => {
				delateMutation.mutate(
					{ id: boardData?.id },
					{
						onSuccess: () => {
							navigate('/kanban');
							queryClient.invalidateQueries({ queryKey: ['kanban/board'] });
						},
						onError: (err) => handleApiError(err),
					},
				);
			});
		} else {
			toast.warning(t('Ushbu doska asosiy xisoblanadi'));
		}
	};

	return (
		<div className="p-3">
			<ul className="flex flex-col items-start justify-start gap-2">
				<BoardArchive
					setIdActionMenu={setIdActionMenu}
					idActionMenu={idActionMenu}
				/>

				<SetBoardBackground
					setIdActionMenu={setIdActionMenu}
					idActionMenu={idActionMenu}
				/>

				{idActionMenu.id === 'menu' && (
					<PermissionWrapper
						action={PermissionAction.DELETE}
						type={PermissionType.KANBAN_BOARD}
					>
						<Button
							variant="ghost"
							className="p-1 w-full justify-start gap-1"
							onClick={handleDeleteBoard}
						>
							<Minus className="w-5 h-5 mr-2" /> {t("Doskani o'chirish")}
						</Button>
					</PermissionWrapper>
				)}
			</ul>
		</div>
	);
}

export default BoardMenuActionsList;
