import type { CardStatus, TaskStatus } from '@esm-front/shared';
import type { BoardCardModel } from '@esm-front/shared/types';

export type TCard<AdditionalProps = object> = BoardCardModel & {
	id: string;
	description: string;
	title: string;
	deadline: string;
	task_status: TaskStatus;
	status: CardStatus;
	labels: Array<string>;
	list_id: string;
	createdAt: string;
	updatedAt: string;
	members: Array<string>;
} & AdditionalProps;

// Base column type with generic for card type
export type TColumn<CardType = TCard> = {
	id: string;
	title: string;
	cards: CardType[];
};

// Base board type with generic for column type
export type TBoard<ColumnType = TColumn> = {
	columns: ColumnType[];
};

function createDragDropType<T extends Record<string, any>>(typeKey: symbol) {
	return {
		// Type guard
		isTypeData: (value: Record<string | symbol, unknown>): value is T => {
			return Boolean(value[typeKey]);
		},

		// Data creator
		getTypeData: (
			data: Omit<T, typeof typeKey>,
		): { [K in typeof typeKey]: true } & Omit<T, typeof typeKey> => ({
			[typeKey]: true,
			...data,
		}),

		isDraggingType: ({
			source,
		}: {
			source: { data: Record<string | symbol, unknown> };
		}): boolean => {
			return Boolean(source.data[typeKey]);
		},
	};
}

// Card Data
const cardKey = Symbol('card');
export interface TCardData {
	[cardKey]: true;
	card: TCard;
	columnId: string;
	rect: DOMRect;
}

const cardDragDrop = createDragDropType<TCardData>(cardKey);

export const getCardData = cardDragDrop.getTypeData;
export const isCardData = cardDragDrop.isTypeData;
export const isDraggingACard = cardDragDrop.isDraggingType;

// Card Drop Target Data
const cardDropTargetKey = Symbol('card-drop-target');
export type TCardDropTargetData = {
	[cardDropTargetKey]: true;
	card: TCard;
	columnId: string;
};

const cardDropTargetDragDrop =
	createDragDropType<TCardDropTargetData>(cardDropTargetKey);

export const getCardDropTargetData = cardDropTargetDragDrop.getTypeData;
export const isCardDropTargetData = cardDropTargetDragDrop.isTypeData;

// Column Data
const columnKey = Symbol('column');

export type TColumnData = {
	[columnKey]: true;
	column: TColumn;
};

const columnDragDrop = createDragDropType<TColumnData>(columnKey);

export const getColumnData = columnDragDrop.getTypeData;
export const isColumnData = columnDragDrop.isTypeData;
export const isDraggingAColumn = columnDragDrop.isDraggingType;
