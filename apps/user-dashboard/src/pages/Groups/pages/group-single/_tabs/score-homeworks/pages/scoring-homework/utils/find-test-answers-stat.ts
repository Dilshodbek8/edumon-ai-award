import type {
	StudentAnswerWithQuestionDto,
	StudentHomeworkTestQuestionDto,
	ChoiceQuestionConfig,
} from '@esm-front/shared';

type QuestionResult = {
	questionId: string;
	isCorrect: boolean;
	studentAnswerIds: string[];
	correctAnswerIds: string[];
	questionType?: string;
	studentBlankAnswers?: { id: string; answer: string }[];
	correctBlankAnswers?: { id: string; correct_answers: string[] }[];
};

type TestSummary = {
	results: QuestionResult[];
	correctedAnswersCount: number;
	wrongAnswersCount: number;
	totalAnswersCount: number;
};

export function evaluateQuestion(
	question: StudentHomeworkTestQuestionDto,
	studentAnswers: StudentAnswerWithQuestionDto[],
): QuestionResult {
	const questionType = (question as any).question_type;

	// Handle FILL_IN_BLANK questions
	if (questionType === 'FILL_IN_BLANK') {
		const studentAnswer = studentAnswers.find(
			(a) => a.test_question_id === question.id,
		);
		const studentBlankAnswers = (studentAnswer?.answer_data as any)?.blanks || [];
		const correctBlanks = (question as any).question_config?.blanks || [];

		// Check if all blanks are answered correctly
		let correctCount = 0;
		const correctBlankAnswers = correctBlanks.map((blank: any) => ({
			id: blank.id,
			correct_answers: blank.correctAnswers || blank.correct_answers || [],
		}));

		correctBlanks.forEach((blank: any) => {
			const studentBlank = studentBlankAnswers.find(
				(sb: any) => sb.id === blank.id,
			);
			const studentAnswer = studentBlank?.answer?.trim().toLowerCase() || '';
			const correctAnswers = blank.correctAnswers || blank.correct_answers || [];

			// Check if student answer matches any correct answer (case-insensitive)
			const isBlankCorrect = correctAnswers.some(
				(correctAns: string) => correctAns.trim().toLowerCase() === studentAnswer,
			);

			if (isBlankCorrect) correctCount++;
		});

		const isCorrect =
			correctCount === correctBlanks.length && correctBlanks.length > 0;

		return {
			questionId: question.id,
			isCorrect,
			studentAnswerIds: [],
			correctAnswerIds: [],
			questionType: 'FILL_IN_BLANK',
			studentBlankAnswers,
			correctBlankAnswers,
		};
	}

	// Handle MULTIPLE_CHOICE and SINGLE_CHOICE questions
	const studentAnswerIds = studentAnswers
		.filter((a) => a.test_question_id === question.id)
		.flatMap((a) => (a.answer_data as any)?.selectedAnswers || []);

	const options =
		(question.question_config as ChoiceQuestionConfig)?.options || [];
	const correctAnswerIds = options.filter((v) => v.isCorrect).map((v) => v.key);

	// compare sets
	const isCorrect =
		studentAnswerIds.length === correctAnswerIds.length &&
		studentAnswerIds.every((id) => correctAnswerIds.includes(id));

	return {
		questionId: question.id,
		isCorrect,
		studentAnswerIds,
		correctAnswerIds,
		questionType: questionType || 'SINGLE_CHOICE',
	};
}

/**
 * Aggregates all questions into counts + detailed results.
 */
export function calculateAnswers(
	questions: StudentHomeworkTestQuestionDto[],
	studentAnswers: StudentAnswerWithQuestionDto[],
	totalQuestions: number,
): TestSummary {
	const results = questions.map((q) => evaluateQuestion(q, studentAnswers));

	const correctedAnswersCount = results.filter((r) => r.isCorrect).length;
	const wrongAnswersCount = results.filter((r) => !r.isCorrect).length;

	return {
		results,
		correctedAnswersCount,
		wrongAnswersCount,
		totalAnswersCount: totalQuestions,
	};
}
