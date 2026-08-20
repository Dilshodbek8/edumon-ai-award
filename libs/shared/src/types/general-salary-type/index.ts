export type TGeneralSalary = {
	salary_percentage: number;
	fixed_salary: number;
	salary_for_each_student_monthly: number;
};

export type TGeneralSalaryCondition = {
	is_fixed_salary: boolean;
	is_fixed_for_each_student_monthly: boolean;
	is_percentage_from_student_payment: boolean;
};
