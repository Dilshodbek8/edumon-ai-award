export type TColumnState =
	| {
			type: 'is-card-over';
			isOverChildCard: boolean;
			dragging: DOMRect;
	  }
	| {
			type: 'is-column-over';
	  }
	| {
			type: 'idle';
	  }
	| {
			type: 'is-dragging';
	  };

export const stateStyles: { [Key in TColumnState['type']]: string } = {
	idle: 'cursor-grab',
	'is-card-over': 'outline outline-2 outline-neutral-50',
	'is-dragging': 'opacity-40',
	'is-column-over': 'opacity-40',
};

export const idle = { type: 'idle' } satisfies TColumnState;
