import type { Active, Over, UniqueIdentifier } from '@dnd-kit/core';
import {
	DndContext,
	KeyboardSensor,
	PointerSensor,
	useSensor,
	useSensors,
} from '@dnd-kit/core';
import {
	SortableContext,
	arrayMove,
	sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import type { ReactNode } from 'react';
import React, { useMemo, useState } from 'react';
import { DragHandle } from './drag-handle';
import { SortableItem } from './sortable-item';
import { SortableOverlay } from './sortable-overlay';

interface BaseItem {
	id: UniqueIdentifier;
	order?: number;
}

interface Props<T extends BaseItem> {
	items: T[];
	onChange(items: T[]): void;
	renderItem(item: T): ReactNode;
	setActiveIndex(index: number | null): void;
	setOverIndex(index: number | null): void;
}

export function SortableList<T extends BaseItem>({
	items,
	onChange,
	renderItem,
	setActiveIndex,
	setOverIndex,
}: Props<T>) {
	const [active, setActive] = useState<Active | null>(null);
	const activeItem = useMemo(
		() => items.find((item) => item.id === active?.id),
		[active, items],
	);
	const sensors = useSensors(
		useSensor(PointerSensor),
		useSensor(KeyboardSensor, {
			coordinateGetter: sortableKeyboardCoordinates,
		}),
	);

	const handleDragEnd = ({
		active,
		over,
	}: {
		active: Active;
		over: Over | null;
	}) => {
		if (over && active.id !== over.id) {
			const activeIndex = items.findIndex(({ id }) => id === active.id);
			const overIndex = items.findIndex(({ id }) => id === over.id);

			setActiveIndex(activeIndex);
			setOverIndex(overIndex);

			// Move the item in the array
			const newItems = arrayMove(items, activeIndex, overIndex);

			// Update the `order` properties based on their new positions
			const updatedItems = newItems.map((item, index) => ({
				...item,
				order: index, // Reassign `order` starting from 0
			}));

			onChange(updatedItems); // Pass the updated items to the parent
		}
		setActive(null);
	};

	return (
		<DndContext
			sensors={sensors}
			onDragStart={({ active }) => {
				setActive(active);
			}}
			onDragEnd={(props) =>
				handleDragEnd({ active: props.active, over: props.over as Over })
			}
			onDragCancel={() => {
				setActive(null);
			}}
		>
			<SortableContext items={items}>
				<ul className="flex w-full flex-col gap-2" role="application">
					{items.map((item) => (
						<React.Fragment key={item.id}>{renderItem(item)}</React.Fragment>
					))}
				</ul>
			</SortableContext>
			<SortableOverlay>
				{activeItem ? renderItem(activeItem) : null}
			</SortableOverlay>
		</DndContext>
	);
}

SortableList.Item = SortableItem;
SortableList.DragHandle = DragHandle;
