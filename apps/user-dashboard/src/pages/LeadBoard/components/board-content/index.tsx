import { autoScrollForElements } from '@atlaskit/pragmatic-drag-and-drop-auto-scroll/element';
import { unsafeOverflowAutoScrollForElements } from '@atlaskit/pragmatic-drag-and-drop-auto-scroll/unsafe-overflow/element';
import { extractClosestEdge } from '@atlaskit/pragmatic-drag-and-drop-hitbox/closest-edge';
import { reorderWithEdge } from '@atlaskit/pragmatic-drag-and-drop-hitbox/util/reorder-with-edge';
import { combine } from '@atlaskit/pragmatic-drag-and-drop/combine';
import { monitorForElements } from '@atlaskit/pragmatic-drag-and-drop/element/adapter';
import { reorder } from '@atlaskit/pragmatic-drag-and-drop/reorder';
import {
	type BoardList,
	type MoveLeadBoardLead,
	type MoveLeadBoardLeadDto,
	type MoveLeadBoardListDto,
	type MoveLeadBoardSectionDto,
	type Section,
	useLeadBoardControllerMoveLeadBoardLead,
	useLeadBoardControllerMoveLeadBoardList,
	useLeadBoardControllerMoveLeadBoardSection,
} from '@esm-front/shared';
import type {
	EntType,
	LeadColumnType,
	SectionType,
} from '@esm-front/shared/types';
import { useEffect, useRef, useState } from 'react';
import invariant from 'tiny-invariant';
import useUserStore from '../../../../store/useUserDataStore';
import { useLeadDragingConfig } from '../../context/board-flow';
import {
	isCardData,
	isCardDropTargetData,
	isColumnData,
	isDraggingACard,
	isDraggingAColumn,
	isDraggingALead,
	isLeadData,
	isLeadDropTargetData,
	toLeadDto,
} from '../../utils';
import BoardColumn from '../board-column';
import EntSectionDisplay from '../display-lead-section';
import Lead from '../entity';
import EntityDrawer from '../entity-drawer';
import AddNewList from '../list-crafter';
import useLeadBoardData from '../store/useLeadBoardData';

