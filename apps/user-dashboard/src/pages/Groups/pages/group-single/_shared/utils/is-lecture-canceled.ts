import { AttendanceDateActionsStatus } from '@esm-front/shared/enum';

export const isCancelledOrMoved = (status: string): boolean => {
	if (!status) return false;

	const inactiveStatuses = new Set<AttendanceDateActionsStatus>([
		AttendanceDateActionsStatus.CANCELED,
		AttendanceDateActionsStatus.MOVED,
	]);

	return inactiveStatuses.has(status as AttendanceDateActionsStatus);
};
