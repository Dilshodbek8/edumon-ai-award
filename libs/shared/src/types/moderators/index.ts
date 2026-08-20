import type { UploadFilePayload } from '../file';

export type TModerator = {
	id: string;
	phone_number: string;
	photo: UploadFilePayload;
	active_branch_id: string;
	active_org_id: string;
	created_at: string;
	updated_at: string;
	isBusinessOwner: boolean;
	first_name: string;
	last_name: string;
	virtual_role_id: string;
};
