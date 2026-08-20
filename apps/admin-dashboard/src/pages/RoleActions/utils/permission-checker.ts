import type { PermissionAction, PermissionEntity } from '@esm-front/shared';

export function permissionChecker(
	permission: PermissionEntity,
	action: PermissionAction,
) {
	return permission.children?.find(
		(permission) => permission.permission_action === action,
	);
}
