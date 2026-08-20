import {
	ClientAutoSmsSendingType,
	ClientAutoSmsTemplatesStatus,
} from '@esm-front/shared';
import type { TFunction } from 'i18next';
import { z } from 'zod';

export function autoSmsTemplateSchema(t: TFunction) {
	return z.object({
		type: z
			.nativeEnum(ClientAutoSmsSendingType, {
				required_error: t('SMS turi kiritilmadi'),
			})
			.default(ClientAutoSmsSendingType.SMS),
		status: z
			.nativeEnum(ClientAutoSmsTemplatesStatus, {
				required_error: t('SMS holati kiritilmadi'),
			})
			.default(ClientAutoSmsTemplatesStatus.DISABLED),
		template_text: z.string().optional(),
		full_text_for_provider_moderation: z.string().optional(),
	});
}

export type AutoSmsTemplateSchemaType = z.infer<
	ReturnType<typeof autoSmsTemplateSchema>
>;
