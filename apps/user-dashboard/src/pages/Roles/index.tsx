import { useVirtualRoleControllerGetResource } from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import { DynamicBreadcrumbs, Pagination, Wrapper } from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import { Scope } from '@esm-front/shared';
import type { RoleData } from '@esm-front/shared/types';
import { removeFalseFields } from '@esm-front/shared/utils';
import { AxiosError } from 'axios';
import { useDeferredValue, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import useUserStore from '../../store/useUserDataStore';
import { RolesHeader } from './header';
import { RolesTable } from './roles-table';

export default function VirtualRoles() {
	const { page, take } = usePagination();
	const { t } = useTranslation();
	const { userData } = useUserStore();

	const abortControllerRef = useRef<AbortController | null>(null);

	const [searchTerm, setSearchTerm] = useState<string | undefined>(undefined);

	// Effective search term
	const effectiveSearch = searchTerm === undefined ? '' : searchTerm;
	const deferredQuery = useDeferredValue(effectiveSearch);

	const query = {
		page,
		take,
		scope: Scope.OUTER,
		search: deferredQuery,
		branch_id: userData?.active_branch_id,
		org_id: userData?.active_org_id,
	};

	const { data, isLoading, error } = useVirtualRoleControllerGetResource<
		APIResponse<RoleData>
	>(query, {
		query: {
			queryKey: ['virtual-role', removeFalseFields(query)],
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
		throw new Error(error.response?.data.message);
	}

	return (
		<>
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[
						{
							link: '/roles',
							title: t('Rol & Ruxsatlar'),
						},
					]}
				/>
			</div>
			<Wrapper>
				<RolesHeader setSearchTerm={setSearchTerm} total={data?.meta?.total || 0} />
				<RolesTable data={data?.data || []} isLoading={isLoading} />
				<Pagination total={data?.meta?.total || 0} />
			</Wrapper>
		</>
	);
}
