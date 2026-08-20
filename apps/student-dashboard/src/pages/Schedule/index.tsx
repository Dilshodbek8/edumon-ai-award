import { useGroupControllerGetGroupsSchedule } from '@esm-front/shared';
import {
	DynamicBreadcrumbs,
	FullScreenLoader,
	Wrapper,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import { ScheduleByEnum } from '@esm-front/shared/enum';
import type { ScheduleGroup, ScheduleRoom } from '@esm-front/shared/types';
import { getDefaultDateRange } from '@esm-front/shared/utils';
import { AxiosError } from 'axios';
import { useQueryStates } from 'nuqs';
import { useTranslation } from 'react-i18next';
import { scheduleSearchParams } from '../../hooks/query-params';
import { useStudentStore } from '../../store/student-store';
import ScheduleFilter from './components/filter-schedule';
import FullCalendarGroupSchedule from './components/group-schedule-content';
import './styles/calendar.css';

export default function Schedules() {
	const { studentData } = useStudentStore();
	const { t } = useTranslation();

	const [queryParams] = useQueryStates(scheduleSearchParams);
	const { from_date, to_date } = getDefaultDateRange();

	const { data, isLoading, error } = useGroupControllerGetGroupsSchedule<
		APIResponse<ScheduleGroup | ScheduleRoom>
	>({
		branch_id: studentData?.active_branch_id!,
		by: ScheduleByEnum.GROUP,
		from_date: queryParams?.from_date || from_date.toISOString(),
		to_date: queryParams?.to_date || to_date.toISOString(),
		student_id: studentData?.student_id,
	});

	if (isLoading) return <FullScreenLoader />;

	if (error instanceof AxiosError) {
		throw new Error(error.response?.data.message);
	}

	return (
		<>
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[
						{
							link: window.location.href,
							title: t('Dars jadvali'),
						},
					]}
				/>
			</div>
			<Wrapper>
				<ScheduleFilter />
				<FullCalendarGroupSchedule
					scheduleData={data?.data as unknown as ScheduleGroup}
				/>
			</Wrapper>
		</>
	);
}
