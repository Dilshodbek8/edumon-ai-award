import type { SideRoute } from '@esm-front/shared/interface';
import type { Permission } from '@esm-front/shared/types';

export class SidebarHelper {
	constructor(private userPermissions: string[]) {}

	private hasPermission(routePermissions: Array<Permission>): boolean {
		if (this.userPermissions?.length === 0) {
			return true;
		}

		for (let i = 0; i < routePermissions.length; i += 1) {
			if (!this.userPermissions) {
				return false;
			}
			if (this.userPermissions.includes(routePermissions[i])) {
				return true;
			}
		}
		return false;
	}

	filterMenu(sideRoutes: SideRoute[]): SideRoute[] {
		return sideRoutes
			.map((route) => {
				// Filter the menu items based on permissions
				const filteredMenu = route.menu.filter((menuItem) => {
					if (!menuItem.permissions) return true; // No permissions required
					return this.hasPermission(menuItem.permissions);
				});

				// Return the route with the filtered menu
				return { ...route, menu: filteredMenu };
			})
			.filter((route) => route.menu.length > 0);
	}
}
