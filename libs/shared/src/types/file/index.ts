export type FileControllerRequestType = 'CDN' | 'DEFAULT';

export type FormSubmissionType = 'manual' | 'auto';

type TExtendedFile = File & {
	lastModifiedDate?: string;
};

export type FileDataProps = {
	previewUrl: string | null;
	file: TExtendedFile | null;
};

export interface UploadedFileInfoProps {
	id: string;
	url: string;
	original_name: string;
	size: number;
	mime_type?: string;
	created_at?: string;
}
export type UploadFilePayload = {
	org_id: string;
	file: File;
};

