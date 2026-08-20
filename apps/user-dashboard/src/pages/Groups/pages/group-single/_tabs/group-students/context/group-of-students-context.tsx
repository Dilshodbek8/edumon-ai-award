import { createContext, useContext, useMemo, useState } from 'react';
import type { GroupStudentActions, GroupStudentContextType } from '../types';

const GroupOfStudentsContext = createContext<GroupStudentContextType | null>(
	null,
);

const GroupOfStudentsProvider = ({
	children,
}: {
	children: React.ReactNode;
}) => {
	const [actions, setActions] = useState<GroupStudentActions>({
		isOpen: false,
		type: 'ADD_COIN',
	});

	const value = useMemo(() => ({ actions, setActions }), [actions]);

	return (
		<GroupOfStudentsContext.Provider value={value}>
			{children}
		</GroupOfStudentsContext.Provider>
	);
};

export default GroupOfStudentsProvider;

export const useGroupOfStudentsContext = () => {
	const context = useContext(GroupOfStudentsContext);
	if (!context) {
		throw new Error(
			'useGroupOfStudentsContext must be used within a GroupOfStudentsProvider',
		);
	}
	return context;
};
