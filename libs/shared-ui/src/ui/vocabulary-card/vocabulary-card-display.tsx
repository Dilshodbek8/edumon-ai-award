import type { VocabularyCardResponseDto } from '@esm-front/shared';
import { useTranslation } from 'react-i18next';
import { AudioPlayer } from '../audio-player/audio-player';
import { Badge } from '../badge';
import { CardImage } from './card-image';
import { extractExamplesFromLexeme } from './vocabulary-card-types';

interface Props {
	card: VocabularyCardResponseDto;
	showBack?: boolean;
	showExample?: boolean;
	showContext?: boolean;
	autoPlayAudio?: boolean;
	className?: string;
}

const getSourceText = (card: VocabularyCardResponseDto): string => {
	return card.source_lexeme?.text || '';
};

const getTargetText = (card: VocabularyCardResponseDto): string => {
	return card.target_lexeme?.text || '';
};

const getPronunciation = (
	card: VocabularyCardResponseDto,
): string | undefined => {
	return card.source_lexeme?.pronunciation;
};

const getWordType = (card: VocabularyCardResponseDto): string | undefined => {
	return card.source_lexeme?.word_type;
};

const getExampleSentence = (
	card: VocabularyCardResponseDto,
): string | undefined => {
	const lexeme = card.source_lexeme;
	if (!lexeme) return undefined;
	const targetLangCode =
		card.target_lexeme?.language_code || card.target_language_code;
	const examples = extractExamplesFromLexeme(lexeme, targetLangCode);
	return examples?.[0]?.sentence;
};

// Target-language synonyms = other lexemes on the concept (also accepted).
const getTargetSynonyms = (card: VocabularyCardResponseDto): string[] => {
	const targetLangCode =
		card.target_lexeme?.language_code || card.target_language_code;
	const primary = card.target_lexeme?.text?.toLowerCase();
	return (card.target_lexeme?.concept?.lexemes ?? [])
		.filter(
			(l) =>
				l.language_code === targetLangCode &&
				l.id !== card.target_lexeme?.id &&
				l.text?.toLowerCase() !== primary,
		)
		.map((l) => l.text);
};

const getAudioFile = (card: VocabularyCardResponseDto) => {
	return card.source_lexeme?.audio_file;
};

const getImageFile = (card: VocabularyCardResponseDto) => {
	return card.source_lexeme?.concept?.image;
};

export function VocabularyCardDisplay({
	card,
	showBack = false,
	showExample = false,
	className = '',
}: Props) {
	const { t } = useTranslation();

	const sourceText = getSourceText(card);
	const targetText = getTargetText(card);
	const pronunciation = getPronunciation(card);
	const wordType = getWordType(card);
	const exampleSentence = getExampleSentence(card);
	const audioFile = getAudioFile(card);
	const imageFile = getImageFile(card);
	const targetSynonyms = getTargetSynonyms(card);

	return (
		<div className={`space-y-6 ${className}`}>
			<div className="text-center">
				<div className="flex items-center justify-center gap-2 mb-2">
					<h2 className="text-4xl font-bold text-primary">{sourceText}</h2>
					{audioFile && <AudioPlayer audioFileId={audioFile.id} />}
				</div>
				{pronunciation && (
					<p className="text-sm text-muted-foreground">{pronunciation}</p>
				)}
				{wordType && (
					<Badge variant="secondary" className="mt-2">
						{wordType}
					</Badge>
				)}
			</div>

			{imageFile && (
				<CardImage
					file={imageFile}
					alt={sourceText}
					className="w-full max-h-48 object-contain rounded-lg"
				/>
			)}

			{showBack && (
				<>
					<div className="w-full h-px bg-border" />
					<div className="text-center">
						<h3 className="text-3xl font-semibold text-foreground mb-4">
							{targetText}
						</h3>
						{targetSynonyms.length > 0 && (
							<div className="flex flex-wrap justify-center gap-1.5">
								{targetSynonyms.map((syn) => (
									<Badge key={syn} variant="secondary">
										{syn}
									</Badge>
								))}
							</div>
						)}
					</div>
				</>
			)}

			{showExample && exampleSentence && (
				<div className="bg-muted/50 p-4 rounded-lg">
					<p className="text-sm text-muted-foreground mb-1">{t('Misol')}:</p>
					<p className="text-base">{exampleSentence}</p>
				</div>
			)}

			{card.difficulty_level && (
				<div className="flex justify-center">
					<Badge
						variant="outline"
						className={
							card.difficulty_level === 'BEGINNER'
								? 'bg-green-50 text-green-700 border-green-200'
								: card.difficulty_level === 'INTERMEDIATE'
									? 'bg-yellow-50 text-yellow-700 border-yellow-200'
									: 'bg-red-50 text-red-700 border-red-200'
						}
					>
						{card.difficulty_level}
					</Badge>
				</div>
			)}
		</div>
	);
}
