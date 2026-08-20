import { cn } from '@esm-front/shared-ui';
import type { List } from '@esm-front/shared/types';
import { useRef, useState } from 'react';

import { boardColumnStyles } from '../../config';
import { BoardDraggingActions } from '../../enums/boardDraggingActions';
import { useColumnDragging } from '../../hooks/useColumnDragging';
import { blockBoardPanningAttr } from '../../utils';
import Task from '../board-card';
import ColumnHeader from './components/column-header';
import InsertCard from './components/insert-card';
import CardShadow from './components/task-shadow';

type Props = {
	columnEntries: List;
};

export default function Column({ columnEntries }: Props) {
	const scrollableRef = useRef<HTMLDivElement | null>(null);
	const outerFullHeightRef = useRef<HTMLDivElement | null>(null);
	const headerRef = useRef<HTMLDivElement | null>(null);
	const innerRef = useRef<HTMLDivElement | null>(null);
	const [editing, setEditing] = useState(false);

	const { state } = useColumnDragging({
		column: columnEntries,
		headerRef,
		innerRef,
		outerFullHeightRef,
		scrollableRef,
		isColumnEditing: editing,
	});

	return (
		<div
			data-column-dragging={state.type === BoardDraggingActions?.IS_COLUMN_OVER}
			className="flex w-72 self-start max-h-full flex-shrink-0 select-none flex-col overflow-hidden"
			ref={outerFullHeightRef}
		>
			<div
				className={cn(
					'flex max-h-full flex-col overflow-hidden rounded-lg bg-slate-800',
					boardColumnStyles[state.type],
				)}
				ref={innerRef}
				{...{ [blockBoardPanningAttr]: true }}
			>
				<div
					className={cn(
						'flex max-h-full flex-col overflow-hidden',
						state.type === BoardDraggingActions?.IS_COLUMN_OVER &&
							'invisible opacity-0 z-0',
					)}
				>
					<div
						className="flex flex-row items-start justify-between p-3 pb-2 flex-shrink-0"
						ref={headerRef}
					>
						<ColumnHeader
							columnEntries={columnEntries}
							editMode={editing}
							setEditMode={setEditing}
						/>
					</div>
					<div
						className="flex flex-col overflow-hidden overflow-y-auto min-h-0 [overflow-anchor:none] [scrollbar-color:theme(colors.slate.600)_theme(colors.slate.700)] [scrollbar-width:thin]"
						ref={scrollableRef}
					>
						{columnEntries.cards.map((task) => {
							return <Task key={task.id} task={task} columnId={columnEntries.id} />;
						})}
						{state.type === BoardDraggingActions?.IS_CARD_OVER &&
						!state.isOverChildCard ? (
							<div className="mx-2">
								<CardShadow dragging={state.dragging} />
							</div>
						) : null}
					</div>
					<div className="px-2 pb-2 flex-shrink-0">
						<InsertCard listId={columnEntries?.id as string} />
					</div>
				</div>
			</div>
		</div>
	);
}
