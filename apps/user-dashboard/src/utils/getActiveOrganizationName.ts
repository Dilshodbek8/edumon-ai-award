import type { UserDataProps } from '@esm-front/shared/types';

export default function getActiveOrganizationName(
	userData: UserDataProps,
): string {
	if (!userData || !userData?.active_org_id) return '';

	const activeOrganization = userData?.branches?.find((branch) => {
		return branch?.org_id === userData?.active_org_id;
	});

	if (!activeOrganization) return '';

	return activeOrganization?.organization?.name;
}
