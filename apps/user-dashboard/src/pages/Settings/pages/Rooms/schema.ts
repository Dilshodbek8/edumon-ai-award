import type { TFunction } from 'i18next';
import { z } from 'zod';

export const roomFormSchema = (t: TFunction) =>
	z.object({
		name: z.string({ required_error: t('Majburiy maydon') }).min(2, {
			message: t('Xona nomi minimal 2ta belgi'),
		}),

		seats: z.number({ required_error: t('Majburiy maydon') }).min(2, {
			message: t("O'rindiqla soni minimal 2ta belgi"),
		}),
	});

export type roomFormSchemaType = z.infer<ReturnType<typeof roomFormSchema>>;
