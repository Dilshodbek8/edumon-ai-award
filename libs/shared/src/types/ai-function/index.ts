import type { StudentAttendance } from '../attendance';
import type { StudentGroupThemesHomeworkType } from '../student-dashboard';

type ResGenerateTestByAiTestVariant = {
	id: string;
	name: string;
	is_correct?: boolean;
};

type GenerateTestByAiResponse = {
	name: string;
	test_variants?: ResGenerateTestByAiTestVariant[];
};

export type GenerateTestByAiQuestion = {
	questions: GenerateTestByAiResponse[];
};

type IAnalysisCombinedData = StudentAttendance & {
	students_attendance_date_id: string;
	date: string;
	theme_with_homework: boolean;
	theme_name: string;
	homeworks: Array<StudentGroupThemesHomeworkType>;
};

export type AnalysisOfStudentResponse = {
	combinedData: Array<Partial<IAnalysisCombinedData>>;
	analysis: string;
	usage: {
		promptTokens: number;
		completionTokens: number;
	};
};
