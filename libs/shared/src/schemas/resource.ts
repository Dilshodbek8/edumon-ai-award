import type { TFunction } from 'i18next';
import { z } from 'zod';

export function resourcesFormSchema(t: TFunction) {
	return z.object({
		name: z.string({ required_error: t('Majburiy maydon') }).min(2, {
			message: 'Kamida 2 ta belgi',
		}),
		branch_ids: z.array(z.string(), {
			required_error: t('Majburiy maydon'),
		}),
		is_downloadable: z
			.boolean({ required_error: t('Majburiy maydon') })
			.default(false),
		file_id: z
			.custom((v) => v instanceof File)
			.or(z.string())
			.nullable()
			.refine((v) => v !== null, {
				message: t('Majburiy maydon'),
			}),
		logo_id: z.string().nullable().optional(),
		author: z.string({ required_error: t('Majburiy maydon') }),
		subject_id: z.string().nullable().optional(),
		is_open_for_all: z
			.boolean({ required_error: t('Majburiy maydon') })
			.default(false),
		make_ai_readable: z
			.boolean({ required_error: t('Majburiy maydon') })
			.default(false),
	});
}

export type ResourcesFormSchema = z.infer<
	ReturnType<typeof resourcesFormSchema>
>;
