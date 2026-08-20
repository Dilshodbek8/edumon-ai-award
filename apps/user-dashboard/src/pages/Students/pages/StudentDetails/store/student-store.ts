import type { StudentType } from '@esm-front/shared/types';
import { create } from 'zustand';

interface StudentStore {
	student: StudentType | null;
	setStudent: (student: StudentType) => void;
	updateStudent: (student: StudentType) => void;
}

export const useStudentStore = create<StudentStore>((set) => ({
	student: null,
	setStudent: (student) => set({ student }),
	updateStudent: (student) =>
		set((state) => ({ student: { ...state.student, ...student } })),
}));
