import { AttendanceDateActionsStatus } from '@esm-front/shared/enum';
import type { FormattedAttendanceDate } from '@esm-front/shared/types';
import { isSameDay, parse as dfParse, startOfDay } from 'date-fns';
import { ATTENDANCE_DATE_FORMAT } from '../../_tabs/attendance/attendance-instance';

export const LESSON_COLORS = {
	FUTURE: '#6FA9DC',
	TODAY: '#2E7D32',
	PAST_COMPLETED: '#FBC02D',
	PAST_MISSING: '#E53935',
	CANCELLED: '#757575',
	MOVED: '#7E57C2',
};

/**
 | Status              | Updated Color | Hex       | Reason for Suitability                                         |
| ------------------- | ------------- | --------- | -------------------------------------------------------------- |
| **FUTURE**          | Muted Blue    | `#6FA9DC` | A calm, non-distracting blue — suggests upcoming, neutral time |
| **TODAY**           | Deep Green    | `#2E7D32` | Green = action, go — draws focus as today's active lesson      |
| **PAST\_COMPLETED** | Deep Yellow   | `#FBC02D` | Strong but not harsh — implies something was done (attendance) |
| **PAST\_MISSING**   | Strong Red    | `#E53935` | Red = alert, error — clearly communicates absence/missed       |
| **CANCELLED**       | Neutral Grey  | `#757575` | Faded, non-intrusive — appropriately "muted" for canceled      |
| **MOVED**           | Deep Purple   | `#7E57C2` | Distinctive and unique — clearly stands out for reschedules    |
*/

export const getStatusColor = (
	dateInfo: FormattedAttendanceDate | undefined,
	currentDate: string,
) => {
	const today = startOfDay(new Date());
	const currentDay = startOfDay(
		dfParse(currentDate, ATTENDANCE_DATE_FORMAT, new Date()),
	);

	const isToday = isSameDay(currentDay, today);
	const isFuture = currentDay.getTime() > today.getTime();

	if (!dateInfo) {
		return isFuture ? LESSON_COLORS.FUTURE : LESSON_COLORS.PAST_MISSING;
	}

	if (dateInfo.status === AttendanceDateActionsStatus.CANCELED)
		return LESSON_COLORS.CANCELLED;
	if (dateInfo.status === AttendanceDateActionsStatus.MOVED)
		return LESSON_COLORS.MOVED;

	if (isToday) return LESSON_COLORS.TODAY;

	if (isFuture) return LESSON_COLORS.FUTURE;

	return Object.keys(dateInfo).length > 0
		? LESSON_COLORS.PAST_COMPLETED
		: LESSON_COLORS.FUTURE;
};
