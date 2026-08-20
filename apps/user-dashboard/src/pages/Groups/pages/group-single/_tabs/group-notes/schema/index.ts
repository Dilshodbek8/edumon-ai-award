import type { TFunction } from 'i18next';
import { z } from 'zod';

export const groupNotesFormSchema = (t: TFunction) => {
	return z
		.object({
			note: z.string({ required_error: t('Majburiy maydon') }).min(2, {
				message: t('Majburiy maydon'),
			}),
			with_task: z.boolean().default(false).optional(),
			task_members: z.array(z.string()).optional(),
			deadline: z.date().nullable().optional(),
			board_id: z.string().nullable().optional(),
			redirect_to: z
				.string()
				.default(window.location.pathname)
				.nullable()
				.optional(),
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

				// Set a max character's on group notes with task mode
				if (data?.note?.length >= 320) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: t('Izoh juda uzun'),
						path: ['note'],
					});
				}
			}
		});
};

export type GroupNotesFormSchemaType = z.infer<
	ReturnType<typeof groupNotesFormSchema>
>;
