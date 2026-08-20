import { BoardDraggingActions } from '../enums/boardDraggingActions';

export type TBoardSelectField<T = string> = {
	type: 'select';
	title: string;
	description: string;
	options: readonly T[];
};

export type TBoardBooleanField = {
	type: 'boolean';
	title: string;
	description: string;
};

export const boardFields = {
	isBoardMoreObvious: {
		type: 'boolean',
		title: 'Make board more obvious',
		description:
			'Add extra spacing and borders to the board scroll container to make it easier to see and play with',
	},
	isFPSPanelEnabled: {
		type: 'boolean',
		title: 'FPS Panel',
		description: 'Display a panel with Frame Per Second (FPS) information',
	},
	isCPUBurnEnabled: {
		type: 'boolean',
		title: 'Drop FPS 🔥',
		description:
			'Start heavy process that will cause the frame rate on the page to drop',
	},
	isOverElementAutoScrollEnabled: {
		type: 'boolean',
		title: 'Over element auto scrolling',
		description: 'Should elements automatically scroll when over them',
	},
	isOverflowScrollingEnabled: {
		type: 'boolean',
		title: 'Overflow scrolling',
		description: 'Should overflow scrolling be enabled',
	},
	boardScrollSpeed: {
		type: 'select',
		title: 'Board auto scroll speed',
		description: 'What should the max horizontal scroll speed the board be?',
		options: ['fast', 'standard'],
	},
	columnScrollSpeed: {
		type: 'select',
		title: 'Column auto scroll speed',
		description: 'What should the max vertical scroll speed for columns be?',
		options: ['fast', 'standard'],
	},
} as const satisfies Record<string, TBoardBooleanField | TBoardSelectField>;

export type TupleToUnion<T extends readonly any[]> = T[number];

type GetFieldValues<
	TRecord extends Record<string, TBoardBooleanField | TBoardSelectField>,
> = {
	[TKey in keyof TRecord]: TRecord[TKey] extends TBoardBooleanField
		? boolean
		: TRecord[TKey] extends TBoardSelectField
			? TupleToUnion<TRecord[TKey]['options']>
			: never;
};

export type TBoardFields = typeof boardFields;

export type TBoardSettings = GetFieldValues<TBoardFields>;

export type TBoardColumnState =
	| {
			type: BoardDraggingActions.IS_CARD_OVER;
			isOverChildCard: boolean;
			dragging: DOMRect;
	  }
	| {
			type: BoardDraggingActions.IS_COLUMN_OVER;
	  }
	| {
			type: BoardDraggingActions.IDLE;
	  }
	| {
			type: BoardDraggingActions.IS_DRAGGING;
	  };

export const boardColumnStyles: { [Key in TBoardColumnState['type']]: string } =
	{
		[BoardDraggingActions.IDLE]: 'cursor-grab',
		[BoardDraggingActions.IS_CARD_OVER]: 'ring-2 ring-primary/50',
		[BoardDraggingActions.IS_DRAGGING]: 'cursor-grabbing opacity-40',
		[BoardDraggingActions.IS_COLUMN_OVER]:
			'bg-slate-900/60 opacity-50 cursor-grabbing border-2 border-dotted border-slate-500/50',
	};

export const boardColumnIdle = {
	type: BoardDraggingActions?.IDLE,
} satisfies TBoardColumnState;