function handleLeadDrop(
	dragging: ReturnType<
		typeof isLeadData extends (v: any) => v is infer T ? () => T : never
	>,
	dropTargetData: Record<string | symbol, unknown>,
	columns: LeadColumnType[],
	setColumns: (cols: LeadColumnType[]) => void,
	branchId: string,
	moveLeadMutation: {
		mutate: (args: { data: MoveLeadBoardLeadDto }, opts?: any) => void;
	},
) {
	const beforeColumns = columns;
	const homeColumnIndex = (dragging as any).columnIndex;
	const homeSectionIndex = (dragging as any).sectionIndex;
	const mainLead: EntType = (dragging as any).lead;
	const homeColumn = columns[homeColumnIndex];
	const home: SectionType | undefined =
		columns[homeColumnIndex]?.lead_sections[homeSectionIndex];

	if (!home) return;

	// DROP TARGET: LEAD
	if (isLeadDropTargetData(dropTargetData)) {
		const destinationColumnIndex = dropTargetData.columnIndex;
		const destinationSectionIndex = dropTargetData.sectionIndex;
		const destinationColumn = columns[destinationColumnIndex];
		const destination =
			columns[destinationColumnIndex].lead_sections[destinationSectionIndex];

		// CASE 1: Reordering within the same section
		if (home.id === destination.id && destinationColumn.id === homeColumn.id) {
			const newLeads = reorder({
				list: homeColumn.lead_sections[homeSectionIndex].leads,
				finishIndex: dropTargetData.leadIndex,
				startIndex: (dragging as any).leadIndex,
			});

			const moveData: MoveLeadBoardLead[] = [];
			const newColumns = columns.map((column) => {
				if (column.id !== homeColumn.id) return column;
				return {
					...column,
					lead_sections: column.lead_sections.map((section) => {
						if (section.id !== home.id) return section;
						const ordered = newLeads.map((lead, i) => ({ ...lead, order: i }));
						moveData.push({ leads: ordered.map(toLeadDto), section_id: section.id });
						return { ...section, leads: ordered };
					}),
				};
			});

			setColumns(newColumns);
			moveLeadMutation.mutate(
				{ data: { branch_id: branchId, data: moveData } },
				{ onError: () => setColumns(beforeColumns) },
			);
			return;
		}

		// CASE 2: Moving between sections within the same column
		if (home.id !== destination.id && destinationColumn.id === homeColumn.id) {
			destination.leads.push(mainLead);
			const moveData: MoveLeadBoardLead[] = [];

			const newColumns = columns.map((column) => {
				if (column.id !== destinationColumn.id) return column;
				return {
					...column,
					lead_sections: column.lead_sections.map((section) => {
						if (section.id === destination.id) {
							const reordered = reorder({
								list: destination.leads,
								finishIndex: dropTargetData.leadIndex,
								startIndex: destination.leads.length - 1,
							});
							const ordered = reordered.map((lead, i) => ({ ...lead, order: i }));
							moveData[1] = { leads: ordered.map(toLeadDto), section_id: section.id };
							return { ...section, leads: ordered };
						}
						if (section.id === home.id) {
							const filtered = section.leads.reduce<EntType[]>((acc, lead, i) => {
								if (mainLead.id !== lead.id) acc.push({ ...lead, order: i });
								return acc;
							}, []);
							const ordered = filtered.map((lead, i) => ({ ...lead, order: i }));
							moveData[0] = { leads: ordered.map(toLeadDto), section_id: section.id };
							return { ...section, leads: ordered };
						}
						return section;
					}),
				};
			});

			setColumns(newColumns);
			moveLeadMutation.mutate(
				{ data: { branch_id: branchId, data: moveData } },
				{ onError: () => setColumns(beforeColumns) },
			);
			return;
		}

		// CASE 3: Moving between sections in different columns
		if (home.id !== destination.id && destinationColumn.id !== homeColumn.id) {
			destination.leads.push(mainLead);
			const moveData: MoveLeadBoardLead[] = [];

			const newColumns = columns.map((column) => {
				if (column.id === homeColumn.id) {
					return {
						...column,
						lead_sections: column.lead_sections.map((section) => {
							if (section.id !== home.id) return section;
							const newLeads = section.leads.filter((lead, i) => {
								lead.order = i;
								return mainLead.id !== lead.id;
							});
							moveData[0] = { leads: newLeads.map(toLeadDto), section_id: section.id };
							return { ...section, leads: newLeads };
						}),
					};
				}
				if (column.id === destinationColumn.id) {
					return {
						...column,
						lead_sections: column.lead_sections.map((section) => {
							if (section.id !== destination.id) return section;
							const reordered = reorder({
								list: destination.leads,
								finishIndex: dropTargetData.leadIndex,
								startIndex: destination.leads.length - 1,
							});
							const ordered = reordered.map((lead, i) => ({ ...lead, order: i }));
							moveData[1] = { leads: ordered.map(toLeadDto), section_id: section.id };
							return { ...section, leads: ordered };
						}),
					};
				}
				return column;
			});

			setColumns(newColumns);
			moveLeadMutation.mutate(
				{ data: { branch_id: branchId, data: moveData } },
				{ onError: () => setColumns(beforeColumns) },
			);
			return;
		}
	}

	// DROP TARGET: SECTION (lead dropped onto empty section)
	if (isCardDropTargetData(dropTargetData)) {
		const destinationColumnIndex = dropTargetData.columnIndex;
		const destinationSectionIndex = dropTargetData.sectionIndex;
		const destinationColumn = columns[destinationColumnIndex];
		const destination =
			columns[destinationColumnIndex].lead_sections[destinationSectionIndex];

		if (destination.is_locked) return;

		// Lead dropped into empty section in different column
		if (
			home.id !== destination.id &&
			destinationColumn.id !== homeColumn.id &&
			destination.leads.length === 0
		) {
			const moveData: MoveLeadBoardLead[] = [];

			const newColumns = columns.map((column) => {
				if (column.id === homeColumn.id) {
					return {
						...column,
						lead_sections: column.lead_sections.map((section) => {
							if (section.id !== home.id) return section;
							const newLeads = section.leads.filter((lead, i) => {
								lead.order = i;
								return lead.id !== mainLead.id;
							});
							moveData[0] = { section_id: section.id, leads: newLeads.map(toLeadDto) };
							return { ...section, leads: newLeads };
						}),
					};
				}
				if (column.id === destinationColumn.id) {
					return {
						...column,
						lead_sections: column.lead_sections.map((section) => {
							if (section.id !== destination.id) return section;
							moveData[1] = {
								section_id: section.id,
								leads: [toLeadDto({ ...mainLead, order: 0 })],
							};
							return { ...section, leads: [mainLead] };
						}),
					};
				}
				return column;
			});

			setColumns(newColumns);
			moveLeadMutation.mutate(
				{ data: { branch_id: branchId, data: moveData } },
				{ onError: () => setColumns(beforeColumns) },
			);
			return;
		}

		// Lead dropped into empty section in same column
		if (
			home.id !== destination.id &&
			destinationColumn.id === homeColumn.id &&
			destination.leads.length === 0
		) {
			const moveData: MoveLeadBoardLead[] = [];

			const newColumns = columns.map((column) => {
				if (column.id !== destinationColumn.id) return column;
				return {
					...column,
					lead_sections: column.lead_sections.map((section) => {
						if (section.id === destination.id) {
							moveData[1] = {
								section_id: section.id,
								leads: [toLeadDto({ ...mainLead, order: 0 })],
							};
							return { ...section, leads: [mainLead] };
						}
						if (section.id === home.id) {
							const newLeads = section.leads
								.filter((lead) => lead.id !== mainLead.id)
								.map((lead, i) => ({ ...lead, order: i }));
							moveData[0] = { section_id: section.id, leads: newLeads.map(toLeadDto) };
							return { ...section, leads: newLeads };
						}
						return section;
					}),
				};
			});

			setColumns(newColumns);
			moveLeadMutation.mutate(
				{ data: { branch_id: branchId, data: moveData } },
				{ onError: () => setColumns(beforeColumns) },
			);
			return;
		}
	}
}

