import { createContext, useContext, type ReactNode } from 'react';

interface TestContextValue {
	creatorType: 'CLIENT' | 'ADMINISTRATION';
	userData: { id: string; active_org_id: string; active_branch_id?: string };
	onCreateSuccess?: () => void;
	onNavigateToEdit?: (testId: string) => void;
	onViewFolderTests?: (folderId: string) => void;
	testListUrl?: string;
	courseCreateUrl?: string;
	readOnly?: boolean;
	courseSubjectId?: string;
}

const TestContext = createContext<TestContextValue | null>(null);

export function useTestContext(): TestContextValue {
	const ctx = useContext(TestContext);
	if (!ctx) {
		throw new Error('useTestContext must be used within a TestProvider');
	}
	return ctx;
}

interface TestProviderProps extends TestContextValue {
	children: ReactNode;
}

export function TestProvider({ children, ...value }: TestProviderProps) {
	return <TestContext.Provider value={value}>{children}</TestContext.Provider>;
}
