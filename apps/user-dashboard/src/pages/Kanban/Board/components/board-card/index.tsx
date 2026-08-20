import { TaskStatus } from '@esm-front/shared';
import { cn } from '@esm-front/shared-ui';
import type { BoardCardModel } from '@esm-front/shared/types';
import { TextIcon } from 'lucide-react';
import { type MutableRefObject, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
	type TCardState,
	useCardDragging,
} from '../../hooks/use-card-dragging';
import { isSafari } from '../../utils';
import CardShadow from '../board-column/components/task-shadow';
import { TaskPreviewUserList } from './components/assigned-people';
import CardEditButton from './components/card-edit-trigger';
import DeadlineStatusPreview from './components/deadline-tracker/deadline-status-preview';
import { TaskPreviewLabelsColor } from './components/label-palette';
import MarkAsCompleteCard from './components/mark-complete-card';
import TaskDetailsModal from './components/task-dialog';

type Props = {
	task: BoardCardModel;
	columnId: string;
};

const innerStyles: { [Key in TCardState['type']]?: string } = {
	idle:
		'hover:shadow-lg hover:shadow-black/20 cursor-grab transition-shadow duration-200',
	'is-dragging':
		'opacity-60 shadow-lg scale-[0.98] cursor-grabbing ring-2 ring-blue-400',
};

const outerStyles: { [Key in TCardState['type']]?: string } = {
	'is-dragging-and-left-self': 'hidden',
};

export function CardDisplay({
	card,
	state,
	outerRef,
	innerRef,
}: {
	card: BoardCardModel;
	state: TCardState;
	outerRef?: MutableRefObject<HTMLDivElement | null>;
	innerRef?: MutableRefObject<HTMLDivElement | null>;
}) {
	return (
		<div
			ref={outerRef}
			className={`flex flex-shrink-0 flex-col gap-1 px-2 py-0.5 ${outerStyles[state.type]}`}
		>
			{state.type === 'is-over' && state.closestEdge === 'top' ? (
				<CardShadow dragging={state.dragging} />
			) : null}
			<div
				className={`rounded-lg bg-slate-700 p-2 text-slate-300 cursor-pointer shadow-sm ${innerStyles[state.type]}`}
				ref={innerRef}
				style={
					state.type === 'preview'
						? {
								width: state.dragging.width,
								height: state.dragging.height,
								transform: !isSafari() ? 'rotate(4deg)' : undefined,
							}
						: undefined
				}
			>
				<TaskDetailsModal task={card}>
					<div className="space-y-2 group/card w-full">
						{card?.labels?.length > 0 && (
							<TaskPreviewLabelsColor taskLabels={card.labels} />
						)}
						<div className="relative flex w-full items-center justify-between gap-2">
							<div className="flex items-center gap-2">
								<div
									className={cn(
										'transition-[opacity, margin-left] duration-300 ease-out',
										card.task_status === TaskStatus.COMPLETED
											? 'opacity-100 ml-0'
											: [
													'opacity-0 -ml-5',
													'group-hover/card:opacity-100 group-hover/card:ml-0',
													'has-[input:checked]:opacity-100 has-[input:checked]:translate-x-0',
												],
									)}
								>
									<MarkAsCompleteCard variant="secondary" card={card} />
								</div>

								<h2 className="line-clamp-2 font-sans text-sm font-medium">
									{card.title}
								</h2>
							</div>
							<div className="transition-[opacity, margin-right] opacity-0 -mr-5 duration-300 ease-out group-hover/card:opacity-100 group-hover/card:mr-0">
								<CardEditButton />
							</div>
						</div>
						{(card.deadline || card.description || card?.members?.length > 0) && (
							<div className="flex items-center justify-between gap-2 flex-wrap">
								<div className="flex items-center gap-2">
									{card.deadline && <DeadlineStatusPreview deadline={card.deadline} />}
									{card.description && <TextIcon className="h-3 w-3" />}
								</div>
								<TaskPreviewUserList task={card} />
							</div>
						)}
					</div>
				</TaskDetailsModal>
			</div>
			{state.type === 'is-over' && state.closestEdge === 'bottom' ? (
				<CardShadow dragging={state.dragging} />
			) : null}
		</div>
	);
}

export default function Task({ task, columnId }: Props) {
	const outerRef = useRef<HTMLDivElement | null>(null);
	const innerRef = useRef<HTMLDivElement | null>(null);

	const { state } = useCardDragging({
		card: task,
		columnId,
		outerRef,
		innerRef,
	});

	return (
		<>
			<CardDisplay
				outerRef={outerRef}
				innerRef={innerRef}
				state={state}
				card={task}
			/>

			{state.type === 'preview'
				? createPortal(<CardDisplay state={state} card={task} />, state.container)
				: null}
		</>
	);
}
