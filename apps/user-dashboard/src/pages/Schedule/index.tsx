import { useGroupControllerGetGroupsSchedule } from '@esm-front/shared';
import {
	DynamicBreadcrumbs,
	FullScreenLoader,
	Tabs,
	TabsContent,
	Wrapper,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import { ScheduleByEnum } from '@esm-front/shared/enum';
import type { ScheduleGroup, ScheduleRoom } from '@esm-front/shared/types';
import { getDefaultDateRange } from '@esm-front/shared/utils';
import { useTranslation } from 'react-i18next';
import useUserStore from '../../store/useUserDataStore';
import ScheduleFilter from './components/filter-schedule';
import FullCalendarGroupSchedule from './components/group-schedule-content/fullcalendar-group-schedule';
import FullCalendarScheduleRoom from './components/room-schedule-content/fullcalendar-schedule-room';
import { ScheduleTabList } from './components/scheduleTabs';
import { parseAsString, useQueryState } from 'nuqs';
import { toStartOfDayUTC, toEndOfDayUTC } from './schema';
import './styles/calendar.css';

export default function Schedules() {
	const { userData } = useUserStore();
	const { t } = useTranslation();
	const [schedule_content, setScheduleContent] = useQueryState(
		'schedule_content',
		parseAsString,
	);
	const [from_date_param] = useQueryState('from_date', parseAsString);
	const [to_date_param] = useQueryState('to_date', parseAsString);
	const [teacher_id] = useQueryState('teacher_id', parseAsString);

	const GENERAL_CONTENT = schedule_content || ScheduleByEnum.GROUP;
	const { from_date, to_date } = getDefaultDateRange();
	// API
	const { data, isLoading } = useGroupControllerGetGroupsSchedule<
		APIResponse<ScheduleGroup | ScheduleRoom>
	>(
		{
			branch_id: userData?.active_branch_id as string,
			by: GENERAL_CONTENT as ScheduleByEnum,
			from_date: toStartOfDayUTC(from_date_param || from_date),
			to_date: toEndOfDayUTC(to_date_param || to_date),
			teacher_id: teacher_id ?? undefined,
		},
		{
			query: {
				enabled: !!userData?.active_branch_id && !!GENERAL_CONTENT,
			},
		},
	);

	function handleOnValueChange(value: string) {
		setScheduleContent(value);
	}

	if (isLoading) return <FullScreenLoader />;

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
				<Tabs
					onValueChange={(value) => handleOnValueChange(value)}
					value={GENERAL_CONTENT || ScheduleByEnum.GROUP}
				>
					<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-1">
						<ScheduleTabList />
						<ScheduleFilter />
					</div>
					<TabsContent value={ScheduleByEnum.GROUP}>
						<FullCalendarGroupSchedule
							scheduleData={data?.data as unknown as ScheduleGroup}
						/>
					</TabsContent>
					<TabsContent value={ScheduleByEnum.ROOM}>
						<FullCalendarScheduleRoom
							roomScheduleData={data?.data as unknown as ScheduleRoom}
						/>
					</TabsContent>
				</Tabs>
			</Wrapper>
		</>
	);
}
