import { removeAccessToken, removeRefreshToken } from '@esm-front/shared';
import { useCallback } from 'react';
import { useApp } from '../store/app-store';

export function useParentLogout() {
	const { setParentInfo } = useApp();

	return useCallback(() => {
		removeRefreshToken();
		removeAccessToken();
		setParentInfo(null);
		window.location.href = '/login';
	}, [setParentInfo]);
}
