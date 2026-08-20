import {
	Scope,
	useVirtualRoleControllerGetResource,
} from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import type { APIResponse, RoleData } from '@esm-front/shared/types';
import { removeFalseFields } from '@esm-front/shared/utils';
import { DynamicBreadcrumbs, Pagination, Wrapper } from '@esm-front/shared-ui';
import { AxiosError } from 'axios';
import { useDeferredValue, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RolesHeader } from './header';
import { RolesTable } from './roles-table';

export default function AdminRoles() {
	const { page, take } = usePagination();
	const { t } = useTranslation();

	const abortControllerRef = useRef<AbortController | null>(null);

	const [searchTerm, setSearchTerm] = useState<string | undefined>(undefined);

	const effectiveSearch = searchTerm === undefined ? '' : searchTerm;
	const deferredQuery = useDeferredValue(effectiveSearch);

	const query = {
		page,
		take,
		scope: Scope.INNER,
		search: deferredQuery,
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
		return () => {
			controller.abort();
		};
	}, [deferredQuery, page, take]);

	useEffect(() => {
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
				<RolesHeader
					setSearchTerm={setSearchTerm}
					total={data?.meta?.total || 0}
				/>
				<RolesTable data={data?.data || []} isLoading={isLoading} />
				<Pagination total={data?.meta?.total || 0} />
			</Wrapper>
		</>
	);
}