function handleSectionDrop(
	dragging: any,
	dropTargetData: Record<string | symbol, unknown>,
	columns: LeadColumnType[],
	setColumns: (cols: LeadColumnType[]) => void,
	branchId: string,
	moveSectionMutation: {
		mutate: (args: { data: MoveLeadBoardSectionDto }, opts?: any) => void;
	},
) {
	const beforeColumns = columns;
	const homeColumnIndex = columns.findIndex(
		(col) => col.id === dragging.columnId,
	);
	const home = columns[homeColumnIndex];
	const cardIndexInHome = home.lead_sections.findIndex(
		(card) => card.id === dragging.section.id,
	);

	// DROP TARGET: SECTION (reorder or cross-column move)
	if (isCardDropTargetData(dropTargetData)) {
		const destinationColumnIndex = dropTargetData.columnIndex;
		const destination = columns[destinationColumnIndex];

		// Reordering within the same column
		if (home === destination) {
			const cardFinishIndex = dropTargetData.sectionIndex;
			if (cardIndexInHome === -1 || cardFinishIndex === -1) return;
			if (cardIndexInHome === cardFinishIndex) return;

			const closestEdge = extractClosestEdge(dropTargetData);
			const reordered = reorderWithEdge({
				axis: 'vertical',
				list: home.lead_sections,
				startIndex: cardIndexInHome,
				indexOfTarget: cardIndexInHome > 0 ? cardFinishIndex : cardFinishIndex + 1,
				closestEdgeOfTarget: closestEdge,
			});

			const updated: LeadColumnType = {
				...home,
				lead_sections: reordered.map((section, i) => ({ ...section, order: i })),
			};

			const modifiedColumns = Array.from(columns);
			modifiedColumns[homeColumnIndex] = updated;

			const payload: MoveLeadBoardSectionDto = {
				branch_id: branchId,
				data: [
					{
						list_id: modifiedColumns[homeColumnIndex].id,
						sections: reordered.map(
							(section, i): Section => ({ id: section.id, order: i }),
						),
					},
				],
			};

			moveSectionMutation.mutate(
				{ data: payload },
				{ onError: () => setColumns(beforeColumns) },
			);
			setColumns(modifiedColumns);
			return;
		}

		// Moving section between different columns
		if (!destination) return;

		const indexOfTarget = destination.lead_sections.findIndex(
			(card) => card.id === dropTargetData.section.id,
		);
		const closestEdge = extractClosestEdge(dropTargetData);
		const finalIndex =
			closestEdge === 'bottom' ? indexOfTarget + 1 : indexOfTarget;

		const homeCards = Array.from(home.lead_sections);
		homeCards.splice(cardIndexInHome, 1);

		const destinationCards = Array.from(destination.lead_sections);
		destinationCards.splice(finalIndex, 0, dragging.section);

		const modifiedColumns = Array.from(columns);
		modifiedColumns[homeColumnIndex] = { ...home, lead_sections: homeCards };
		modifiedColumns[destinationColumnIndex] = {
			...destination,
			lead_sections: destinationCards,
		};

		const payload: MoveLeadBoardSectionDto = {
			branch_id: branchId,
			data: [
				{
					list_id: modifiedColumns[homeColumnIndex].id,
					sections: homeCards.map((section, i) => ({ id: section.id, order: i })),
				},
				{
					list_id: modifiedColumns[destinationColumnIndex].id,
					sections: destinationCards.map((section, i) => ({
						id: section.id,
						order: i,
					})),
				},
			],
		};

		moveSectionMutation.mutate(
			{ data: payload },
			{ onError: () => setColumns(beforeColumns) },
		);
		setColumns(modifiedColumns);
		return;
	}

	// DROP TARGET: COLUMN (section dropped directly on column)
	if (isColumnData(dropTargetData)) {
		const destinationColumnIndex = dropTargetData.columnIndex;
		const destination = columns[destinationColumnIndex];
		if (!destination) return;

		// Dropping on home column (move to last position)
		if (home === destination) {
			const reordered = reorder({
				list: home.lead_sections,
				startIndex: cardIndexInHome,
				finishIndex: home.lead_sections.length - 1,
			});

			const modifiedColumns = Array.from(columns);
			modifiedColumns[homeColumnIndex] = { ...home, lead_sections: reordered };
			setColumns(modifiedColumns);
			return;
		}

		// Moving section to different column (append to end)
		const homeCards = Array.from(home.lead_sections);
		homeCards.splice(cardIndexInHome, 1);

		const destinationCards = Array.from(destination.lead_sections);
		destinationCards.splice(
			destination.lead_sections.length,
			0,
			dragging.section,
		);

		const modifiedColumns = Array.from(columns);
		modifiedColumns[homeColumnIndex] = { ...home, lead_sections: homeCards };
		modifiedColumns[destinationColumnIndex] = {
			...destination,
			lead_sections: destinationCards,
		};

		const payload: MoveLeadBoardSectionDto = {
			branch_id: branchId,
			data: [
				{
					list_id: modifiedColumns[homeColumnIndex].id,
					sections: homeCards.map((section, i) => ({ id: section.id, order: i })),
				},
				{
					list_id: modifiedColumns[destinationColumnIndex].id,
					sections: destinationCards.map((section, i) => ({
						id: section.id,
						order: i,
					})),
				},
			],
		};

		moveSectionMutation.mutate(
			{ data: payload },
			{ onError: () => setColumns(beforeColumns) },
		);
		setColumns(modifiedColumns);
		return;
	}
}

