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

export const useFetchUserInfo = () => {
	const { userData, saveUserData } = useUserStore();
	const { isLoading, error, refetch } =
		useAuthControllerGetUserInfo<UserDataProps>(
			{
				user_type: UserInfoEnum.USER,
			},
			{
				query: {
					enabled: false,
					retry: 2,
					queryKey: ['user-info'],
					staleTime: 1000 * 60 * 60,
					gcTime: 1000 * 60 * 60,
				},
			},
		);
	/**
	 * Handle logout
	 */
	const handleLogout = useCallback(() => {
		removeRefreshToken();
		removeAccessToken();
		window.location.href = '/login';
	}, []);

	/**
	 * Fetch a user data
	 */
	const fetchUserData = async () => {
		if (!userData && getAccessToken()) {
			const { data } = await refetch();
			if (data) {
				saveUserData(data);
			} else {
				handleLogout();
			}
		}
	};

	/**
	 * Effect to fetch user data
	 */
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

	return {
		isLoading,
	};
};
