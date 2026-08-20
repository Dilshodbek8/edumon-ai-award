import {
	type GroupLessonDays,
	useGroupControllerGetResource,
} from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import { Pagination } from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import {
	CombinedPermissions,
	GroupOfStudentEnum,
} from '@esm-front/shared/enum';
import type { GroupData } from '@esm-front/shared/types';
import { removeFalseFields } from '@esm-front/shared/utils';
import { AxiosError } from 'axios';
import { useDeferredValue, useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { parseAsString, useQueryState } from 'nuqs';
import useUserStore from '../../../../../../store/useUserDataStore';
import { GroupHeader } from './components/group-header';
import GroupDataTable from './components/groups-data-table';

export function BranchGroups() {
	const { page, take } = usePagination();
	const { userData } = useUserStore();

	const isCurrentUserTeacher =
		userData?.user_permissions?.includes(CombinedPermissions.DO_TEACHING) ??
		false;

	const params = useParams<{ id: string; branchId: string }>() as {
		id: string;
		branchId: string;
	};

	const [searchTerm, setSearchTerm] = useState<string | undefined>(undefined);

	const abortControllerRef = useRef<AbortController | null>(null);

	const effectiveSearch = searchTerm === undefined ? '' : searchTerm;
	const deferredQuery = useDeferredValue(effectiveSearch);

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
		branch_id: params.branchId,
		page,
		take,
		lesson_days: oddOrEven as GroupLessonDays,
		tags: availableTags,
		teacher_id: isCurrentUserTeacher
			? userData?.worker_id
			: (teacherId ?? undefined),
		course_id: courseId ?? undefined,
		with_statuses: availableStatuses,
		search: deferredQuery,
		start_date_from: startedAt ?? undefined,
		completed_date_to: completedAt ?? undefined,
	};

	const { data, isLoading, error } = useGroupControllerGetResource<
		APIResponse<GroupData>
	>(query, {
		query: {
			queryKey: ['group', removeFalseFields(query)],
			enabled: !!params.branchId,
		},
	});

	useEffect(() => {
		const controller = new AbortController();
		abortControllerRef.current = controller;

		// Abort the previous request
		return () => {
			controller.abort();
		};
	}, [deferredQuery, page, take, abortControllerRef]);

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
		<div className="flex flex-col gap-2">
			<GroupHeader setSearchTerm={setSearchTerm} total={data?.meta?.total!} />

			<GroupDataTable data={data ? data?.data : []} isLoading={isLoading} />

			<Pagination total={data?.meta?.total} />
		</div>
	);
}