function handleColumnDrop(
	dragging: any,
	dropTargetData: Record<string | symbol, unknown>,
	columns: LeadColumnType[],
	setColumns: (cols: LeadColumnType[]) => void,
	branchId: string,
	moveListMutation: {
		mutate: (args: { data: MoveLeadBoardListDto }, opts?: any) => void;
	},
) {
	if (!isColumnData(dropTargetData)) return;

	const beforeColumns = columns;
	const homeIndex = columns.findIndex((col) => col.id === dragging.column.id);
	const destinationIndex = columns.findIndex(
		(col) => col.id === dropTargetData.column.id,
	);

	if (homeIndex === -1 || destinationIndex === -1) return;
	if (homeIndex === destinationIndex) return;

	const reordered = reorder({
		list: columns,
		startIndex: homeIndex,
		finishIndex: destinationIndex,
	});

	const reorderedLists: BoardList[] = [];
	const newColumnsOrder = reordered.map((column, i) => {
		reorderedLists.push({ id: column.id, order: i });
		return { ...column, order: i };
	});

	const payload: MoveLeadBoardListDto = {
		branch_id: branchId,
		data: reorderedLists,
	};

	moveListMutation.mutate(
		{ data: payload },
		{ onError: () => setColumns(beforeColumns) },
	);
	setColumns(newColumnsOrder);
}

