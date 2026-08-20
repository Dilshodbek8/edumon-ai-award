import type { DocsMenu } from './documentation-menu';

export interface DocTopic {
	anchor_id: string;
	heading_uz: string;
	heading_ru: string;
	heading_en: string;
	id?: string;
	content_id?: string;
	order?: number;
	created_at: string;
	updated_at: string;
}

export interface DocsContent {
	menu_id: string;
	title_uz: string;
	title_ru: string;
	title_en: string;
	content_uz: string;
	content_ru: string;
	content_en: string;
	id: string;
	created_at: string;
	updated_at: string;
	topics: DocTopic[];
	menu: DocsMenu;
	published_at: string;
}
