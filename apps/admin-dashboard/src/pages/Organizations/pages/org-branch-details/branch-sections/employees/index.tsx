import { useOrgStaffControllerGetOrgStaff } from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import { Button, DataTable, Pagination } from '@esm-front/shared-ui';
import type { StaffType } from '@esm-front/shared/types';
import { removeFalseFields } from '@esm-front/shared/utils';
import { User2 } from 'lucide-react';
import { useDeferredValue, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { useGenerateStaffColumns } from './_hooks/useGenerateStaffColumns';
import { StaffHeader } from './components/header';

export const OrgBranchEmployees = () => {
	const { page, take } = usePagination();

	const params = useParams<{ branchId: string; id: string }>();
	const abortControllerRef = useRef<AbortController | null>(null);
	const [searchTerm, setSearchTerm] = useState<string | undefined>(undefined);

	const effectiveSearch = searchTerm === undefined ? '' : searchTerm;
	const deferredQuery = useDeferredValue(effectiveSearch);

	const queryOptions = {
		page,
		take,
		branch_id: params.branchId as string,
		search: deferredQuery,
		org_id: params.id as string,
	};

	const { t } = useTranslation();

	const { data, isLoading } = useOrgStaffControllerGetOrgStaff<Array<StaffType>>(
		queryOptions,
		{
			query: {
				queryKey: ['org-staff', removeFalseFields(queryOptions)],
			},
		},
	);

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

	const totalStaff = data?.length;

	const columns = useGenerateStaffColumns();

	return (
		<>
			<StaffHeader setSearchTerm={setSearchTerm} total={totalStaff!} />
			<DataTable
				columns={columns}
				data={data || []}
				isLoading={isLoading}
				empty={{
					title: t("Xodimlar ro'yhati mavjud emas"),
					subtitle: t('Siz hali hech qanday xodim qoʻshmagansiz'),
					icon: (
						<Button
							variant="outline"
							size="icon"
							className="my-2 h-14 w-14 rounded-full shadow-none bg-background [&_svg:not([class*='size-'])]:size-5"
						>
							<User2 className="h-6 w-6" />
						</Button>
					),
				}}
			/>
			<Pagination total={data?.length} />
		</>
	);
};
