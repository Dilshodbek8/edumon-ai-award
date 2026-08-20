import { getAccessToken } from '@esm-front/shared';
import type { FC } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { routePaths } from './route-paths';

const ProtectedRoute: FC = () => {
	const isAuthenticated = Boolean(getAccessToken());
	return isAuthenticated ? <Outlet /> : <Navigate to={routePaths?.authSignIn} />;
};

export default ProtectedRoute;
