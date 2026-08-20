export interface DocsMenu {
	id: string;
	order: number;
	title_uz: string;
	title_ru: string;
	title_en: string;
	slug: string;
	is_active: boolean;
	created_at: string;
	updated_at: string;
	parent_id: string;
	icon: string;
	type: 'MENU' | 'GROUP' | 'DROPDOWN';
	children?: DocsMenu[];
	parent?: DocsMenu;
}

export interface IDocumentationMenuHierarchy extends DocsMenu {
	children: Array<IDocumentationMenuHierarchy>;
}
