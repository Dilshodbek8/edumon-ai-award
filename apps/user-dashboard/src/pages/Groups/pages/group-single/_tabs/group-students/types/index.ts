import type { Dispatch, SetStateAction } from 'react';

export type GroupStudentActionsType =
	| 'ADD_COIN'
	| 'CHANGE_GROUP'
	| 'FREEZE'
	| 'UNFREEZE'
	| 'REMOVE_STUDENT_FROM_GROUP'
	| 'ACTIVATE_STUDENT'
	| 'SHOW_STUDENT_GROUP_HISTORY';

export type GroupStudentActions = {
	isOpen: boolean;
	type: GroupStudentActionsType;
};

export type SetGroupStudentActions = Dispatch<
	SetStateAction<GroupStudentActions>
>;

export type GroupStudentContextType = {
	actions: GroupStudentActions;
	setActions: SetGroupStudentActions;
};
