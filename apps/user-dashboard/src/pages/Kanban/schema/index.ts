import type { TFunction } from 'i18next';
import { z } from 'zod';

export function createKanbanSchema(t: TFunction) {
	return z.object({
		title: z
			.string({ required_error: t('Majburiy maydon') })
			.min(2, {
				message: t('Kamida 2 ta belgi'),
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
		image: z.string({
			required_error: t('Doska uchun kerakli bir rasmini tanlang'),
		}),
	});
}

export type CreateKanbanSchema = z.infer<ReturnType<typeof createKanbanSchema>>;

export function createKanbanCardSchema(t: TFunction) {
	return z.object({
		title: z
			.string({ required_error: t('Majburiy maydon') })
			.min(2, {
				message: t('Kamida 2 ta belgi'),
			})
			.max(100, {
				message: t('Max 100ta belgi'),
			}),
		description: z.string().optional(),
	});
}

export type CreateKanbanCardSchema = z.infer<
	ReturnType<typeof createKanbanCardSchema>
>;

export function createKanbanListSchema(t: TFunction) {
	return z.object({
		title: z
			.string({ required_error: t('Majburiy maydon') })
			.min(2, {
				message: t('Kamida 2 ta belgi'),
			})
			.max(100, {
				message: t('Max 100ta belgi'),
			}),
	});
}

export type CreateKanbanListSchema = z.infer<
	ReturnType<typeof createKanbanListSchema>
>;
