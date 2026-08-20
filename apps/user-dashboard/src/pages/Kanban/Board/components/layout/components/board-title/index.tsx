'use client';

import { Star } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';

import { useOutsideAlerter } from '@esm-front/shared/hooks';
import {
	handleApiError,
	PermissionAction,
	PermissionType,
	useKanbanControllerUpdateBoard,
} from '@esm-front/shared';
import { Input } from '@esm-front/shared-ui';
import type { BoardType } from '@esm-front/shared/types';
import PermissionChecker from '../../../../../../../components/permission-handler/permissionChecker';
import { queryClient } from '../../../../../../../main';

type Props = {
	board: BoardType | undefined;
};

function BoardTitle({ board }: Props) {
	const { t } = useTranslation();
	const inputRef = useRef<HTMLInputElement>(null);
	const [isEditing, setIsEditing] = useState(false);

	const canUpdateBoard = PermissionChecker({
		action: PermissionAction.UPDATE,
		type: PermissionType.KANBAN_BOARD,
	});

	const updateBoard = useKanbanControllerUpdateBoard();

	useEffect(() => {
		if (isEditing) inputRef.current?.focus();
	}, [isEditing]);

	useOutsideAlerter({
		ref: inputRef,
		handler: () => setIsEditing(false),
	});

	const handleSubmit = () => {
		if (!board || !inputRef.current) return;

		const newTitle = inputRef.current.value.trim();
		if (newTitle === board.title) {
			setIsEditing(false);
			return;
		}

		if (newTitle.length < 3) {
			toast.warning(t("Board nomi 3ta belgidan ko'p bolishi kerak"));
			inputRef.current.focus();
			return;
		}

		updateBoard.mutate(
			{
				id: board.id,
				data: {
					title: newTitle,
					is_main: board.is_main ?? false,
					image_id: board.image_id,
				},
			},
			{
				onSuccess: () => {
					queryClient.invalidateQueries({
						queryKey: ['kanban/board'],
					});
					toast.success(t("Board nomi o'zgartirildi"));
					setIsEditing(false);
				},
				onError: (err) => {
					handleApiError(err);
					if (inputRef.current) {
						inputRef.current.value = board.title ?? '';
					}
				},
			},
		);
	};

	const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
		if (e.key === 'Enter') handleSubmit();
	};

	return (
		<div className="flex items-center gap-2 text-white">
			{isEditing ? (
				<Input
					ref={inputRef}
					defaultValue={board?.title ?? ''}
					onBlur={handleSubmit}
					onKeyDown={handleKeyDown}
					className="min-w-300 max-w-full w-full text-lg font-semibold bg-transparent border px-2 py-1 rounded-sm"
					placeholder={t('Board name')}
					maxLength={80}
				/>
			) : (
				<h1
					className={
						canUpdateBoard
							? 'text-lg font-semibold px-2 rounded-sm hover:bg-gray-500 cursor-pointer'
							: 'text-lg font-semibold px-2 rounded-sm'
					}
					onDoubleClick={canUpdateBoard ? () => setIsEditing(true) : undefined}
				>
					{board?.title ?? ''}
				</h1>
			)}

			{board?.is_main && (
				<Star className="w-5 h-5 fill-amber-300 stroke-amber-300" />
			)}
		</div>
	);
}

export default BoardTitle;
