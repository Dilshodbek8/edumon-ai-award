import {
	getAccessToken,
	useAuthControllerGetUserInfo,
} from '@esm-front/shared';
import { UserInfoEnum } from '@esm-front/shared/enum';
import type { StudentStoreType } from '@esm-front/shared/types';
import { useEffect } from 'react';
import { useStudentStore } from '../store/student-store';
import { useLogout } from './use-logout';

export function useFetchStudentData() {
	const { saveStudentData, studentData } = useStudentStore();
	const handleLogout = useLogout();

	const { isLoading, error, refetch } =
		useAuthControllerGetUserInfo<StudentStoreType>(
			{
				user_type: UserInfoEnum.STUDENT,
			},
			{
				query: {
					enabled: false,
					retry: 3,
					queryKey: ['student-info'],
					staleTime: 1000 * 60 * 60,
					gcTime: 1000 * 60 * 60,
				},
			},
		);

	useEffect(() => {
		const fetchUserData = async () => {
			if (!studentData && getAccessToken()) {
				const { data } = await refetch();
				if (data) {
					saveStudentData(data);
				} else {
					handleLogout();
				}
			}
		};
		fetchUserData();
	}, [studentData]);

	useEffect(() => {
		if (error) {
			handleLogout();
		}
	}, [error, handleLogout]);

	return { isLoading, studentData, error };
}

// Refetch the student profile and push it into the Zustand store. Use
// after any action that could change studentData.coins.
export function useRefetchStudentData() {
	const { saveStudentData } = useStudentStore();

	const { refetch } = useAuthControllerGetUserInfo<StudentStoreType>(
		{
			user_type: UserInfoEnum.STUDENT,
		},
		{
			query: {
				enabled: false,
				queryKey: ['student-info'],
			},
		},
	);

	return async () => {
		const { data } = await refetch();
		if (data) {
			saveStudentData(data);
		}
	};
}
