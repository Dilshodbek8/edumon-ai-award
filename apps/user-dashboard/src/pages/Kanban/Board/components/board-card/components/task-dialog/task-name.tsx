import { useOutsideAlerter } from '@esm-front/shared/hooks';
import {
	handleApiError,
	useKanbanControllerUpdateBoardListCard,
} from '@esm-front/shared';
import { Textarea } from '@esm-front/shared-ui';
import type { BoardCardModel } from '@esm-front/shared/types';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';

interface Props {
	task: BoardCardModel;
}

const MIN_TITLE_LENGTH = 2;
const MAX_TITLE_LENGTH = 100;

export default function TaskTitle({ task }: Props) {
	const { t } = useTranslation();
	const [isEditing, setIsEditing] = useState(false);
	const [title, setTitle] = useState(task.title);
	const textareaRef = useRef<HTMLTextAreaElement>(null);
	const queryClient = useQueryClient();
	const editorContainerRef = useRef<HTMLDivElement>(null);
	const updateTaskMutation = useKanbanControllerUpdateBoardListCard();

	// Handle textarea auto-resize and focus when editing
	useEffect(() => {
		if (!textareaRef.current) return;

		if (isEditing) {
			textareaRef.current.focus();
			textareaRef.current.setSelectionRange(title.length, title.length);
		}

		textareaRef.current.style.height = 'auto';
		textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
	}, [isEditing, title]);

	// Reset title when task changes
	useEffect(() => {
		setTitle(task.title);
	}, [task]);

	useOutsideAlerter({
		ref: editorContainerRef,
		handler: () => {
			if (isEditing) handleSaveTitle();
		},
	});

	const handleTitleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
		const newValue = e.target.value;

		if (newValue.trim().length > MAX_TITLE_LENGTH) {
			toast.warn(t('Sarlavha 100 ta belgi'));
			return;
		}

		setTitle(newValue);
	};

	const handleSaveTitle = () => {
		const trimmedTitle = title.trim();
		const previousTitle = task.title;

		if (!trimmedTitle) {
			toast.warn(t('Ustun nomini kiriting'));
			return;
		}

		if (trimmedTitle.length < MIN_TITLE_LENGTH) {
			toast.warn(t('Ustun nomi minimal 2ta belgi'));
			return;
		}

		if (trimmedTitle === previousTitle) {
			setIsEditing(false);
			return;
		}

		updateTaskMutation.mutateAsync(
			{
				id: task.id,
				data: {
					description: task.description,
					title: trimmedTitle,
					status: task.status,
					task_status: task.task_status,
				},
			},
			{
				onSuccess: () => {
					setIsEditing(false);
					queryClient.invalidateQueries({
						queryKey: ['kanban/board'],
					});
				},
				onError: (err) => {
					handleApiError(err);
					setTitle(previousTitle);
				},
			},
		);
	};

	const handleKeyDown = (e: React.KeyboardEvent) => {
		if (e.key === 'Enter') {
			e.preventDefault();
			handleSaveTitle();
		}
	};

	return (
		<div className="w-full max-w-full flex items-start">
			<div className="w-full">
				{isEditing ? (
					<div ref={editorContainerRef} className="w-full">
						<Textarea
							ref={textareaRef}
							className="w-full p-0 pl-1 box-border text-foreground lg:text-lg text-base font-medium overflow-hidden bg-inherit border border-primary rounded-sm"
							value={title}
							onChange={handleTitleChange}
							onKeyDown={handleKeyDown}
							style={{ resize: 'none' }}
						/>
					</div>
				) : (
					<div className="min-h-14 w-full">
						<h3
							className="text-xl font-bold text-gray-800 px-2 py-1 rounded-sm hover:bg-gray-50
                      focus:outline-none focus:ring-2 focus:ring-blue-300 focus:bg-white
                      transition-colors duration-200 w-full border-transparent border-2
                      hover:border-gray-200 focus:border-blue-300 dark:text-gray-200 dark:hover:bg-gray-700 dark:border-gray-600"
							onClick={() => setIsEditing(true)}
						>
							{task.title}
						</h3>
					</div>
				)}
			</div>
		</div>
	);
}
