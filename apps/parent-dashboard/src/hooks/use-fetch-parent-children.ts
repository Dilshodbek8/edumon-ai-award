import {
	getAccessToken,
	useAuthControllerGetParentChildren,
} from '@esm-front/shared';
import { useEffect } from 'react';
import { type ParentChild, useParentStore } from '../store/use-parent-store';

/**
 * Refreshes ONLY the per-child financial fields (balance, coins,
 * financial_status, status) — the volatile slice of the parent's
 * profile that the 60-min Redis-cached `/auth/info` keeps stale.
 *
 * Strategy:
 *   1. `useFetchParentInfo` bootstraps the full parent profile from
 *      cached `/auth/info`.
 *   2. This hook fires alongside, gated on `parentInfo` being loaded.
 *   3. Response payload has the same shape as `parentInfo.children[]`.
 *      We overlay only the `children` slice via `setParentChildren`,
 *      leaving the rest of the cached profile untouched.
 *   4. React Query refetches on window focus + has a tight 15s
 *      `staleTime`, so balance updates the moment the parent returns
 *      to the tab after a payment is recorded.
 *
 * Endpoint is IDOR-safe by construction — the server reads `user_id`
 * from JWT; there's no `student_id` query param to forge.
 */
export function useFetchParentChildren() {
	const parentInfo = useParentStore((s) => s.parentInfo);
	const setParentChildren = useParentStore((s) => s.setParentChildren);

	const { data } = useAuthControllerGetParentChildren<{
		data: ParentChild[];
	}>({
		query: {
			enabled: Boolean(getAccessToken() && parentInfo),
			queryKey: ['parent-children'],
			staleTime: 1000 * 15,
			refetchOnWindowFocus: true,
		},
	});

	useEffect(() => {
		if (data?.data && Array.isArray(data.data)) {
			setParentChildren(data.data);
		}
	}, [data, setParentChildren]);
}
