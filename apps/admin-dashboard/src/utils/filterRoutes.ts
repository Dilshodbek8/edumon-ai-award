import type { UserAccessLevelEnum } from '@esm-front/shared/enum';
import type { Route } from '../config/configureRoute';

export function filterRoutesByRole(
	routes: Route[],
	role: UserAccessLevelEnum,
): Route[] {
	return routes.filter((route) => route.roles.includes(role));
}
