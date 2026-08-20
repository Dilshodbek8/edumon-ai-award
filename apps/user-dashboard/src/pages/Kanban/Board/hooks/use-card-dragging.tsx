import {
	type Edge,
	attachClosestEdge,
	extractClosestEdge,
} from '@atlaskit/pragmatic-drag-and-drop-hitbox/closest-edge';
import { combine } from '@atlaskit/pragmatic-drag-and-drop/combine';
import {
	draggable,
	dropTargetForElements,
} from '@atlaskit/pragmatic-drag-and-drop/element/adapter';
import { preserveOffsetOnSource } from '@atlaskit/pragmatic-drag-and-drop/element/preserve-offset-on-source';
import { setCustomNativeDragPreview } from '@atlaskit/pragmatic-drag-and-drop/element/set-custom-native-drag-preview';
import type { BoardCardModel } from '@esm-front/shared/types';
import { type RefObject, useEffect, useState } from 'react';
import invariant from 'tiny-invariant';
import {
	getCardData,
	getCardDropTargetData,
	isCardData,
	isDraggingACard,
	isShallowEqual,
	type TCard,
} from '../utils';

export type TCardState =
	| {
			type: 'idle';
	  }
	| {
			type: 'is-dragging';
	  }
	| {
			type: 'is-dragging-and-left-self';
	  }
	| {
			type: 'is-over';
			dragging: DOMRect;
			closestEdge: Edge;
	  }
	| {
			type: 'preview';
			container: HTMLElement;
			dragging: DOMRect;
	  };

export const cardIdle: TCardState = { type: 'idle' };

interface UseCardDraggingProps {
	card: BoardCardModel;
	columnId: string;
	outerRef: RefObject<HTMLDivElement | null>;
	innerRef: RefObject<HTMLDivElement | null>;
}

export const useCardDragging = ({
	card,
	columnId,
	innerRef,
	outerRef,
}: UseCardDraggingProps) => {
	const [state, setState] = useState<TCardState>(cardIdle);

	useEffect(() => {
		const outer = outerRef.current;
		const inner = innerRef.current;
		invariant(outer && inner);

		return combine(
			draggable({
				element: inner,
				getInitialData: ({ element }) =>
					getCardData({
						card: card as TCard,
						columnId,
						rect: element.getBoundingClientRect(),
					}),
				onGenerateDragPreview({ nativeSetDragImage, location, source }) {
					const data = source.data;
					invariant(isCardData(data));
					setCustomNativeDragPreview({
						nativeSetDragImage,
						getOffset: preserveOffsetOnSource({
							element: inner,
							input: location.current.input,
						}),
						render({ container }) {
							setState({
								type: 'preview',
								container,
								dragging: inner.getBoundingClientRect(),
							});
						},
					});
				},
				onDragStart() {
					setState({ type: 'is-dragging' });
				},
				onDrop() {
					setState(cardIdle);
				},
			}),
			dropTargetForElements({
				element: outer,
				getIsSticky: () => true,
				canDrop: isDraggingACard,
				getData: ({ element, input }) => {
					const data = getCardDropTargetData({ card: card as TCard, columnId });
					return attachClosestEdge(data, {
						element,
						input,
						allowedEdges: ['top', 'bottom'],
					});
				},
				onDragEnter({ source, self }) {
					if (!isCardData(source.data)) {
						return;
					}
					if (source.data.card.id === card.id) {
						return;
					}
					const closestEdge = extractClosestEdge(self.data);
					if (!closestEdge) {
						return;
					}

					setState({
						type: 'is-over',
						dragging: source.data.rect,
						closestEdge,
					});
				},
				onDrag({ source, self }) {
					if (!isCardData(source.data)) {
						return;
					}
					if (source.data.card.id === card.id) {
						return;
					}
					const closestEdge = extractClosestEdge(self.data);
					if (!closestEdge) {
						return;
					}
					// optimization - Don't update react state if we don't need to.
					const proposed: TCardState = {
						type: 'is-over',
						dragging: source.data.rect,
						closestEdge,
					};
					setState((current) => {
						if (isShallowEqual(proposed, current)) {
							return current;
						}
						return proposed;
					});
				},
				onDragLeave({ source }) {
					if (!isCardData(source.data)) {
						return;
					}
					if (source.data.card.id === card.id) {
						setState({ type: 'is-dragging-and-left-self' });
						return;
					}
					setState(cardIdle);
				},
				onDrop() {
					setState(cardIdle);
				},
			}),
		);
	}, [card, columnId]);

	return {
		state,
		setState,
	};
};
