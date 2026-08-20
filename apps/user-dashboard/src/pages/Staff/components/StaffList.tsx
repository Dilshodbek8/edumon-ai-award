import { useOrgStaffControllerGetOrgStaff } from '@esm-front/shared';
import { useDebouncedValue, usePagination } from '@esm-front/shared/hooks';
import { Button, DataTable, Pagination, Wrapper } from '@esm-front/shared-ui';
import type { StaffType } from '@esm-front/shared/types';
import { removeFalseFields } from '@esm-front/shared/utils';
import { AxiosError } from 'axios';
import { User2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import useUserStore from '../../../store/useUserDataStore';
import { useGenerateStaffColumns } from '../_hooks/useGenerateStaffColumns';
import { StaffHeader } from './header';
import StaffDataTableMobile from './staff-data-table-mobile';

export const StaffList = () => {
	const { page, take } = usePagination();

	const abortControllerRef = useRef<AbortController | null>(null);
	const navigate = useNavigate();
	const [searchTerm, setSearchTerm] = useState<string | undefined>(undefined);

	// Effective search term
	const effectiveSearch = searchTerm === undefined ? '' : searchTerm;
	const debouncedSearch = useDebouncedValue(effectiveSearch);

	const { t } = useTranslation();
	const { userData } = useUserStore();

	const queryOptions = {
		page,
		take,
		branch_id: userData?.active_branch_id as string,
		search: debouncedSearch,
		org_id: userData?.active_org_id as string,
	};

	const { data, isLoading, error } = useOrgStaffControllerGetOrgStaff<
		StaffType[]
	>(queryOptions, {
		query: {
			queryKey: ['org-staff', removeFalseFields(queryOptions)],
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

	const columns = useGenerateStaffColumns();

	if (error instanceof AxiosError) {
		throw new Error(error.response?.data.message);
	}

	return (
		<Wrapper>
			<StaffHeader setSearchTerm={setSearchTerm} total={data?.length || 0} />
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
				responsiveComponent={<StaffDataTableMobile data={data || []} />}
				onRowClick={(row) => navigate(`/staff/${row.id}`)}
			/>
			<Pagination total={data?.length || 0} />
		</Wrapper>
	);
};
