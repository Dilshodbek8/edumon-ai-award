import type { StudentStoreType } from '@esm-front/shared/types';
import { create } from 'zustand';

type Props = {
	studentData: StudentStoreType | undefined;
	saveStudentData: (data: StudentStoreType) => void;
	isTelegramConnectionRequired: boolean;
	setIsTelegramConnectionRequired: (
		isTelegramConnectionRequired: boolean,
	) => void;
};

export const useStudentStore = create<Props>((set) => ({
	studentData: undefined,
	saveStudentData: (data) => {
		set({ studentData: data });
	},

	isTelegramConnectionRequired: false,
	setIsTelegramConnectionRequired: (isTelegramConnectionRequired) => {
		set({ isTelegramConnectionRequired });
	},
}));
