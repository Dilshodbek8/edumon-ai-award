import type { StaffFormSchemaType } from '../_schema';
import { HourlyCalculationMethod, StaffSalaryCalculationType } from '../enums';

export function resetStaffSalaryFields(
	orgs: StaffFormSchemaType['user_working_organizations'],
	extraFields?: {
		email?: string;
		birth_day?: string;
		gender?: number;
	},
) {
	if (orgs?.some((org) => org?.salary_calculation_type)) {
		return orgs?.map((org) => {
			const basePayload = {
				virtual_role_id: org.virtual_role_id,
				branch_id: org.branch_id,
				salary_calculation_type: org.salary_calculation_type,
				...extraFields,
			};

			switch (org?.salary_calculation_type) {
				case StaffSalaryCalculationType.FIXED_SALARY:
					return {
						...basePayload,
						fixed_salary: org.fixed_salary ? Number(org.fixed_salary) : null,
						salary_percentage: null,
						salary_for_each_student_monthly: null,
						hourly_calculation_method: null,
						hourly_rate: null,
					};
				case StaffSalaryCalculationType.FIXED_PER_STUDENT_MONTHLY:
					return {
						...basePayload,
						fixed_salary: null,
						salary_percentage: null,
						salary_for_each_student_monthly: org.salary_for_each_student_monthly
							? Number(org.salary_for_each_student_monthly)
							: null,
						hourly_calculation_method: null,
						hourly_rate: null,
					};
				case StaffSalaryCalculationType.PERCENTAGE_FROM_STUDENT:
					return {
						...basePayload,
						fixed_salary: null,
						salary_percentage: org.salary_percentage
							? Number(org.salary_percentage)
							: null,
						salary_for_each_student_monthly: null,
						hourly_calculation_method: null,
						hourly_rate: null,
					};
				case StaffSalaryCalculationType.HOURLY_RATE:
					return {
						...basePayload,
						fixed_salary: null,
						salary_percentage: null,
						salary_for_each_student_monthly: null,
						hourly_calculation_method: org.hourly_calculation_method || null,
						hourly_rate: org.hourly_rate ? Number(org.hourly_rate) : null,
						// Stavka only matters for BY_ATTENDANCE_HOURS (norm coefficient);
						// reset to full for teaching-hours so stale values don't linger.
						employment_rate:
							org.hourly_calculation_method ===
							HourlyCalculationMethod.BY_ATTENDANCE_HOURS
								? Number(org.employment_rate) || 1
								: 1,
					};
				default:
					return {
						...basePayload,
						fixed_salary: null,
						salary_percentage: null,
						salary_for_each_student_monthly: null,
						hourly_calculation_method: null,
						hourly_rate: null,
					};
			}
		});
	}

	return orgs;
}
