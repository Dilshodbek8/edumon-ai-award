import type { TCourse } from '@esm-front/shared/types';
import { create } from 'zustand';

interface ISingleCourseStore {
	course: (TCourse & { subject?: { language_code?: string } }) | null;
	setCourse: (
		course: TCourse & { subject?: { language_code?: string } },
	) => void;
	clearCourse: () => void;
}

export const useSingleCourseStore = create<ISingleCourseStore>((set) => ({
	course: null,
	setCourse: (course) => set({ course }),
	clearCourse: () => set({ course: null }),
}));
