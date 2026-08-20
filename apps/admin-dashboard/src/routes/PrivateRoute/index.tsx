import { getAccessToken } from '@esm-front/shared';
import type { FC, ReactNode } from 'react';
import { Navigate } from 'react-router-dom';

interface PrivateRouteProps {
	children: ReactNode;
}

export const PrivateRoute: FC<PrivateRouteProps> = ({ children }) => {
	const token = getAccessToken();

	return token ? children : <Navigate to="/login" />;
};
