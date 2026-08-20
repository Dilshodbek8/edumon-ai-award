import type { AttendanceData } from '@esm-front/shared/types';
import { create } from 'zustand';

interface AttendanceDaysStore {
	days: AttendanceData | null;
	setDays: (attendanceDays: AttendanceData) => void;
}

const useAttendanceDaysStore = create<AttendanceDaysStore>((set) => ({
	days: null,
	setDays: (attendanceDays: AttendanceData) => set({ days: attendanceDays }),
}));

export default useAttendanceDaysStore;
