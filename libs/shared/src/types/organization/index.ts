import type { AddressType } from '../address';
import type { BusinessOwner } from '../business-owner';
import type { UploadedFileInfoProps } from '../file';

export type OrganizationType = {
	id: string;
	name: string;
	branch_name: string;
	is_active?: boolean;
	address: AddressType;
	logo: UploadedFileInfoProps;
	phone_number: string;
	business_owner: BusinessOwner;
	created_at: string;
	updated_at: string;
};
