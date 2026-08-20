import type { SmsTemplateType } from '../../generated/query-hooks-esm';
import type { TransactionTypesCreator } from '@esm-front/shared/enum';

export type TemplatesType = {
	id: string;
	created_at: string;
	updated_at: string;
	template_text: string;
	creator_type: TransactionTypesCreator;
	placeholders?: Array<string>;
	sms_template_type: SmsTemplateType;
	branches: string[];
	full_text_for_provider_moderation: string;
	type: string;
	send_to_sms_provider: boolean;
};
