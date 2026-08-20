import {
	getAccessToken,
	removeAccessToken,
	removeRefreshToken,
	useAuthControllerGetUserInfo,
} from '@esm-front/shared';
import { UserInfoEnum } from '@esm-front/shared/enum';
import type { UserDataProps } from '@esm-front/shared/types';
import { useCallback, useEffect } from 'react';
import useUserStore from '../store/useUserDataStore';

export function useFetchUserData() {
	const { userData, saveUserData } = useUserStore();
	const { isLoading, error, refetch } =
		useAuthControllerGetUserInfo<UserDataProps>(
			{ user_type: UserInfoEnum.ADMINISTRATION },
			{
				query: {
					retry: 3,
					queryKey: ['admin-info'],
					staleTime: 1000 * 60 * 60,
					gcTime: 1000 * 60 * 60,
					enabled: false,
				},
			},
		);

	const handleLogout = useCallback(() => {
		removeRefreshToken();
		removeAccessToken();
		window.location.href = '/login';
	}, []);

	const fetchUserData = async () => {
		if (!userData && getAccessToken()) {
			const { data } = await refetch();
			if (data) saveUserData(data);
		}
	};

	useEffect(() => {
		fetchUserData();
	}, [userData]);

	/**
	 * If the user is not authenticated, redirect to login
	 */
	useEffect(() => {
		if (error) {
			handleLogout();
		}
	}, [error, handleLogout]);

	return { isLoading, userData, error };
}
