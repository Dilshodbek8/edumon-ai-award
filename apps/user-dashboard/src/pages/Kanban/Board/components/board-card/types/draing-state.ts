import type { Edge } from '@atlaskit/pragmatic-drag-and-drop-auto-scroll/dist/types/internal-types';

export type TTaskState =
	| { type: 'idle' }
	| { type: 'is-dragging' }
	| { type: 'is-dragging-and-left-self' }
	| { type: 'is-section-over' }
	| { type: 'is-over'; dragging: DOMRect; closestEdge: Edge }
	| { type: 'is-lead-over'; dragging: DOMRect; isOverChildLead: boolean }
	| { type: 'preview'; container: HTMLElement; dragging: DOMRect };

export const idle: TTaskState = { type: 'idle' };
