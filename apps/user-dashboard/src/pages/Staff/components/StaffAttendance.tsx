import {
	handleApiError,
	useStaffAttendanceControllerGetAttendanceByDate,
} from '@esm-front/shared';
import { Wrapper } from '@esm-front/shared-ui';
import { format as dfFormat } from 'date-fns';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import useUserStore from '../../../store/useUserDataStore';
import { StaffAttendanceHeader } from './staff-attendance/StaffAttendanceHeader';
import { StaffAttendanceTable } from './staff-attendance/StaffAttendanceTable';

export const StaffAttendance = () => {
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const [selectedDate, setSelectedDate] = useState<Date>(new Date());

	const formattedDate = dfFormat(selectedDate, 'yyyy-MM-dd');

	const { data, isLoading, error, refetch } =
		useStaffAttendanceControllerGetAttendanceByDate(
			{
				branch_id: userData?.active_branch_id as string,
				date: formattedDate,
			},
			{
				query: {
					queryKey: [
						'staff-attendance-by-date',
						userData?.active_branch_id,
						formattedDate,
					],
					enabled: !!userData?.active_branch_id,
				},
			},
		);

	if (error) {
		handleApiError(error);
	}

	return (
		<Wrapper>
			<StaffAttendanceHeader
				selectedDate={selectedDate}
				setSelectedDate={setSelectedDate}
				presentCount={data?.present_count || 0}
				absentCount={data?.absent_count || 0}
				lateCount={data?.late_count || 0}
				totalWorkers={data?.total_workers || 0}
			/>
			<StaffAttendanceTable
				workers={data?.workers || []}
				isLoading={isLoading}
				selectedDate={formattedDate}
				refetch={refetch}
			/>
		</Wrapper>
	);
};
