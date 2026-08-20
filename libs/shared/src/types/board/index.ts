export interface BoardCardModel {
	id: string;
	title: string;
	description: string;
	order: number;
	list_id: string;
	created_at: string;
	updated_at: string;
	members: string[];
	labels: string[];
	deadline: string;
	status: 'ACTIVE' | 'ARCHIVED';
	task_status: 'COMPLETED' | 'INCOMPLETE';
	redirect_to: string;
	created_by?: string;
}

export interface List {
	id: string;
	title: string;
	order: number;
	board_id: string;
	created_at: string;
	updated_at: string;
	is_main: boolean;
	cards: BoardCardModel[];
	status: 'ACTIVE' | 'ARCHIVED';
}

export interface BoardType {
	branch_id: string;
	created_at: string;
	id: string;
	image_id: string;
	title: string;
	updated_at: string;
	lists: List[];
	is_main: boolean;
}
