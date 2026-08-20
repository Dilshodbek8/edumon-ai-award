import {
	CardStatus,
	handleApiError,
	useKanbanControllerUpdateBoardListCard,
} from '@esm-front/shared';
import {
	cn,
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from '@esm-front/shared-ui';
import type { BoardCardModel } from '@esm-front/shared/types';
import { useQueryClient } from '@tanstack/react-query';
import { cva } from 'class-variance-authority';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';

interface Props {
	card: BoardCardModel;
	variant?: 'primary' | 'secondary';
}

const markCompleteButtonVariants = cva(
	'w-4 h-4 border flex items-center justify-center transition-all duration-150 rounded-full',
	{
		variants: {
			variant: {
				primary:
					'border-gray-300 hover:border-gray-400 bg-white dark:bg-gray-800 dark:border-gray-600',
				secondary:
					'border-slate-300 hover:border-slate-400 bg-slate-600 dark:bg-slate-800 dark:border-slate-700',
			},
		},
		defaultVariants: {
			variant: 'primary',
		},
	},
);

export default function MarkAsCompleteCard({
	card,
	variant = 'primary',
}: Props) {
	const { t } = useTranslation();
	const queryClient = useQueryClient();

	const { mutateAsync: updateCard } = useKanbanControllerUpdateBoardListCard();

	const [isCompleted, setIsCompleted] = useState(
		card.task_status === 'COMPLETED',
	);

	const toggleStatus = async () => {
		const nextStatus = !isCompleted;
		setIsCompleted(nextStatus);

		try {
			await updateCard({
				id: card.id,
				data: {
					task_status: nextStatus ? 'COMPLETED' : 'INCOMPLETE',
					status: card.status,
				},
			});

			toast.success(
				nextStatus
					? t('Bajarilgan qilib belgilandi')
					: t('Bajarilmagan qilib belgilandi'),
			);

			queryClient.invalidateQueries({ queryKey: ['kanban/board'] });
		} catch (error) {
			setIsCompleted(!nextStatus);
			handleApiError(error);
		}
	};

	return (
		<Tooltip delayDuration={300}>
			<TooltipTrigger
				className={cn(
					card?.status === CardStatus.ARCHIVED &&
						'bg-gray-500 border-gray-500 cursor-not-allowed opacity-40',
				)}
				disabled={card.status === CardStatus.ARCHIVED}
				asChild
			>
				<button
					onFocus={(e) => e.stopPropagation()}
					onBlur={(e) => e.stopPropagation()}
					type="button"
					disabled={card.status === CardStatus.ARCHIVED}
					onClick={(e) => {
						e.stopPropagation();
						toggleStatus();
					}}
					title={isCompleted ? 'Mark as incomplete' : 'Mark as complete'}
					className={cn(
						card?.status === CardStatus.ARCHIVED &&
							'bg-gray-500 border-gray-500 cursor-not-allowed opacity-40',
						markCompleteButtonVariants({ variant }),
						isCompleted && 'bg-green-500 border-green-500 text-white',
					)}
				>
					{isCompleted && (
						<svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
							<path
								fillRule="evenodd"
								d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
								clipRule="evenodd"
							/>
						</svg>
					)}
				</button>
			</TooltipTrigger>
			<TooltipContent
				onFocusCapture={(e) => e.stopPropagation()}
				onBlur={(e) => e.stopPropagation()}
				side="top"
				className={cn(
					'bg-black text-white border-none font-medium',
					card?.status === CardStatus.ARCHIVED && 'hidden',
				)}
			>
				{card?.status === CardStatus.ARCHIVED
					? null
					: isCompleted
						? t('Bajarilmagan qilib belgilash')
						: t('Bajarilgan qilib belgilash')}
			</TooltipContent>
		</Tooltip>
	);
}
