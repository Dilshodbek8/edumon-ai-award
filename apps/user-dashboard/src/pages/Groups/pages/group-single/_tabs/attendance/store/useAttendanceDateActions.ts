import type { CreateStudentAttendanceDto } from '@esm-front/shared';
import type { AttendanceStatusEnum } from '@esm-front/shared/enum';
import type { StudentAttendance } from '@esm-front/shared/types';
import { create } from 'zustand';
import type {
	AttendanceActionProps,
	AttendanceActionType,
} from '../types/attendance-date-actions';

type AttendanceActionsStore = {
	readonly actions: AttendanceActionProps;
	readonly openAction: (type: AttendanceActionType) => void;
	readonly closeAction: () => void;
	readonly onOpenChange: (open: boolean) => void;
	readonly attendanceStudents: CreateStudentAttendanceDto[];
	readonly setAttendanceStudents: (
		students: CreateStudentAttendanceDto[],
	) => void;
	readonly prepareAttendanceStudents: (
		students: CreateStudentAttendanceDto[],
	) => void;
	readonly updateAttendanceStudent: (
		student: { student_id: string },
		type: AttendanceStatusEnum,
		date?: StudentAttendance,
	) => void;
};

const useAttendanceActionsStore = create<AttendanceActionsStore>((set) => ({
	actions: {
		isOpen: false,
		type: 'ASSIGN_TEACHER',
	},
	openAction: (type) => set({ actions: { isOpen: true, type } }),
	closeAction: () =>
		set((state) => ({
			actions: { ...state.actions, isOpen: false },
		})),
	onOpenChange: (isOpen) =>
		set((state) => ({
			actions: { ...state.actions, isOpen },
		})),
	attendanceStudents: [],
	setAttendanceStudents: (students) =>
		set({
			attendanceStudents: students,
		}),
	prepareAttendanceStudents: (students) =>
		set({
			attendanceStudents: students,
		}),
	updateAttendanceStudent: (student, type, date) =>
		set((state) => {
			const { attendanceStudents } = state;
			const existingIndex = attendanceStudents.findIndex(
				(item) =>
					item.student_id === student.student_id &&
					(date?.id ? item.id === date.id : !item.id),
			);

			const newAttendance: CreateStudentAttendanceDto = {
				attendance_type: type,
				score_for_activeness: date?.score_for_activeness || 0,
				score_for_homework: date?.score_for_homework || 0,
				score_for_practice: date?.score_for_practice || 0,
				student_id: student.student_id,
				id: date?.id || '',
			};

			if (existingIndex >= 0) {
				const updated = [...attendanceStudents];
				updated[existingIndex] = { ...updated[existingIndex], ...newAttendance };
				return { attendanceStudents: updated };
			}
			return { attendanceStudents: [...attendanceStudents, newAttendance] };
		}),
}));

export default useAttendanceActionsStore;
