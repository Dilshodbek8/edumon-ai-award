import type { PermissionAction, PermissionType } from '@esm-front/shared';
import useUserStore from '../../store/useUserDataStore';

type PermissionWrapperProps = {
	children: React.ReactNode;
	action: PermissionAction;
	type: PermissionType;
};

export default function PermissionWrapper({
	children,
	action,
	type,
}: PermissionWrapperProps) {
	const { userData } = useUserStore();

	const hasPermission = userData?.user_permissions?.some(
		(permission) => permission === `${action}_${type}`,
	);

	if (hasPermission || userData?.isBusinessOwner) {
		return <>{children}</>;
	}

	return null;
}
