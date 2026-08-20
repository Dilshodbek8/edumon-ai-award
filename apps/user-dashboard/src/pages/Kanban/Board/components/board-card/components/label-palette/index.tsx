import {
	handleApiError,
	useKanbanControllerUpdateBoardListCard,
} from '@esm-front/shared';
import {
	cn,
	DropdownMenuContent,
	DropdownMenuTrigger,
} from '@esm-front/shared-ui';
import type { BoardCardModel } from '@esm-front/shared/types';
import { DropdownMenu } from '@radix-ui/react-dropdown-menu';
import { Check, Plus, Tags, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { queryClient } from '../../../../../../../main';
import { cardLabelColors } from '../../../../../constants';

type TaskLabelColorsPropsType = {
	task: BoardCardModel;
};

function TaskLabelColors({ task }: TaskLabelColorsPropsType) {
	const { t } = useTranslation();

	if (!task.labels.length) return;

	return (
		<div className="flex flex-col gap-2 w-full max-w-60">
			<h3 className="text-sm font-medium">{t('Yorliq')}</h3>
			<div className="flex items-center justify-start gap-1 w-full">
				<div className="flex items-center justify-start gap-1 max-w-full overflow-auto">
					{task.labels.map((color) => {
						return (
							<div
								key={`${color}-color-box`}
								style={{ background: color }}
								className="w-9 h-7 rounded-sm"
							/>
						);
					})}
				</div>
				<LabelsDropdown variantTrigger="plus" task={task} />
			</div>
		</div>
	);
}

export default TaskLabelColors;

type LabelsDropdownPropsType = {
	task: BoardCardModel;
	variantTrigger: 'quadrangle' | 'plus';
};

export function LabelsDropdown({
	variantTrigger,
	task,
}: LabelsDropdownPropsType) {
	const { t } = useTranslation();
	const [isOpen, setIsOpen] = useState(false);
	const [isBlock, setIsBlock] = useState(false);
	const updateCardLabels = useKanbanControllerUpdateBoardListCard();

	const onSubmitAdd = (id: string) => {
		setIsBlock(true);
		updateCardLabels.mutateAsync(
			{
				id: task?.id,
				data: {
					labels: [id, ...task.labels],
					status: task.status,
					task_status: task.task_status,
				},
			},
			{
				onSuccess: () => {
					queryClient.invalidateQueries({
						queryKey: ['kanban/board'],
					});
				},
				onError: (err) => handleApiError(err),
			},
		);
	};

	const toggleTaskLabel = (id: string) => {
		setIsBlock(true);
		updateCardLabels.mutateAsync(
			{
				id: task?.id,
				data: {
					labels: task.labels.filter((color) => color !== id),
					status: task.status,
					task_status: task.task_status,
				},
			},
			{
				onSuccess: () => {
					queryClient.invalidateQueries({
						queryKey: ['kanban/board'],
					});
				},
				onError: (err) => handleApiError(err),
			},
		);
	};

	useEffect(() => {
		if (isBlock) {
			setIsBlock(false);
		}
	}, [task?.labels]);

	return (
		<DropdownMenu onOpenChange={setIsOpen} open={isOpen}>
			{variantTrigger === 'quadrangle' ? (
				<DropdownMenuTrigger
					disabled={updateCardLabels.isPending}
					className="flex w-full items-center gap-2 rounded-md bg-secondary px-3 py-2 text-sm font-medium text-secondary-foreground transition-colors hover:brightness-90 disabled:opacity-50 disabled:pointer-events-none"
				>
					<Tags className="w-4 h-4" />
					{t('Yorliq')}
				</DropdownMenuTrigger>
			) : (
				<DropdownMenuTrigger
					disabled={updateCardLabels.isPending}
					className="flex h-8 w-8 items-center justify-center rounded-sm bg-secondary text-secondary-foreground transition-colors hover:brightness-90 disabled:opacity-50"
				>
					<Plus className="w-4 h-4" />
				</DropdownMenuTrigger>
			)}

			<DropdownMenuContent
				className="w-60 rounded-lg p-0"
				onClick={(e) => {
					e.preventDefault();
				}}
			>
				<div className="flex items-center justify-between px-3 py-2 border-b">
					<span className="font-semibold text-sm">{t('Yorliq')}</span>
					<button
						type="button"
						className="rounded p-1 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
						onClick={() => setIsOpen(false)}
					>
						<X className="w-4 h-4" />
					</button>
				</div>
				<div className="flex flex-col gap-1 p-2">
					{cardLabelColors.map((color) => {
						const isChecked = task.labels.includes(color.id);
						return (
							<button
								type="button"
								key={`${color.id}-label-color`}
								className={cn(
									'relative w-full h-8 rounded-md cursor-pointer transition-all hover:scale-[1.03] hover:shadow-md',
									isBlock && 'opacity-50 pointer-events-none',
									isChecked &&
										'ring-2 ring-foreground ring-offset-1 ring-offset-background',
								)}
								style={{ background: color.id }}
								onClick={() =>
									!isBlock &&
									(isChecked ? toggleTaskLabel(color.id) : onSubmitAdd(color.id))
								}
							>
								{isChecked && (
									<Check className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-white drop-shadow-md" />
								)}
							</button>
						);
					})}
				</div>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}

type TaskPreviewLabelsColorPropsType = {
	taskLabels: string[];
};

export function TaskPreviewLabelsColor({
	taskLabels,
}: TaskPreviewLabelsColorPropsType) {
	return (
		<div className="flex items-center justify-start gap-1 flex-wrap">
			{taskLabels.map((color) => {
				return (
					<div
						key={`${color}-color-task`}
						style={{ background: color }}
						className="w-10 h-2 rounded-full"
					/>
				);
			})}
		</div>
	);
}
