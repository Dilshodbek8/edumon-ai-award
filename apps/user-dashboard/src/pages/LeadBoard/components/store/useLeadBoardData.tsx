import type { LeadColumnType } from '@esm-front/shared/types';
import { create } from 'zustand';

interface LeadBoardDataType {
	columns: LeadColumnType[] | null;
	setColumns: (columns: LeadColumnType[]) => void;
}

const useLeadBoardData = create<LeadBoardDataType>((set) => ({
	columns: null,
	setColumns: (columns: LeadColumnType[]) => set({ columns }),
}));

export default useLeadBoardData;
