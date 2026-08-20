import { create } from 'zustand';

interface LastArchivedLeadIdType {
	lastArchivedLeadId: string;
	setLastArchivedLeadId: (lastArchivedLeadId: string) => void;
}

const useLastArchivedLeadId = create<LastArchivedLeadIdType>((set) => ({
	lastArchivedLeadId: '',
	setLastArchivedLeadId: (lastArchivedLeadId: string) =>
		set({ lastArchivedLeadId }),
}));

export default useLastArchivedLeadId;
