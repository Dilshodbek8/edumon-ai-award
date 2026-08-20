import { checkEmailIsValid } from '@esm-front/shared/utils';
import type { TFunction } from 'i18next';
import { isValidPhoneNumber } from 'react-phone-number-input';
import { z } from 'zod';
import { StaffSalaryCalculationType, HourlyCalculationMethod } from '../enums';

function staffWorkingOrganizations(t: TFunction) {
	return z.array(
		z.object({
			branch_id: z
				.string({ required_error: t('Filialni tanlang') })
				.min(1, {
					message: t('Filialni tanlang'),
				})
				.nullish(),
			virtual_role_id: z
				.string({
					required_error: t('Xodim roleni tanlang'),
				})
				.min(1, { message: t('Xodim roleni tanlang') })
				.nullish(),
			salary_calculation_type: z
				.nativeEnum(StaffSalaryCalculationType)
				.optional()
				.nullable(),
			fixed_salary: z.number().nullable().optional(),
			salary_percentage: z.number().nullable().optional(),
			salary_for_each_student_monthly: z.number().nullable().optional(),
			hourly_calculation_method: z
				.nativeEnum(HourlyCalculationMethod)
				.optional()
				.nullable(),
			hourly_rate: z.number().nullable().optional(),
			employment_rate: z.number().nullable().optional(),
		}),
	);
}

export function staffFormSchema(t: TFunction) {
	return z
		.object({
			first_name: z
				.string({ required_error: t('Xodim ismi kiritilmadi') })
				.min(3, {
					message: t("Xodim ismi 3ta belgidan kam bo'lmasin"),
				})
				.refine(
					(value) => {
						const startsWithNumber = /^\d/.test(value);
						const isOnlyNumber = /^\d+$/.test(value);

						return !(startsWithNumber && isOnlyNumber);
					},
					{
						message: t('Raqam bilan emas'),
					},
				),
			last_name: z
				.string({ required_error: t('Xodim familyasi kiritilmadi') })
				.min(3, {
					message: t("Xodim familyasi 3ta belgidan kam bo'lmasin"),
				})
				.refine(
					(value) => {
						const startsWithNumber = /^\d/.test(value);
						const isOnlyNumber = /^\d+$/.test(value);
						return !(startsWithNumber && isOnlyNumber);
					},
					{
						message: t('Raqam bilan emas'),
					},
				),
			phone_number: z
				.string({ required_error: t('Xodim telefon raqami kiritilmadi') })
				.refine((data) => isValidPhoneNumber(data), {
					message: t('Xodim telefon raqami notoʻgʻri'),
				}),
			email: z
				.optional(
					z.string().refine(checkEmailIsValid, { message: t("Email noto'g'ri") }),
				)
				.nullable(),
			photo: z
				.custom<File>((value) => value instanceof File)
				.or(z.string())
				.nullable()
				.optional(),
			birth_day: z.date().nullable().optional(),
			gender: z.number().nullable().optional(),
			user_working_organizations: staffWorkingOrganizations(t),

			// Unused fields
			isBusinessOwner: z.boolean().optional(),
			password: z.string().optional(),
		})
		.superRefine((data, ctx) => {
			if (data?.first_name?.trim() === '') {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: t("Xodim ismi boshliqdan iborat bo'lmasligi kerak"),
					path: ['first_name'],
				});
			} else if (data?.last_name?.trim() === '') {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: t("Xodim familyasi boshliqdan iborat bo'lmasligi kerak"),
					path: ['last_name'],
				});
			}
			data?.user_working_organizations?.forEach((organization, index) => {
				if (!organization?.branch_id) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: t('Filialni tanlang'),
						path: ['user_working_organizations', index, 'branch_id'],
					});
				}

				if (!organization?.virtual_role_id) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: t('Xodim roleni tanlang'),
						path: ['user_working_organizations', index, 'virtual_role_id'],
					});
				}

				if (
					organization.salary_calculation_type ===
					StaffSalaryCalculationType.FIXED_SALARY
				) {
					if (!organization.fixed_salary) {
						ctx.addIssue({
							code: z.ZodIssueCode.custom,
							message: t("Qat'iy maosh kiritishili kerak"),
							path: ['user_working_organizations', index, 'fixed_salary'],
						});
					}
				} else if (
					organization?.salary_calculation_type ===
					StaffSalaryCalculationType.PERCENTAGE_FROM_STUDENT
				) {
					if (!organization?.salary_percentage) {
						ctx.addIssue({
							code: z.ZodIssueCode.custom,
							message: t("Talabaning to'lovidan foiz hisoblanadi"),
							path: ['user_working_organizations', index, 'salary_percentage'],
						});
					}
				} else if (
					organization?.salary_calculation_type ===
					StaffSalaryCalculationType.FIXED_PER_STUDENT_MONTHLY
				) {
					if (!organization?.salary_for_each_student_monthly) {
						ctx.addIssue({
							code: z.ZodIssueCode.custom,
							message: t('Majburiy maydon'),
							path: [
								'user_working_organizations',
								index,
								'salary_for_each_student_monthly',
							],
						});
					}
				} else if (
					organization?.salary_calculation_type ===
					StaffSalaryCalculationType.HOURLY_RATE
				) {
					if (!organization?.hourly_calculation_method) {
						ctx.addIssue({
							code: z.ZodIssueCode.custom,
							message: t('Soatlik hisoblash usulini tanlang'),
							path: ['user_working_organizations', index, 'hourly_calculation_method'],
						});
					}
					if (!organization?.hourly_rate || organization?.hourly_rate <= 0) {
						ctx.addIssue({
							code: z.ZodIssueCode.custom,
							message: t('Soatlik tarifni kiriting'),
							path: ['user_working_organizations', index, 'hourly_rate'],
						});
					}
					if (
						organization?.hourly_calculation_method ===
							HourlyCalculationMethod.BY_ATTENDANCE_HOURS &&
						organization?.employment_rate != null &&
						![0.25, 0.5, 0.75, 1].includes(organization.employment_rate)
					) {
						ctx.addIssue({
							code: z.ZodIssueCode.custom,
							message: t("Stavka 0.25, 0.5, 0.75 yoki 1 bo'lishi mumkin"),
							path: ['user_working_organizations', index, 'employment_rate'],
						});
					}
				}
			});
		});
}

export type StaffFormSchemaType = z.infer<ReturnType<typeof staffFormSchema>>;
