import { useVirtualRoleControllerGetResource } from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import { Pagination } from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import { Scope } from '@esm-front/shared';
import type { RoleData } from '@esm-front/shared/types';
import { removeFalseFields } from '@esm-front/shared/utils';
import { useDeferredValue, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RolesHeader } from './header';
import { RolesTable } from './roles-table';

export default function VirtualRoles() {
	const { page, take } = usePagination();
	const { t } = useTranslation();

	const abortControllerRef = useRef<AbortController | null>(null);

	const [searchTerm, setSearchTerm] = useState<string | undefined>(undefined);

	// Effective search term
	const effectiveSearch = searchTerm === undefined ? '' : searchTerm;
	const deferredQuery = useDeferredValue(effectiveSearch);

	const query = {
		page,
		take,
		scope: Scope.INNER,
		search: deferredQuery,
	};

	const { data, isLoading } = useVirtualRoleControllerGetResource<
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

	return (
		<>
			<RolesHeader setSearchTerm={setSearchTerm} total={data?.meta?.total || 0} />
			<RolesTable data={data?.data || []} isLoading={isLoading} />
			<Pagination total={data?.meta?.total || 0} />
		</>
	);
}
