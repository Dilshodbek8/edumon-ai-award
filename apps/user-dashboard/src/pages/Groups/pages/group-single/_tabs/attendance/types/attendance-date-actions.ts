export type AttendanceActionType =
	| 'ASSIGN_TEACHER'
	| 'CANCEL_LECTURE'
	| 'MOVE_GROUP_CLASS';

export type AttendanceActionProps = {
	isOpen: boolean;
	type: AttendanceActionType;
};
