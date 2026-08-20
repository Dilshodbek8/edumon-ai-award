import type { TFunction } from 'i18next';
import { z } from 'zod';

export const uploadExcellLeadsSchema = (t: TFunction) => {
	return z.object({
		section_id: z.string({ required_error: t('Majburiy maydon') }),
	});
};

export type UploadExcellLeadsSchema = z.infer<
	ReturnType<typeof uploadExcellLeadsSchema>
>;
