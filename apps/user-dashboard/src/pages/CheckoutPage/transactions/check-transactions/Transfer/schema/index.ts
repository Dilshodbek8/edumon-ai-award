import type { CreateTransactionDto } from '@esm-front/shared';
import type { UserDataProps } from '@esm-front/shared/types';
import type { TFunction } from 'i18next';
import { z } from 'zod';

export function transformSchema(t: TFunction) {
	return z.object({
		payment_method: z.string({
			required_error: t('Tulov turi majburiy maydon'),
		}),
		cash_register_id: z.string({
			required_error: t('Majburiy maydon'),
		}),
		description: z.string().optional(),
		amount: z
			.number({ required_error: t('Majburiy maydon') })
			.min(0, { message: t("Summa 0 dan katta bo'lishi kerak") }),
		to_register_id: z.string({
			required_error: t('Majburiy maydon'),
		}),
		transaction_type_id: z.object({
			subject: z.string({ required_error: t('Majburiy maydon') }),
			id: z.string({ required_error: t('Majburiy maydon') }),
		}),
	});
}

export type TransformSchemaType = z.infer<ReturnType<typeof transformSchema>>;

interface createTransferformPayloadType {
	userData: UserDataProps;
	data: TransformSchemaType;
	transactionCategoryId: string;
}

export function createTransferformPayload({
	userData,
	data,
	transactionCategoryId,
}: createTransferformPayloadType) {
	const payload: CreateTransactionDto = {
		group_id: undefined as unknown as string,
		staff_id: undefined as unknown as string,
		student_id: undefined as unknown as string,
		transaction_type_id: +data?.transaction_type_id?.id,
		payment_method_id: +data.payment_method,
		transaction_category_id: +transactionCategoryId,
		cash_register_id: data.cash_register_id,
		branch_id: userData?.active_branch_id as string,
		description: data?.description as string,
		created_by: userData?.worker_id,
		amount: +data?.amount,
		to_register_id: data?.to_register_id,
	};

	return payload;
}
