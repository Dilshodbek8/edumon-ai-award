export type GroupNotesType = {
	id: string;
	group_id: string;
	note: string;
	created_by: {
		id: string;
		last_name?: string;
		first_name?: string;
	};
	with_task: boolean;
	list_id: string;
	task_id: string;
	deadline: string;
	redirect_to: string;
	board_id: string;
	created_at: string;
	updated_at: string;
	task_members: string[];
};
