import { create } from 'zustand';

interface GroupFromDateType {
	fromDate: string | undefined;
	setFromDate: (fromDate: string | undefined) => void;
}

const useGroupFromDate = create<GroupFromDateType>((set) => ({
	fromDate: undefined,
	setFromDate: (fromDate: string | undefined) => {
		set({ fromDate });
	},
}));

export default useGroupFromDate;
