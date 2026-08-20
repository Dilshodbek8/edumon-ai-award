import type { ResultSingleGroupData } from '@esm-front/shared/types';
import type { TFunction } from 'i18next';
import { z } from 'zod';

export const groupDiscountFormSchema = (
	t: TFunction,
	groupData: ResultSingleGroupData,
) =>
	z
		.object({
			student_id: z.string({ required_error: t('Majburiy maydon') }),
			description: z.string().optional(),
			date: z
				.object({
					from_date: z
						.date({
							required_error: t('Majburiy maydon'),
						})
						.nullable(),
					to_date: z
						.date({
							required_error: t('Majburiy maydon'),
						})
						.nullable(),
				})
				.refine((x) => x.to_date! >= x.from_date!, {
					message: t("Oxirgi sana boshlang'ich sanadan keyin bo'lishi kerak."),
				}),
			real_price: z
				.number({
					required_error: t('Haqiyqiy narxini kiritish majburiy!'),
				})
				.min(2, {
					message: t('Ushbu maydon minimal 2ta belgi'),
				})
				.default(Number(groupData.course_cost)),
			discount_price: z
				.number({
					required_error: t('Chegirma narxni kiritish majbury!'),
				})
				.min(2, {
					message: t('Ushbu maydon minimal 2ta belgi'),
				}),
		})
		.superRefine((data, ctx) => {
			if (data.discount_price > data?.real_price) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: t('Chegirma narxi kurs narxidan oshmasligi kerak'),
					path: ['discount_price'],
				});
			}

			if (data.discount_price <= 0) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: t("Chegirma narxi 0 dan katta bo'lishi kerak"),
					path: ['discount_price'],
				});
			}
		});

export type groupDiscountFormSchemaType = z.infer<
	ReturnType<typeof groupDiscountFormSchema>
>;
