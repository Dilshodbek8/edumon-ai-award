import type { Edge } from '@atlaskit/pragmatic-drag-and-drop-auto-scroll/dist/types/internal-types';
import type {
	EntType,
	LeadColumnType,
	SectionType,
} from '@esm-front/shared/types';

const leadKey = Symbol('lead');
const leadDropTargetKey = Symbol('lead-drop-target');

export type TLeadData = {
	columnId: string;
	sectionId: string;
	rect: DOMRect;
	lead: EntType;
	columnIndex: number;
	sectionIndex: number;
	leadIndex: number;
	[leadKey]: boolean;
};

export function isLeadData(
	value: Record<string | symbol, unknown>,
): value is TLeadData {
	return Boolean(value[leadKey]);
}

export function isDraggingALead({
	source,
}: {
	source: { data: Record<string | symbol, unknown> };
}): boolean {
	return isLeadData(source.data);
}

export type TLeadDropTargetData = {
	[leadDropTargetKey]: boolean;
	lead: EntType;
	columnId: string;
	sectionId: string;
	columnIndex: number;
	sectionIndex: number;
	leadIndex: number;
	dragType: Edge;
};

export function getLeadDropTargetData({
	lead,
	columnId,
	sectionId,
	columnIndex,
	sectionIndex,
	leadIndex,
	dragType,
}: Omit<TLeadDropTargetData, typeof leadDropTargetKey> & {
	columnId: string;
}): TLeadDropTargetData {
	return {
		[leadDropTargetKey]: true,
		lead,
		columnId,
		sectionId,
		columnIndex,
		sectionIndex,
		leadIndex,
		dragType,
	};
}

export function getLeadData({
	lead,
	rect,
	columnId,
	sectionId,
	columnIndex,
	sectionIndex,
	leadIndex,
}: Omit<TLeadData, typeof leadKey> & { columnId: string }): TLeadData {
	return {
		[leadKey]: true,
		rect,
		lead,
		columnId,
		sectionId,
		columnIndex,
		sectionIndex,
		leadIndex,
	};
}

export function isLeadDropTargetData(
	value: Record<string | symbol, unknown>,
): value is TLeadDropTargetData {
	return Boolean(value[leadDropTargetKey]);
}

// Section Data
const sectionKey = Symbol('section');

export type TSectionData = {
	columnId: string;
	rect: DOMRect;
	section: SectionType;
	[sectionKey]: true;
};

export function getCardData({
	section,
	rect,
	columnId,
}: Omit<TSectionData, typeof sectionKey> & { columnId: string }): TSectionData {
	return {
		[sectionKey]: true,
		rect,
		section,
		columnId,
	};
}

export function isCardData(
	value: Record<string | symbol, unknown>,
): value is TSectionData {
	return Boolean(value[sectionKey]);
}

export function isDraggingACard({
	source,
}: {
	source: { data: Record<string | symbol, unknown> };
}): boolean {
	return isCardData(source.data);
}

// Column Data
const columnKey = Symbol('column');

export type TColumnData = {
	[columnKey]: true;
	column: LeadColumnType;
	columnIndex: number;
};

export function getColumnData({
	column,
	columnIndex,
}: Omit<TColumnData, typeof columnKey>): TColumnData {
	return {
		[columnKey]: true,
		column,
		columnIndex,
	};
}

export function isColumnData(
	value: Record<string | symbol, unknown>,
): value is TColumnData {
	return Boolean(value[columnKey]);
}

export function isDraggingAColumn({
	source,
}: {
	source: { data: Record<string | symbol, unknown> };
}): boolean {
	return isColumnData(source.data);
}

// Card Drop Target Data
const cardDropTargetKey = Symbol('card-drop-target');

export type TCardDropTargetData = {
	[cardDropTargetKey]: true;
	section: SectionType;
	columnId: string;
	sectionId: string;
	columnIndex: number;
	sectionIndex: number;
};

export function isCardDropTargetData(
	value: Record<string | symbol, unknown>,
): value is TCardDropTargetData {
	return Boolean(value[cardDropTargetKey]);
}

export function getCardDropTargetData({
	section,
	columnId,
	columnIndex,
	sectionId,
	sectionIndex,
}: Omit<TCardDropTargetData, typeof cardDropTargetKey> & {
	columnId: string;
}): TCardDropTargetData {
	return {
		[cardDropTargetKey]: true,
		section,
		columnId,
		columnIndex,
		sectionId,
		sectionIndex,
	};
}

// Lead DTO mapper - converts EntType to the lead payload shape used by move APIs
export function toLeadDto(lead: EntType) {
	return {
		id: lead.id,
		order: lead.order,
	};
}

// Utility Functions
export function isShallowEqual(
	obj1: Record<string, unknown>,
	obj2: Record<string, unknown>,
): boolean {
	const keys1 = Object.keys(obj1);
	const keys2 = Object.keys(obj2);

	if (keys1.length !== keys2.length) {
		return false;
	}
	return keys1.every((key1) => Object.is(obj1[key1], obj2[key1]));
}

export const blockBoardPanningAttrLead = 'data-block-panning-lead';
