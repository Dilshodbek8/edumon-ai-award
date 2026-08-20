import type { StaffType } from '../employees/staff';

export type LeadCommentType = {
	id: string;
	text: string;
	lead_id: string;
	manager_id: string;
	should_warn: boolean;
	warn_time?: string;
	created_at: string;
	manager: StaffType;
	board_id: string;
	list_id: string;
	task_members: string[];
	deadline: string;
	redirect_to: string;
	with_task: boolean;
	task_id: string;
	created_by: {
		first_name: string;
		last_name: string;
	};
};
