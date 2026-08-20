import { GroupStatus, GroupType } from '@esm-front/shared';
import { GroupOfStudentEnum } from '@esm-front/shared/enum';
import type { TFunction } from 'i18next';
import { z } from 'zod';
import { SalaryTypeEnum } from '../enums/salary-enum';

export const groupFormSchema = (t: TFunction) => {
	return z
		.object({
			name: z
				.string({ required_error: t('Majburiy maydon') })
				.min(2, {
					message: t('Kamida 2 belgi'),
				})
				.max(300, {
					message: t('Max. 300 belgi'),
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
			status: z.nativeEnum(GroupStatus, {
				required_error: t('Majburiy maydon'),
			}),
			group_type: z.nativeEnum(GroupType, {
				required_error: t('Majburiy maydon'),
			}),
			tags: z.array(z.string()).optional(),
			course_cost: z.number({ required_error: t('Majburiy maydon') }),
			teacher_id: z.string({ required_error: t('Majburiy maydon') }),
			assistants_ids: z.array(z.string()).optional(),
			syllabus_id: z.string({ required_error: t('Majburiy maydon') }).nullable(),
			days: z.array(z.string()).optional(),
			course_id: z.string({ required_error: t('Majburiy maydon') }),
			room_id: z.string({ required_error: t('Majburiy maydon') }),
			started_at: z.date().optional(),
			payment_type_id: z.number({
				required_error: t("To'lov turini kiritish majburiy"),
			}),
			completed_at: z.date().optional(),
			is_custom_salary: z
				.boolean({ required_error: t('Majburiy maydon') })
				.default(false),
			salary_type: z.nativeEnum(SalaryTypeEnum).optional().nullable(),
			fixed_salary: z.number().nullable().optional(),
			salary_percentage: z
				.number()
				.min(0, { message: t("0 dan katta bo'lishi kerak") })
				.max(100, { message: t("100 dan kichkina bo'lishi kerak") })
				.nullable()
				.optional(),
			salary_for_each_student_monthly: z.number().nullable().optional(),
			hourly_rate: z.number().nullable().optional(),
			hourly_calculation_method: z.string().nullable().optional(),
			class_days: z
				.array(
					z.object({
						day: z.string().optional().nullable(),
						start_time: z.string().optional().nullable(),
						end_time: z.string().optional().nullable(),
					}),
				)
				.optional(),
			payment_method_type: z.string().optional(),
			number_of_lessons_in_group: z.number().nullable().optional(),
		})
		.superRefine((data, ctx) => {
			if (data?.status === GroupOfStudentEnum.ACTIVE) {
				if (!data.started_at) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: t('Boshlanish vaqtini kiritish majburiy'),
						path: ['started_at'],
					});
				}

				if (!data?.completed_at) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: t('Tugatish vaqtini kiritish majburiy'),
						path: ['completed_at'],
					});
				}
				if (!data?.days || data.days.length === 0) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: t('Kunlar majburiy'),
						path: ['days'],
					});
				}
			}

			// Hourly price validation rules
			if (data.payment_method_type === 'HOURLY_PRICE') {
				if (!data.number_of_lessons_in_group) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: t('Majburiy maydon'),
						path: ['number_of_lessons_in_group'],
					});
				}
			}

			// Salary
			if (data.is_custom_salary) {
				if (data?.salary_type === SalaryTypeEnum.FIXED_SALARY) {
					if (!data?.fixed_salary) {
						ctx.addIssue({
							code: z.ZodIssueCode.custom,
							message: t('Majburiy maydon'),
							path: ['fixed_salary'],
						});
					}
				} else if (data?.salary_type === SalaryTypeEnum.PERCENTAGE_FROM_STUDENT) {
					if (!data?.salary_percentage) {
						ctx.addIssue({
							code: z.ZodIssueCode.custom,
							message: t('Majburiy maydon'),
							path: ['salary_percentage'],
						});
					}
				} else if (data?.salary_type === SalaryTypeEnum.FIXED_PER_STUDENT_MONTHLY) {
					if (!data?.salary_for_each_student_monthly) {
						ctx.addIssue({
							code: z.ZodIssueCode.custom,
							message: t('Majburiy maydon'),
							path: ['salary_for_each_student_monthly'],
						});
					}
				} else if (data?.salary_type === SalaryTypeEnum.HOURLY_RATE) {
					if (!data?.hourly_calculation_method) {
						ctx.addIssue({
							code: z.ZodIssueCode.custom,
							message: t('Soatlik hisoblash usulini tanlang'),
							path: ['hourly_calculation_method'],
						});
					}
					if (!data?.hourly_rate || data?.hourly_rate <= 0) {
						ctx.addIssue({
							code: z.ZodIssueCode.custom,
							message: t('Soatlik tarifni kiriting'),
							path: ['hourly_rate'],
						});
					}
				}
			}
		});
};

export type GroupFormSchemaType = z.infer<ReturnType<typeof groupFormSchema>>;
