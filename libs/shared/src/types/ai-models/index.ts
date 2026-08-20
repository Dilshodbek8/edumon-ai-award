import type { AiModelProvider } from '@esm-front/shared/enum';
import type { LocalizedDescription } from '../base-name/localized-name';

export type AIModelType = Partial<LocalizedDescription> & {
	id: string;
	created_at: string;
	updated_at: string;
	model_name: string;
	model_version: string;
	provider: AiModelProvider;
	input_token_cost_for_1_million_tokens: number;
	output_token_cost_for_1_million_tokens: number;
	tax_percent: number;
	profit_percent: number;
	tts_cost_for_1_million_chars: number;
	stt_cost_for_1_minute: number;
	can_generate_image: boolean;
	supports_tts: boolean;
	is_default: boolean;
};
