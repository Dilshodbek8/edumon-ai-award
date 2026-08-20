import type { TFunction } from 'i18next';
import { z } from 'zod';

export const aiActionDefaultSchema = (t: TFunction) =>
	z.object({
		system_prompt: z
			.string({ required_error: t('Majburiy maydon') })
			.min(1, t('Majburiy maydon')),
		model_id: z.string().nullable().optional(),
		temperature: z
			.number()
			.min(0, t('0 dan kichik bo‘lmasin'))
			.max(2, t('2 dan katta bo‘lmasin'))
			.nullable()
			.optional(),
		max_tokens: z
			.number()
			.int()
			.positive(t('Musbat son bo‘lsin'))
			.nullable()
			.optional(),
		is_enabled: z.boolean(),
	});

export type AiActionDefaultSchema = z.infer<
	ReturnType<typeof aiActionDefaultSchema>
>;

export type AiActionDefaultType = {
	id: string;
	action: string;
	system_prompt: string;
	model_id: string | null;
	temperature: number | null;
	max_tokens: number | null;
	is_enabled: boolean;
	created_at: string;
	updated_at: string;
};
