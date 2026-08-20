import type { SidebarMenuItemProps } from '@esm-front/shared/interface';
import type { Permission, UserDataProps } from '@esm-front/shared/types';
import type { TFunction } from 'i18next';
import getSidebarRoutes from '../constants/sidebar-menu';

/** Page available to every authenticated user (declared with `permissions: []`). */
const FALLBACK_PATH = '/profile';

/**
 * Whether `userData` may open a route guarded by `permissions`.
 * - empty `permissions` → public to any authenticated user
 * - business owners pass everything
 * - otherwise the user must hold at least one of the route's permissions
 *
 * Mirrors the check in `PermissionWrapper` so element- and route-level gating agree.
 */
export function canAccess(
	permissions: Permission[] = [],
	userData?: UserDataProps | null,
): boolean {
	if (!permissions?.length) return true;
	if (userData?.isBusinessOwner) return true;
	const owned = userData?.user_permissions ?? [];
	return permissions.some((permission) => owned.includes(permission));
}

/** Depth-first: first menu item (in display order) the user can open. */
function findFirstAccessible(
	items: SidebarMenuItemProps[],
	userData?: UserDataProps | null,
): string | null {
	for (const item of items) {
		if (item.path && canAccess(item.permissions, userData)) {
			return item.path;
		}
		if (item.children?.length) {
			const childPath = findFirstAccessible(item.children, userData);
			if (childPath) return childPath;
		}
	}
	return null;
}

/**
 * The path the user should land on when they hit a page they can't access.
 * Walks the sidebar in display order so the target matches what they see in
 * the menu. Business owners get the dashboard; if nothing is permitted we fall
 * back to `/profile` (always accessible), which never loops since it has no
 * required permissions.
 */
export function getFirstAccessibleRoute(
	userData?: UserDataProps | null,
): string {
	if (userData?.isBusinessOwner) return '/';

	// Titles aren't used here, so pass an identity function instead of pulling
	// in i18n — we only read each item's `path` and `permissions`.
	const identity = ((key: string) => key) as unknown as TFunction;

	for (const group of getSidebarRoutes(identity)) {
		const path = findFirstAccessible(group.menu, userData);
		if (path) return path;
	}
	return FALLBACK_PATH;
}
