import { baseNameSchema } from '@esm-front/shared/schema';
import { t } from 'i18next';
import { z } from 'zod';

export const subjectSchema = () => {
	const baseSchema = z.object(baseNameSchema(t, 'Mavzu'));
	return baseSchema;
};

export type SubjectSchema = z.infer<ReturnType<typeof subjectSchema>>;
