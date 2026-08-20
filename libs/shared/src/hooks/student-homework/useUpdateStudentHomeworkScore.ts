import { useMutation } from '@tanstack/react-query';
import { customFetcherEsm } from '../../utils/custom-fetcher-esm';

// NOTE: hand-written request — the backend endpoint
// PATCH /api/student-group/student-homework-score is not in the generated hooks
// yet. After running `yarn orval:generate` against the updated backend, this can
// be swapped for the generated `useStudentAndGroupControllerUpdateStudentHomeworkScore`.
export interface UpdateStudentHomeworkScorePayload {
	/** The student whose final homework score is being set. */
	student_id: string;
	/** The lecture/attendance date (StudentAttendanceDates id). */
	students_attendance_date_id: string;
	/** The final homework score to persist as `score_for_homework`. Integer. */
	score: number;
}

interface UpdateStudentHomeworkScoreResult {
	score_for_homework: number;
}

const updateStudentHomeworkScore = (data: UpdateStudentHomeworkScorePayload) =>
	customFetcherEsm<UpdateStudentHomeworkScoreResult>({
		url: '/api/student-group/student-homework-score',
		method: 'PATCH',
		headers: { 'Content-Type': 'application/json' },
		data,
	});

/**
 * Persist a teacher-entered final homework score for one student on one lecture
 * date. The value is saved to the attendance record's `score_for_homework`
 * field (the same field the attendance tab uses) and the student's coin total
 * is recalculated server-side. The system-suggested average is computed and
 * shown on the client only — it is never sent unless the teacher saves.
 */
export function useUpdateStudentHomeworkScore() {
	return useMutation({
		mutationFn: updateStudentHomeworkScore,
	});
}
