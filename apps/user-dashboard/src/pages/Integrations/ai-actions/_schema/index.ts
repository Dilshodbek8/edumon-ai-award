import type { TFunction } from 'i18next';
import { z } from 'zod';

export type AiActionDefaultType = {
	id: string;
	action: string;
	system_prompt: string;
	model_id: string | null;
	temperature: number | null;
	max_tokens: number | null;
	is_enabled: boolean;
};

export type AiActionClientConfigType = {
	id: string;
	organization_id: string;
	branches: string[];
	action: string;
	is_enabled: boolean;
	model_id: string | null;
	extra_prompt: string | null;
	temperature: number | null;
};

export type AiActionConfigResult = {
	defaults: AiActionDefaultType[];
	configs: AiActionClientConfigType[];
};

export const aiActionConfigSchema = (t: TFunction) =>
	z.object({
		is_enabled: z.boolean(),
		branches: z.array(z.string()),
		model_id: z.string().nullable().optional(),
		extra_prompt: z.string().nullable().optional(),
		temperature: z
			.number()
			.min(0, t('0 dan kichik bo‘lmasin'))
			.max(2, t('2 dan katta bo‘lmasin'))
			.nullable()
			.optional(),
	});

export type AiActionConfigSchema = z.infer<
	ReturnType<typeof aiActionConfigSchema>
>;
