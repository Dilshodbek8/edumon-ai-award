export type SalaryLogs = {
	salary_payment_type: string;
	is_approved: boolean;
	branch_id: string;
	staff_id: string;
	student_id: string;
	original_teacher_id: string;
	with_discount: boolean;
	is_salary_transferred: string;
	group_id: string;
	amount: number;
	formatted_date: string;
	description: string;
	is_fixed_salary: boolean;
	is_percentage_from_student_payment: boolean;
	is_fixed_for_each_student_monthly: boolean;
};
