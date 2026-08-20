import { createContext, useContext, type ReactNode } from 'react';

interface ResourceContextValue {
	creatorType: 'CLIENT' | 'ADMINISTRATION';
	userData: { id: string; active_org_id: string; active_branch_id?: string; isBusinessOwner?: boolean };
	coursePreset?: { subject_id?: string };
}

const ResourceContext = createContext<ResourceContextValue | null>(null);

export function useResourceContext(): ResourceContextValue {
	const ctx = useContext(ResourceContext);
	if (!ctx) {
		throw new Error(
			'useResourceContext must be used within a ResourceProvider',
		);
	}
	return ctx;
}

interface ResourceProviderProps extends ResourceContextValue {
	children: ReactNode;
}

export function ResourceProvider({
	children,
	...value
}: ResourceProviderProps) {
	return (
		<ResourceContext.Provider value={value}>
			{children}
		</ResourceContext.Provider>
	);
}
