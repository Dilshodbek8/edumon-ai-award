import { VocabularyDeckSelector as SharedVocabularyDeckSelector } from '@user-dashboard/components/vocabulary';
import type { FC } from 'react';

interface Props {
	readonly themeIndex: number;
	readonly homeworkIndex: number;
	readonly courseId?: string;
}

export const VocabularyDeckSelector: FC<Props> = ({
	themeIndex,
	homeworkIndex,
	courseId,
}) => {
	return (
		<SharedVocabularyDeckSelector
			cardIdsFieldName={`themes.${themeIndex}.homeworks.${homeworkIndex}.vocabulary_card_ids`}
			selectedDeckIdsFieldName={`themes.${themeIndex}.homeworks.${homeworkIndex}.selected_deck_ids`}
			courseId={courseId}
			isRequired={true}
		/>
	);
};
