export interface TransformattedQuestionVariant {
	name: string;
	is_correct: boolean;
	photo_id?: null;
}

export interface TransformattedQuestions {
	name: string;
	test_variants: TransformattedQuestionVariant[];
}
