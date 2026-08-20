import type {
	EmbeddedLexemeDto,
	FileDto,
	VocabularyCardResponseDto,
} from '@esm-front/shared';

export interface LexemeData {
	text: string;
	pronunciation?: string;
	word_type?: string;
	definition?: string;
	audio_file_id?: string;
	audio_file?: FileDto;
	examples?: Array<{ sentence: string; translation?: string }>;
	// Same-language sibling lexemes on the concept = synonyms ("also accepted").
	synonyms?: string[];
}

export interface CardData {
	id: string;
	source_lexeme?: LexemeData;
	target_lexeme?: LexemeData;
	image_file_id?: string;
	image_file?: FileDto;
	difficulty_level?: string;
}

/**
 * Extract example sentences from the concept_examples structure.
 * Schema: concept -> concept_examples[] -> texts[] (per-language sentences)
 */
export function extractExamplesFromLexeme(
	lexeme: EmbeddedLexemeDto,
	targetLangCode?: string,
): Array<{ sentence: string; translation?: string }> | undefined {
	const conceptExamples = lexeme.concept?.concept_examples;
	if (!conceptExamples || conceptExamples.length === 0) return undefined;

	const sourceLangCode = lexeme.language_code;
	const examples: Array<{ sentence: string; translation?: string }> = [];

	for (const ce of conceptExamples) {
		const texts = ce.texts || [];
		const sourceText = texts.find((t) => t.language_code === sourceLangCode);
		const targetText = targetLangCode
			? texts.find((t) => t.language_code === targetLangCode)
			: undefined;

		if (sourceText?.sentence) {
			examples.push({
				sentence: sourceText.sentence,
				translation: targetText?.sentence,
			});
		}
	}

	return examples.length > 0 ? examples : undefined;
}

/**
 * Transform a lexeme from the API response to the format expected by learning game components.
 */
export function transformLexemeForGames(
	lexeme: EmbeddedLexemeDto | undefined,
	targetLangCode?: string,
) {
	if (!lexeme?.text) return undefined;
	return {
		text: lexeme.text,
		pronunciation: lexeme.pronunciation,
		word_type: lexeme.word_type,
		audio_file_id: lexeme.audio_file_id,
		audio_file: lexeme.audio_file,
		examples: extractExamplesFromLexeme(lexeme, targetLangCode),
		definition: (lexeme as any).definitions?.[0]?.definition as
			| string
			| undefined,
		// Synonyms = other same-language lexemes on the concept (exclude self).
		synonyms: (lexeme.concept?.lexemes ?? [])
			.filter(
				(l) =>
					l.language_code === lexeme.language_code &&
					(l.text || '').toLowerCase() !== lexeme.text.toLowerCase(),
			)
			.map((l) => l.text)
			.filter((txt): txt is string => !!txt),
	};
}

/**
 * Transform a card for the LearningSession component.
 */
export function transformCardForLearning(card: VocabularyCardResponseDto) {
	const targetLangCode =
		card.target_lexeme?.language_code || card.target_language_code;
	return {
		id: card.id,
		source_lexeme: transformLexemeForGames(card.source_lexeme, targetLangCode),
		target_lexeme: transformLexemeForGames(card.target_lexeme),
		image_file_id: card.source_lexeme?.concept?.image_id,
		image_file: card.source_lexeme?.concept?.image,
		difficulty_level: card.difficulty_level,
	};
}