function Board() {
	const { columns, setColumns } = useLeadBoardData();
	const boardRef = useRef<HTMLDivElement | null>(null);
	const [entityOpen, setEntityOpen] = useState(false);
	const { settings } = useLeadDragingConfig();
	const { userData } = useUserStore();

	const moveListMutation = useLeadBoardControllerMoveLeadBoardList();
	const moveSectionMutation = useLeadBoardControllerMoveLeadBoardSection();
	const moveLeadMutation = useLeadBoardControllerMoveLeadBoardLead();

	// Use refs so DnD callbacks always access latest values without re-creating monitors
	const columnsRef = useRef(columns);
	columnsRef.current = columns;
	const userDataRef = useRef(userData);
	userDataRef.current = userData;
	const moveLeadRef = useRef(moveLeadMutation);
	moveLeadRef.current = moveLeadMutation;
	const moveSectionRef = useRef(moveSectionMutation);
	moveSectionRef.current = moveSectionMutation;
	const moveListRef = useRef(moveListMutation);
	moveListRef.current = moveListMutation;

	useEffect(() => {
		const element = boardRef.current;
		invariant(element);

		return combine(
			monitorForElements({
				canMonitor: ({ source }) =>
					isDraggingACard({ source }) || isDraggingALead({ source }),
				onDrop({ source, location }) {
					const cols = columnsRef.current;
					if (!cols) return;

					const dragging = source.data;
					const innerMost = location.current.dropTargets[0];
					if (!innerMost) return;

					const branchId = userDataRef.current?.active_branch_id as string;

					if (isLeadData(dragging)) {
						handleLeadDrop(
							dragging,
							innerMost.data,
							cols,
							setColumns,
							branchId,
							moveLeadRef.current,
						);
					} else if (isCardData(dragging)) {
						handleSectionDrop(
							dragging,
							innerMost.data,
							cols,
							setColumns,
							branchId,
							moveSectionRef.current,
						);
					}
				},
			}),

			monitorForElements({
				canMonitor: isDraggingAColumn,
				onDrop({ source, location }) {
					const cols = columnsRef.current;
					if (!cols) return;

					const dragging = source.data;
					if (!isColumnData(dragging)) return;

					const innerMost = location.current.dropTargets[0];
					if (!innerMost) return;

					const branchId = userDataRef.current?.active_branch_id as string;
					handleColumnDrop(
						dragging,
						innerMost.data,
						cols,
						setColumns,
						branchId,
						moveListRef.current,
					);
				},
			}),

			autoScrollForElements({
				canScroll({ source }) {
					if (!settings.isOverElementAutoScrollEnabled) return false;
					return (
						isDraggingACard({ source }) ||
						isDraggingAColumn({ source }) ||
						isDraggingALead({ source })
					);
				},
				getConfiguration: () => ({ maxScrollSpeed: settings.boardScrollSpeed }),
				element,
			}),

			unsafeOverflowAutoScrollForElements({
				element,
				getConfiguration: () => ({ maxScrollSpeed: settings.boardScrollSpeed }),
				canScroll({ source }) {
					if (!settings.isOverElementAutoScrollEnabled) return false;
					if (!settings.isOverflowScrollingEnabled) return false;
					return (
						isDraggingACard({ source }) ||
						isDraggingAColumn({ source }) ||
						isDraggingALead({ source })
					);
				},
				getOverflow() {
					return {
						forLeftEdge: { top: 6000, left: 6000, bottom: 6000 },
						forRightEdge: { top: 6000, right: 6000, bottom: 6000 },
					};
				},
			}),
		);
	}, [settings]);

	return (
		<div className="flex h-full flex-row gap-3 overflow-x-auto" ref={boardRef}>
			{columns?.map((column, columnIndex) => {
				return (
					<BoardColumn column={column} key={column.id} columnIndex={columnIndex}>
						{column.lead_sections?.map((section, sectionIndex) => {
							return (
								<EntSectionDisplay
									section={section}
									index={sectionIndex}
									columnId={column.id}
									key={`${column.id}-${section.id}`}
									columnIndex={columnIndex}
								>
									{section.leads?.map((lead, leadIndex) => {
										return (
											<Lead
												lead={lead}
												setEntityOpen={setEntityOpen}
												columnId={column.id}
												sectionId={section.id}
												columnIndex={columnIndex}
												sectionIndex={sectionIndex}
												leadIndex={leadIndex}
												key={`${column.id}-${section.id}-${lead.id}`}
											/>
										);
									})}
								</EntSectionDisplay>
							);
						})}
					</BoardColumn>
				);
			})}
			<div className="ml-1.5">
				<AddNewList />
			</div>
			<EntityDrawer entityOpen={entityOpen} setEntityOpen={setEntityOpen} />
		</div>
	);
}

export default Board;
