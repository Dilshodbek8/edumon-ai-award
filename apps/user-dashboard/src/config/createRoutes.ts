import type { AppRoutesProps, UserDataProps } from '@esm-front/shared/types';
import { pageRoutes } from './configureRoute';

/**
 * Returns every private route. Routes are intentionally NOT filtered out by
 * permission here — they stay registered so `PermissionRoute` can redirect a
 * denied user to their first accessible page instead of falling through to the
 * 404 (`*`) route. Per-route access is enforced by `PermissionRoute` using each
 * route's `permissions` array.
 */
export function createPermissionBasedRoutes(
	_userData: UserDataProps,
): AppRoutesProps[] {
	return pageRoutes;
}
