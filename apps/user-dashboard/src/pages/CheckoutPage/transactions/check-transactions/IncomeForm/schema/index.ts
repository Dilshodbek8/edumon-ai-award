import type { CreateTransactionDto } from '@esm-front/shared';
import { TransactionSubjectEnum } from '@esm-front/shared/enum';
import type { UserDataProps } from '@esm-front/shared/types';
import type { TFunction } from 'i18next';
import { z } from 'zod';

export const transactionFormSchemaInCome = (t: TFunction) =>
	z
		.object({
			amount: z
				.number({ required_error: t('Majburiy maydon') })
				.min(0, { message: t("Summa 0 dan katta bo'lishi kerak") }),
			description: z.string().optional(),
			staff_id: z.string().nullable().optional(),
			student_id: z.string().nullable().optional(),
			transaction_type_id: z.object(
				{
					subject: z.string({ required_error: t('Majburiy maydon') }),
					id: z.string({ required_error: t('Majburiy maydon') }),
				},
				{ required_error: t('Majburiy maydon') },
			),
			payment_method: z.string({
				required_error: t('Majburiy maydon'),
			}),
			cash_register_id: z.string({
				required_error: t('Majburiy maydon'),
			}),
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
				}
			}
		});

export type TransactionFormSchemaInCome = z.infer<
	ReturnType<typeof transactionFormSchemaInCome>
>;

export const createPayload = (
	data: TransactionFormSchemaInCome,
	userData: UserDataProps,
	categoryId: number,
): CreateTransactionDto => {
	const payload: CreateTransactionDto = {
		payment_method_id: +data?.payment_method,
		transaction_category_id: categoryId,
		cash_register_id: data?.cash_register_id,
		branch_id: userData?.active_branch_id,
		transaction_type_id: +data?.transaction_type_id?.id,
		created_by: userData?.worker_id,
		amount: +data?.amount,
		description: data?.description as string,
		staff_id: data?.staff_id as string,
		student_id: data?.student_id as string,
		// Income transactions are auto-allocated across student's groups server-side.
		to_register_id: undefined,
	};

	return payload;
};
