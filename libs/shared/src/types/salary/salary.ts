import type { SalaryLogs } from './salary-logs';

export type SalaryType = {
	id: string;
	amount: number;
	from_date: string;
	to_date: string;
	created_at: string;
	is_approved: boolean;
	updated_at: string;
	approved_at: string;
	branch_id: string;
	created_by: string;
	// Orval emits `payroll_status?: string` on the generated response — kept as
	// a free string here so we don't duplicate the enum literal definition.
	payroll_status?: string;
	logs?: SalaryLogs[];
	createdBy: {
		id: string;
		first_name: string;
		last_name: string;
	};
};
