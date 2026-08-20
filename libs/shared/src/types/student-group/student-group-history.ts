import type {
	FinancialStatusEnum,
	GroupOfStudentEnum,
} from '@esm-front/shared/enum';
import type { GroupData } from '../group';

export type StudentGroupHistoryType = {
	id: string;
	balance: number;
	student_id: string;
	group_id: string;
	started_date: string;
	status_in_group: GroupOfStudentEnum;
	financial_status_in_group: FinancialStatusEnum;
	change_type: string;
	description: string;
	new_group_id: string | null;
	created_by: {
		first_name: string;
		last_name: string;
		id: string;
	};
	created_at: string;
	updated_at: string;
	group: GroupData;
	new_group: GroupData;
};
