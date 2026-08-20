import {
	handleApiError,
	useKanbanControllerUpdateBoardListCard,
} from '@esm-front/shared';
import {
	Button,
	buttonVariants,
	cn,
	MinimalTiptapEditor,
} from '@esm-front/shared-ui';
import type { BoardCardModel } from '@esm-front/shared/types';
import { useQueryClient } from '@tanstack/react-query';
import { Pen, Text } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import useUserStore from '../../../../../../../store/useUserDataStore';

interface Props {
	readonly task: BoardCardModel;
}

export default function DescriptionEditor({ task }: Props) {
	const { t } = useTranslation();
	const [isEditing, setIsEditing] = useState(false);
	const [description, setDescription] = useState(task.description);
	const { mutateAsync, isPending } = useKanbanControllerUpdateBoardListCard();
	const { userData } = useUserStore();
	const queryClient = useQueryClient();

	useEffect(() => {
		setDescription(task.description);
	}, [task]);

	const handleSaveDescription = () => {
		const trimmedDescription = description.trim();

		if (trimmedDescription === task.description) {
			setIsEditing(false);
			return;
		}

		mutateAsync(
			{
				id: task.id as string,
				data: {
					description: trimmedDescription,
					title: task.title,
					status: task.status,
					task_status: task.task_status,
					deadline: task.deadline,
					labels: task?.labels,
					created_by: task?.created_by as string,
					members: task?.members,
					redirect_to: task?.redirect_to,
				},
			},
			{
				onSuccess: () => {
					setIsEditing(false);
					toast.success(t('Muvaffaqiyatli yangilandi'));
					queryClient.invalidateQueries({
						queryKey: ['kanban/board'],
					});
				},
				onError: (err) => handleApiError(err),
			},
		);
	};

	const handleUpdateDescription = () => {
		setIsEditing(true);
	};

	const handleCancelEdit = () => {
		setDescription(task.description);
		setIsEditing(false);
	};

	return (
		<div className="w-full flex flex-wrap gap-px items-start">
			<div className="w-8 min-w-8">
				<Text className="text-gray-500" />
			</div>

			<div className="lg:w-500 w-full flex-1 min-w-0 flex flex-col gap-2">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<h4 className="text-base mb-2 whitespace-nowrap">{t('Sarlavha')}</h4>

					<div className="flex flex-wrap gap-2 items-center">
						{task?.redirect_to && (
							<Link
								className={cn(buttonVariants({ variant: 'link' }), 'whitespace-nowrap')}
								to={task.redirect_to}
							>
								{t('Havola')}
							</Link>
						)}
						{!isEditing && (
							<Button
								variant="ghost"
								size="md"
								onClick={handleUpdateDescription}
								className="flex gap-2 whitespace-nowrap"
							>
								<Pen className="w-4 h-4" />
								{t('Tahrirlash')}
							</Button>
						)}
					</div>
				</div>

				{isEditing ? (
					<div className="flex flex-col gap-2 w-full">
						<MinimalTiptapEditor
							value={description}
							readOnly={false}
							key={`editor-${task.id}-${isEditing}`}
							editorClassName="w-full h-full"
							autoFocus={isEditing}
							editorContentClassName="h-full"
							organizationId={userData?.active_org_id}
							onChange={(value) => setDescription(`${value}`)}
						/>

						<div className="flex gap-2 flex-wrap">
							<Button
								variant="outline"
								loading={isPending}
								onClick={handleSaveDescription}
							>
								{t('Saqlash')}
							</Button>
							<Button variant="destructive" onClick={handleCancelEdit}>
								{t('Bekor qilish')}
							</Button>
						</div>
					</div>
				) : (
					<div
						onClick={handleUpdateDescription}
						className="w-full border rounded-sm p-2 min-h-24 cursor-pointer"
					>
						<MinimalTiptapEditor
							value={task?.description || t("Batafsil tavsif qo'shing")}
							hideToolbar
							readOnly
							organizationId={userData?.active_org_id}
							className="rounded-md min-h-24"
							placeholder={t("Batafsil tavsif qo'shing")}
						/>
					</div>
				)}
			</div>
		</div>
	);
}
