import { DataTable } from '@esm-front/shared-ui';
import type { FormattedAttendanceDate } from '@esm-front/shared/types';
import React from 'react';
import useAttendanceDaysStore from '../../../_shared/store/useAttendanceDaysStore';
import { attendanceTableColumns } from './attendance-table-columns';
import ResponsiveAttendanceView from './responsive-attendance-view';

interface Props {
	readonly handleSelectAttendanceDay: (day: FormattedAttendanceDate) => void;
	readonly selectedAttendance: FormattedAttendanceDate | null;
}

function AttendanceDataTable({
	handleSelectAttendanceDay,
	selectedAttendance,
}: Props) {
	const { days } = useAttendanceDaysStore();

	const columns = attendanceTableColumns({
		handleSelectAttendanceDay,
		attendancesDay: selectedAttendance?.formatted_date as string,
	});

	return (
		<DataTable
			responsiveComponent={
				<ResponsiveAttendanceView
					handleSelectAttendanceDay={handleSelectAttendanceDay}
					attendancesDay={selectedAttendance?.formatted_date as string}
				/>
			}
			columns={columns}
			data={days?.studentsAttendances || []}
		/>
	);
}

export default React.memo(AttendanceDataTable);
