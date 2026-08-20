import type { UploadedFileInfoProps } from '../../file';

export type ProductType = {
	id: string;
	title: string;
	description: string;
	image_id: string;
	cost_coin: number;
	branches: string[];
	created_at: string;
	image: UploadedFileInfoProps;
	updated_at: string;
};
