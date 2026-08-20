import type { Permission } from '@esm-front/shared/types';
import type { FC, ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import useUserStore from '../../store/useUserDataStore';
import {
	canAccess,
	getFirstAccessibleRoute,
} from '../../utils/getFirstAccessibleRoute';

interface PermissionRouteProps {
	children: ReactNode;
	permissions?: Permission[];
}

/**
 * Route-level permission gate. Renders the page when the user is allowed,
 * otherwise redirects to their first accessible page (so a user without
 * dashboard access never lands on the empty `/`).
 *
 * Runs inside `PrivateRoute`, so the token check has already passed. When user
 * data isn't available yet we fail open (render the page) to avoid blank
 * screens and to match prior behaviour — the backend still 403s as the real
 * security boundary.
 */
const PermissionRoute: FC<PermissionRouteProps> = ({
	children,
	permissions = [],
}) => {
	const { userData } = useUserStore();

	if (!userData) return <>{children}</>;

	if (canAccess(permissions, userData)) return <>{children}</>;

	return <Navigate to={getFirstAccessibleRoute(userData)} replace />;
};

export default PermissionRoute;
