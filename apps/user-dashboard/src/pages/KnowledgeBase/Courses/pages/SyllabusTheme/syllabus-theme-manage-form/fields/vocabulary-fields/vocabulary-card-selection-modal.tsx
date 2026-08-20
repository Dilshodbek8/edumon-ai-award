import { VocabularyCardSelectionModal as SharedVocabularyCardSelectionModal } from '@user-dashboard/components/vocabulary';
import type { FC } from 'react';

interface Props {
	readonly isOpen: boolean;
	readonly onClose: () => void;
	readonly selectedDeckIds: string[];
	readonly themeIndex: number;
	readonly homeworkIndex: number;
}

export const VocabularyCardSelectionModal: FC<Props> = ({
	isOpen,
	onClose,
	selectedDeckIds,
	themeIndex,
	homeworkIndex,
}) => {
	return (
		<SharedVocabularyCardSelectionModal
			isOpen={isOpen}
			onClose={onClose}
			selectedDeckIds={selectedDeckIds}
			cardIdsFieldName={`themes.${themeIndex}.homeworks.${homeworkIndex}.vocabulary_card_ids`}
		/>
	);
};
