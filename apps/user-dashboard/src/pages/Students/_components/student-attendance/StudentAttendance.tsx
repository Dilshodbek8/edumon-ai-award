import {
	handleApiError,
	useStudentCheckInControllerGetRoster,
} from '@esm-front/shared';
import { Wrapper } from '@esm-front/shared-ui';
import { format as dfFormat } from 'date-fns';
import { useDeferredValue, useEffect, useState } from 'react';
import useUserStore from '../../../../store/useUserDataStore';
import { StudentAttendanceHeader } from './StudentAttendanceHeader';
import { StudentAttendanceTable } from './StudentAttendanceTable';

export const StudentAttendance = () => {
	const { userData } = useUserStore();
	const [selectedDate, setSelectedDate] = useState<Date>(new Date());
	const [search, setSearch] = useState('');
	const deferredSearch = useDeferredValue(search);

	const formattedDate = dfFormat(selectedDate, 'yyyy-MM-dd');
	const branch_id = userData?.active_branch_id as string;

	const { data, isLoading, error, refetch } =
		useStudentCheckInControllerGetRoster(
			{
				branch_id,
				date: formattedDate,
				search: deferredSearch || undefined,
			},
			{
				query: {
					queryKey: [
						'student-attendance-roster',
						branch_id,
						formattedDate,
						deferredSearch,
					],
					enabled: !!branch_id,
				},
			},
		);

	useEffect(() => {
		if (error) handleApiError(error);
	}, [error]);

	return (
		<Wrapper>
			<StudentAttendanceHeader
				selectedDate={selectedDate}
				setSelectedDate={setSelectedDate}
				search={search}
				onSearchChange={setSearch}
				insideCount={data?.inside_count || 0}
				leftCount={data?.left_count || 0}
				absentCount={data?.absent_count || 0}
				totalStudents={data?.total_students || 0}
			/>
			<StudentAttendanceTable
				students={data?.students || []}
				isLoading={isLoading}
				selectedDate={formattedDate}
				branch_id={branch_id}
				refetch={refetch}
			/>
		</Wrapper>
	);
};
