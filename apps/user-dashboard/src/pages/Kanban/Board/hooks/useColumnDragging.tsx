import { autoScrollForElements } from '@atlaskit/pragmatic-drag-and-drop-auto-scroll/element';
import { unsafeOverflowAutoScrollForElements } from '@atlaskit/pragmatic-drag-and-drop-auto-scroll/unsafe-overflow/element';
import { combine } from '@atlaskit/pragmatic-drag-and-drop/combine';
import type { DragLocationHistory } from '@atlaskit/pragmatic-drag-and-drop/dist/types/internal-types';
import {
	draggable,
	dropTargetForElements,
} from '@atlaskit/pragmatic-drag-and-drop/element/adapter';
import { preserveOffsetOnSource } from '@atlaskit/pragmatic-drag-and-drop/element/preserve-offset-on-source';
import { setCustomNativeDragPreview } from '@atlaskit/pragmatic-drag-and-drop/element/set-custom-native-drag-preview';
import type { List } from '@esm-front/shared/types';
import { type RefObject, useEffect, useState } from 'react';
import invariant from 'tiny-invariant';
import { boardColumnIdle, type TBoardColumnState } from '../config';
import { useBoardSettingsContext } from '../context';
import { BoardDraggingActions } from '../enums/boardDraggingActions';
import {
	getColumnData,
	isCardData,
	isCardDropTargetData,
	isColumnData,
	isDraggingACard,
	isDraggingAColumn,
	isSafari,
	isShallowEqual,
	type TCardData,
} from '../utils';

interface UseColumnDraggingProps {
	column: List;
	headerRef: RefObject<HTMLDivElement | null>;
	innerRef: RefObject<HTMLDivElement | null>;
	outerFullHeightRef: RefObject<HTMLDivElement | null>;
	scrollableRef: RefObject<HTMLDivElement | null>;
	isColumnEditing?: boolean;
}

export function useColumnDragging({
	column,
	headerRef,
	innerRef,
	outerFullHeightRef,
	scrollableRef,
	isColumnEditing = false,
}: UseColumnDraggingProps) {
	const [state, setState] = useState<TBoardColumnState>(boardColumnIdle);
	const { settings } = useBoardSettingsContext();

	useEffect(() => {
		// Disable all dragging functionality if the column is being edited
		if (isColumnEditing) {
			return;
		}

		const outer = outerFullHeightRef.current;
		const scrollable = scrollableRef.current;
		const header = headerRef.current;
		const inner = innerRef.current;
		if (!outer || !scrollable || !header || !inner) {
			return;
		}

		// @ts-expect-error
		const data = getColumnData({ column });

		function setIsCardOver({
			data,
			location,
		}: {
			data: TCardData;
			location: DragLocationHistory;
		}) {
			const innerMost = location.current.dropTargets[0];
			const isOverChildCard = Boolean(
				innerMost && isCardDropTargetData(innerMost.data),
			);

			const proposed: TBoardColumnState = {
				type: BoardDraggingActions?.IS_CARD_OVER,
				dragging: data.rect,
				isOverChildCard,
			};

			// optimization - don't update state if we don't need to.
			setState((current) => {
				if (isShallowEqual(proposed, current)) {
					return current;
				}
				return proposed;
			});
		}

		return combine(
			draggable({
				element: header,
				getInitialData: () => data,
				onGenerateDragPreview({ source, location, nativeSetDragImage }) {
					const data = source.data;
					invariant(isColumnData(data));
					setCustomNativeDragPreview({
						nativeSetDragImage,
						getOffset: preserveOffsetOnSource({
							element: header,
							input: location.current.input,
						}),
						render({ container }) {
							// Simple drag preview generation: just cloning the current element.
							// Not using react for this.
							const rect = inner.getBoundingClientRect();
							const preview = inner.cloneNode(true);
							invariant(preview instanceof HTMLElement);
							preview.style.width = `${rect.width}px`;
							preview.style.height = `${rect.height}px`;

							// rotation of native drag previews does not work in safari
							if (!isSafari()) {
								preview.style.transform = 'rotate(4deg)';
							}

							container.appendChild(preview);
						},
					});
				},
				onDragStart() {
					setState({ type: BoardDraggingActions.IS_DRAGGING });
				},
				onDrop() {
					setState(boardColumnIdle);
				},
			}),
			dropTargetForElements({
				element: outer,
				getData: () => data,
				canDrop({ source }) {
					return isDraggingACard({ source }) || isDraggingAColumn({ source });
				},
				getIsSticky: () => true,
				onDragStart({ source, location }) {
					if (isCardData(source.data)) {
						setIsCardOver({ data: source.data, location });
					}
				},
				onDragEnter({ source, location }) {
					if (isCardData(source.data)) {
						setIsCardOver({ data: source.data, location });
						return;
					}
					if (isColumnData(source.data) && source.data.column.id !== column.id) {
						setState({ type: BoardDraggingActions.IS_COLUMN_OVER });
					}
				},
				onDropTargetChange({ source, location }) {
					if (isCardData(source.data)) {
						setIsCardOver({ data: source.data, location });
						return;
					}
				},
				onDragLeave({ source }) {
					if (isColumnData(source.data) && source.data.column.id === column.id) {
						return;
					}
					setState(boardColumnIdle);
				},
				onDrop() {
					setState(boardColumnIdle);
				},
			}),
			autoScrollForElements({
				canScroll({ source }) {
					if (!settings.isOverElementAutoScrollEnabled) {
						return false;
					}

					return isDraggingACard({ source });
				},
				getConfiguration: () => ({
					maxScrollSpeed: settings.columnScrollSpeed,
				}),
				element: scrollable,
			}),
			unsafeOverflowAutoScrollForElements({
				element: scrollable,
				getConfiguration: () => ({
					maxScrollSpeed: settings.columnScrollSpeed,
				}),
				canScroll({ source }) {
					if (!settings.isOverElementAutoScrollEnabled) {
						return false;
					}

					if (!settings.isOverflowScrollingEnabled) {
						return false;
					}

					return isDraggingACard({ source });
				},
				getOverflow() {
					return {
						forTopEdge: {
							top: 1000,
						},
						forBottomEdge: {
							bottom: 1000,
						},
					};
				},
			}),
		);
	}, [column, settings]);

	return {
		state,
		setState,
	};
}
