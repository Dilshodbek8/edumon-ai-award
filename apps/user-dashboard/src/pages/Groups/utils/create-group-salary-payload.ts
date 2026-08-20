import { SalaryTypeEnum } from '../enums/salary-enum';
import type { GroupFormSchemaType } from '../schema';

export function resetGroupSalaryType(
	type: SalaryTypeEnum,
	data: GroupFormSchemaType,
) {
	switch (type) {
		case SalaryTypeEnum.FIXED_SALARY:
			return {
				fixed_salary: Number(data.fixed_salary),
				salary_percentage: null,
				salary_for_each_student_monthly: null,
				hourly_rate: null,
			};
		case SalaryTypeEnum.FIXED_PER_STUDENT_MONTHLY:
			return {
				fixed_salary: null,
				salary_percentage: null,
				salary_for_each_student_monthly: Number(
					data.salary_for_each_student_monthly,
				),
				hourly_rate: null,
			};
		case SalaryTypeEnum.PERCENTAGE_FROM_STUDENT:
			return {
				fixed_salary: null,
				salary_percentage: Number(data.salary_percentage),
				salary_for_each_student_monthly: null,
				hourly_rate: null,
			};
		case SalaryTypeEnum.HOURLY_RATE:
			return {
				fixed_salary: null,
				salary_percentage: null,
				salary_for_each_student_monthly: null,
				hourly_rate: Number(data.hourly_rate),
			};
		default:
			return null;
	}
}
