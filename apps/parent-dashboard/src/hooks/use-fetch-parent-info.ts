import {
	getAccessToken,
	removeAccessToken,
	removeRefreshToken,
	useAuthControllerGetUserInfo,
} from '@esm-front/shared';
import { UserInfoEnum } from '@esm-front/shared/enum';
import { useCallback, useEffect } from 'react';
import { type ParentInfo, useApp } from '../store/app-store';

/**
 * Refreshes the parent profile on every protected page load.
 *
 * Stale-while-revalidate: the store's `parentInfo` rehydrates from
 * localStorage instantly (no flash of empty UI), then React Query
 * fires `/auth/info?user_type=PARENT` in the background and overwrites
 * the store when fresh data arrives. F5 always produces a request in
 * the network tab. Errors → hard logout to /login.
 */
export function useFetchParentInfo() {
	const { setParentInfo } = useApp();
	const { isLoading, data, error } = useAuthControllerGetUserInfo<ParentInfo>(
		{ user_type: UserInfoEnum.PARENT },
		{
			query: {
				enabled: Boolean(getAccessToken()),
				retry: 2,
				queryKey: ['parent-info'],
				staleTime: 1000 * 60 * 5,
				gcTime: 1000 * 60 * 30,
			},
		},
	);

	const handleLogout = useCallback(() => {
		removeRefreshToken();
		removeAccessToken();
		setParentInfo(null);
		window.location.href = '/login';
	}, [setParentInfo]);

	useEffect(() => {
		if (data) setParentInfo(data);
	}, [data, setParentInfo]);

	useEffect(() => {
		if (error) handleLogout();
	}, [error, handleLogout]);

	return { isLoading };
}
