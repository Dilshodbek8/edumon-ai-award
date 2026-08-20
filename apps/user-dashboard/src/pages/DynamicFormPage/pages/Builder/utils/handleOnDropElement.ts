import type { DragEndEvent } from '@dnd-kit/core';
import type {
	ElementsType,
	FormElementInstance,
} from '../_components/FormElements';

interface handleOnDropElementProps {
	handleDropNewElement: (type: ElementsType, index: number) => void;
	event: DragEndEvent;
	elements: FormElementInstance[];
	handleMoveElement: (activeId: string, index: number) => void;
}

export const handleOnDropElement = ({
	event,
	elements,
	handleDropNewElement,
	handleMoveElement,
}: handleOnDropElementProps) => {
	const { active, over } = event;
	if (!active || !over) return;

	const activeData = active.data?.current;
	const overData = over.data?.current;

	const isDesignerBtnElement = activeData?.isDesignerBtnElement;
	const isDroppingOverDesignerDropArea = overData?.isDesignerDropArea;
	const isDroppingOverTopHalf = overData?.isTopHalfDesignerElement;
	const isDroppingOverBottomHalf = overData?.isBottomHalfDesignerElement;
	const isDroppingOverDesignerElement =
		isDroppingOverTopHalf || isDroppingOverBottomHalf;
	const isDraggingDesignerElement = activeData?.isDesignerElement;

	if (isDesignerBtnElement) {
		const type = activeData?.type as ElementsType;
		if (isDroppingOverDesignerDropArea) {
			handleDropNewElement(type, elements.length);
		} else if (isDroppingOverDesignerElement) {
			const overId = overData?.elementId;
			const overElementIndex = elements.findIndex((el) => el.id === overId);
			if (overElementIndex === -1) throw new Error('element not found');

			const indexForNewElement = isDroppingOverBottomHalf
				? overElementIndex + 1
				: overElementIndex;
			handleDropNewElement(type, indexForNewElement);
		}
	} else if (isDraggingDesignerElement && isDroppingOverDesignerElement) {
		const activeId = activeData?.elementId;
		const overId = overData?.elementId;
		const overElementIndex = elements.findIndex((el) => el.id === overId);
		if (overElementIndex === -1) {
			throw new Error('element not found');
		}

		const indexForNewElement = isDroppingOverBottomHalf
			? overElementIndex + 1
			: overElementIndex;
		handleMoveElement(activeId, indexForNewElement);
	}
};
