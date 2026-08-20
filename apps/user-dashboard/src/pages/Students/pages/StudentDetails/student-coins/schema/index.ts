import { StudentCoinOperation } from '@esm-front/shared';
import type { TFunction } from 'i18next';
import { z } from 'zod';

export const studentAddCoinSchema = (t: TFunction) =>
	z.object({
		description: z.string(),
		coin: z.number({ required_error: t('Coin kiritish majburiy') }),
		operation: z
			.nativeEnum(StudentCoinOperation)
			.default(StudentCoinOperation.INCREASED),
		group_id: z.string({ required_error: t('Guruh tanlash majburiy') }),
	});

export type StudentAddCoinSchemaType = z.infer<
	ReturnType<typeof studentAddCoinSchema>
>;
