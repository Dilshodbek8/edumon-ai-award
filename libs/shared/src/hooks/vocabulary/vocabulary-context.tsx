import { createContext, useContext, type ReactNode } from 'react';

interface VocabularyContextValue {
	creatorType: 'CLIENT' | 'ADMINISTRATION';
	userData: { id: string; active_org_id: string; active_branch_id?: string };
	onBatchCreateSuccess?: () => void;
	onAddCards?: () => void;
	deckCreateUrl?: string;
	onViewDeckCards?: (deckId: string, creatorType?: string) => void;
	courseCreateUrl?: string;
	branchCreateUrl?: string;
	coursePreset?: { course_id?: string; subject_id?: string };
}

const VocabularyContext = createContext<VocabularyContextValue | null>(null);

export function useVocabularyContext(): VocabularyContextValue {
	const ctx = useContext(VocabularyContext);
	if (!ctx) {
		throw new Error(
			'useVocabularyContext must be used within a VocabularyProvider',
		);
	}
	return ctx;
}

interface VocabularyProviderProps extends VocabularyContextValue {
	children: ReactNode;
}

export function VocabularyProvider({
	children,
	...value
}: VocabularyProviderProps) {
	return (
		<VocabularyContext.Provider value={value}>
			{children}
		</VocabularyContext.Provider>
	);
}
