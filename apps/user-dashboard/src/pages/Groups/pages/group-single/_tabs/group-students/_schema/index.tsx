import { StudentCoinOperation } from '@esm-front/shared';
import type { TFunction } from 'i18next';
import { z } from 'zod';
export const formSchema = (t: TFunction) =>
	z
		.object({
			status_in_group: z
				.string({
					required_error: t('Majburiy maydon'),
				})
				.nullable(),
			student_id: z.string({ required_error: t('Majburiy maydon') }),
			started_date: z.date().optional(),
		})
		.superRefine((data, ctx) => {
			if (!data?.status_in_group) {
				ctx.addIssue({
					code: 'custom',
					message: t('Majburiy maydon'),
					path: ['status_in_group'],
				});
			}
		});

export type formSchemaType = z.infer<ReturnType<typeof formSchema>>;

const bulkStudentEntrySchema = (t: TFunction) =>
	z
		.object({
			student_id: z.string({ required_error: t('Majburiy maydon') }),
			student_name: z.string(),
			status_in_group: z
				.string({ required_error: t('Majburiy maydon') })
				.nullable(),
			started_date: z.date().optional(),
		})
		.superRefine((data, ctx) => {
			if (!data?.status_in_group) {
				ctx.addIssue({
					code: 'custom',
					message: t('Majburiy maydon'),
					path: ['status_in_group'],
				});
			}
			if (data?.status_in_group === 'ACTIVE' && !data?.started_date) {
				ctx.addIssue({
					code: 'custom',
					message: t('Majburiy maydon'),
					path: ['started_date'],
				});
			}
		});

export const bulkFormSchema = (t: TFunction) =>
	z.object({
		students: z
			.array(bulkStudentEntrySchema(t))
			.min(1, { message: t('Kamida bitta talaba tanlang') }),
	});

export type bulkFormSchemaType = z.infer<ReturnType<typeof bulkFormSchema>>;

export enum groupOfStudentFreezeEnum {
	FREEZE = 'FREEZE',
	UNFREEZE = 'UNFREEZE',
}

export const formFreezeStudentSchema = (t: TFunction) =>
	z
		.object({
			description: z
				.string()
				.max(2000, { message: t('Izoh 2000 ta belgi') })
				.optional(),
			type: z
				.nativeEnum(groupOfStudentFreezeEnum)
				.optional()
				.default(groupOfStudentFreezeEnum.FREEZE),
			freezed_date: z
				.date({
					message: t('Ushbu sanani kiritish majburiy!'),
					invalid_type_error: t("Iltimos tog'ri sananni tanlang"),
				})
				.optional(),
			unfreezed_date: z
				.date({
					message: t('Ushbu sanani kiritish majburiy!'),
				})
				.optional(),
		})
		.superRefine((data, ctx) => {
			if (data.type === groupOfStudentFreezeEnum.FREEZE) {
				if (!data?.freezed_date) {
					ctx.addIssue({
						code: 'custom',
						message: t('Muzlatish sanasidan oldingi kunlarni tanlay olmaysiz'),
						path: ['freezed_date'],
					});
				}
			} else if (data.type === groupOfStudentFreezeEnum.UNFREEZE) {
				if (data?.unfreezed_date! <= new Date(new Date().setHours(0, 0, 0, 0))) {
					ctx.addIssue({
						code: 'custom',
						message: t('Muzlatish sanasidan keyingi kunlarni tanlay olmaysiz'),
						path: ['unfreezed_date'],
					});
				}
			}
		});

export type freezeStudentFormSchemaType = z.infer<
	ReturnType<typeof formFreezeStudentSchema>
>;
export const formAddStudentCoinSchema = (t: TFunction) =>
	z.object({
		description: z.string(),
		coin: z.number({ required_error: t('Coin kiritish majburiy') }),
		operation: z.nativeEnum(StudentCoinOperation),
	});

export type studentCoinFormSchemaType = z.infer<
	ReturnType<typeof formAddStudentCoinSchema>
>;
export const formAddStudentCommentSchema = (_t: TFunction) =>
	z.object({
		description: z.string({ required_error: 'Izoh kiritish majburiy' }),
	});

export type studentCommentFormSchemaType = z.infer<
	ReturnType<typeof formAddStudentCommentSchema>
>;
export const formChangeStudentGroupSchema = (t: TFunction) =>
	z.object({
		new_group_id: z.string({
			required_error: t('Yangi guruh tanlash majburiy'),
		}),
	});

export type studentGroupFormSchemaType = z.infer<
	ReturnType<typeof formChangeStudentGroupSchema>
>;
export const formDeleteStudentSchema = (_t: TFunction) =>
	z.object({
		checkout: z.string().optional(),
		payment_type: z.string().optional(),
		transaction_type: z.string().optional(),
		balance: z.string().optional(),
		description: z.string().optional(),
	});

export type deleteStudentSchemaType = z.infer<
	ReturnType<typeof formDeleteStudentSchema>
>;

export function removeStudentFromGroupSchema(t: TFunction) {
	return z.object({
		description: z
			.string({ required_error: t('Majburiy maydon') })
			.min(2, {
				message: t("Kamida 2 belgi bo'lishi kerak"),
			})
			.refine(
				(data) => {
					if (data.trim() === '') {
						return false;
					}
					return true;
				},
				{
					message: t('Ushbu maydon boshliqdan iborat boʻlishi mumkin emas'),
				},
			),
		student_status: z.enum(['LEFT_AFTER_TRIAL', 'LEFT_ACTIVE_COURSE']),
	});
}

export type RemoveStudentFromGroupSchemaType = z.infer<
	ReturnType<typeof removeStudentFromGroupSchema>
>;
