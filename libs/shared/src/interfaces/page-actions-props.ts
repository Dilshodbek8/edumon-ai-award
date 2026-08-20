import type { Dispatch, SetStateAction } from 'react';
type ActionType = 'create' | 'update' | 'delete' | 'view' | 'filter';

export interface PageActionsProps {
	isOpen: boolean;
	type: ActionType;
	id?: string;
}

export type SetPageActions = Dispatch<SetStateAction<PageActionsProps>>;
