import type { UploadedFileInfoProps } from '../file';

export type TBlog = {
	id: string;
	title_uz?: string;
	title_ru?: string;
	title_en?: string;
	content_uz?: string;
	content_ru?: string;
	content_en?: string;
	createdAt: string;
	img: UploadedFileInfoProps;
	updatedAt: string;
	image: UploadedFileInfoProps;
};
