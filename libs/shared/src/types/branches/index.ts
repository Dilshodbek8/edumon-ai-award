import type { AddressType } from '../address';

export type TBranch = {
	id: string;
	is_active: boolean;
	name: string;
	org_id: string;
	address_id: string;
	created_at: string;
	updated_at: string;
	address: Partial<AddressType>;
};
