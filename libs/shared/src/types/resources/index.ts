import type { UploadedFileInfoProps } from '../file';

export type TResources = {
	id: string;
	is_open_for_all: boolean;
	branch_ids: string[];
	name: string;
	author: string;
	subject_id?: string;
	file: UploadedFileInfoProps;
	is_downloadable: boolean;
	created_at: string;
	updated_at: string;
	make_ai_readable: boolean;
	logo: UploadedFileInfoProps;
	creator_type?: 'ADMINISTRATION' | 'CLIENT';
	resource_links?: Array<{ id: string }>;
};
