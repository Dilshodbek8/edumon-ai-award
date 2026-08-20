import type { PermissionAction, PermissionType } from '@esm-front/shared';
import useUserStore from '../../store/useUserDataStore';

type PermissionCheckerProps = {
	action: PermissionAction;
	type: PermissionType;
};

export default function PermissionChecker({
	action,
	type,
}: PermissionCheckerProps): boolean {
	const { userData } = useUserStore();

	const hasPermission = userData?.user_permissions?.some(
		(permission) => permission === `${action}_${type}`,
	);

	if (hasPermission || userData?.isBusinessOwner) {
		return true;
	}

	return false;
}

/**
 * Example usage
 * <PermissionChecker action={PermissionAction.CREATE} type={PermissionType.DYNAMIC_FORM}>
 */
