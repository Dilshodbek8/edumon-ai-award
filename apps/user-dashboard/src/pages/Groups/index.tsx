import {
	type GroupLessonDays,
	useGroupControllerGetResource,
} from '@esm-front/shared';
import { useDebouncedValue, usePagination } from '@esm-front/shared/hooks';
import { parseAsString, useQueryState } from 'nuqs';
import { DynamicBreadcrumbs, Pagination, Wrapper } from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import {
	CombinedPermissions,
	GroupOfStudentEnum,
} from '@esm-front/shared/enum';
import type { GroupData } from '@esm-front/shared/types';
import { removeFalseFields } from '@esm-front/shared/utils';
import { AxiosError } from 'axios';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import useUserStore from '../../store/useUserDataStore';
import { GroupHeader } from './components/group-header';
import GroupDataTable from './components/groups-table';

export default function Groups() {
	const { page, take } = usePagination();
	const { t } = useTranslation();
	const { userData } = useUserStore();

	const isCurrentUserTeacher =
		userData?.user_permissions?.includes(CombinedPermissions.DO_TEACHING) ??
		false;

	const [searchTerm, setSearchTerm] = useState<string | undefined>(undefined);

	const abortControllerRef = useRef<AbortController | null>(null);

	// Effective search term
	const effectiveSearch = searchTerm === undefined ? '' : searchTerm;
	const debouncedSearch = useDebouncedValue(effectiveSearch);

	const [groupStatusArr] = useQueryState('group_status_arr', parseAsString);
	const [tags] = useQueryState('tags', parseAsString);
	const [oddOrEven] = useQueryState('odd_or_even', parseAsString);
	const [teacherId] = useQueryState('teacher_id', parseAsString);
	const [courseId] = useQueryState('course_id', parseAsString);
	const [startedAt] = useQueryState('started_at', parseAsString);
	const [completedAt] = useQueryState('completed_at', parseAsString);

	const availableStatuses = JSON.parse(groupStatusArr || '[]').length
		? JSON.parse(groupStatusArr || '[]')
		: [GroupOfStudentEnum.ACTIVE, GroupOfStudentEnum.PENDING];

	const availableTags = JSON.parse(tags || '[]').length
		? JSON.parse(tags || '[]')
		: [];

	const query = {
		branch_id: userData?.active_branch_id as string,
		page,
		take,
		lesson_days: oddOrEven as GroupLessonDays,
		tags: availableTags,
		teacher_id: isCurrentUserTeacher
			? userData?.worker_id
			: (teacherId ?? undefined),
		course_id: courseId ?? undefined,
		with_statuses: availableStatuses,
		search: debouncedSearch,
		start_date_from: startedAt ?? undefined,
		completed_date_to: completedAt ?? undefined,
	};

	const { data, isLoading, error } = useGroupControllerGetResource<
		APIResponse<GroupData>
	>(query, {
		query: {
			queryKey: ['group', removeFalseFields(query)],
		},
	});

	useEffect(() => {
		const controller = new AbortController();
		abortControllerRef.current = controller;

		// Abort the previous request
		return () => {
			controller.abort();
		};
	}, [debouncedSearch, page, take, abortControllerRef]);

	useEffect(() => {
		// Cleanup the abort controller
		return () => {
			if (abortControllerRef.current) {
				abortControllerRef.current.abort();
			}
		};
	}, []);

	if (error instanceof AxiosError) {
		throw new Error(error.response?.data?.message);
	}

	return (
		<>
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[
						{
							link: window.location.pathname,
							title: t('Guruhlar'),
						},
					]}
				/>
			</div>

			<Wrapper>
				<div className="flex flex-col gap-2">
					<GroupHeader setSearchTerm={setSearchTerm} total={data?.meta?.total!} />
					<GroupDataTable data={data ? data?.data : []} isLoading={isLoading} />
					<Pagination total={data?.meta?.total} />
				</div>
			</Wrapper>
		</>
	);
}
