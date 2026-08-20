import type { TFunction } from 'i18next';
import { z } from 'zod';

export const leadCommentFormSchema = (t: TFunction) =>
	z
		.object({
			text: z.string({ required_error: t('Majburiy maydon') }).min(1, {
				message: t('Majburiy maydon'),
			}),
			task_members: z.array(z.string()).optional(),
			deadline: z.date().nullable().optional(),
			board_id: z.string().nullable().optional(),
			redirect_to: z
				.string()
				.default(window.location.pathname)
				.nullable()
				.optional(),
			with_task: z.boolean().default(false).optional(),
			list_id: z.string().nullable().optional(),
		})
		.superRefine((data, ctx) => {
			if (data.with_task) {
				if (!data.task_members || data.task_members.length === 0) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: t('Majburiy maydon'),
						path: ['task_members'],
					});
				}
				if (!data?.list_id) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: t('Majburiy maydon'),
						path: ['list_id'],
					});
				}
				if (!data.deadline) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: t('Majburiy maydon'),
						path: ['deadline'],
					});
				}
				if (!data.board_id) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: t('Majburiy maydon'),
						path: ['board_id'],
					});
				}

				if (data?.text?.length >= 320) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: t('Izoh juda uzun'),
						path: ['text'],
					});
				}
			}
		});

export type LeadCommentsFormSchemaType = z.infer<
	ReturnType<typeof leadCommentFormSchema>
>;
