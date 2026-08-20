import type { CreateTransactionDto } from '@esm-front/shared';
import { TransactionSubjectEnum } from '@esm-front/shared/enum';
import type { UserDataProps } from '@esm-front/shared/types';
import type { TFunction } from 'i18next';
import { z } from 'zod';

export const outComeSchema = (t: TFunction) =>
	z
		.object({
			cash_register_id: z.string({
				required_error: t('Xamyon majburiy maydon'),
			}),
			description: z
				.string()
				.max(1000, {
					message: t('Izoh 1000 ta belgi'),
				})
				.optional(),
			amount: z
				.number({ required_error: t('Majburiy maydon') })
				.min(0, { message: t("Summa 0 dan katta bo'lishi kerak") }),

			payment_method: z.string({
				required_error: t('Majburiy maydon'),
			}),
			transaction_type_id: z.object({
				subject: z.string({ required_error: t('Majburiy maydon') }),
				id: z.string({ required_error: t('Majburiy maydon') }),
			}),
			group_id: z.string().optional().nullable(),
			staff_id: z.string().optional().nullable(),
			student_id: z.string().optional().nullable(),
		})
		.superRefine((data, ctx) => {
			if (data.transaction_type_id.subject === TransactionSubjectEnum.STAFF) {
				if (!data?.staff_id) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						path: ['staff_id'],
						message: t('Majburiy maydon'),
					});
				}
			}

			if (data?.transaction_type_id?.subject === TransactionSubjectEnum.STUDENT) {
				if (!data?.student_id) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						path: ['student_id'],
						message: t('Majburiy maydon'),
					});
				} else if (!data?.group_id) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						path: ['group_id'],
						message: t('Majburiy maydon'),
					});
				}
			}
		});

export type FormSchemaType = z.infer<ReturnType<typeof outComeSchema>>;

export const createOutcomePayload = (
	data: FormSchemaType,
	userData: UserDataProps,
	categoryId: number,
): CreateTransactionDto => {
	const payload: CreateTransactionDto = {
		group_id: data?.group_id as string,
		payment_method_id: +data?.payment_method,
		transaction_category_id: categoryId,
		cash_register_id: data?.cash_register_id,
		branch_id: userData?.active_branch_id,
		student_id: data?.student_id as string,
		staff_id: data?.staff_id as string,
		transaction_type_id: +data?.transaction_type_id?.id,
		description: data?.description as string,
		created_by: userData?.worker_id,
		amount: +data?.amount,
		to_register_id: undefined,
	};

	return payload;
};
