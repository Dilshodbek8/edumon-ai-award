import { t } from 'i18next';
import { z } from 'zod';

export function filterTestsFormSchema() {
	return z.object({
		course_id: z.string().optional(),
	});
}

export type TFilterTestsFormSchema = z.infer<
	ReturnType<typeof filterTestsFormSchema>
>;

export function questionsFormSchema() {
	return z.object({
		name: z.string({ required_error: t('Majburiy maydon') }).min(2, {
			message: t('Kamida 2 ta belgi'),
		}),
		course_id: z.string({ required_error: t('Majburiy maydon') }),
	});
}

export type TQuestionsFormSchema = z.infer<
	ReturnType<typeof questionsFormSchema>
>;
