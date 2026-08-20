import type { FinancialStatusEnum } from '@esm-front/shared/enum';
import type { StudentStatusInGroup } from '@esm-front/shared';
import type { StudentType } from '../student';

export type StudentGroupType = {
	id: string;
	balance: number;
	student_id: string;
	group_id: string;
	started_date: string;
	created_by: string;
	updated_by: null;
	status_in_group: StudentStatusInGroup;
	financial_status_in_group: FinancialStatusEnum;
	created_at: string;
	updated_at: string;
	freezed_info: null;
	student: StudentType;
};
