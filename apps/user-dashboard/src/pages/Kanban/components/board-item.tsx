import {
	handleApiError,
	PermissionAction,
	PermissionType,
	useKanbanControllerUpdateBoard,
} from '@esm-front/shared';
import { cn, EllipsesText } from '@esm-front/shared-ui';
import type { BoardType } from '@esm-front/shared/types';
import { StarIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import PermissionChecker from '../../../components/permission-handler/permissionChecker';
import { queryClient } from '../../../main';

type Props = {
	board: BoardType;
};

export default function BoardItem({ board }: Props) {
	const navigate = useNavigate();
	const { t } = useTranslation();

	const canUpdateBoard = PermissionChecker({
		action: PermissionAction.UPDATE,
		type: PermissionType.KANBAN_BOARD,
	});

	const updateBoardController = useKanbanControllerUpdateBoard({
		mutation: {
			onSuccess: () => {
				queryClient.invalidateQueries({
					queryKey: ['boards'],
				});
				toast.success(t('Muvaffaqiyatli yangilandi'));
			},
			onError: (err) => handleApiError(err),
		},
	});

	const onSubmit = () => {
		updateBoardController.mutate({
			id: board.id,
			data: { is_main: true },
		});
	};

	function toggleMain(e: React.MouseEvent) {
		e.stopPropagation();
		if (!canUpdateBoard) return;
		if (!board.is_main) onSubmit();
	}

	return (
		<button
			key={board.id}
			onClick={() => navigate(`/kanban/${board.id}`)}
			className="group rounded-lg relative cursor-pointer bg-gray-100 dark:bg-neutral-900 overflow-hidden md:h-32 h-48 w-full transition-all duration-300 ease-out"
			type="button"
		>
			<picture>
				<source srcSet={board.image_id} type="image/jpeg" />
				<img
					src={board.image_id}
					alt={board.title}
					className="object-cover absolute inset-0 group-hover:scale-110 transition-all duration-300 ease-out"
				/>
			</picture>
			<div
				className={cn(
					'absolute inset-0 bg-black/50 flex items-end py-8 px-4 transition-opacity duration-300 opacity-100 group-hover:bg-black/70',
				)}
			>
				<EllipsesText
					name={board.title}
					side="bottom"
					className="text-base font-medium text-white"
					align="start"
				/>
			</div>
			<button
				type="button"
				title={
					canUpdateBoard ? t('Asosiy doska sifatida belgilash') : t('Asosiy doska')
				}
				className="absolute top-2 right-2"
				onClick={toggleMain}
				disabled={!canUpdateBoard}
			>
				<StarIcon
					className={cn('stroke-amber-300', {
						'fill-amber-300 stroke-amber-300': board?.is_main,
						'hover:fill-amber-300 hover:stroke-amber-300': canUpdateBoard,
						'cursor-default': !canUpdateBoard,
					})}
				/>
			</button>
		</button>
	);
}
