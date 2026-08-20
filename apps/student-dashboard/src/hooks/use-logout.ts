import { removeAccessToken, removeRefreshToken } from '@esm-front/shared';
import { useCallback } from 'react';

export function useLogout() {
	const logout = useCallback(() => {
		removeRefreshToken();
		removeAccessToken();
		window.location.href = '/auth/sign-in';
	}, []);

	return logout;
}
