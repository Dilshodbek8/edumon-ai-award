import type { SyllabusThemeType } from '@esm-front/shared/types';
import { Draggable } from '@hello-pangea/dnd';
import type { FC } from 'react';

export const DraggableItem: FC<{
	theme: SyllabusThemeType;
	index: number;
}> = ({ theme, index }) => (
	<Draggable index={index} key={theme.id} draggableId={theme.id.toString()}>
		{(draggableProvider) => (
			<div
				className="flex items-center gap-3"
				ref={draggableProvider.innerRef}
				{...draggableProvider.draggableProps}
				{...draggableProvider.dragHandleProps}
			>
				<div className="my-1 flex w-full items-center gap-3 rounded-lg border bg-background p-2">
					<div className="flex items-center gap-2">{`${index + 1} )`}</div>
					<div className="w-full max-w-md truncate text-base">{theme.name}</div>
				</div>
			</div>
		)}
	</Draggable>
);
