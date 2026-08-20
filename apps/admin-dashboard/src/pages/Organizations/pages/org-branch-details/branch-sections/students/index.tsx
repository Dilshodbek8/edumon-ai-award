import { Pagination } from '@esm-front/shared-ui';

import {
	type StudentFinancialStatus,
	type StudentStatus,
	useStudentUserControllerGetStudents,
} from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import type { APIResponse } from '@esm-front/shared/types';
import type { StudentType } from '@esm-front/shared/types';
import { removeFalseFields } from '@esm-front/shared/utils';
import { Fragment, useDeferredValue, useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { parseAsString, useQueryState } from 'nuqs';
import { StudentHeader } from './_components/students-header';
import { StudentTable } from './_components/students-table';
import { studentDataTableColumns } from './_components/students-table/columns';

export const OrgBranchStudents = () => {
	const { page, take } = usePagination();
	const params = useParams<{ branchId: string; id: string }>();
	const branchId = params?.branchId!;

	const abortControllerRef = useRef<AbortController | null>(null);

	const [searchTerm, setSearchTerm] = useState<string | undefined>(undefined);
	const [financialStatus] = useQueryState('financial_status', parseAsString);
	const [status] = useQueryState('status', parseAsString);
	const [tagsId] = useQueryState('tags_id', parseAsString);

	// Effective search term
	const effectiveSearch = searchTerm === undefined ? '' : searchTerm;
	const deferredQuery = useDeferredValue(effectiveSearch);

	const query = {
		page,
		take,
		branch_id: branchId,
		search: deferredQuery,
		financial_status: financialStatus as StudentFinancialStatus,
		status: status as StudentStatus,
		tag_id: tagsId ?? undefined,
	};

	const { data, isLoading } = useStudentUserControllerGetStudents<
		APIResponse<StudentType>
	>(query, {
		query: {
			queryKey: ['students', removeFalseFields(query)],
			enabled: !!branchId,
		},
	});

	// Abort controller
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

	const columns = studentDataTableColumns();

	return (
		<Fragment>
			<StudentHeader setSearchTerm={setSearchTerm} total={data?.meta?.total!} />
			<StudentTable
				columns={columns}
				isLoading={isLoading}
				data={data?.data! || []}
			/>
			<Pagination total={data?.meta?.total} />
		</Fragment>
	);
};
