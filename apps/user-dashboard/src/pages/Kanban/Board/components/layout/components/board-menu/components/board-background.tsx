import {
	handleApiError,
	PermissionAction,
	PermissionType,
	useKanbanControllerUpdateBoard,
} from '@esm-front/shared';
import { Button, cn } from '@esm-front/shared-ui';
import { Image } from 'lucide-react';
import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import type { TBoardMenuActions } from '..';
import PermissionWrapper from '../../../../../../../../components/permission-handler/permissionWrapper';
import { queryClient } from '../../../../../../../../main';
import { boardBackgrounds } from '../../../../../../constants';
import useBoardStore from '../../../../../store/useBoardData';

type Props = {
	readonly setIdActionMenu: Dispatch<SetStateAction<TBoardMenuActions>>;
	readonly idActionMenu: TBoardMenuActions;
};

function SetBoardBackground({ idActionMenu, setIdActionMenu }: Props) {
	const { t } = useTranslation();
	const { boardData } = useBoardStore();

	const updateMutation = useKanbanControllerUpdateBoard({
		mutation: {
			onSuccess: () => {
				toast.success(t('Muvaffaqiyatli yangilandi'));
				queryClient.invalidateQueries({ queryKey: ['kanban/board'] });
			},
			onError: (err) => handleApiError(err),
		},
	});

	const [selectedBackground, setSelectedBackground] = useState<
		string | undefined
	>(boardData?.image_id);

	useEffect(() => {
		if (boardData) {
			setSelectedBackground(boardData?.image_id);
		}
	}, [boardData?.image_id, idActionMenu]);

	const onSubmit = () => {
		if (boardData?.id) {
			updateMutation.mutate({
				id: boardData?.id,
				data: {
					is_main: boardData?.is_main,
					image_id: selectedBackground,
				},
			});
		}
	};

	const setBackground = () => {
		const hasSelectedBackground = Boolean(selectedBackground);
		const isBackgroundChanged = selectedBackground !== boardData?.image_id;

		if (!hasSelectedBackground || !isBackgroundChanged) return;

		onSubmit();
	};

	if (idActionMenu.id === 'bg-img') {
		return (
			<div className="w-full">
				<div className={cn('w-full grid grid-cols-3 grid-rows-2 gap-2 mb-4')}>
					{boardBackgrounds.map((background) => (
						<div
							className={cn(
								'w-full h-20 relative border border-secondary rounded-md',
								selectedBackground === background.id
									? 'scale-95 shadow-sm shadow-purple-700 border-2 border-purple-700'
									: 'scale-100 hover:scale-95',
							)}
							key={background.id}
						>
							<picture>
								<source srcSet={background.src} type="image/jpeg" />
								<img
									alt={background.id}
									src={background.src}
									loading="lazy"
									onClick={() => setSelectedBackground(background.id)}
									className={cn(
										'w-full h-20 cursor-pointer transition-all rounded-md object-cover',
										selectedBackground === background.id
											? 'scale-95 shadow-sm shadow-purple-700 border-2 border-purple-700'
											: 'scale-100 hover:scale-95',
									)}
								/>
							</picture>
						</div>
					))}
				</div>
				<div>
					<Button
						onClick={setBackground}
						variant={'outline'}
						className="hover:bg-secondary"
					>
						{t('Saqlash')}
					</Button>
				</div>
			</div>
		);
	}

	return (
		<>
			{idActionMenu.id === 'menu' && (
				<PermissionWrapper
					action={PermissionAction.UPDATE}
					type={PermissionType.KANBAN_BOARD}
				>
					<li className="w-full">
						<Button
							className="w-full justify-start py-1 px-2 gap-2 flex"
							variant="ghost"
							onClick={() =>
								setIdActionMenu({ title: t("Fonni o'zgartirish"), id: 'bg-img' })
							}
						>
							{boardData?.image_id ? (
								<picture>
									<source srcSet={boardData.image_id} type="image/jpeg" />
									<img
										className="w-6 h-6 rounded-md bg-secondary bg-cover"
										src={
											boardBackgrounds.find(
												(background) => background.id === boardData.image_id,
											)?.src
										}
										alt="board-menu-picture"
									/>
								</picture>
							) : (
								<Image className="w-5 h-5" />
							)}
							<span className="text-sm font-medium">{t("Fonni o'zgartirish")}</span>
						</Button>
					</li>
				</PermissionWrapper>
			)}
		</>
	);
}

export default SetBoardBackground;
