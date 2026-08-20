import { autoScrollForElements } from '@atlaskit/pragmatic-drag-and-drop-auto-scroll/element';
import { unsafeOverflowAutoScrollForElements } from '@atlaskit/pragmatic-drag-and-drop-auto-scroll/unsafe-overflow/element';
import { extractClosestEdge } from '@atlaskit/pragmatic-drag-and-drop-hitbox/closest-edge';
import { reorderWithEdge } from '@atlaskit/pragmatic-drag-and-drop-hitbox/util/reorder-with-edge';
import { combine } from '@atlaskit/pragmatic-drag-and-drop/combine';
import { monitorForElements } from '@atlaskit/pragmatic-drag-and-drop/element/adapter';
import { reorder } from '@atlaskit/pragmatic-drag-and-drop/reorder';
import {
	useKanbanControllerKanbanListCardMove,
	useKanbanControllerKanbanListMove,
} from '@esm-front/shared';
import type { BoardCardModel, BoardType } from '@esm-front/shared/types';
import { t } from 'i18next';
import { type RefObject, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import invariant from 'tiny-invariant';
import { useBoardSettingsContext } from '../context';
import {
	isCardData,
	isCardDropTargetData,
	isColumnData,
	isDraggingACard,
	isDraggingAColumn,
} from '../utils';

interface UseGeneralBoardDraggingProps {
	board: BoardType;
	scrollableRef: RefObject<HTMLDivElement | null>;
}

export function useGeneralBoardDragging({
	board,
	scrollableRef,
}: UseGeneralBoardDraggingProps) {
	const { settings } = useBoardSettingsContext();
	const params = useParams<{ kanbanId: string }>();
	const [data, setData] = useState<BoardType | undefined>(undefined);

	useEffect(() => {
		if (board) {
			setData(board);
		}
	}, [board]);

	const { mutateAsync: listMoveMutation } = useKanbanControllerKanbanListMove();
	const { mutateAsync: cardMove } = useKanbanControllerKanbanListCardMove();

	const handleCardMoveMutation = async (
		destinationColumnId: string,
		cards: BoardCardModel[],
	) => {
		try {
			await cardMove({
				data: {
					list: { id: destinationColumnId },
					cards: cards.map((card) => card.id),
				},
			});
		} catch (error) {
			console.error('Failed to update card order:', error);
			toast.error(t('Failed to update card order'));
		}
	};

	useEffect(() => {
		const element = scrollableRef.current;
		invariant(element);
		return combine(
			monitorForElements({
				canMonitor: isDraggingACard,
				onDrop({ source, location }) {
					const dragging = source.data;
					if (!isCardData(dragging)) {
						return;
					}

					const innerMost = location.current.dropTargets[0];
					if (!innerMost) {
						return;
					}
					const dropTargetData = innerMost.data;

					const homeColumnIndex = data?.lists.findIndex(
						(column) => column.id === dragging.columnId,
					);
					const home = data?.lists[homeColumnIndex as number];
					if (!home) {
						return;
					}

					const cardIndexInHome = home.cards.findIndex(
						(card) => card.id === dragging.card.id,
					);

					// Dropping on a card
					if (isCardDropTargetData(dropTargetData)) {
						const destinationColumnIndex = data?.lists.findIndex(
							(column) => column.id === dropTargetData.columnId,
						);
						const destination = data?.lists[destinationColumnIndex as number];

						// Reordering in home column
						if (home === destination) {
							const cardFinishIndex = home.cards.findIndex(
								(card) => card.id === dropTargetData.card.id,
							);

							if (cardIndexInHome === -1 || cardFinishIndex === -1) {
								return;
							}

							if (cardIndexInHome === cardFinishIndex) {
								return;
							}

							const closestEdge = extractClosestEdge(dropTargetData);
							const reordered = reorderWithEdge({
								axis: 'vertical',
								list: home.cards,
								startIndex: cardIndexInHome,
								indexOfTarget: cardFinishIndex,
								closestEdgeOfTarget: closestEdge,
							});

							const updated = {
								...home,
								cards: reordered,
							};

							const columns = Array.from(data?.lists || []);
							columns[homeColumnIndex as number] = updated;
							const newData = { ...data, lists: columns };
							setData(newData);

							// Update backend for same-column reorder
							handleCardMoveMutation(home.id, reordered);
							return;
						}

						if (!destination) {
							return;
						}

						const indexOfTarget = destination.cards.findIndex(
							(card) => card.id === dropTargetData.card.id,
						);

						const closestEdge = extractClosestEdge(dropTargetData);
						const finalIndex =
							closestEdge === 'bottom' ? indexOfTarget + 1 : indexOfTarget;

						// Update local state
						const homeCards = Array.from(home.cards);
						const [removed] = homeCards.splice(cardIndexInHome, 1);

						const destinationCards = Array.from(destination.cards);
						destinationCards.splice(finalIndex, 0, removed);

						const columns = Array.from(data?.lists || []);
						columns[homeColumnIndex as number] = { ...home, cards: homeCards };
						columns[destinationColumnIndex as number] = {
							...destination,
							cards: destinationCards,
						};

						const newData = { ...data, lists: columns };
						setData(newData);

						// Update backend for cross-column move
						handleCardMoveMutation(destination.id, destinationCards);
						return;
					}

					// Dropping onto a column header
					if (isColumnData(dropTargetData)) {
						const destinationColumnIndex = data?.lists.findIndex(
							(column) => column.id === dropTargetData.column.id,
						);
						const destination = data?.lists[destinationColumnIndex as number];

						if (!destination) {
							return;
						}

						// Update local state
						const homeCards = Array.from(home.cards);
						const [removed] = homeCards.splice(cardIndexInHome, 1);

						const destinationCards = Array.from(destination.cards);
						destinationCards.push(removed); // Add to end

						const columns = Array.from(data?.lists || []);
						columns[homeColumnIndex as number] = { ...home, cards: homeCards };
						columns[destinationColumnIndex as number] = {
							...destination,
							cards: destinationCards,
						};

						const newData = { ...data, lists: columns };
						setData(newData);

						// Update backend for cross-column move
						handleCardMoveMutation(destination.id, destinationCards);
						return;
					}
				},
			}),

			monitorForElements({
				canMonitor: isDraggingAColumn,
				onDrop({ source, location }) {
					const dragging = source.data;
					if (!isColumnData(dragging)) {
						return;
					}

					const innerMost = location.current.dropTargets[0];

					if (!innerMost) {
						return;
					}
					const dropTargetData = innerMost.data;

					if (!isColumnData(dropTargetData)) {
						return;
					}

					const homeIndex = data?.lists.findIndex(
						(column) => column.id === dragging.column.id,
					);
					const destinationIndex = data?.lists.findIndex(
						(column) => column.id === dropTargetData.column.id,
					);

					if (homeIndex === -1 || destinationIndex === -1) {
						return;
					}

					if (homeIndex === destinationIndex) {
						return;
					}

					const reordered = reorder({
						list: data?.lists || [],
						startIndex: homeIndex as number,
						finishIndex: destinationIndex as number,
					});

					listMoveMutation({
						data: {
							board_id: params?.kanbanId as string,
							data: reordered?.map((list, index) => ({
								id: list.id,
								order: index, // Simplified order calculation
							})),
						},
					});

					if (data?.id && reordered) {
						setData({ ...data, lists: reordered });
					}
				},
			}),

			autoScrollForElements({
				canScroll({ source }) {
					if (!settings.isOverElementAutoScrollEnabled) {
						return false;
					}
					return isDraggingACard({ source }) || isDraggingAColumn({ source });
				},
				getConfiguration: () => ({ maxScrollSpeed: settings.boardScrollSpeed }),
				element,
			}),

			unsafeOverflowAutoScrollForElements({
				element,
				getConfiguration: () => ({ maxScrollSpeed: settings.boardScrollSpeed }),
				canScroll({ source }) {
					if (!settings.isOverElementAutoScrollEnabled) {
						return false;
					}
					if (!settings.isOverflowScrollingEnabled) {
						return false;
					}
					return isDraggingACard({ source }) || isDraggingAColumn({ source });
				},
				getOverflow() {
					return {
						forLeftEdge: {
							top: 1000,
							left: 1000,
							bottom: 1000,
						},
						forRightEdge: {
							top: 1000,
							right: 1000,
							bottom: 1000,
						},
					};
				},
			}),
		);
	}, [data, settings]);

	return {
		data,
		setData,
	};
}
