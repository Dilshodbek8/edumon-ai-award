import { useStudentAndGroupControllerGetStudentActivenessStat } from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import type { APIResponse } from '@esm-front/shared/types';
import type { StudentActivenessType } from '@esm-front/shared/types';
import { getDefaultDateRange } from '@esm-front/shared/utils';
import { Form, Pagination } from '@esm-front/shared-ui';
import { zodResolver } from '@hookform/resolvers/zod';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { parseAsString, useQueryState } from 'nuqs';
import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { StudentActivenessHeader } from './components/student-activeness-header';
import { StudentActivenessList } from './components/student-activeness-list';
import {
	type StudentActivenessSchema,
	studentActivenessSchema,
} from './schema';

const MAX_SKELETONS = 6;

export default function StudentActiveness() {
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const params = useParams();
	const [fromDate] = useQueryState('from_date', parseAsString);
	const [toDate] = useQueryState('to_date', parseAsString);
	const [groupId] = useQueryState('group_id', parseAsString);
	const { take, page } = usePagination();

	const { from_date: default_from_date, to_date: default_to_date } =
		getDefaultDateRange();

	const form = useForm<StudentActivenessSchema>({
		resolver: zodResolver(studentActivenessSchema(t)),
		mode: 'onChange',
		defaultValues: {
			date: {
				from: fromDate ? new Date(fromDate) : default_from_date,
				to: toDate ? new Date(toDate) : default_to_date,
			},
		},
	});

	const { control, reset } = form;
	const fields = useWatch({ control });

	const queryOptions = {
		branch_id: userData?.active_branch_id as string,
		student_id: params?.id!,
		from_date: fromDate ? fromDate : fields.date?.from?.toISOString(),
		to_date: toDate ? toDate : fields.date?.to?.toISOString(),
		group_id: fields.group_id || undefined,
		page,
		take,
	};

	const { data: studentActiveness, isLoading } =
		useStudentAndGroupControllerGetStudentActivenessStat<
			APIResponse<StudentActivenessType>
		>(queryOptions, {
			query: {
				queryKey: ['student-activeness', queryOptions],
				enabled: !!userData?.active_branch_id && !!params?.id,
			},
		});

	useEffect(() => {
		reset({
			group_id: groupId || undefined,
		});
	}, [groupId]);

	const skeletonCount = Math.min(Number(take) || MAX_SKELETONS, MAX_SKELETONS);

	return (
		<Form {...form}>
			<StudentActivenessHeader total={studentActiveness?.meta?.total} />
			<StudentActivenessList
				items={studentActiveness?.data}
				isLoading={isLoading}
				skeletonCount={skeletonCount}
			/>
			<Pagination total={studentActiveness?.meta?.total ?? 0} />
		</Form>
	);
}
