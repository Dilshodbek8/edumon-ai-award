import { PermissionAction, PermissionType } from '../../generated/query-hooks-esm';

export const CombinedPermissions = Object.fromEntries(
	Object.values(PermissionAction).flatMap((action) =>
		Object.values(PermissionType).map((type) => {
			const key = `${action}_${type}` as const;
			return [key, key];
		}),
	),
) as {
	[K in `${PermissionAction}_${PermissionType}`]: K;
};

export type CombinedPermissionKey = keyof typeof CombinedPermissions;
