import { format as dfFormat, parse as dfParse } from 'date-fns';

export const formatDateAttendanceLecture = (date: string) => {
	const dateObj = dfParse(date, 'dd.MM.yyyy HH:mm', new Date());
	const currentYear = new Date().getFullYear();

	return dateObj.getFullYear() === currentYear
		? dfFormat(dateObj, 'dd.MM HH:mm')
		: dfFormat(dateObj, 'dd.MM.yyyy HH:mm');
};
