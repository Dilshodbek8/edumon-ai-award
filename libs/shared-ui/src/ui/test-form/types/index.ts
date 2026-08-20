import type { TLanguage } from '@esm-front/shared/hooks';

export interface IQuestionSuggestion {
	id: string;
	label: string;
	suggestText: string;
	language: TLanguage;
}
