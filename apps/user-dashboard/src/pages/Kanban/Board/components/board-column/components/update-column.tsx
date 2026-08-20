import {
	handleApiError,
	useKanbanControllerUpdateBoardList,
} from '@esm-front/shared';
import { Textarea } from '@esm-front/shared-ui';
import type { List } from '@esm-front/shared/types';
import { useQueryClient } from '@tanstack/react-query';
import type React from 'react';
import {
	forwardRef,
	useEffect,
	useImperativeHandle,
	useRef,
	useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';

interface Props {
	column: List;
	setEditMode: React.Dispatch<React.SetStateAction<boolean>>;
	editMode: boolean;
}

export default forwardRef<HTMLTextAreaElement, Props>(function EditModeColumn(
	{ setEditMode, column, editMode },
	ref,
) {
	const { t } = useTranslation();
	const updateBoardList = useKanbanControllerUpdateBoardList();
	const queryClient = useQueryClient();

	const [inputValue, setInputValue] = useState(column.title);
	const textareaRef = useRef<HTMLTextAreaElement>(null);

	useImperativeHandle(ref, () => textareaRef.current as HTMLTextAreaElement, []);

	useEffect(() => {
		if (!textareaRef.current) return;

		// Auto-resize
		textareaRef.current.style.height = 'auto';
		textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
	}, [inputValue]);

	// Handle focus only when entering edit mode
	useEffect(() => {
		if (editMode && textareaRef.current) {
			const timer = setTimeout(() => {
				textareaRef.current?.focus();
				const length = textareaRef.current?.value.length || 0;
				textareaRef.current?.setSelectionRange(length, length);
			}, 50);
			return () => clearTimeout(timer);
		}
	}, [editMode]);

	const handleUpdateColumn = () => {
		const trimmedValue = inputValue.trim();

		if (!trimmedValue) {
			toast.warn(t('Ustun nomini kiriting'));
			return;
		}

		if (trimmedValue.length < 2) {
			toast.warn(t('Ustun nomi minimal 2ta belgi'));
			return;
		}

		if (trimmedValue === column.title) {
			setEditMode(false);
			return;
		}

		updateBoardList.mutate(
			{
				id: column.id as string,
				data: {
					title: trimmedValue,
					is_main: column.is_main,
					status: column?.status,
				},
			},
			{
				onSuccess: () => {
					queryClient.invalidateQueries({ queryKey: ['kanban/board'] });
					toast.success(t("Ustun nomi o'zgartirildi"));
					setEditMode(false);
				},
				onError: (err) => handleApiError(err),
			},
		);
	};

	const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
		const newValue = e.target.value;
		if (newValue.length > 100) {
			toast.warn(t('Ustun nomi 100 ta belgi'));
			return;
		}
		setInputValue(newValue);
	};

	const handleOnKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
		if (e.key === 'Enter') {
			e.preventDefault();
			handleUpdateColumn();
		}
	};

	return (
		<div className="flex items-start w-full">
			<Textarea
				ref={textareaRef}
				rows={1}
				className="w-full p-0 pl-1 pb-1 min-h-8 resize-none text-sm overflow-hidden bg-inherit border border-primary rounded-sm text-white"
				value={inputValue}
				onChange={handleInputChange}
				onKeyDown={handleOnKeyDown}
				onBlur={handleUpdateColumn}
			/>
		</div>
	);
});
