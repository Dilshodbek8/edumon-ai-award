import { getAccessToken } from '@esm-front/shared';
import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

interface PrivateRouteProps {
	children: ReactNode;
}

/**
 * Redirects unauthenticated visitors to /login.
 *
 * Auth is gated on the presence of an access token in localStorage
 * (same key/shape used by the shared axios client + `useParentLogout`).
 * The attempted URL is forwarded via location state so a future
 * "return to where you tried to go" affordance on /login can read it.
 */
export function PrivateRoute({ children }: PrivateRouteProps) {
	const location = useLocation();

	if (!getAccessToken()) {
		return <Navigate to="/login" replace state={{ from: location }} />;
	}

	return <>{children}</>;
}
