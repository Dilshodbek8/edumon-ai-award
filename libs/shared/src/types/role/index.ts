export type RoleData = {
	id: string;
	description: string;
	org_id: string;
	name: string;
	permissions: string[];
	created_at: string;
	updated_at: string;
	scope?: 'INNER' | 'OUTER';
};

export type VirtualRoleType = {
	name: string;
	description: string;
	org_id: string;
	created_at: string;
	updated_at: string;
};
