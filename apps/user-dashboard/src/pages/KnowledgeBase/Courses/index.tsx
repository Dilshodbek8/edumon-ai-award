import { useCourseControllerGetResource } from '@esm-front/shared';
import { useDebouncedValue, usePagination } from '@esm-front/shared/hooks';
import {
	DynamicBreadcrumbs,
	Form,
	Pagination,
	Wrapper,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import { CourseTypeEnum } from '@esm-front/shared/enum';
import type { TCourse } from '@esm-front/shared/types';
import { removeFalseFields } from '@esm-front/shared/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import useUserStore from '../../../store/useUserDataStore';
import { CourseDrawer } from './_components/course-drawer';
import { CourseHeader } from './_components/course-header';
import { CourseTable } from './_components/course-table';
import { courseDataTableCols } from './_components/course-table/table-columns';
import { courseFormSchema, type courseFormSchemaType } from './schema';

export default function Courses() {
	const { take, page } = usePagination();
	const { userData } = useUserStore();
	const [open, setOpen] = useState(false);

	const { t } = useTranslation();

	const form = useForm<courseFormSchemaType>({
		resolver: zodResolver(
			courseFormSchema(t, userData?.isBusinessOwner ?? false),
		),
		mode: 'onChange',
		defaultValues: {
			name: '',
			branches: [userData?.active_branch_id],
			code: '',
			cost: undefined,
			course_duration: undefined,
			description: '',
			lesson_duration: undefined,
			level_major_course: false,
			logo: undefined,
			main_course_id: undefined,
			subject_id: undefined,
			course_type: CourseTypeEnum.OFFLINE,
		},
	});

	const [searchTerm, setSearchTerm] = useState<string | undefined>(undefined);

	const effectiveSearch = searchTerm === undefined ? '' : searchTerm;
	const debouncedSearch = useDebouncedValue(effectiveSearch);

	const queryOptions = useMemo(
		() => ({
			page,
			take,
			branch_id: userData?.active_branch_id ?? '',
			search: debouncedSearch,
			org_id: userData?.active_org_id ?? '',
		}),
		[
			page,
			take,
			userData?.active_branch_id,
			debouncedSearch,
			userData?.active_org_id,
		],
	);

	const { data, isLoading: courseLoadingState } = useCourseControllerGetResource<
		APIResponse<TCourse>
	>(queryOptions, {
		query: {
			enabled: !!userData?.active_branch_id,
			queryKey: ['course', removeFalseFields(queryOptions)],
		},
	});

	const { columns } = courseDataTableCols({ setOpen });

	return (
		<Form {...form}>
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[
						{
							link: '/learning-hub',
							title: t('Kurslar'),
						},
					]}
				/>
			</div>

			<Wrapper>
				<div className="flex flex-col gap-2">
					<CourseHeader
						setOpen={setOpen}
						total={data?.meta?.total as number}
						setSearchTerm={setSearchTerm}
					/>
					<CourseTable
						setOpen={setOpen}
						isLoading={courseLoadingState}
						columns={columns}
						data={data?.data}
					/>
					<Pagination total={data?.meta?.total || 0} />
					<CourseDrawer courses={data?.data || []} open={open} setOpen={setOpen} />
				</div>
			</Wrapper>
		</Form>
	);
}
