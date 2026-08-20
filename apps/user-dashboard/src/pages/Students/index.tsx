import {
	type StudentFinancialStatus,
	type StudentStatus,
	useStudentUserControllerGetStudents,
} from '@esm-front/shared';
import { useDebouncedValue, usePagination } from '@esm-front/shared/hooks';
import { parseAsString, useQueryState } from 'nuqs';
import {
	DynamicBreadcrumbs,
	Pagination,
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
	Wrapper,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type { FinancialStatusEnum } from '@esm-front/shared/enum';
import type { StudentType } from '@esm-front/shared/types';
import { removeFalseFields } from '@esm-front/shared/utils';
import { Fragment, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import useUserStore from '../../store/useUserDataStore';
import { ArchivedStudents } from './_components/archived-students';
import { useStudentDynamicFiltersStore } from './_components/filter-students/use-student-dynamic-filters';
import { StudentAttendance } from './_components/student-attendance/StudentAttendance';
import { StudentHeader } from './_components/students-header';
import { StudentTable } from './_components/students-table';
import { studentDataTableColumns } from './_components/students-table/columns';

const Students = () => {
	// Pagination states: current page and number of rows per page
	const { page, take } = usePagination();

	const abortControllerRef = useRef<AbortController | null>(null);

	const { t } = useTranslation();

	// Retrieve user data from the store, specifically the active branch ID
	const { userData } = useUserStore();
	const [searchTerm, setSearchTerm] = useState<string | undefined>(undefined);
	const [financialStatus] = useQueryState('financial_status', parseAsString);
	const [status] = useQueryState('status', parseAsString);
	const [tagsId] = useQueryState('tags_id', parseAsString);

	// Effective search term
	const effectiveSearch = searchTerm === undefined ? '' : searchTerm;
	const debouncedSearch = useDebouncedValue(effectiveSearch);

	const dynamicFieldFilters = useStudentDynamicFiltersStore((s) => s.filters);

	const query = {
		page,
		take,
		branch_id: userData?.active_branch_id as string,
		search: debouncedSearch,
		financial_status: financialStatus as FinancialStatusEnum,
		status: status as StudentStatus,
		tag_id: tagsId ?? undefined,
		dynamic_field_filters: dynamicFieldFilters,
	};

	const { data, isLoading } = useStudentUserControllerGetStudents<
		APIResponse<StudentType>
	>(
		{
			branch_id: userData?.active_branch_id as string,
			search: debouncedSearch?.trim()!,
			financial_status: financialStatus as StudentFinancialStatus,
			status: status as StudentStatus,
			tag_id: tagsId ?? undefined,
			page,
			take,
			...(dynamicFieldFilters.length > 0 && {
				dynamic_field_filters: JSON.stringify(dynamicFieldFilters),
			}),
		} as never,
		{
			query: {
				queryKey: ['students', removeFalseFields(query)],
			},
		},
	);

	// Abort controller
	useEffect(() => {
		const controller = new AbortController();
		abortControllerRef.current = controller;
		return () => {
			controller.abort();
		};
	}, [debouncedSearch, page, take, abortControllerRef]);

	useEffect(() => {
		return () => {
			if (abortControllerRef.current) {
				abortControllerRef.current.abort();
			}
		};
	}, []);

	const [currentTab, setCurrentTab] = useQueryState('current', parseAsString);

	const { columns } = studentDataTableColumns();
	return (
		<Fragment>
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[
						{
							title: t('Talabalar'),
							link: window.location.pathname,
						},
					]}
				/>
			</div>
			<Tabs
				defaultValue={currentTab || 'students-list'}
				value={currentTab || 'students-list'}
				onValueChange={(value) => setCurrentTab(value)}
			>
				<TabsList className="m-4 flex responsive-mobile:h-14 items-start justify-start overflow-y-hidden responsive-mobile:overflow-x-auto md:w-max">
					<TabsTrigger value="students-list">{t('Talabalar roʻyhati')}</TabsTrigger>
					<TabsTrigger value="attendance">{t('Davomat')}</TabsTrigger>
					<TabsTrigger value="archived">{t('Arxiv')}</TabsTrigger>
				</TabsList>
				<TabsContent value="archived">
					<ArchivedStudents />
				</TabsContent>
				<TabsContent value="students-list">
					<Wrapper>
						<StudentHeader
							students={data?.data || []}
							setSearchTerm={setSearchTerm}
							total={data?.meta?.total!}
						/>
						<StudentTable
							columns={columns}
							isLoading={isLoading}
							data={data?.data! || []}
						/>
						<Pagination total={data?.meta?.total} />
					</Wrapper>
				</TabsContent>
				<TabsContent value="attendance">
					<StudentAttendance />
				</TabsContent>
			</Tabs>
		</Fragment>
	);
};

export default Students;
