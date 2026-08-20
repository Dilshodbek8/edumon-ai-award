import { AiModelProvider } from '@esm-front/shared/enum';
import type { TFunction } from 'i18next';
import { z } from 'zod';

const providerValues = Object.values(AiModelProvider) as [
	AiModelProvider,
	...AiModelProvider[],
];

export const aiModelSchema = (t: TFunction) => {
	return z.object({
		model_name: z
			.string({ required_error: t('Model name is required') })
			.min(1, t('Model name is required')),
		model_version: z
			.string({ required_error: t('Model version is required') })
			.min(1, t('Model version is required')),
		description_uz: z.string().optional(),
		description_ru: z.string().optional(),
		description_en: z.string().optional(),
		provider: z.enum(providerValues, {
			message: t('Provider should be a valid value.'),
		}),
		output_token_cost_for_1_million_tokens: z.number({
			required_error: t('Majburiy maydon'),
		}),
		input_token_cost_for_1_million_tokens: z.number({
			required_error: t('Majburiy maydon'),
		}),
		tax_percent: z
			.number({ required_error: t('Majburiy maydon') })
			.min(0, t('Qiymat 0 dan kichik bo‘lishi mumkin emas')),
		profit_percent: z
			.number({ required_error: t('Majburiy maydon') })
			.min(0, t('Qiymat 0 dan kichik bo‘lishi mumkin emas')),
		// Per-unit media costs — only for voice models; 0 otherwise. (Image is
		// token-billed via the input/output token rates, not a per-image cost.)
		tts_cost_for_1_million_chars: z.number().min(0).optional(),
		stt_cost_for_1_minute: z.number().min(0).optional(),
		can_generate_image: z.boolean().optional().default(false),
		supports_tts: z.boolean().optional().default(false),
		is_default: z.boolean().optional().default(false),
	});
};

export type AIModelSchema = z.infer<ReturnType<typeof aiModelSchema>>;

export const aiModelSchemaForRefiner = () => {
	return z.object({
		provider: z.enum(providerValues),
	});
};

export type AIModelSchemaForRefiner = z.infer<
	ReturnType<typeof aiModelSchemaForRefiner>
>;
