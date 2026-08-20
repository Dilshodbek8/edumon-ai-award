import type { PermissionAction } from '@esm-front/shared';
import type { PermissionEntity } from '@esm-front/shared';

export function permissionChecker(
	permission: PermissionEntity,
	action: PermissionAction,
) {
	return permission.children?.find(
		(permission) => permission.permission_action === action,
	);
}
